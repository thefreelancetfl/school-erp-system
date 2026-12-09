import { buildClearAuthCookie } from '../_auth';

export const onRequestPost = async (): Promise<Response> => {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': buildClearAuthCookie(),
      'Cache-Control': 'no-store',
    },
  });
};
