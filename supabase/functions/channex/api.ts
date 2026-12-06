// Kleine client voor de Channex API v1 (https://docs.channex.io).
// Standaard de testomgeving (staging); voor echt gebruik zet je CHANNEX_BASE_URL op https://app.channex.io/api/v1.

export class ChannexError extends Error {
  constructor(public status: number, public body: unknown, msg: string) { super(msg); }
}

export function channexConfig() {
  const key = Deno.env.get("CHANNEX_API_KEY") ?? "";
  const base = (Deno.env.get("CHANNEX_BASE_URL") || "https://staging.channex.io/api/v1").replace(/\/$/, "");
  return { key, base, server: base.replace(/\/api\/v1$/, ""), staging: base.includes("staging") };
}

// Geheim voor de webhook en de nachtelijke run, afgeleid van de API-sleutel: geen extra instelling nodig.
export async function afgeleidGeheim(key: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`huusta-channex:${key}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function cx<T = any>(method: string, path: string, body?: unknown): Promise<T> {
  const { key, base } = channexConfig();
  if (!key) throw new ChannexError(503, null, "Channex is nog niet ingesteld (CHANNEX_API_KEY ontbreekt).");
  for (let poging = 0; ; poging++) {
    const res = await fetch(base + path, {
      method,
      headers: { "user-api-key": key, "Content-Type": "application/json", Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    // Rate limit (bijv. max 10 ARI-updates per minuut per property): even wachten en opnieuw.
    if (res.status === 429 && poging < 3) { await new Promise((r) => setTimeout(r, 7000 * (poging + 1))); continue; }
    if (!res.ok) {
      const e = data?.errors;
      const detail = e?.details ? ` ${JSON.stringify(e.details)}` : "";
      throw new ChannexError(res.status, data, `Channex ${method} ${path}: ${e?.title ?? res.status}${detail}`);
    }
    return data as T;
  }
}

// Alle pagina's van een lijst ophalen (max 100 per pagina).
export async function cxAll(path: string): Promise<any[]> {
  const out: any[] = [];
  for (let page = 1; page < 50; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const r = await cx("GET", `${path}${sep}pagination[page]=${page}&pagination[limit]=100`);
    out.push(...(r.data ?? []));
    if (!r.meta || out.length >= (r.meta.total ?? 0) || !(r.data ?? []).length) break;
  }
  return out;
}
