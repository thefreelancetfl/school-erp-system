import { getAuthUser, AuthEnv } from '../_auth';

interface Env extends AuthEnv {
  DB: {
    prepare: (q: string) => {
      bind: (...v: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
        run: () => Promise<{ success: boolean }>;
      };
    };
  };
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  try {
    const authUser = await getAuthUser(context.request, context.env);
    if (!authUser) {
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (authUser.role !== 'ADMIN') {
      return new Response(JSON.stringify({ ok: false, error: 'Forbidden: Admin only' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const body = (await context.request.json()) as {
      attendance_id: string;
      approval_status: 'approved' | 'rejected';
    };
    if (!body.attendance_id || !body.approval_status) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await context.env.DB
      .prepare('UPDATE attendance SET approval_status = ? WHERE id = ?')
      .bind(body.approval_status, body.attendance_id)
      .run();

    const storeRow = await context.env.DB
      .prepare('SELECT value FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string }>();

    if (storeRow) {
      const storeData = JSON.parse(storeRow.value) as { teacherAttendance?: Record<string, unknown>[] };
      const list = Array.isArray(storeData.teacherAttendance) ? storeData.teacherAttendance : [];
      const idx = list.findIndex(a => a.id === body.attendance_id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], approval_status: body.approval_status };
        storeData.teacherAttendance = list;
        await context.env.DB
          .prepare('UPDATE erp_store SET value = ?, updated_at = ? WHERE key = ?')
          .bind(JSON.stringify(storeData), new Date().toISOString(), 'main')
          .run();
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Review failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
