interface KVNamespace {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, opts?: { expirationTtl?: number }) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

interface D1Prepared {
  bind: (...values: unknown[]) => {
    first: <T = unknown>() => Promise<T | null>;
    all: <T = unknown>() => Promise<{ results: T[] }>;
    run: () => Promise<{ success: boolean }>;
  };
}

interface Env {
  DB: { prepare: (q: string) => D1Prepared };
  SCHOOL_ERP_KV?: KVNamespace;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function getISTDateAndTime() {
  const now = new Date();
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const y = dateParts.find(p => p.type === 'year')?.value || '2026';
  const m = dateParts.find(p => p.type === 'month')?.value || '01';
  const d = dateParts.find(p => p.type === 'day')?.value || '01';
  const istDate = `${y}-${m}-${d}`;

  const istTime = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const time24Parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const hh = Number(time24Parts.find(p => p.type === 'hour')?.value || 0);
  const mm = Number(time24Parts.find(p => p.type === 'minute')?.value || 0);
  return { istDate, istTime, currentMinutes: hh * 60 + mm };
}

function parseShiftMinutes(shiftStart?: string): number {
  if (!shiftStart) return 10 * 60 + 30;
  const parts = shiftStart.split(':').map(Number);
  if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 10 * 60 + 30;
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  try {
    const body = (await context.request.json()) as {
      teacher_id: string;
      type: 'IN' | 'OUT';
      lat: number;
      lng: number;
      distance_m: number;
      selfie_base64: string;
      shift_start_time?: string;
    };

    if (!body.teacher_id || !body.type || !body.selfie_base64) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing required punch fields' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const { istDate, istTime, currentMinutes } = getISTDateAndTime();

    // 1. Double-layer D1 duplicate check
    const existing = await context.env.DB
      .prepare('SELECT * FROM attendance WHERE teacher_id = ? AND date = ?')
      .bind(body.teacher_id, istDate)
      .first<Record<string, unknown>>();

    if (body.type === 'IN' && existing && existing.punch_in_time) {
      return new Response(
        JSON.stringify({
          ok: false,
          duplicate: true,
          message: 'आज की Punch-In पहले से दर्ज है (Duplicate Blocked)।',
          record: existing,
        }),
        { status: 409, headers: JSON_HEADERS }
      );
    }

    // 2. Store compressed selfie in Cloudflare KV with 60-day TTL (5184000s)
    const selfieId = `${body.teacher_id}_${istDate}_${body.type}_${Date.now()}`;
    let selfieUrl = `/api/attendance/selfie/${selfieId}`;
    if (context.env.SCHOOL_ERP_KV) {
      await context.env.SCHOOL_ERP_KV.put(`selfie:${selfieId}`, body.selfie_base64, {
        expirationTtl: 60 * 24 * 60 * 60,
      });
    } else {
      selfieUrl = body.selfie_base64;
    }

    // 3. Calculate Late rule (15-min grace period)
    const shiftMin = parseShiftMinutes(body.shift_start_time);
    const lateMinutes = Math.max(0, currentMinutes - (shiftMin + 15));
    const computedStatus = lateMinutes > 0 ? 'LATE' : 'PRESENT';

    const recordId = existing ? String(existing.id) : `ta_${body.teacher_id}_${istDate}`;
    const createdAt = new Date().toISOString();

    if (body.type === 'IN') {
      await context.env.DB
        .prepare(
          `INSERT INTO attendance (
            id, teacher_id, date, punch_in_time, punch_in_lat, punch_in_lng, punch_in_selfie_url,
            status, approval_status, late_minutes, distance_m, leave_type, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?, 'NONE', ?)
          ON CONFLICT(teacher_id, date) DO UPDATE SET
            punch_in_time = excluded.punch_in_time,
            punch_in_lat = excluded.punch_in_lat,
            punch_in_lng = excluded.punch_in_lng,
            punch_in_selfie_url = excluded.punch_in_selfie_url,
            status = excluded.status,
            late_minutes = excluded.late_minutes,
            distance_m = excluded.distance_m`
        )
        .bind(
          recordId,
          body.teacher_id,
          istDate,
          istTime,
          body.lat,
          body.lng,
          selfieUrl,
          computedStatus,
          lateMinutes,
          Math.round(body.distance_m || 0),
          createdAt
        )
        .run();
    } else {
      await context.env.DB
        .prepare(
          `INSERT INTO attendance (
            id, teacher_id, date, punch_out_time, punch_out_lat, punch_out_lng, punch_out_selfie_url,
            status, approval_status, distance_m, leave_type, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PRESENT', 'approved', ?, 'NONE', ?)
          ON CONFLICT(teacher_id, date) DO UPDATE SET
            punch_out_time = excluded.punch_out_time,
            punch_out_lat = excluded.punch_out_lat,
            punch_out_lng = excluded.punch_out_lng,
            punch_out_selfie_url = excluded.punch_out_selfie_url`
        )
        .bind(
          recordId,
          body.teacher_id,
          istDate,
          istTime,
          body.lat,
          body.lng,
          selfieUrl,
          Math.round(body.distance_m || 0),
          createdAt
        )
        .run();
    }

    // 4. D1-First Auto-Merge into erp_store so all dashboards stay in sync
    const savedRow = await context.env.DB
      .prepare('SELECT * FROM attendance WHERE id = ?')
      .bind(recordId)
      .first<Record<string, unknown>>();

    const storeRow = await context.env.DB
      .prepare('SELECT value FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string }>();

    if (storeRow && savedRow) {
      const storeData = JSON.parse(storeRow.value) as { teacherAttendance?: Record<string, unknown>[] };
      const list = Array.isArray(storeData.teacherAttendance) ? storeData.teacherAttendance : [];
      const idx = list.findIndex(
        a => (a.teacher_id === body.teacher_id && a.date === istDate) || a.id === recordId
      );
      if (idx !== -1) {
        list[idx] = savedRow;
      } else {
        list.push(savedRow);
      }
      storeData.teacherAttendance = list;
      await context.env.DB
        .prepare('UPDATE erp_store SET value = ?, updated_at = ? WHERE key = ?')
        .bind(JSON.stringify(storeData), createdAt, 'main')
        .run();
    }

    return new Response(JSON.stringify({ ok: true, record: savedRow, istTime, istDate }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Punch failed';
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
};
