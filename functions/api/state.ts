interface Env {
  DB: {
    prepare: (query: string) => {
      bind: (...values: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
        run: () => Promise<{ success: boolean }>;
      };
    };
  };
}

interface PagesContext {
  request: Request;
  env: Env;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export const onRequestGet = async (context: PagesContext): Promise<Response> => {
  try {
    const row = await context.env.DB
      .prepare('SELECT value, updated_at FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string; updated_at: string }>();

    if (!row) {
      return new Response(JSON.stringify({ data: null, updated_at: null }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    return new Response(
      JSON.stringify({
        data: JSON.parse(row.value),
        updated_at: row.updated_at,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database read failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
};

export const onRequestPut = async (context: PagesContext): Promise<Response> => {
  try {
    const body = (await context.request.json()) as { data?: unknown };
    if (!body || !body.data) {
      return new Response(JSON.stringify({ error: 'Missing data payload' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(body.data);

    await context.env.DB
      .prepare(
        `INSERT INTO erp_store (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = excluded.updated_at`
      )
      .bind('main', serialized, updatedAt)
      .run();

    return new Response(JSON.stringify({ ok: true, updated_at: updatedAt }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database write failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
};
