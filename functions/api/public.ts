interface Env {
  DB: {
    prepare: (q: string) => {
      bind: (...v: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
      };
    };
  };
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export const onRequestGet = async (context: { env: Env }): Promise<Response> => {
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

    const full = JSON.parse(row.value) as {
      settings?: Record<string, unknown>;
      instagramPosts?: unknown[];
      homeworkNotices?: Array<{ type?: string }>;
    };

    // Public-safe subset only (no users, passwords, phones, fees, attendance, or salaries)
    const safeSettings = full.settings
      ? {
          id: full.settings.id,
          name: full.settings.name,
          affiliation_no: full.settings.affiliation_no,
          address: full.settings.address,
          phone: full.settings.phone,
          whatsapp_number: full.settings.whatsapp_number,
          email: full.settings.email,
          website: full.settings.website,
          logo_url: full.settings.logo_url,
          latitude: full.settings.latitude,
          longitude: full.settings.longitude,
          geofence_radius_m: full.settings.geofence_radius_m,
          active_session_id: full.settings.active_session_id,
          id_card_orientation: full.settings.id_card_orientation,
        }
      : null;

    const publicNotices = Array.isArray(full.homeworkNotices)
      ? full.homeworkNotices.filter(n => n.type === 'NOTICE')
      : [];

    return new Response(
      JSON.stringify({
        data: {
          settings: safeSettings,
          instagramPosts: full.instagramPosts || [],
          homeworkNotices: publicNotices,
        },
        updated_at: row.updated_at,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Public fetch failed' }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};
