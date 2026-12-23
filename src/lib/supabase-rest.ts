const DEFAULT_SUPABASE_URL = "https://bsbfbfebhhneauzlteyo.supabase.co";

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL).replace(
    /\/+$/,
    ""
  );
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  return {
    url,
    secretKey,
    enabled: Boolean(url && secretKey),
  };
}

export function isSupabaseEnabled(): boolean {
  return getSupabaseConfig().enabled;
}

export async function supabaseRest<T>(
  pathWithQuery: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const { url, secretKey, enabled } = getSupabaseConfig();
  if (!enabled) {
    return { ok: false, status: 0, data: null };
  }

  const headers: Record<string, string> = {
    apikey: secretKey,
    Accept: "application/json",
  };

  // Legacy JWT service_role keys need Authorization: Bearer; new sb_secret_ keys must ONLY use apikey
  if (!secretKey.startsWith("sb_")) {
    headers["Authorization"] = `Bearer ${secretKey}`;
  }

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.prefer) {
    headers["Prefer"] = options.prefer;
  }

  try {
    const response = await fetch(`${url}/rest/v1/${pathWithQuery}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    if (!response.ok) {
      return { ok: false, status: response.status, data: null };
    }

    if (response.status === 204) {
      return { ok: true, status: 204, data: null };
    }

    const text = await response.text();
    if (!text) {
      return { ok: true, status: response.status, data: null };
    }

    return {
      ok: true,
      status: response.status,
      data: JSON.parse(text) as T,
    };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}
