// Leadgenerator: zoekt via Serper (Google-resultaten) naar eigenaren met een eigen
// verhuursite. Alleen voor ingelogde medewerkers. De Serper-sleutel staat als
// Supabase-secret SERPER_API_KEY en komt nooit in de browser.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Portals en platforms: geen eigen site van een eigenaar, en scrapen/benaderen via
// hun systeem is niet toegestaan.
const SKIP_DOMAINS = [
  "airbnb.", "booking.com", "vrbo.", "expedia.", "tripadvisor.", "holidu.", "hometogo.",
  "e-domizil.", "fewo-direkt.", "interhome.", "novasol.", "belvilla.", "natuurhuisje.",
  "huisjetehuur.", "marktplaats.", "facebook.", "instagram.", "youtube.", "pinterest.",
  "wikipedia.", "google.", "trivago.", "kayak.", "hotels.com", "agoda.", "tui.", "landal.",
  "roompot.", "center-parcs.", "vakantieparken.", "micazu.", "casamundo.", "atraveo.",
  "bungalow.net", "vakantiehuizen.nl", "linkedin.", "x.com", "twitter.", "tiktok.",
];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

function domainOf(link: string): string | null {
  try {
    return new URL(link).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: staff, error: staffErr } = await supabase.rpc("is_staff");
  if (staffErr || staff !== true) return json({ error: "Geen toegang" }, 403);

  const key = Deno.env.get("SERPER_API_KEY");
  if (!key) return json({ error: "SERPER_API_KEY ontbreekt in Supabase (Edge Functions, Secrets)." }, 500);

  let body: { query?: string; page?: number };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Ongeldige aanvraag" }, 400);
  }
  const query = (body.query ?? "").trim();
  if (query.length < 3 || query.length > 200) return json({ error: "Zoekopdracht te kort of te lang" }, 400);
  const page = Math.min(Math.max(Number(body.page) || 1, 1), 5);

  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: { "X-API-KEY": key, "Content-Type": "application/json" },
    body: JSON.stringify({ q: query, gl: "nl", hl: "nl", num: 20, page }),
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 200);
    return json({ error: `Serper gaf fout ${res.status}: ${detail}` }, 502);
  }
  const serp = await res.json();

  const seen = new Set<string>();
  const results: Array<{ title: string; link: string; domain: string; snippet: string }> = [];
  let skipped = 0;
  for (const r of serp.organic ?? []) {
    const domain = domainOf(r.link);
    if (!domain) continue;
    if (SKIP_DOMAINS.some((d) => domain.includes(d))) {
      skipped++;
      continue;
    }
    if (seen.has(domain)) continue;
    seen.add(domain);
    results.push({ title: r.title ?? domain, link: r.link, domain, snippet: r.snippet ?? "" });
  }

  // Domeinen die als verhuurpartij zijn opgeslagen tonen we niet meer als lead.
  let agencies = 0;
  if (results.length) {
    const { data: ag } = await supabase.from("rental_agencies").select("domain").in("domain", results.map((r) => r.domain));
    const agSet = new Set((ag ?? []).map((a) => a.domain));
    agencies = results.filter((r) => agSet.has(r.domain)).length;
    for (let i = results.length - 1; i >= 0; i--) if (agSet.has(results[i].domain)) results.splice(i, 1);
  }

  // Markeer wat al in het CRM staat of geblokkeerd is (op domein).
  const existing: Record<string, string> = {};
  const blocked = new Set<string>();
  if (results.length) {
    const ors = results.map((r) => `existing_site_url.ilike."%${r.domain}%"`).join(",");
    const { data: houses } = await supabase.from("houses").select("owner_id, existing_site_url").or(ors);
    for (const h of houses ?? []) {
      const d = domainOf(h.existing_site_url ?? "");
      if (d) existing[d] = h.owner_id;
    }
    const sors = results.map((r) => `site_url.ilike."%${r.domain}%"`).join(",");
    const { data: sup } = await supabase.from("suppression_list").select("site_url").or(sors);
    for (const s of sup ?? []) {
      const d = domainOf(s.site_url ?? "");
      if (d) blocked.add(d);
    }
  }

  return json({
    query,
    page,
    skipped,
    agencies,
    credits: serp.credits ?? null,
    results: results.map((r) => ({
      ...r,
      existing_owner_id: existing[r.domain] ?? null,
      blocked: blocked.has(r.domain),
    })),
  });
});
