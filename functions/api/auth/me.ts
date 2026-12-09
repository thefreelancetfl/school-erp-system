import { getAuthUser, AuthEnv } from '../_auth';

interface Env extends AuthEnv {
  DB: {
    prepare: (q: string) => {
      bind: (...v: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
      };
    };
  };
}

export const onRequestGet = async (context: { request: Request; env: Env }): Promise<Response> => {
  const authUser = await getAuthUser(context.request, context.env);
  if (!authUser) {
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const row = await context.env.DB
    .prepare('SELECT value FROM erp_store WHERE key = ?')
    .bind('main')
    .first<{ value: string }>();

  const store = row ? (JSON.parse(row.value) as { users?: Array<Record<string, unknown>> }) : null;
  const matched = store?.users?.find(u => u.id === authUser.id && u.is_active === 1);
  if (!matched) {
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const { password_hash: _stripped, ...safeUser } = matched;
  return new Response(JSON.stringify({ authenticated: true, user: safeUser }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
