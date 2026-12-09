import {
  AuthEnv,
  signJwt,
  buildAuthCookie,
  verifyPassword,
  hashPassword,
} from '../_auth';

interface KVNamespace {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, opts?: { expirationTtl?: number }) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

interface Env extends AuthEnv {
  DB: {
    prepare: (q: string) => {
      bind: (...v: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
        run: () => Promise<{ success: boolean }>;
      };
    };
  };
  SCHOOL_ERP_KV?: KVNamespace;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  try {
    const { username, password } = (await context.request.json()) as {
      username?: string;
      password?: string;
    };
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    if (!cleanUser || !cleanPass) {
      return new Response(JSON.stringify({ ok: false, error: 'यूज़रनेम और पासवर्ड आवश्यक हैं।' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const clientIp = context.request.headers.get('CF-Connecting-IP') || 'unknown';
    const lockKey = `lock:${cleanUser}`;
    const ipLockKey = `lock_ip:${clientIp}`;
    let lockState: { attempts: number; lockedUntil: number } = { attempts: 0, lockedUntil: 0 };
    let ipLockState: { attempts: number; lockedUntil: number } = { attempts: 0, lockedUntil: 0 };

    if (context.env.SCHOOL_ERP_KV) {
      const [rawUser, rawIp] = await Promise.all([
        context.env.SCHOOL_ERP_KV.get(lockKey),
        context.env.SCHOOL_ERP_KV.get(ipLockKey),
      ]);
      if (rawUser) lockState = JSON.parse(rawUser);
      if (rawIp) ipLockState = JSON.parse(rawIp);

      if ((lockState.lockedUntil && Date.now() < lockState.lockedUntil) || (ipLockState.lockedUntil && Date.now() < ipLockState.lockedUntil)) {
        const until = Math.max(lockState.lockedUntil || 0, ipLockState.lockedUntil || 0);
        const minsLeft = Math.ceil((until - Date.now()) / 60000);
        return new Response(
          JSON.stringify({
            ok: false,
            locked: true,
            error: `सुरक्षा लॉक: लगातार गलत पासवर्ड प्रयासों के कारण लॉगिन ${minsLeft} मिनट के लिए लॉक है।`,
          }),
          { status: 429, headers: JSON_HEADERS }
        );
      }
    }

    const storeRow = await context.env.DB
      .prepare('SELECT value FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string }>();

    const storeData = storeRow
      ? (JSON.parse(storeRow.value) as {
          users?: Array<{
            id: string;
            username: string;
            password_hash: string;
            role: 'ADMIN' | 'ACCOUNTANT' | 'TEACHER' | 'STUDENT';
            full_name: string;
            is_active: number;
          }>;
        })
      : null;

    const matched = storeData?.users?.find(
      u => u.username.toLowerCase() === cleanUser && u.is_active === 1
    );

    if (matched) {
      const check = await verifyPassword(cleanPass, matched.password_hash);
      if (check.valid) {
        if (context.env.SCHOOL_ERP_KV) {
          await context.env.SCHOOL_ERP_KV.delete(lockKey);
        }

        // Auto-upgrade legacy plaintext seed password safely by re-reading fresh store row
        if (check.needsRehash) {
          const newHash = await hashPassword(cleanPass);
          const freshRow = await context.env.DB
            .prepare('SELECT value FROM erp_store WHERE key = ?')
            .bind('main')
            .first<{ value: string }>();
          if (freshRow) {
            const freshStore = JSON.parse(freshRow.value) as { users?: Array<{ id: string; password_hash: string }> };
            const targetUser = freshStore.users?.find(u => u.id === matched.id);
            if (targetUser && !targetUser.password_hash.startsWith('pbkdf2:')) {
              targetUser.password_hash = newHash;
              await context.env.DB
                .prepare('UPDATE erp_store SET value = ?, updated_at = ? WHERE key = ?')
                .bind(JSON.stringify(freshStore), new Date().toISOString(), 'main')
                .run();
            }
          }
        }

        const token = await signJwt(
          {
            id: matched.id,
            username: matched.username,
            role: matched.role,
            full_name: matched.full_name,
          },
          context.env
        );

        const { password_hash: _removed, ...safeUser } = matched;
        return new Response(JSON.stringify({ ok: true, user: safeUser }), {
          status: 200,
          headers: {
            ...JSON_HEADERS,
            'Set-Cookie': buildAuthCookie(token),
          },
        });
      }
    }

    const nextAttempts = (lockState.attempts || 0) + 1;
    const isNowLocked = nextAttempts >= 5;
    const nextState = {
      attempts: nextAttempts,
      lockedUntil: isNowLocked ? Date.now() + 15 * 60 * 1000 : 0,
    };

    if (context.env.SCHOOL_ERP_KV) {
      const nextIpAttempts = (ipLockState.attempts || 0) + 1;
      const ipLocked = nextIpAttempts >= 15;
      await Promise.all([
        context.env.SCHOOL_ERP_KV.put(lockKey, JSON.stringify(nextState), { expirationTtl: 15 * 60 }),
        context.env.SCHOOL_ERP_KV.put(
          ipLockKey,
          JSON.stringify({ attempts: nextIpAttempts, lockedUntil: ipLocked ? Date.now() + 15 * 60 * 1000 : 0 }),
          { expirationTtl: 15 * 60 }
        ),
      ]);
    }

    return new Response(
      JSON.stringify({
        ok: false,
        locked: isNowLocked,
        attemptsLeft: Math.max(0, 5 - nextAttempts),
        error: isNowLocked
          ? '5 बार गलत पासवर्ड! सुरक्षा कारणों से खाता 15 मिनट के लिए लॉक कर दिया गया है।'
          : `गलत पासवर्ड! (${5 - nextAttempts} प्रयास शेष)`,
      }),
      { status: isNowLocked ? 429 : 401, headers: JSON_HEADERS }
    );
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Login error' }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};
