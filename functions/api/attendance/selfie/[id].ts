import { getAuthUser, AuthEnv } from '../../_auth';

interface Env extends AuthEnv {
  DB: {
    prepare: (q: string) => {
      bind: (...v: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
      };
    };
  };
  SCHOOL_ERP_KV?: {
    get: (key: string) => Promise<string | null>;
  };
}

export const onRequestGet = async (context: {
  request: Request;
  params: { id?: string };
  env: Env;
}): Promise<Response> => {
  const authUser = await getAuthUser(context.request, context.env);
  if (!authUser) {
    return new Response('Unauthorized', { status: 401 });
  }

  const id = context.params.id;
  if (!id) {
    return new Response('Missing selfie id', { status: 400 });
  }

  // Selfie ID format: <teacher_id>_<date>_<IN|OUT>_<ts>
  const ownerTeacherId = id.split('_').slice(0, 2).join('_');
  const isOwner = authUser.id === ownerTeacherId || id.startsWith(`${authUser.id}_`);
  if (authUser.role !== 'ADMIN' && authUser.role !== 'ACCOUNTANT' && !isOwner) {
    return new Response('Forbidden', { status: 403 });
  }

  let dataUrl: string | null = null;
  if (context.env.SCHOOL_ERP_KV) {
    dataUrl = await context.env.SCHOOL_ERP_KV.get(`selfie:${id}`);
  }

  // Fallback to D1 if KV missed
  if (!dataUrl) {
    const row = await context.env.DB
      .prepare('SELECT punch_in_selfie_url, punch_out_selfie_url FROM attendance WHERE punch_in_selfie_url LIKE ? OR punch_out_selfie_url LIKE ?')
      .bind(`%${id}%`, `%${id}%`)
      .first<{ punch_in_selfie_url?: string; punch_out_selfie_url?: string }>();
    const candidate = row?.punch_in_selfie_url?.startsWith('data:image')
      ? row.punch_in_selfie_url
      : row?.punch_out_selfie_url?.startsWith('data:image')
      ? row.punch_out_selfie_url
      : null;
    dataUrl = candidate;
  }

  if (!dataUrl) {
    return new Response('Selfie expired (60-day retention) or not found', { status: 404 });
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!match) {
    return new Response(dataUrl, {
      status: 200,
      headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'private, max-age=3600' },
    });
  }

  const mime = match[1];
  const binaryStr = atob(match[2]);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }

  return new Response(bytes, {
    status: 200,
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'private, max-age=3600',
    },
  });
};
