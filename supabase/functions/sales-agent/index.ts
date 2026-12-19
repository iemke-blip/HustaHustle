// Sales Manager-agent: server-kant voor de dagelijkse run.
// Alleen aan te roepen met de agent-sleutel (header x-agent-token). De sleutel staat in
// Supabase Vault (sales_agent_token) en wordt gecontroleerd via rpc agent_token_ok.
// Acties:
//   zoek   {query, page}           Serper-zoekopdracht, zelfde filters als het CRM-zoekscherm (zoek-leads)
//   pagina {url}                   eigen site van een eigenaar ophalen: titel, tekst, foto's, interne links
//   foto   {house_id, key, url, caption?}  foto van de eigen site in bucket huisfotos zetten voor de voorbeeldsite
//   reviews {house_id, url?, reviews?, scores?}  gastenreviews bij het huis zetten (houses.content.reviews / reviewScores):
//          url = pagina van de eigen site: reviews uit schema.org (JSON-LD) worden vanzelf overgenomen;
//          reviews = [{name, from, date, score, scale, text, source, stay}] die de agent zelf van de eigen site las (gastenboek);
//          scores = [{score, scale, count, url}] totaalscore van Booking.com/Airbnb/Google, alleen met link naar de advertentie.
//   omgeving {house_id, overschrijf?, velden?}  eten (food), omgeving (places) en vrije omgevingsfoto's (areaPics) bij het huis zetten,
//          met echte adressen uit OpenStreetMap en foto's van Wikimedia Commons. Alleen lege velden, tenzij overschrijf=true.
//          Eén Overpass-verzoek (met reserveservers), meestal 5 tot 30 seconden.
// Platforms (Airbnb, Booking, Marktplaats e.d.) worden geweigerd: geen scraping, alleen eigen sites.
// Enige uitzondering: foto (zie daar) voor advertentiefoto's van Marktplaats-leads (akkoord Iemke 5 dec).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { zoekFotos, zoekLigging, zoekOmgeving } from "./omgeving.ts";
import { mergeReviews, mergeScores, normalizeReview, normalizeScore, reviewsFromJsonLd, type Review, type ReviewScore } from "./reviews.ts";

const SKIP_DOMAINS = [
  "airbnb.", "booking.com", "vrbo.", "expedia.", "tripadvisor.", "holidu.", "hometogo.",
  "e-domizil.", "fewo-direkt.", "interhome.", "novasol.", "belvilla.", "natuurhuisje.",
  "huisjetehuur.", "marktplaats.", "facebook.", "instagram.", "youtube.", "pinterest.",
  "wikipedia.", "google.", "trivago.", "kayak.", "hotels.com", "agoda.", "tui.", "landal.",
  "roompot.", "center-parcs.", "vakantieparken.", "micazu.", "casamundo.", "atraveo.",
  "bungalow.net", "vakantiehuizen.nl", "linkedin.", "x.com", "twitter.", "tiktok.",
];
const PHOTO_KEYS = ["hero", "living", "kitchen", "bedroom", "terrace", "extra", "owner", "detail", "sfeer1", "sfeer2", "sfeer3"];
const UA = "Mozilla/5.0 (compatible; HuustaPreview/1.0; +https://huusta.com)";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function domainOf(link: string): string | null {
  try {
    return new URL(link).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}
const isPlatform = (d: string) => SKIP_DOMAINS.some((s) => d.includes(s));

function publicHttpUrl(u: string): URL | null {
  try {
    const url = new URL(u);
    if (!/^https?:$/.test(url.protocol)) return null;
    const h = url.hostname;
    if (h === "localhost" || /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h.endsWith(".internal")) return null;
    return url;
  } catch {
    return null;
  }
}

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function zoek(body: { query?: string; page?: number }) {
  const key = Deno.env.get("SERPER_API_KEY");
  if (!key) return json({ error: "SERPER_API_KEY ontbreekt" }, 500);
  const query = (body.query ?? "").trim();
  if (query.length < 3 || query.length > 200) return json({ error: "Zoekopdracht te kort of te lang" }, 400);
  const page = Math.min(Math.max(Number(body.page) || 1, 1), 5);
  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: { "X-API-KEY": key, "Content-Type": "application/json" },
    body: JSON.stringify({ q: query, gl: "nl", hl: "nl", num: 20, page }),
  });
  if (!res.ok) return json({ error: `Serper gaf fout ${res.status}: ${(await res.text()).slice(0, 200)}` }, 502);
  const serp = await res.json();

  const seen = new Set<string>();
  const results: Array<{ title: string; link: string; domain: string; snippet: string }> = [];
  let skipped = 0;
  for (const r of serp.organic ?? []) {
    const domain = domainOf(r.link);
    if (!domain) continue;
    if (isPlatform(domain)) { skipped++; continue; }
    if (seen.has(domain)) continue;
    seen.add(domain);
    results.push({ title: r.title ?? domain, link: r.link, domain, snippet: r.snippet ?? "" });
  }
  const sb = db();
  const domains = results.map((r) => r.domain);
  const agSet = new Set<string>();
  const existing = new Set<string>();
  const blocked = new Set<string>();
  if (domains.length) {
    const { data: ag } = await sb.from("rental_agencies").select("domain").in("domain", domains);
    for (const a of ag ?? []) agSet.add(a.domain);
    const { data: houses } = await sb.from("houses").select("existing_site_url").or(domains.map((d) => `existing_site_url.ilike."%${d}%"`).join(","));
    for (const h of houses ?? []) { const d = domainOf(h.existing_site_url ?? ""); if (d) existing.add(d); }
    const { data: sup } = await sb.from("suppression_list").select("site_url").or(domains.map((d) => `site_url.ilike."%${d}%"`).join(","));
    for (const s of sup ?? []) { const d = domainOf(s.site_url ?? ""); if (d) blocked.add(d); }
  }
  // Alleen nieuwe kandidaten teruggeven: geen verhuurpartij, niet al in het CRM, niet geblokkeerd.
  const fresh = results.filter((r) => !agSet.has(r.domain) && !existing.has(r.domain) && !blocked.has(r.domain));
  return json({
    query, page, skipped_platforms: skipped,
    skipped_known: results.length - fresh.length,
    credits: serp.credits ?? null,
    results: fresh,
  });
}

// Google Maps-plaatsen via Serper (geen scraping van Google Maps zelf). Voor leadroute 5 (E2):
// vakantiehuizen per gebied, met of zonder website.
async function kaart(body: { query?: string; page?: number }) {
  const key = Deno.env.get("SERPER_API_KEY");
  if (!key) return json({ error: "SERPER_API_KEY ontbreekt" }, 500);
  const query = (body.query ?? "").trim();
  if (query.length < 3 || query.length > 200) return json({ error: "Zoekopdracht te kort of te lang" }, 400);
  const page = Math.min(Math.max(Number(body.page) || 1, 1), 5);
  const res = await fetch("https://google.serper.dev/places", {
    method: "POST",
    headers: { "X-API-KEY": key, "Content-Type": "application/json" },
    body: JSON.stringify({ q: query, gl: "nl", hl: "nl", page }),
  });
  if (!res.ok) return json({ error: `Serper gaf fout ${res.status}: ${(await res.text()).slice(0, 200)}` }, 502);
  const serp = await res.json();
  const places = (serp.places ?? []).map((p: Record<string, unknown>) => ({
    title: p.title ?? "", address: p.address ?? "", category: p.category ?? "",
    phone: p.phoneNumber ?? null, website: p.website ?? null,
    rating: p.rating ?? null, reviews: p.ratingCount ?? null, cid: p.cid ?? null,
  }));
  return json({ query, page, credits: serp.credits ?? null, places });
}

async function pagina(body: { url?: string }) {
  const url = publicHttpUrl(body.url ?? "");
  if (!url) return json({ error: "Ongeldige url" }, 400);
  const domain = url.hostname.replace(/^www\./, "").toLowerCase();
  if (isPlatform(domain)) return json({ error: "Platformen worden niet opgehaald (geen scraping)" }, 403);
  const res = await fetch(url, { headers: { "User-Agent": UA, "Accept": "text/html" }, redirect: "follow" });
  if (!res.ok) return json({ error: `Site gaf ${res.status}` }, 502);
  const html = (await res.text()).slice(0, 1_500_000);
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  const meta = html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)/i)?.[1] ?? "";
  const abs = (u: string) => { try { return new URL(u.replace(/&amp;/g, "&"), res.url).href; } catch { return null; } };
  const imgs = new Set<string>();
  for (const m of html.matchAll(/<img[^>]+?(?:data-src|src)=["']([^"']+)["']/gi)) { const a = abs(m[1]); if (a && !a.startsWith("data:")) imgs.add(a); }
  for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) {
    const last = m[1].split(",").map((s) => s.trim().split(/\s+/)[0]).pop();
    const a = last && abs(last); if (a) imgs.add(a);
  }
  for (const m of html.matchAll(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/gi)) { const a = abs(m[1]); if (a) imgs.add(a); }
  const links = new Set<string>();
  for (const m of html.matchAll(/<a[^>]+href=["']([^"'#]+)["']/gi)) {
    const a = abs(m[1]);
    if (a && domainOf(a) === domainOf(res.url) && !/\.(jpe?g|png|webp|gif|pdf)$/i.test(a)) links.add(a.split("#")[0]);
  }
  const emails = [...new Set([...html.matchAll(/mailto:([^"'?\s>\\]+)/gi)].map((m) => decodeURIComponent(m[1]).toLowerCase()))];
  const text = html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|h\d|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&euro;/g, "€")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim()
    .slice(0, 20000);
  return json({
    url: res.url, title, description: meta, text,
    images: [...imgs].filter((i) => !/logo|icon|sprite|flag|avatar|\.svg/i.test(i)).slice(0, 60),
    links: [...links].slice(0, 40),
    emails,
  });
}

async function foto(body: { house_id?: string; key?: string; url?: string; caption?: string }) {
  const { house_id, key } = body;
  if (!house_id || !/^[0-9a-f-]{36}$/.test(house_id)) return json({ error: "house_id ontbreekt" }, 400);
  if (!key || !PHOTO_KEYS.includes(key)) return json({ error: `key moet een van ${PHOTO_KEYS.join(", ")} zijn` }, 400);
  const url = publicHttpUrl(body.url ?? "");
  if (!url) return json({ error: "Ongeldige url" }, 400);
  // Uitzondering (akkoord Iemke 5 dec): foto's uit de Marktplaats-advertentie van de eigenaar zelf,
  // alleen voor de privé-voorbeeldsite van een lead met bron Marktplaats. Andere platforms blijven dicht.
  const mpFoto = url.hostname === "images.marktplaats.com" && /^\/api\/v1\/hz-mp-pro-listing\/images\/[0-9a-f-]{36}$/.test(url.pathname);
  if (isPlatform(url.hostname.toLowerCase()) && !mpFoto) return json({ error: "Foto's van platformen worden niet gebruikt" }, 403);
  const sb = db();
  const { data: house, error: hErr } = await sb.from("houses").select("id, photos, existing_site_url, owner_id").eq("id", house_id).single();
  if (hErr || !house) return json({ error: "Huis niet gevonden" }, 404);
  if (mpFoto) {
    const { data: owner } = await sb.from("owners").select("source, listing_platform").eq("id", house.owner_id).single();
    if (!owner || (owner.source !== "marktplaats" && owner.listing_platform !== "marktplaats")) {
      return json({ error: "Marktplaats-foto's alleen voor leads van Marktplaats" }, 403);
    }
  }
  const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
  if (!res.ok) return json({ error: `Foto gaf ${res.status}` }, 502);
  const type = res.headers.get("content-type") ?? "";
  if (!/^image\/(jpeg|png|webp)/.test(type)) return json({ error: `Geen bruikbare foto (${type})` }, 415);
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.length > 8_000_000) return json({ error: "Foto te groot" }, 413);
  if (buf.length < 15_000) return json({ error: "Foto te klein voor de site" }, 422);
  const path = `${house_id}/img/${key}.jpg`;
  const { error: upErr } = await sb.storage.from("huisfotos").upload(path, buf, { upsert: true, contentType: type, cacheControl: "60" });
  if (upErr) return json({ error: upErr.message }, 500);
  const photos = (Array.isArray(house.photos) ? house.photos : []).filter((p: { key: string }) => p.key !== key);
  photos.push({ key, v: Date.now(), caption: body.caption ?? "", bron: url.href });
  const order = (k: string) => PHOTO_KEYS.indexOf(k);
  photos.sort((a: { key: string }, b: { key: string }) => order(a.key) - order(b.key));
  await sb.from("houses").update({ photos, updated_at: new Date().toISOString() }).eq("id", house_id);
  return json({ ok: true, path, bytes: buf.length });
}

async function reviews(body: { house_id?: string; url?: string; reviews?: unknown[]; scores?: unknown[] }) {
  const { house_id } = body;
  if (!house_id || !/^[0-9a-f-]{36}$/.test(house_id)) return json({ error: "house_id ontbreekt" }, 400);
  const sb = db();
  const { data: house, error: hErr } = await sb.from("houses").select("id, content").eq("id", house_id).single();
  if (hErr || !house) return json({ error: "Huis niet gevonden" }, 404);
  const incoming: Review[] = [];
  const skipped: string[] = [];
  if (body.url) {
    const url = publicHttpUrl(body.url);
    if (!url) return json({ error: "Ongeldige url" }, 400);
    if (isPlatform(url.hostname.replace(/^www\./, "").toLowerCase())) {
      return json({ error: "Reviews van platformen (Airbnb, Booking e.d.) worden niet overgenomen; geef alleen de totaalscore met link mee via scores" }, 403);
    }
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept": "text/html" }, redirect: "follow" });
    if (!res.ok) return json({ error: `Site gaf ${res.status}` }, 502);
    incoming.push(...reviewsFromJsonLd((await res.text()).slice(0, 1_500_000), res.url));
  }
  for (const r of body.reviews ?? []) {
    const n = r && typeof r === "object" ? normalizeReview(r as Record<string, unknown>, "Eigen site") : null;
    if (n) incoming.push(n); else skipped.push(String((r as { text?: string })?.text ?? "").slice(0, 40));
  }
  const scores: ReviewScore[] = [];
  for (const s of body.scores ?? []) {
    const n = s && typeof s === "object" ? normalizeScore(s as Record<string, unknown>) : null;
    if (n) scores.push(n); else skipped.push("score: " + JSON.stringify(s).slice(0, 60));
  }
  // Laatste stand lezen en alleen de reviewvelden bijwerken (de eigenaar kan tegelijk in mijn.huusta.com werken).
  const content = (house.content ?? {}) as Record<string, unknown>;
  const merged = mergeReviews((content.reviews as Review[]) ?? [], incoming);
  const reviewScores = mergeScores((content.reviewScores as ReviewScore[]) ?? [], scores);
  const { error } = await sb.rpc("house_reviews_set", { p_house: house_id, p_reviews: merged.list, p_scores: reviewScores });
  if (error) return json({ error: error.message }, 500);
  return json({ ok: true, added: merged.added, total: merged.list.length, scores: reviewScores, skipped });
}

async function omgeving(body: { house_id?: string; overschrijf?: boolean; velden?: string[] }) {
  const { house_id } = body;
  if (!house_id || !/^[0-9a-f-]{36}$/.test(house_id)) return json({ error: "house_id ontbreekt" }, 400);
  const sb = db();
  const { data: house, error: hErr } = await sb.from("houses").select("id, content, region, country").eq("id", house_id).single();
  if (hErr || !house) return json({ error: "Huis niet gevonden" }, 404);
  const c = (house.content ?? {}) as Record<string, unknown>;
  let coords = Array.isArray(c.coords) && c.coords.length === 2 ? (c.coords as number[]).map(Number) : null;
  const patch: Record<string, unknown> = {};
  if (!coords) {
    // Ligging opzoeken op plaats, regio en land.
    const q = [c.place, house.region, house.country].filter(Boolean).join(", ");
    if (!q) return json({ error: "Geen coördinaten en geen plaats bekend" }, 400);
    const hit = await zoekLigging(q);
    if (!hit) return json({ error: "Plaats niet gevonden: " + q }, 404);
    coords = hit;
    patch.coords = coords;
  }
  // velden: alleen deze onderdelen (opnieuw) doen, bijv. ["areaPics"] om alleen de foto's te vervangen. Met overschrijf.
  const alleen = Array.isArray(body.velden) && body.velden.length ? body.velden : null;
  const leeg = (k: string) => (!alleen || alleen.includes(k)) && (body.overschrijf || !Array.isArray(c[k]) || !(c[k] as unknown[]).length);
  const res: Record<string, unknown> = {};
  let plaatsen: string[] = [String(c.place || ""), String(house.region || "")];
  if (leeg("food") || leeg("places")) {
    const o = await zoekOmgeving(coords[0], coords[1]);
    plaatsen = plaatsen.concat(o.plaatsen);
    if (leeg("food") && o.food.length) patch.food = o.food;
    if (leeg("places") && o.places.length) patch.places = o.places;
    res.food = o.food.reduce((t, g) => t + (g[2] as unknown[]).length, 0);
    res.places = o.places.length;
    if (o.fouten.length) res.fouten = o.fouten;
  }
  if (leeg("areaPics")) {
    try {
      const f = await zoekFotos(coords[0], coords[1], 4, fetch, plaatsen);
      if (f.length || body.overschrijf) patch.areaPics = f; // bij overschrijven: liever geen foto's dan foute
      res.areaPics = f.length;
    } catch (e) { res.areaPics = "mislukt: " + String(e).slice(0, 80); }
  }
  if (Object.keys(patch).length) {
    patch.omgevingBron = { datum: new Date().toISOString().slice(0, 10), bron: "OpenStreetMap (Overpass), Wikimedia Commons" };
    const { error } = await sb.rpc("house_content_merge", { p_house: house_id, p_patch: patch });
    if (error) return json({ error: error.message }, 500);
  }
  return json({ ok: true, bijgewerkt: Object.keys(patch), ...res });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);
  const got = req.headers.get("x-agent-token") ?? "";
  if (got.length !== 64) return json({ error: "Geen toegang" }, 403);
  const { data: ok } = await db().rpc("agent_token_ok", { p_token: got });
  if (ok !== true) return json({ error: "Geen toegang" }, 403);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Ongeldige aanvraag" }, 400); }
  try {
    switch (body.action) {
      case "zoek": return await zoek(body as never);
      case "kaart": return await kaart(body as never);
      case "pagina": return await pagina(body as never);
      case "foto": return await foto(body as never);
      case "reviews": return await reviews(body as never);
      case "omgeving": return await omgeving(body as never);
      default: return json({ error: "Onbekende actie (zoek, kaart, pagina, foto, reviews, omgeving)" }, 400);
    }
  } catch (e) {
    return json({ error: String(e).slice(0, 300) }, 500);
  }
});
