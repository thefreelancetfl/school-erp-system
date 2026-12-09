interface KVNamespace {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, opts?: { expirationTtl?: number }) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

interface Env {
  DB: {
    prepare: (q: string) => {
      bind: (...v: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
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

    const lockKey = `lock:${cleanUser}`;
    let lockState: { attempts: number; lockedUntil: number } = { attempts: 0, lockedUntil: 0 };

    if (context.env.SCHOOL_ERP_KV) {
      const raw = await context.env.SCHOOL_ERP_KV.get(lockKey);
      if (raw) {
        lockState = JSON.parse(raw);
      }
      if (lockState.lockedUntil && Date.now() < lockState.lockedUntil) {
        const minsLeft = Math.ceil((lockState.lockedUntil - Date.now()) / 60000);
        return new Response(
          JSON.stringify({
            ok: false,
            locked: true,
            error: `सुरक्षा लॉक: लगातार 5 गलत पासवर्ड के कारण खाता ${minsLeft} मिनट के लिए लॉक है।`,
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
      ? (JSON.parse(storeRow.value) as { users?: Array<{ id: string; username: string; password_hash: string; is_active: number }> })
      : null;

    const matched = storeData?.users?.find(
      u => u.username.toLowerCase() === cleanUser && u.password_hash === cleanPass && u.is_active === 1
    );

    if (matched) {
      if (context.env.SCHOOL_ERP_KV) {
        await context.env.SCHOOL_ERP_KV.delete(lockKey);
      }
      return new Response(JSON.stringify({ ok: true, user: matched }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    // Increment failed attempt counter; lock for 15 minutes on 5th failure
    const nextAttempts = (lockState.attempts || 0) + 1;
    const isNowLocked = nextAttempts >= 5;
    const nextState = {
      attempts: nextAttempts,
      lockedUntil: isNowLocked ? Date.now() + 15 * 60 * 1000 : 0,
    };

    if (context.env.SCHOOL_ERP_KV) {
      await context.env.SCHOOL_ERP_KV.put(lockKey, JSON.stringify(nextState), {
        expirationTtl: 15 * 60,
      });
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
