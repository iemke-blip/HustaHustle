// Channex-koppeling: Airbnb, Booking.com (en meer) gesynchroniseerd met Huusta.
//
// Aanroepen vanuit de beheeromgeving/CRM (ingelogd, eigen huis of medewerker), body { actie, house_id }:
//   koppel   huis + eenheden in Channex aanmaken/bijwerken, webhook regelen, daarna alles synchroniseren
//   sync     beschikbaarheid en prijzen (500 dagen vooruit) opnieuw naar Channex sturen
//   kanalen  eenmalige link naar het Channex-scherm waarin de eigenaar Airbnb/Booking koppelt (iframe)
//   ophalen  openstaande boekingen bij Channex ophalen (vangnet als een webhook gemist is)
//   status   is Channex ingesteld, welke kanalen hangen eraan
// Gasteninbox (zie berichten.ts), body { actie, house_id, ... }:
//   inbox            gesprekken en reviews (verversen: true haalt eerst nieuwe op bij Channex)
//   gesprek          { gesprek_id } berichten van één gesprek, markeert als gelezen
//   stuur            { gesprek_id, tekst } antwoord naar de gast via Airbnb/Booking/Expedia
//   review_antwoord  { review_id, tekst } openbaar antwoord op een review
// Van Channex (webhook, header x-huusta-secret): { event, property_id, payload }
// Nachtelijke run (GitHub Actions, header x-huusta-secret): { actie: "nacht" }
// Database (trigger via pg_net, pg_cron elke 5 min, header x-huusta-secret = HUUSTA_INTERN_SECRET): { actie: "wachtrij" }
//
// Secrets: CHANNEX_API_KEY (verplicht), CHANNEX_BASE_URL (leeg = staging). Deploy met --no-verify-jwt.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.49.4";
import { afgeleidGeheim, channexConfig, cx, cxAll, ChannexError } from "./api.ts";
import { beschikbaarheidPerDag, tarievenPerDag, verschil, type PerDag, type Unit } from "./ari.ts";
import {
  beantwoordReview, berichtWebhook, BERICHT_EVENTS, mailMelder, openGesprek, stuurBericht,
  verversGesprekken, verversReviews, zorgVoorBerichtenApp,
} from "./berichten.ts";

const DAGEN = 500; // Channex bewaart standaard 500 dagen vooruit
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const vandaag = () => new Date().toISOString().slice(0, 10);

const LAND: Record<string, [string, string]> = {
  oostenrijk: ["AT", "Europe/Vienna"], frankrijk: ["FR", "Europe/Paris"], spanje: ["ES", "Europe/Madrid"],
  italie: ["IT", "Europe/Rome"], "italië": ["IT", "Europe/Rome"], portugal: ["PT", "Europe/Lisbon"],
  duitsland: ["DE", "Europe/Berlin"], belgie: ["BE", "Europe/Brussels"], "belgië": ["BE", "Europe/Brussels"],
  kroatie: ["HR", "Europe/Zagreb"], "kroatië": ["HR", "Europe/Zagreb"], griekenland: ["GR", "Europe/Athens"],
  zwitserland: ["CH", "Europe/Zurich"], noorwegen: ["NO", "Europe/Oslo"], zweden: ["SE", "Europe/Stockholm"],
  denemarken: ["DK", "Europe/Copenhagen"], hongarije: ["HU", "Europe/Budapest"], "tsjechië": ["CZ", "Europe/Prague"],
  slovenie: ["SI", "Europe/Ljubljana"], "slovenië": ["SI", "Europe/Ljubljana"], polen: ["PL", "Europe/Warsaw"],
  turkije: ["TR", "Europe/Istanbul"], nederland: ["NL", "Europe/Amsterdam"],
};
const TZ_PER_CODE = Object.fromEntries(Object.values(LAND).map(([c, tz]) => [c, tz]));
function land(country?: string | null): { code?: string; tz?: string } {
  const c = (country ?? "").trim();
  if (/^[A-Za-z]{2}$/.test(c)) return { code: c.toUpperCase(), tz: TZ_PER_CODE[c.toUpperCase()] };
  const m = LAND[c.toLowerCase()];
  return m ? { code: m[0], tz: m[1] } : {};
}

type Ctx = { admin: SupabaseClient };

async function log(ctx: Ctx, house_id: string | null, kind: string, ok: boolean, message: string, data?: unknown) {
  await ctx.admin.from("channex_log").insert({ house_id, kind, ok, message, data: data ?? null });
}

async function laadHuis(ctx: Ctx, houseId: string) {
  const { data: house, error } = await ctx.admin.from("houses").select("*").eq("id", houseId).single();
  if (error || !house) throw new Error("Huis niet gevonden");
  let { data: units } = await ctx.admin.from("house_units").select("*").eq("house_id", houseId).order("sort").order("created_at");
  if (!units?.length) {
    // Geen eenheden ingesteld: het hele huis is één eenheid.
    const gasten = Number(house.content?.guests ?? house.sleeps) || 2;
    const { data } = await ctx.admin.from("house_units")
      .insert({ house_id: houseId, title: house.name || "Hele huis", max_guests: gasten, parts: ["huis"] }).select("*");
    units = data ?? [];
  }
  return { house, units: units as (Unit & { title: string; max_guests: number })[] };
}

// ---------------------------------------------------------------------------
// Koppelen: property, room types en rate plans
// ---------------------------------------------------------------------------

async function koppel(ctx: Ctx, houseId: string) {
  const { house, units } = await laadHuis(ctx, houseId);
  const c = house.content ?? {};
  const l = land(house.country);
  const coords = Array.isArray(c.coords) ? c.coords : null;
  const property: Record<string, unknown> = {
    title: house.name || c.name || "Huis zonder naam",
    currency: "EUR",
    property_type: "holiday_home",
    timezone: c.tz || l.tz || "Europe/Amsterdam",
    min_stay_type: "arrival",
    ...(l.code ? { country: l.code } : {}),
    ...(c.place || house.region ? { city: c.place || house.region } : {}),
    ...(house.address ? { address: house.address } : {}),
    ...(coords ? { latitude: Number(coords[0]).toFixed(7), longitude: Number(coords[1]).toFixed(7) } : {}),
    ...(house.slug ? { website: `https://${house.custom_domain || `${house.slug}.huusta.com`}` } : {}),
    content: { description: c.houseP || c.intro || null },
  };

  let pid: string | null = house.channex_property_id;
  if (pid) {
    try { await cx("PUT", `/properties/${pid}`, { property }); } catch (e) {
      if (e instanceof ChannexError && e.status === 404) pid = null; else throw e;
    }
  }
  if (!pid) {
    const r = await cx("POST", "/properties", { property });
    pid = r.data.id as string;
    await ctx.admin.from("houses").update({ channex_property_id: pid }).eq("id", houseId);
  }

  const bestaand = await cxAll(`/room_types?filter[property_id]=${pid}`);
  const bekend = new Set(bestaand.map((r) => r.id));
  for (const u of units) {
    const room_type = {
      property_id: pid, title: u.title, count_of_rooms: 1, room_kind: "room",
      occ_adults: u.max_guests, occ_children: 0, occ_infants: 0, meta: { huusta_unit_id: u.id },
    };
    let rt = u.channex_room_type_id && bekend.has(u.channex_room_type_id) ? u.channex_room_type_id : null;
    if (rt) await cx("PUT", `/room_types/${rt}`, { room_type });
    else rt = (await cx("POST", "/room_types", { room_type })).data.id;

    const basis = Math.round((Number(c.pricing?.base) || 100) * (Number(u.price_pct) || 100) / 100).toFixed(2);
    const rate_plan: Record<string, unknown> = {
      property_id: pid, room_type_id: rt, title: "Standaard", currency: "EUR", sell_mode: "per_room", rate_mode: "manual",
      meal_type: "none", options: [{ occupancy: u.max_guests, is_primary: true, rate: basis }],
    };
    let rp = rt === u.channex_room_type_id ? u.channex_rate_plan_id : null;
    if (rp) {
      try { await cx("PUT", `/rate_plans/${rp}`, { rate_plan }); } catch (e) {
        if (e instanceof ChannexError && e.status === 404) rp = null; else throw e;
      }
    }
    if (!rp) rp = (await cx("POST", "/rate_plans", { rate_plan })).data.id;
    await ctx.admin.from("house_units").update({ channex_room_type_id: rt, channex_rate_plan_id: rp }).eq("id", u.id);
    u.channex_room_type_id = rt; u.channex_rate_plan_id = rp;
  }

  // Room types van eenheden die niet meer bestaan opruimen.
  const inGebruik = new Set(units.map((u) => u.channex_room_type_id));
  for (const r of bestaand) {
    if (inGebruik.has(r.id)) continue;
    try { await cx("DELETE", `/room_types/${r.id}`); } catch (e) {
      await log(ctx, houseId, "koppel", false, `Oude kamer "${r.attributes?.title}" niet verwijderd: ${(e as Error).message}`);
    }
  }

  const webhook = await zorgVoorWebhook();
  const berichtenApp = await zorgVoorBerichtenApp(pid!).catch(async (e) => {
    await log(ctx, houseId, "koppel", false, `Berichten-app niet aangezet: ${(e as Error).message}`);
    return "fout";
  });
  await ctx.admin.from("onboarding_steps").update({ status: "bezig", updated_at: new Date().toISOString() })
    .eq("owner_id", house.owner_id).eq("step", "kanalen").eq("status", "open");
  await log(ctx, houseId, "koppel", true, `Gekoppeld aan Channex (${units.length} eenheden)`, { property_id: pid, webhook, berichtenApp });
  return { property_id: pid, eenheden: units.length, ...(await sync(ctx, houseId, { volledig: true })) };
}

// Eén globale webhook voor alle huizen: Channex meldt boekingen en kanaalwijzigingen aan deze functie.
async function zorgVoorWebhook() {
  const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/channex`;
  const geheim = await afgeleidGeheim(channexConfig().key);
  const webhook = {
    callback_url: url, property_id: null, is_global: true, is_active: true, send_data: true,
    event_mask: ["booking", "booking_unmapped_room", "booking_unmapped_rate", "sync_error", "new_channel", "disconnect_channel", ...BERICHT_EVENTS].join(";"),
    headers: { "x-huusta-secret": geheim }, request_params: {},
  };
  const alle = await cxAll("/webhooks");
  const er = alle.find((w) => w.attributes?.callback_url === url);
  if (er) { await cx("PUT", `/webhooks/${er.id}`, { webhook }); return "bijgewerkt"; }
  await cx("POST", "/webhooks", { webhook });
  return "aangemaakt";
}

// ---------------------------------------------------------------------------
// Synchroniseren: beschikbaarheid en prijzen naar Channex
// ---------------------------------------------------------------------------

type SyncOpties = { alleenBeschikbaarheid?: boolean; volledig?: boolean };

// Stuurt beschikbaarheid en prijzen naar Channex. Standaard alleen wat sinds de vorige keer veranderd is
// (vergeleken met channex_ari); volledig = alles voor 500 dagen (bij koppelen of "Nu bijwerken").
// Per soort hooguit één API-aanroep, ook bij veel eenheden en datums.
async function sync(ctx: Ctx, houseId: string, opties: SyncOpties | boolean = {}) {
  const o: SyncOpties = typeof opties === "boolean" ? { alleenBeschikbaarheid: opties } : opties;
  const { house, units } = await laadHuis(ctx, houseId);
  const pid = house.channex_property_id;
  if (!pid) throw new Error("Dit huis is nog niet aan Channex gekoppeld.");
  const van = vandaag();
  const { data: bookings } = await ctx.admin.from("bookings").select("unit_id, arrival, departure, status")
    .eq("house_id", houseId).neq("status", "geannuleerd").gte("departure", van);
  const { data: vorige } = o.volledig ? { data: [] } : await ctx.admin.from("channex_ari").select("soort, sleutel, waarden").eq("house_id", houseId);
  const oud = (soort: string) => {
    const rijen = (vorige ?? []).filter((r: any) => r.soort === soort);
    return rijen.length ? Object.fromEntries(rijen.map((r: any) => [r.sleutel, r.waarden])) : null;
  };
  const bewaar = async (soort: string, per: PerDag<unknown>) => {
    const rijen = Object.entries(per).map(([sleutel, waarden]) => ({ house_id: houseId, soort, sleutel, waarden, updated_at: new Date().toISOString() }));
    if (rijen.length) await ctx.admin.from("channex_ari").upsert(rijen, { onConflict: "house_id,soort,sleutel" });
  };
  try {
    const avNieuw = beschikbaarheidPerDag(units, bookings ?? [], van, DAGEN);
    const av = verschil(avNieuw, oud("beschikbaarheid"), "room_type_id", (v) => ({ availability: v })).map((v) => ({ property_id: pid, ...v }));
    if (av.length) await cx("POST", "/availability", { values: av });
    await bewaar("beschikbaarheid", avNieuw);
    let rs: unknown[] = [];
    if (!o.alleenBeschikbaarheid) {
      const tNieuw = tarievenPerDag(units, house.content?.pricing ?? {}, van, DAGEN, van);
      rs = verschil(tNieuw, oud("tarief"), "rate_plan_id", (v) => ({ ...v })).map((v) => ({ property_id: pid, ...v }));
      if (rs.length) await cx("POST", "/restrictions", { values: rs });
      await bewaar("tarief", tNieuw);
    }
    await ctx.admin.from("houses").update({ channex_synced_at: new Date().toISOString(), channex_error: null }).eq("id", houseId);
    if (av.length || rs.length || o.volledig) {
      const wat = o.volledig ? "Alles opnieuw verstuurd" : "Wijzigingen verstuurd";
      await log(ctx, houseId, "sync", true, `${wat}: beschikbaarheid ${av.length}, prijzen ${rs.length} periodes`);
    }
    return { beschikbaarheid: av.length, prijzen: rs.length };
  } catch (e) {
    const msg = (e as Error).message;
    await ctx.admin.from("houses").update({ channex_error: msg }).eq("id", houseId);
    await log(ctx, houseId, "sync", false, msg);
    throw e;
  }
}

// Wachtrij (gevuld door databasetriggers): per huis de wijzigingen versturen.
async function wachtrij(ctx: Ctx) {
  const { data: open } = await ctx.admin.from("channex_wachtrij").select("id, house_id, pogingen")
    .is("verwerkt_at", null).lt("pogingen", 10).order("id").limit(200);
  const perHuis = new Map<string, any[]>();
  for (const r of open ?? []) perHuis.set(r.house_id, [...(perHuis.get(r.house_id) ?? []), r]);
  const res: Record<string, unknown> = {};
  for (const [houseId, rijen] of perHuis) {
    const ids = rijen.map((r) => r.id);
    // Claimen, zodat een gelijktijdige aanroep dit huis overslaat.
    const { data: geclaimd } = await ctx.admin.from("channex_wachtrij").update({ verwerkt_at: new Date().toISOString() })
      .in("id", ids).is("verwerkt_at", null).select("id");
    if (!geclaimd?.length) continue;
    try {
      res[houseId] = await sync(ctx, houseId);
    } catch (e) {
      const pogingen = Math.max(...rijen.map((r) => r.pogingen)) + 1;
      await ctx.admin.from("channex_wachtrij").update({ verwerkt_at: null, pogingen, fout: (e as Error).message }).in("id", ids);
      res[houseId] = { fout: (e as Error).message };
    }
  }
  return res;
}

// ---------------------------------------------------------------------------
// Boekingen van Channex verwerken
// ---------------------------------------------------------------------------

const STATUS: Record<string, string> = { new: "nieuw", modified: "gewijzigd", cancelled: "geannuleerd" };

async function verwerkRevisie(ctx: Ctx, rev: any): Promise<string | null> {
  const a = rev.attributes ?? rev;
  const revId = rev.id ?? a.id;
  const { data: house } = await ctx.admin.from("houses").select("id").eq("channex_property_id", a.property_id).maybeSingle();
  if (!house) {
    await log(ctx, null, "boeking", false, `Boeking voor onbekende property ${a.property_id}; niet bevestigd.`, { revision: revId });
    return null;
  }
  const { data: units } = await ctx.admin.from("house_units").select("id, channex_room_type_id").eq("house_id", house.id);
  const status = STATUS[a.status] ?? "gewijzigd";
  const cust = a.customer ?? {};
  const rooms: any[] = a.rooms?.length ? a.rooms : [{}];
  const rows = rooms.map((r, i) => ({
    house_id: house.id,
    unit_id: units?.find((u) => u.channex_room_type_id === r.room_type_id)?.id ?? null,
    source: "channex", status,
    arrival: r.checkin_date ?? a.arrival_date, departure: r.checkout_date ?? a.departure_date,
    adults: r.occupancy?.adults ?? a.occupancy?.adults ?? null,
    children: r.occupancy?.children ?? a.occupancy?.children ?? null,
    infants: r.occupancy?.infants ?? a.occupancy?.infants ?? null,
    amount: rooms.length > 1 ? (r.amount ?? null) : (a.amount ?? r.amount ?? null),
    currency: a.currency ?? null, ota_name: a.ota_name ?? null, ota_code: a.ota_reservation_code ?? null,
    guest_name: [cust.name, cust.surname].filter(Boolean).join(" ") || null,
    guest_email: cust.mail ?? null, guest_phone: cust.phone ?? null, guest_country: cust.country ?? null,
    notes: a.notes ?? null, channex_booking_id: a.booking_id, channex_revision_id: revId, room_idx: i,
    raw: a, updated_at: new Date().toISOString(),
  }));
  const { error } = await ctx.admin.from("bookings").upsert(rows, { onConflict: "channex_booking_id,room_idx" });
  if (error) throw new Error(`Boeking opslaan mislukt: ${error.message}`);
  // Kamers die bij een wijziging zijn vervallen.
  await ctx.admin.from("bookings").update({ status: "geannuleerd" })
    .eq("channex_booking_id", a.booking_id).gte("room_idx", rows.length);
  // Pas bevestigen (ack) na opslaan: daarna haalt Channex de gastgegevens weg.
  await cx("POST", `/booking_revisions/${revId}/ack`);
  await log(ctx, house.id, "boeking", true,
    `${a.ota_name ?? "Boeking"} ${status}: ${rows[0].arrival} t/m ${rows[0].departure}${rows[0].unit_id ? "" : " (eenheid onbekend: hele huis geblokkeerd)"}`,
    { booking_id: a.booking_id, revision_id: revId });
  return house.id;
}

// Openstaande (niet bevestigde) boekingen van alle huizen ophalen.
async function ophalen(ctx: Ctx) {
  const huizen = new Set<string>();
  let n = 0;
  for (let ronde = 0; ronde < 20; ronde++) {
    const r = await cx("GET", "/booking_revisions/feed?pagination[limit]=100");
    const lijst = r.data ?? [];
    if (!lijst.length) break;
    for (const rev of lijst) { const h = await verwerkRevisie(ctx, rev); if (h) huizen.add(h); n++; }
    if (lijst.length < 100) break;
  }
  // Combinaties (bijv. "boven samen") gaan dicht als een deel geboekt is: beschikbaarheid opnieuw sturen.
  for (const h of huizen) await sync(ctx, h, true).catch(() => {});
  return { verwerkt: n, huizen: huizen.size };
}

async function webhook(ctx: Ctx, body: any) {
  const ev = body.event as string;
  if (BERICHT_EVENTS.includes(ev)) return berichtWebhook(ctx, body, deps.melden(ctx));
  if (ev === "booking" || ev?.startsWith("booking_new") || ev === "booking_modification" || ev === "booking_cancellation") {
    const revId = body.payload?.revision_id;
    if (!revId) return ophalen(ctx);
    let r;
    try { r = await cx("GET", `/booking_revisions/${revId}`); } catch (e) {
      if (e instanceof ChannexError && e.status === 404) return ophalen(ctx); // nog niet zichtbaar: via de feed
      throw e;
    }
    const h = await verwerkRevisie(ctx, r.data);
    if (h) await sync(ctx, h, true).catch(() => {});
    return { ok: true };
  }
  const { data: house } = await ctx.admin.from("houses").select("id, owner_id").eq("channex_property_id", body.property_id ?? "").maybeSingle();
  if (ev === "new_channel" && house) {
    await ctx.admin.from("onboarding_steps").update({ status: "klaar", done_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("owner_id", house.owner_id).eq("step", "kanalen").neq("status", "klaar");
  }
  const fout = ["booking_unmapped_room", "booking_unmapped_rate", "sync_error", "disconnect_channel"].includes(ev);
  await log(ctx, house?.id ?? null, "webhook", !fout, `Channex meldt: ${ev}`, body.payload ?? null);
  return { ok: true };
}

// ---------------------------------------------------------------------------

// Te vervangen in tests (zie test.ts): de databaseclients.
export const deps = {
  admin: (): SupabaseClient => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!),
  melden: (ctx: Ctx) => mailMelder(ctx),
  user: (req: Request): SupabaseClient => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  }),
};

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);
  const ctx: Ctx = { admin: deps.admin() };
  const cfg = channexConfig();

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Ongeldige aanvraag" }, 400); }

  // Channex (webhook) of de nachtelijke run: herkenbaar aan het gedeelde geheim.
  const geheim = req.headers.get("x-huusta-secret");
  if (geheim !== null) {
    // Channex en de nachtrun gebruiken het afgeleide geheim; de database (pg_net/pg_cron) het interne.
    const intern = Deno.env.get("HUUSTA_INTERN_SECRET");
    const geldig = (cfg.key && geheim === await afgeleidGeheim(cfg.key)) || (!!intern && geheim === intern);
    if (!geldig) return json({ error: "Geen toegang" }, 401);
    if (!cfg.key) return json({ error: "Channex is nog niet ingesteld" }, 503);
    try {
      if (body.actie === "wachtrij") return json(await wachtrij(ctx));
      if (body.actie === "nacht") {
        const res: Record<string, unknown> = { boekingen: await ophalen(ctx) };
        const { data: huizen } = await ctx.admin.from("houses").select("id, name").not("channex_property_id", "is", null);
        for (const h of huizen ?? []) {
          res[h.name ?? h.id] = await sync(ctx, h.id).catch((e) => ({ fout: (e as Error).message }));
          // Vangnet voor gemiste webhooks: reviews bijwerken (stil als de berichten-app er niet is).
          const { data: hp } = await ctx.admin.from("houses").select("channex_property_id").eq("id", h.id).single();
          await verversReviews(ctx, h.id, hp!.channex_property_id).catch(() => {});
        }
        return json(res);
      }
      return json(await webhook(ctx, body));
    } catch (e) {
      console.error(e);
      await log(ctx, null, "webhook", false, (e as Error).message, body).catch(() => {});
      return json({ error: (e as Error).message }, 500); // Channex probeert het later opnieuw
    }
  }

  // Ingelogde eigenaar of medewerker.
  const userClient = deps.user(req);
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "Niet ingelogd" }, 401);
  // RLS: alleen het eigen huis, of alles voor medewerkers.
  const { data: house } = await userClient.from("houses").select("id, channex_property_id").eq("id", body.house_id ?? "").maybeSingle();
  if (!house) return json({ error: "Huis niet gevonden" }, 404);

  if (body.actie === "status") {
    let kanalen: unknown[] = [];
    if (cfg.key && house.channex_property_id) {
      try {
        const r = await cx("GET", `/channels?filter[property_id]=${house.channex_property_id}`);
        kanalen = (r.data ?? []).map((k: any) => ({ naam: k.attributes?.title, kanaal: k.attributes?.channel, actief: k.attributes?.is_active }));
      } catch { /* niet erg: dan tonen we geen kanalen */ }
    }
    return json({ ingesteld: !!cfg.key, test: cfg.staging, kanalen });
  }
  if (!cfg.key) return json({ error: "Channex is nog niet ingesteld. Huusta regelt dit." }, 503);

  try {
    switch (body.actie) {
      case "koppel": return json(await koppel(ctx, house.id));
      case "sync": return json(await sync(ctx, house.id, { volledig: true }));
      case "ophalen": return json(await ophalen(ctx));
      case "kanalen": {
        if (!house.channex_property_id) return json({ error: "Koppel het huis eerst aan Channex." }, 400);
        const r = await cx("POST", "/auth/one_time_token", {
          one_time_token: { property_id: house.channex_property_id, username: user.email ?? user.id },
        });
        const q = new URLSearchParams({
          oauth_session_key: r.data.token, app_mode: "headless", redirect_to: "/channels",
          property_id: house.channex_property_id, channels: "ABB,BDC,VRB,GHA", lng: "en",
        });
        return json({ url: `${cfg.server}/auth/exchange?${q}` });
      }
      case "inbox": {
        if (!house.channex_property_id) return json({ gesprekken: [], reviews: [], gekoppeld: false });
        const fouten: string[] = [];
        if (body.verversen) {
          const pid = house.channex_property_id;
          const beide = () => Promise.all([verversGesprekken(ctx, house.id, pid), verversReviews(ctx, house.id, pid)]);
          await beide().catch(async (e) => {
            // 403 = berichten-app staat nog niet aan voor dit huis: aanzetten en opnieuw proberen.
            if (e instanceof ChannexError && e.status === 403) { await zorgVoorBerichtenApp(pid); return beide(); }
            throw e;
          }).catch((e) => fouten.push((e as Error).message));
        }
        const { data: gesprekken } = await ctx.admin.from("gast_gesprekken").select("*").eq("house_id", house.id)
          .order("laatste_at", { ascending: false, nullsFirst: false }).limit(200);
        const { data: reviews } = await ctx.admin.from("platform_reviews").select("*").eq("house_id", house.id)
          .order("ontvangen_at", { ascending: false, nullsFirst: false }).limit(200);
        return json({ gekoppeld: true, gesprekken: gesprekken ?? [], reviews: reviews ?? [], fouten });
      }
      case "gesprek": return json(await openGesprek(ctx, house.id, body.gesprek_id ?? ""));
      case "stuur": return json(await stuurBericht(ctx, house.id, body.gesprek_id ?? "", body.tekst, user.id));
      case "review_antwoord": return json(await beantwoordReview(ctx, house.id, body.review_id ?? "", body.tekst));
      default: return json({ error: "Onbekende actie" }, 400);
    }
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, e instanceof ChannexError && e.status < 500 ? 422 : 502);
  }
}

if (!Deno.env.get("HUUSTA_TEST")) Deno.serve(handler);
