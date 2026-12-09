interface Env {
  SCHOOL_ERP_KV?: {
    get: (key: string) => Promise<string | null>;
  };
}

export const onRequestGet = async (context: {
  params: { id?: string };
  env: Env;
}): Promise<Response> => {
  const id = context.params.id;
  if (!id || !context.env.SCHOOL_ERP_KV) {
    return new Response('Selfie not found', { status: 404 });
  }

  const dataUrl = await context.env.SCHOOL_ERP_KV.get(`selfie:${id}`);
  if (!dataUrl) {
    return new Response('Selfie expired (60-day retention) or not found', { status: 404 });
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!match) {
    return new Response(dataUrl, {
      status: 200,
      headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'public, max-age=86400' },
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
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
