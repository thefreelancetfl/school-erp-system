import { getAuthUser, AuthEnv } from '../_auth';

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

interface Env extends AuthEnv {
  DB: { prepare: (q: string) => D1Prepared };
  SCHOOL_ERP_KV?: KVNamespace;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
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
    const authUser = await getAuthUser(context.request, context.env);
    if (!authUser) {
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized: Login required' }), {
        status: 401,
        headers: JSON_HEADERS,
      });
    }

    const body = (await context.request.json()) as {
      teacher_id: string;
      type: 'IN' | 'OUT';
      lat: number;
      lng: number;
      accuracy?: number;
      distance_m: number;
      selfie_base64: string;
    };

    if (authUser.id !== body.teacher_id && authUser.role !== 'ADMIN') {
      return new Response(JSON.stringify({ ok: false, error: 'Forbidden: Cannot punch for another user' }), {
        status: 403,
        headers: JSON_HEADERS,
      });
    }

    if (!body.teacher_id || !body.type || !body.selfie_base64 || typeof body.lat !== 'number' || typeof body.lng !== 'number') {
      return new Response(JSON.stringify({ ok: false, error: 'Missing required punch fields' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    // Server-side GPS Geofence + Server-side shift_start_time from D1 (fail closed if missing)
    const settingsRow = await context.env.DB
      .prepare('SELECT value FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string }>();

    if (!settingsRow) {
      return new Response(JSON.stringify({ ok: false, error: 'School GPS settings unavailable on server' }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }

    const storeParsed = JSON.parse(settingsRow.value) as {
      settings?: { latitude?: number; longitude?: number; geofence_radius_m?: number };
      teachersProfile?: Record<string, { shift_start_time?: string }>;
    };
    const sLat = storeParsed.settings?.latitude;
    const sLng = storeParsed.settings?.longitude;
    const sRad = storeParsed.settings?.geofence_radius_m || 100;
    if (typeof sLat !== 'number' || typeof sLng !== 'number') {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid school GPS coordinates' }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }

    const accuracyBuffer = Math.min(50, Math.max(0, Math.round(body.accuracy || 25)));
    const serverDistance = haversineMeters(body.lat, body.lng, sLat, sLng);
    if (serverDistance > sRad + accuracyBuffer) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: `GPS Geofence Blocked (Server): आप स्कूल परिसर से ${serverDistance}m दूर हैं (अधिकतम अनुमति: ${sRad + accuracyBuffer}m)।`,
        }),
        { status: 403, headers: JSON_HEADERS }
      );
    }
    body.distance_m = serverDistance;
    const serverShiftStart = storeParsed.teachersProfile?.[body.teacher_id]?.shift_start_time || '08:30';

    const { istDate, istTime, currentMinutes } = getISTDateAndTime();

    // 1. Double-layer D1 duplicate & Punch-OUT prerequisite checks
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

    if (body.type === 'OUT' && (!existing || !existing.punch_in_time)) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Punch-OUT से पहले आज की Punch-IN दर्ज होना अनिवार्य है।',
        }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    if (body.type === 'OUT' && existing && existing.punch_out_time) {
      return new Response(
        JSON.stringify({
          ok: false,
          duplicate: true,
          message: 'आज की Punch-OUT पहले से दर्ज है (Duplicate Blocked)।',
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

    // 3. Calculate Late rule (15-min grace period) strictly from server D1 profile
    const shiftMin = parseShiftMinutes(serverShiftStart);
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
