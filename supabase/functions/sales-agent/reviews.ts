// Gastenreviews voor voorbeeld- en klantsites (houses.content.reviews en houses.content.reviewScores).
//
// Wat mag (zie README, "Gastenreviews"):
// - Reviews en gastenboek van de EIGEN site van de eigenaar: automatisch overnemen voor de voorbeeldsite.
// - Totaalscore + aantal + link van Booking.com, Airbnb of Google (feit over hun eigen advertentie): ja,
//   maar nooit door platforms te scrapen. De agent haalt die via de officiële Booking.com-connector of de
//   eigenaar vult ze zelf in.
// - Losse reviewteksten van Airbnb/Booking: niet kopiëren (voorwaarden platforms). Later via Channex (officiële API).

export type Review = {
  id: string; name: string; from?: string; date?: string; score?: number; scale?: number;
  text: string; source: string; url?: string; stay?: string; hidden?: boolean; added_by?: string;
};
export type ReviewScore = { source: string; score: number; scale: number; count: number; url?: string };

const PLATFORM_SCORE_SOURCES: Record<string, RegExp> = {
  "Booking.com": /(^|\.)booking\.com$/,
  "Airbnb": /(^|\.)airbnb\.[a-z.]+$/,
  "Google": /(^|\.)(google\.[a-z.]+|goo\.gl|g\.page)$/,
  "Tripadvisor": /(^|\.)tripadvisor\.[a-z.]+$/,
};
// Losse reviewteksten van deze platforms nemen we nooit over.
const NO_TEXT_FROM = /airbnb|booking|vrbo|expedia|tripadvisor|google/i;

const clean = (s: unknown, max: number) =>
  String(s ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'").replace(/\s+/g, " ").trim().slice(0, max);

const num = (v: unknown) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return v === "" || v == null || isNaN(n) ? undefined : n;
};

// 'JJJJ-MM' uit allerlei datumnotaties (ISO, "augustus 2025", "08/2025").
const MND = ["jan", "feb", "m(?:aa|ä|a)?r", "apr", "m(?:ei|ay|ai)", "jun", "jul", "aug", "sep", "o[ck]t", "nov", "de[cz]"];
export function toMonth(s: unknown): string | undefined {
  const t = String(s ?? "").toLowerCase();
  let m = /(\d{4})-(\d{2})/.exec(t);
  if (m) return `${m[1]}-${m[2]}`;
  m = /(\d{1,2})[/.-](\d{4})/.exec(t);
  if (m && +m[1] >= 1 && +m[1] <= 12) return `${m[2]}-${m[1].padStart(2, "0")}`;
  const y = /(20\d{2}|19\d{2})/.exec(t);
  if (y) {
    const i = MND.findIndex((p) => new RegExp(`\\b${p}`).test(t));
    if (i >= 0) return `${y[1]}-${String(i + 1).padStart(2, "0")}`;
    return `${y[1]}-01`;
  }
  return undefined;
}

const rid = () => crypto.randomUUID().slice(0, 8);
const key = (r: { text: string }) => r.text.toLowerCase().replace(/[^a-z0-9à-ÿ]/g, "").slice(0, 80);

// Eén review controleren en netjes maken. Geeft null bij iets onbruikbaars.
export function normalizeReview(r: Record<string, unknown>, fallbackSource: string): Review | null {
  const text = clean(r.text ?? r.reviewBody ?? r.description, 2000);
  if (text.length < 15) return null;
  const source = clean(r.source, 40) || fallbackSource;
  if (NO_TEXT_FROM.test(source) && !/eigen|site|gastenboek/i.test(source)) return null;
  let score = num(r.score), scale = num(r.scale) ?? 10;
  if (score !== undefined) {
    if (![5, 10, 100].includes(scale)) scale = score <= 5 ? 5 : 10;
    if (score < 0 || score > scale) score = undefined;
  }
  return {
    id: clean(r.id, 20) || rid(), name: clean(r.name, 60) || "Gast", from: clean(r.from, 60) || undefined,
    date: toMonth(r.date), score, scale: score !== undefined ? scale : undefined, text, source,
    url: clean(r.url, 300) || undefined, stay: clean(r.stay, 60) || undefined, hidden: false,
    added_by: clean(r.added_by, 30) || "sales-agent",
  };
}

export function normalizeScore(s: Record<string, unknown>): ReviewScore | null {
  const url = clean(s.url, 400);
  let host = "";
  try { host = new URL(url).hostname.toLowerCase(); } catch { return null; }
  const source = Object.keys(PLATFORM_SCORE_SOURCES).find((k) => PLATFORM_SCORE_SOURCES[k].test(host));
  if (!source) return null; // alleen bekende platforms, en altijd met link naar de advertentie zelf
  const score = num(s.score), count = num(s.count);
  let scale = num(s.scale) ?? (source === "Booking.com" ? 10 : 5);
  if (![5, 10].includes(scale)) scale = 10;
  if (!score || score > scale || !count || count < 1) return null;
  return { source, score: Math.round(score * 100) / 100, scale, count: Math.round(count), url };
}

// Reviews uit schema.org-gegevens (JSON-LD) op een eigen site: Review en AggregateRating.
export function reviewsFromJsonLd(html: string, pageUrl: string): Review[] {
  const out: Review[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    const o = n as Record<string, unknown>;
    const type = String(o["@type"] ?? "");
    if (/Review$/.test(type) && (o.reviewBody || o.description)) {
      const rating = (o.reviewRating ?? {}) as Record<string, unknown>;
      const author = o.author as Record<string, unknown> | string | undefined;
      const r = normalizeReview({
        text: o.reviewBody ?? o.description, name: typeof author === "string" ? author : author?.name,
        date: o.datePublished, score: rating.ratingValue, scale: rating.bestRating ?? 5, source: "Eigen site", url: pageUrl,
      }, "Eigen site");
      if (r) out.push(r);
    }
    for (const v of Object.values(o)) if (v && typeof v === "object") walk(v);
  };
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { walk(JSON.parse(m[1].trim())); } catch { /* kapotte JSON-LD overslaan */ }
  }
  return out;
}

// Nieuwe reviews toevoegen aan de bestaande lijst, zonder dubbele (zelfde tekst) en zonder wat de eigenaar verborg te tonen.
export function mergeReviews(existing: Review[], incoming: Review[]): { list: Review[]; added: number } {
  const seen = new Set(existing.map(key));
  const list = [...existing];
  let added = 0;
  for (const r of incoming) {
    const k = key(r);
    if (seen.has(k)) continue;
    seen.add(k); list.push(r); added++;
  }
  return { list: list.slice(0, 200), added };
}

export function mergeScores(existing: ReviewScore[], incoming: ReviewScore[]): ReviewScore[] {
  const by = new Map(existing.map((s) => [s.source, s]));
  for (const s of incoming) by.set(s.source, s);
  return [...by.values()];
}
