// iCal-agendakoppeling (Basis-pakket): Airbnb, Booking.com en Vrbo/Expedia zonder channel manager.
//
//   GET  /functions/v1/ical/<token>.ics[?zonder=airbnb]   exportagenda van één eenheid (openbaar, de token is het geheim)
//   POST { actie: "links", house_id }                     exportlinks per eenheid (ingelogd, eigen huis)
//   POST { actie: "ophalen", house_id }                    importagenda's van dit huis nu ophalen (ingelogd)
//   POST { actie: "ophalen" } + x-huusta-secret            alle importagenda's (pg_cron, elk kwartier)
//
// Export: alle boekingen en blokkades die de eenheid bezetten, als "Bezet" zonder gastgegevens.
// Import: blokken van het platform worden bookings met source 'ical'; verdwenen blokken worden geannuleerd.
// Secrets: HUUSTA_INTERN_SECRET (gezet door scripts/supabase-deploy.sh). Deploy met --no-verify-jwt.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.49.4";
import { leesIcs, plusDag, schrijfIcs, type Blok } from "./ics.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const vandaag = () => new Date().toISOString().slice(0, 10);
export const slug = (p: string) => p.toLowerCase().replace(/[^a-z]/g, "").replace(/com$/, "");

export const deps = {
  admin: (): SupabaseClient => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!),
  user: (req: Request): SupabaseClient => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  }),
  fetch: (url: string, init?: RequestInit) => fetch(url, init),
};

type Unit = { id: string; title: string; parts: string[]; active: boolean; ical_token: string };
type Booking = { id: string; unit_id: string | null; arrival: string; departure: string; source: string; ical_feed_id: string | null };

// Bezet een boeking deze eenheid? Zonder (bekende) eenheid bezet hij het hele huis.
export function bezet(unit: Unit, units: Unit[], b: Booking) {
  const bu = units.find((u) => u.id === b.unit_id);
  if (!bu) return true;
  return bu.parts.some((p) => unit.parts.includes(p));
}

export async function exporteer(admin: SupabaseClient, token: string, zonder: string | null) {
  const { data: unit } = await admin.from("house_units").select("id, house_id, title, parts, active, ical_token").eq("ical_token", token).maybeSingle();
  if (!unit) return null;
  const [{ data: units }, { data: bookings }, { data: feeds }, { data: house }] = await Promise.all([
    admin.from("house_units").select("id, title, parts, active, ical_token").eq("house_id", unit.house_id),
    admin.from("bookings").select("id, unit_id, arrival, departure, source, ical_feed_id").eq("house_id", unit.house_id)
      .neq("status", "geannuleerd").gte("departure", plusDag(vandaag(), -60)),
    admin.from("ical_feeds").select("id, platform").eq("house_id", unit.house_id),
    admin.from("houses").select("name").eq("id", unit.house_id).single(),
  ]);
  // Blokken die van hetzelfde platform komen niet terugsturen (dat platform kent ze al).
  const eigen = new Set((feeds ?? []).filter((f) => zonder && slug(f.platform) === slug(zonder)).map((f) => f.id));
  const blokken: Blok[] = (bookings ?? [])
    .filter((b) => !(b.source === "ical" && eigen.has(b.ical_feed_id)))
    .filter((b) => bezet(unit as Unit, (units ?? []) as Unit[], b as Booking))
    .map((b) => ({ uid: `${b.id}@huusta.com`, van: b.arrival, tot: b.departure, titel: "Bezet" }));
  if (!unit.active) blokken.push({ uid: `dicht-${unit.id}@huusta.com`, van: vandaag(), tot: plusDag(vandaag(), 730), titel: "Niet te boeken" });
  return schrijfIcs(`${house?.name ?? "Huusta"} - ${unit.title}`, blokken);
}

// Eén importagenda ophalen en verwerken.
export async function haalFeed(admin: SupabaseClient, feed: any) {
  const nu = new Date().toISOString();
  try {
    if (!/^https:\/\//i.test(feed.url)) throw new Error("De link moet met https:// beginnen.");
    const host = new URL(feed.url).hostname;
    if (/^[\d.]+$|^\[|localhost|\.local$|\.internal$/i.test(host)) throw new Error("Ongeldige link.");
    const res = await deps.fetch(feed.url, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "Huusta-agenda/1.0" } });
    if (!res.ok) throw new Error(`Het platform gaf ${res.status}. Klopt de link nog?`);
    const tekst = await res.text();
    if (tekst.length > 3_000_000) throw new Error("Agenda te groot.");
    if (!tekst.includes("BEGIN:VCALENDAR")) throw new Error("Dit is geen agenda-link (.ics).");
    const blokken = leesIcs(tekst).filter((b) => b.tot >= vandaag() && !b.uid.endsWith("@huusta.com"));

    const { data: bestaand } = await admin.from("bookings").select("id, ical_uid, arrival, departure, status, unit_id")
      .eq("ical_feed_id", feed.id);
    const perUid = new Map((bestaand ?? []).map((b) => [b.ical_uid, b]));
    const nieuw: Record<string, unknown>[] = [];
    for (const b of blokken) {
      const er = perUid.get(b.uid);
      if (er && er.arrival === b.van && er.departure === b.tot && er.status !== "geannuleerd" && er.unit_id === (feed.unit_id ?? null)) continue;
      const rij = { house_id: feed.house_id, unit_id: feed.unit_id ?? null, source: "ical", status: er ? "gewijzigd" : "nieuw",
        arrival: b.van, departure: b.tot, ota_name: feed.platform, notes: b.titel || null, updated_at: nu };
      if (er) await admin.from("bookings").update(rij).eq("id", er.id);
      else nieuw.push({ ...rij, ical_feed_id: feed.id, ical_uid: b.uid });
    }
    if (nieuw.length) {
      const { error } = await admin.from("bookings").insert(nieuw);
      if (error) throw new Error(`Opslaan mislukt: ${error.message}`);
    }
    // Niet meer in de agenda (en nog niet voorbij): geannuleerd.
    const uids = new Set(blokken.map((b) => b.uid));
    const weg = (bestaand ?? []).filter((b) => !uids.has(b.ical_uid) && b.status !== "geannuleerd" && b.departure >= vandaag()).map((b) => b.id);
    if (weg.length) await admin.from("bookings").update({ status: "geannuleerd", updated_at: nu }).in("id", weg);
    await admin.from("ical_feeds").update({ opgehaald_at: nu, fout: null, aantal: blokken.length }).eq("id", feed.id);
    return { feed: feed.id, blokken: blokken.length, nieuw: nieuw.length, geannuleerd: weg.length };
  } catch (e) {
    const fout = e instanceof DOMException && e.name === "TimeoutError" ? "Het platform reageerde niet op tijd." : (e as Error).message;
    await admin.from("ical_feeds").update({ opgehaald_at: nu, fout }).eq("id", feed.id);
    return { feed: feed.id, fout };
  }
}

async function haalAlles(admin: SupabaseClient, houseId?: string) {
  let q = admin.from("ical_feeds").select("*").eq("actief", true);
  if (houseId) q = q.eq("house_id", houseId);
  const { data: feeds } = await q;
  const uit = [];
  for (const f of feeds ?? []) uit.push(await haalFeed(admin, f));
  return { feeds: uit };
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  const admin = deps.admin();

  if (req.method === "GET") {
    const m = url.pathname.match(/([a-f0-9]{32})(\.ics)?$/i);
    if (!m) return new Response("Niet gevonden", { status: 404 });
    const ics = await exporteer(admin, m[1].toLowerCase(), url.searchParams.get("zonder"));
    if (!ics) return new Response("Niet gevonden", { status: 404 });
    return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" } });
  }
  if (req.method !== "POST") return json({ error: "Niet toegestaan" }, 405);

  let body: any = {};
  try { body = await req.json(); } catch { /* leeg */ }

  const geheim = req.headers.get("x-huusta-secret");
  if (geheim !== null) {
    const intern = Deno.env.get("HUUSTA_INTERN_SECRET");
    if (!intern || geheim !== intern) return json({ error: "Geen toegang" }, 401);
    if (body.actie === "ophalen") return json(await haalAlles(admin));
    return json({ error: "Onbekende actie" }, 400);
  }

  const userClient = deps.user(req);
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "Niet ingelogd" }, 401);
  const { data: house } = await userClient.from("houses").select("id, name, sleeps, content").eq("id", body.house_id ?? "").maybeSingle();
  if (!house) return json({ error: "Huis niet gevonden" }, 404);

  if (body.actie === "links") {
    let { data: units } = await admin.from("house_units").select("id, title, ical_token").eq("house_id", house.id).order("sort");
    if (!units?.length) {
      const gasten = Number(house.content?.guests ?? house.sleeps) || 2;
      const { data } = await admin.from("house_units")
        .insert({ house_id: house.id, title: house.name || "Hele huis", max_guests: gasten, parts: ["huis"] }).select("id, title, ical_token");
      units = data ?? [];
    }
    const basis = `${Deno.env.get("SUPABASE_URL")}/functions/v1/ical`;
    return json({ eenheden: units.map((u) => ({ id: u.id, title: u.title, url: `${basis}/${u.ical_token}.ics` })) });
  }
  if (body.actie === "ophalen") return json(await haalAlles(admin, house.id));
  return json({ error: "Onbekende actie" }, 400);
}

if (!Deno.env.get("HUUSTA_TEST")) Deno.serve(handler);
