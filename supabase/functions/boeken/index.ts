// Gasten boeken en betalen op de eigen site van de eigenaar.
// Openbaar uitgerold (--no-verify-jwt): gasten zijn niet ingelogd en de betaaldienst roept de webhook aan.
// Veiligheid: de prijs wordt altijd hier berekend; een boeking is alleen te zien met de geheime token;
// uit een webhook gebruiken we alleen het nummer en halen de betaling zelf op bij Stripe; eigenaarsacties controleren de ingelogde gebruiker.
//
// Gast:      {actie:"prijs"|"boek", slug, ...}   {actie:"status"|"betaal", token}
// Stripe:    POST event (webhook voor gekoppelde accounts, aangemaakt door scripts/supabase-deploy.sh)
// Eigenaar:  {actie:"betaalaccount"|"betaalaccount_maken"|"betaalaccount_scherm"|"ontvangen"|"annuleer", house_id, ...}
// Dagelijks: {actie:"dag"} met x-huusta-secret = sha256("huusta-boeken:" + RESEND_API_KEY) (.github/workflows/boeken-dag.yml)
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { DienstFout, ingesteld, leesAccount, leesSessie, maakAccount, maakSessie, openbareSleutel, schermSessie, stopSessie, stortTerug } from "./stripe.ts";
import { eigenaarmail, type EigenaarSoort, gastmail, type Gegevens, html, type Soort, taal } from "./mails.ts";
import { BoekFout, offerte, plusDagen, vandaagNL } from "./reken.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
const SUPA = Deno.env.get("SUPABASE_URL")!;
const FN_URL = Deno.env.get("BOEKEN_WEBHOOK_URL") ?? `${SUPA}/functions/v1/boeken`;
const db = createClient(SUPA, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const cent = (n: number) => Math.round(n * 100) / 100;
const schoon = (v: unknown, max: number, regels = false) =>
  // deno-lint-ignore no-control-regex
  String(v ?? "").replace(regels ? /[\u0000-\u0009\u000b-\u001f]/g : /[\u0000-\u001f]/g, " ").trim().slice(0, max);
class Fout extends Error { constructor(msg: string, public status = 400) { super(msg); } }
const ok = <T>(r: { data: T; error: Any }): NonNullable<T> => { if (r.error) throw new Error(r.error.message); return r.data as NonNullable<T>; };

// ---- Boeking met alles erbij ----
async function laad(filter: { id?: string; token?: string }) {
  const q = db.from("bookings").select("*, houses(id, name, slug, owner_id, owners(id, name, email, customer_user_id, is_test)), house_units(title)").eq("source", "site");
  const b = ok(await (filter.id ? q.eq("id", filter.id) : q.eq("token", filter.token!)).maybeSingle()) as Any;
  if (!b) return null;
  const [inst, bet] = await Promise.all([
    db.from("boek_instellingen").select("*").eq("house_id", b.house_id).maybeSingle(),
    db.from("gast_betalingen").select("*").eq("booking_id", b.id).order("created_at"),
  ]);
  return { b, inst: ok(inst) as Any, betalingen: ok(bet) as Any[], huis: b.houses, eigenaar: b.houses.owners };
}
type Boeking = NonNullable<Awaited<ReturnType<typeof laad>>>;
const betaaldVan = (x: Boeking) => cent(x.betalingen.filter((p) => p.status === "betaald").reduce((s, p) => s + Number(p.bedrag) - Number(p.terugbetaald), 0));
// Wat er nu betaald moet worden: eerst de aanbetaling, daarna de rest.
function nuTeBetalen(x: Boeking) {
  const betaald = betaaldVan(x), totaal = Number(x.b.amount), aan = Number(x.b.aanbetaling);
  if (x.b.betaalstatus === "terugbetaald" || betaald >= totaal - 0.004) return { bedrag: 0, soort: "rest" };
  if (betaald < aan - 0.004) return { bedrag: cent(aan - betaald), soort: aan >= totaal ? "volledig" : "aanbetaling" };
  return { bedrag: cent(totaal - betaald), soort: "rest" };
}
const siteUrl = (slug: string) => Deno.env.get("SITE_URL")?.replace("{slug}", slug) ?? `https://${slug}.huusta.com/`;
const linkVan = (x: Boeking) => `${siteUrl(x.huis.slug)}#boeking=${x.b.token}`;
// Naam van de eenheid, alleen als die iets toevoegt aan de naam van het huis.
const deelVan = (x: Boeking): string | null => (x.b.house_units?.title && x.b.house_units.title !== x.huis.name ? x.b.house_units.title : null);
const gegevens = (x: Boeking): Gegevens => ({
  huis: x.huis.name ?? "het huis", b: x.b, unit: deelVan(x), inst: x.inst, link: linkVan(x),
  betaald: betaaldVan(x), nu: nuTeBetalen(x).bedrag, eigenaar: x.inst?.iban_naam && x.b.betaalwijze === "overboeking" ? null : x.eigenaar?.name ?? null,
});

// ---- Mail ----
async function resend(m: Record<string, unknown>) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) throw new Error("RESEND_API_KEY ontbreekt");
  const res = await fetch((Deno.env.get("RESEND_API_BASE") ?? "https://api.resend.com") + "/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(m),
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Resend ${res.status}: ${d.message ?? ""}`);
  return d.id as string;
}
async function eigenaarAdres(x: Boeking) {
  if (x.inst?.contact_email) return x.inst.contact_email as string;
  if (x.eigenaar?.customer_user_id) {
    const { data } = await db.auth.admin.getUserById(x.eigenaar.customer_user_id).catch(() => ({ data: null as Any }));
    if (data?.user?.email) return data.user.email as string;
  }
  return (x.eigenaar?.email ?? null) as string | null;
}
// Hooguit één keer per soort: eerst de rij claimen (uniek), dan versturen. Mislukt het, dan de claim weg
// zodat de dagelijkse run het opnieuw probeert. Een mailfout mag een boeking of betaling nooit laten mislukken.
async function verstuur(x: Boeking, soort: Soort | EigenaarSoort, extra: { terug?: number } = {}) {
  try {
    const eig = soort.startsWith("eigenaar_");
    const eigenaar = await eigenaarAdres(x);
    const aan = eig ? eigenaar : (x.b.guest_email as string);
    if (!aan) return false;
    const { data: claim, error } = await db.from("gast_mails").insert({ booking_id: x.b.id, soort, aan }).select("id").single();
    if (error) { if (error.code !== "23505") console.error("Mail vastleggen mislukt", soort, error.message); return false; }
    try {
      const g = gegevens(x), l = eig ? "nl" : taal(x.b.lang);
      const m = eig ? eigenaarmail(soort as EigenaarSoort, g) : gastmail(soort as Soort, g, extra);
      const huis = g.huis.replace(/["<>\r\n,;:@\\]/g, " ").trim();
      const voet = eig ? "Je krijgt deze mail omdat je online boeken via Huusta gebruikt."
        : { nl: `Verstuurd namens ${g.huis} via Huusta.`, en: `Sent on behalf of ${g.huis} via Huusta.`, de: `Gesendet im Namen von ${g.huis} über Huusta.` }[l];
      const id = await resend({
        from: eig ? "Huusta <hallo@huusta.com>" : `"${huis}" <hallo@huusta.com>`,
        to: [aan], ...(eig ? (x.b.guest_email ? { reply_to: x.b.guest_email } : {}) : eigenaar ? { reply_to: eigenaar } : {}),
        ...(soort === "eigenaar_conflict" ? { cc: ["hallo@huusta.com"] } : {}),
        subject: (x.b.is_test ? "[TEST] " : "") + m.onderwerp, text: m.tekst + "\n\n--\n" + voet, html: html(eig ? "Huusta" : g.huis, m.tekst, l, voet),
      });
      await db.from("gast_mails").update({ provider_id: id }).eq("id", claim.id);
      return true;
    } catch (e) {
      await db.from("gast_mails").delete().eq("id", claim.id);
      throw e;
    }
  } catch (e) {
    console.error("Mail niet verstuurd", soort, (e as Error).message);
    return false;
  }
}
// Aankomstinformatie: alleen als alles betaald is, vanaf X dagen voor aankomst.
async function aankomstmail(x: Boeking, vandaag: string) {
  if (x.b.betaalstatus !== "betaald" || x.b.status === "geannuleerd" || x.b.hold_until || x.b.departure <= vandaag) return false;
  if (plusDagen(x.b.arrival, -x.inst.aankomst_dagen) > vandaag) return false;
  const a = x.inst.aankomst ?? {};
  if (!x.inst.adres && !a.nl && !a.en && !a.de) { await verstuur(x, "eigenaar_aankomst_leeg"); return false; }
  return verstuur(x, "aankomst");
}

// ---- Betaling verwerken. Mag altijd opnieuw draaien: alles hieronder is herhaalbaar. ----
async function verwerk(bookingId: string) {
  let x = (await laad({ id: bookingId }))!;
  const bruto = cent(x.betalingen.filter((p) => p.status === "betaald").reduce((s, p) => s + Number(p.bedrag), 0));
  if (!bruto) return x;
  const netto = betaaldVan(x), totaal = Number(x.b.amount);
  const stand = netto <= 0.004 ? "terugbetaald" : netto >= totaal - 0.004 ? "betaald" : bruto >= Number(x.b.aanbetaling) - 0.004 ? "aanbetaald" : "open";
  if (stand !== x.b.betaalstatus) ok(await db.from("bookings").update({ betaalstatus: stand, updated_at: new Date().toISOString() }).eq("id", bookingId).select("id"));
  if (stand === "terugbetaald" || stand === "open") return (await laad({ id: bookingId }))!;
  if (x.b.hold_until && !x.b.conflict) ok(await db.rpc("siteboeking_bevestigen", { p_id: bookingId }));
  x = (await laad({ id: bookingId }))!;
  if (x.b.conflict) { await verstuur(x, "eigenaar_conflict"); await verstuur(x, "conflict"); return x; }
  if (x.b.status === "geannuleerd") return x;
  await verstuur(x, "bevestiging");
  if (x.b.betaalwijze === "online") await verstuur(x, "eigenaar_nieuw");
  if (stand === "betaald" && Number(x.b.aanbetaling) < totaal) { await verstuur(x, "rest_ontvangen"); await verstuur(x, "eigenaar_rest"); }
  if (netto > totaal + 0.004) await verstuur(x, "eigenaar_dubbel");
  await aankomstmail(x, vandaagNL());
  return x;
}
async function koppeling(ownerId: string, test: boolean) {
  const k = ok(await db.from("betaal_koppelingen").select("*").eq("owner_id", ownerId).eq("is_test", test).maybeSingle()) as Any;
  if (!k) throw new Fout("dicht", 409);
  return k;
}
async function bijwerken(p: Any, x: Boeking) {
  const k = await koppeling(x.huis.owner_id, x.b.is_test);
  const s = await leesSessie(x.b.is_test, k.account_id, p.sessie_id);
  if (s.stand === "betaald") {
    ok(await db.from("gast_betalingen").update({
      status: "betaald", betaling_id: s.betaling_id, betaald_at: p.betaald_at ?? s.betaald_at ?? new Date().toISOString(), terugbetaald: Math.max(Number(p.terugbetaald), s.terugbetaald),
    }).eq("id", p.id).select("id"));
    await verwerk(x.b.id);
  } else if (s.stand === "mislukt" && p.status === "open") {
    ok(await db.from("gast_betalingen").update({ status: "mislukt" }).eq("id", p.id).select("id"));
  }
  return s;
}

// Nieuwe betaling voor wat er nu open staat. Loopt er nog een, dan die gebruiken: zo betaalt niemand dubbel.
const HOLD_MINUTEN = 40; // langer dan een betaalsessie openstaat (31), met marge voor de webhook
async function startBetaling(x: Boeking): Promise<string> {
  const test = x.b.is_test;
  const k = await koppeling(x.huis.owner_id, test);
  for (const p of x.betalingen.filter((p) => p.status === "open" && p.sessie_id)) {
    const s = await bijwerken(p, x);
    if (s.stand === "open" && s.url) return s.url; // de hold loopt al langer dan deze sessie
    if (s.stand === "betaald" || s.stand === "bezig") return linkVan(x);
  }
  const nu = nuTeBetalen(x);
  if (!(nu.bedrag > 0)) throw new Fout("betaald", 409);
  if (x.b.hold_until) {
    const vrij = ok(await db.rpc("siteboeking_verlengen", { p_id: x.b.id, p_tot: new Date(Date.now() + HOLD_MINUTEN * 60000).toISOString() }));
    if (!vrij) throw new Fout("bezet", 409);
  }
  const rij = ok(await db.from("gast_betalingen").insert({ booking_id: x.b.id, house_id: x.b.house_id, soort: nu.soort, bedrag: nu.bedrag, betaalwijze: "online", dienst: "stripe" }).select("id").single()) as Any;
  try {
    const l = taal(x.b.lang);
    const wat = { aanbetaling: { nl: "aanbetaling", en: "deposit", de: "Anzahlung" }, rest: { nl: "restbetaling", en: "remaining payment", de: "Restzahlung" }, volledig: { nl: "verblijf", en: "stay", de: "Aufenthalt" } }[nu.soort]![l];
    const s = await maakSessie(test, k.account_id, {
      bedrag: nu.bedrag, tekst: `${x.huis.name ?? "Huusta"}, ${wat} (${x.b.nummer})`.slice(0, 250), email: x.b.guest_email, lang: l, terug: linkVan(x), verwijzing: rij.id,
    });
    ok(await db.from("gast_betalingen").update({ sessie_id: s.id }).eq("id", rij.id).select("id"));
    return s.url!;
  } catch (e) {
    await db.from("gast_betalingen").update({ status: "mislukt" }).eq("id", rij.id);
    throw e;
  }
}

// ---- Gast ----
async function huisVan(slug: unknown) {
  const s = String(slug ?? "").toLowerCase();
  if (!/^[a-z0-9-]{1,63}$/.test(s)) throw new Fout("onbekend", 404);
  const h = ok(await db.from("houses").select("id, name, slug, sleeps, content, owner_id, site_status, owners(is_test)").eq("slug", s).maybeSingle()) as Any;
  if (!h) throw new Fout("onbekend", 404);
  if (!ok(await db.rpc("online_boeken_open", { p_house: h.id }))) throw new Fout("dicht", 409);
  const [i, u] = await Promise.all([
    db.from("boek_instellingen").select("*").eq("house_id", h.id).single(), db.from("house_units").select("*").eq("house_id", h.id).order("sort")]);
  return { h, inst: ok(i) as Any, units: ok(u) as Any[] };
}
async function reken(v: Any) {
  const { h, inst, units } = await huisVan(v.slug);
  const o = offerte({
    content: h.content, sleeps: h.sleeps, units, unit_id: v.unit_id || null, unit_naam: schoon(v.unit_naam, 200) || null,
    arrival: v.arrival, departure: v.departure, adults: Number(v.adults), children: Number(v.children ?? 0), code: schoon(v.code, 40) || null, inst, vandaag: vandaagNL(),
  });
  return { h, inst, o };
}
async function boek(v: Any) {
  if (schoon(v.website, 100)) return json({ ok: true }); // honeypot: bot
  const g = v.gast ?? {};
  const gast = {
    voornaam: schoon(g.voornaam, 60), achternaam: schoon(g.achternaam, 80), email: schoon(g.email, 200).toLowerCase(), telefoon: schoon(g.telefoon, 40),
    land: schoon(g.land, 60), aankomsttijd: schoon(g.aankomsttijd, 40), bericht: schoon(g.bericht, 1500, true),
  };
  const mist = [!gast.voornaam && "voornaam", !gast.achternaam && "achternaam", !/^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i.test(gast.email) && "email",
    (gast.telefoon.match(/\d/g) ?? []).length < 8 && "telefoon"].filter(Boolean);
  if (mist.length) return json({ error: "gegevens", velden: mist }, 400);
  const { h, inst, o } = await reken(v);
  // De gast moet precies het bedrag zien dat hij gaat betalen.
  if (v.totaal != null && Math.abs(Number(v.totaal) - o.totaal) > 0.004) return json({ error: "prijs_gewijzigd", offerte: o }, 409);
  const uur = new Date(Date.now() - 3600_000).toISOString();
  const recent = ok(await db.from("bookings").select("guest_email, hold_until, status").eq("house_id", h.id).eq("source", "site").gte("created_at", uur)) as Any[];
  if (recent.filter((r) => r.guest_email === gast.email).length >= 5 || recent.length >= (h.owners?.is_test ? 8 : 30)) throw new Fout("te_vaak", 429);

  const tkn = Array.from(crypto.getRandomValues(new Uint8Array(20)), (x) => x.toString(16).padStart(2, "0")).join("");
  const tekens = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const nummer = "HU-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => tekens[x % tekens.length]).join("");
  const wijze = inst.betaalwijze;
  const r = await db.rpc("siteboeking_plaatsen", { p: {
    house_id: h.id, unit_id: o.unit_id, arrival: v.arrival, departure: v.departure, adults: Number(v.adults), children: Number(v.children ?? 0), amount: o.totaal,
    guest_name: `${gast.voornaam} ${gast.achternaam}`, guest_email: gast.email, guest_phone: gast.telefoon, guest_country: gast.land || null, notes: gast.bericht || null,
    nummer, token: tkn, hold_until: wijze === "online" ? new Date(Date.now() + HOLD_MINUTEN * 60000).toISOString() : null, lang: taal(v.lang), regels: o.regels,
    aanbetaling: o.aanbetaling, rest_voor: o.rest_voor, betaalwijze: wijze, aankomsttijd: gast.aankomsttijd || null, is_test: !!h.owners?.is_test,
    voorwaarden: { annuleren_dagen: inst.annuleren_dagen, inchecken: inst.inchecken, uitchecken: inst.uitchecken, borg: inst.borg },
  } });
  if (r.error) { if (r.error.message.includes("BEZET")) throw new Fout("bezet", 409); throw new Error(r.error.message); }
  const x = (await laad({ token: tkn }))!;
  if (wijze === "overboeking") {
    ok(await db.from("gast_betalingen").insert({ booking_id: x.b.id, house_id: h.id, soort: nuTeBetalen(x).soort, bedrag: o.aanbetaling, betaalwijze: "overboeking" }).select("id"));
    await verstuur(x, "reservering");
    await verstuur(x, "eigenaar_nieuw");
    return json({ token: tkn });
  }
  try {
    return json({ token: tkn, checkoutUrl: await startBetaling(x) });
  } catch (e) {
    // Betalen lukt niet: data meteen weer vrijgeven.
    await db.from("bookings").update({ status: "geannuleerd", hold_until: new Date().toISOString() }).eq("id", x.b.id);
    throw e;
  }
}
async function viaToken(t: unknown) {
  if (!/^[0-9a-f]{40}$/.test(String(t ?? ""))) throw new Fout("onbekend", 404);
  const x = await laad({ token: String(t) });
  if (!x) throw new Fout("onbekend", 404);
  return x;
}
async function status(t: unknown) {
  let x = await viaToken(t);
  // Net terug van de betaalpagina en de webhook is er nog niet: zelf even kijken.
  const open = x.betalingen.filter((p) => p.status === "open" && p.sessie_id);
  let pending = false;
  if (open.length) {
    try { for (const p of open) if ((await bijwerken(p, x)).stand === "bezig") pending = true; } catch (e) { console.error("status", (e as Error).message); }
    x = await viaToken(t);
  }
  const { b, inst } = x, nu = nuTeBetalen(x), verlopen = b.hold_until && Date.parse(b.hold_until) < Date.now();
  const stand = b.conflict ? "conflict" : b.hold_until ? (verlopen || b.status === "geannuleerd" ? "verlopen" : "wacht")
    : b.status === "geannuleerd" ? "geannuleerd" : b.betaalstatus === "open" ? "gereserveerd" : "bevestigd";
  const actief = stand === "bevestigd" || stand === "gereserveerd";
  const aankomst = stand === "bevestigd" && b.betaalstatus === "betaald" && plusDagen(b.arrival, -inst.aankomst_dagen) <= vandaagNL();
  return json({
    stand, pending, test: b.is_test, huis: x.huis.name, nummer: b.nummer, unit: deelVan(x), voornaam: String(b.guest_name ?? "").split(" ")[0],
    arrival: b.arrival, departure: b.departure, adults: b.adults, children: b.children, regels: b.regels, totaal: Number(b.amount),
    betaald: betaaldVan(x), nu: actief || stand === "wacht" ? nu : { bedrag: 0, soort: nu.soort }, aanbetaling: Number(b.aanbetaling), rest_voor: b.rest_voor, betaalwijze: b.betaalwijze,
    ...(b.betaalwijze === "overboeking" && actief && nu.bedrag > 0 ? { iban: inst.iban, iban_naam: inst.iban_naam } : {}),
    voorwaarden: b.voorwaarden, contact: actief ? { email: inst.contact_email, telefoon: inst.contact_telefoon } : { email: inst.contact_email },
    ...(aankomst ? { aankomst: { adres: inst.adres, tekst: inst.aankomst?.[taal(b.lang)] || inst.aankomst?.nl || inst.aankomst?.en || inst.aankomst?.de || null } } : {}),
  });
}

// ---- Eigenaar ----
async function gebruiker(req: Request) {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data } = await db.auth.getUser(jwt);
  if (!data?.user) throw new Fout("Log eerst in.", 401);
  const { data: p } = await db.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return { id: data.user.id, staff: !!p && p.role !== "klant" };
}
async function eigenHuis(req: Request, houseId: unknown) {
  const u = await gebruiker(req);
  const h = ok(await db.from("houses").select("id, name, slug, custom_domain, owner_id, owners(customer_user_id, email, is_test)").eq("id", String(houseId ?? "")).maybeSingle()) as Any;
  if (!h || !(u.staff || h.owners?.customer_user_id === u.id)) throw new Fout("Geen toegang tot dit huis.", 403);
  return h;
}
async function accountOverzicht(h: Any) {
  const test = !!h.owners?.is_test, aan = ingesteld(test);
  const k = ok(await db.from("betaal_koppelingen").select("*").eq("owner_id", h.owner_id).eq("is_test", test).maybeSingle()) as Any;
  if (!k || !aan) return { ingesteld: aan, test, account: false };
  const s = await leesAccount(test, k.account_id);
  ok(await db.from("betaal_koppelingen").update({ ...s, updated_at: new Date().toISOString() }).eq("owner_id", h.owner_id).select("owner_id"));
  return { ingesteld: true, test, account: true, sleutel: openbareSleutel(test), ...s };
}
async function eigenaar(req: Request, v: Any) {
  const h = await eigenHuis(req, v.house_id), test = !!h.owners?.is_test;
  if (v.actie === "betaalaccount") return json(await accountOverzicht(h));
  if (v.actie === "betaalaccount_maken" || v.actie === "betaalaccount_scherm") {
    if (!ingesteld(test)) throw new Fout("Online betalen is bij Huusta nog niet aangezet. Betalen per overboeking kan wel.", 503);
  }
  if (v.actie === "betaalaccount_maken") {
    const oud = ok(await db.from("betaal_koppelingen").select("is_test").eq("owner_id", h.owner_id).maybeSingle()) as Any;
    if (oud && oud.is_test === test) return json(await accountOverzicht(h));
    const land = String(v.land ?? "").toUpperCase();
    if (!/^[A-Z]{2}$/.test(land) || !["individual", "company"].includes(v.soort)) throw new Fout("Kies je land en of je als particulier of als bedrijf verhuurt.");
    const a = await maakAccount(test, {
      land, soort: v.soort, email: h.owners?.email ?? null, naam: h.name ?? "Vakantiehuis", owner_id: h.owner_id,
      url: h.custom_domain ? `https://${h.custom_domain}` : h.slug ? `https://${h.slug}.huusta.com` : "https://huusta.com",
    });
    ok(await db.from("betaal_koppelingen").upsert({ owner_id: h.owner_id, dienst: "stripe", is_test: test, ...a }, { onConflict: "owner_id" }).select("owner_id"));
    return json(await accountOverzicht(h));
  }
  if (v.actie === "betaalaccount_scherm") return json({ client_secret: await schermSessie(test, (await koppeling(h.owner_id, test)).account_id) });

  const x = await laad({ id: String(v.booking_id ?? "") });
  if (!x || x.b.house_id !== h.id) throw new Fout("Boeking niet gevonden.", 404);
  if (v.actie === "ontvangen") {
    if (x.b.betaalwijze !== "overboeking") throw new Fout("Online betalingen verwerken we vanzelf.");
    if (x.b.status === "geannuleerd") throw new Fout("Deze boeking is geannuleerd.");
    const nu = nuTeBetalen(x);
    if (!(nu.bedrag > 0)) throw new Fout("Alles is al betaald.");
    // Twee keer klikken mag niet ook de restbetaling afvinken: de knop stuurt mee wat hij afvinkt.
    if (v.soort !== nu.soort) throw new Fout("Deze betaling staat al op ontvangen.", 409);
    const open = x.betalingen.find((p) => p.status === "open");
    const rij = { status: "betaald", betaald_at: new Date().toISOString(), bedrag: nu.bedrag, soort: nu.soort };
    if (open) ok(await db.from("gast_betalingen").update(rij).eq("id", open.id).eq("status", "open").select("id"));
    else ok(await db.from("gast_betalingen").insert({ ...rij, booking_id: x.b.id, house_id: h.id, betaalwijze: "overboeking" }).select("id"));
    await verwerk(x.b.id);
    return json({ ok: true });
  }
  if (v.actie === "annuleer") {
    const terug = cent(Number(v.terug ?? 0)), betaald = betaaldVan(x);
    if (!(terug >= 0) || terug > betaald + 0.004) throw new Fout(`Je kunt hooguit terugbetalen wat er betaald is (€ ${betaald.toFixed(2)}).`);
    // Eerst open betaalpagina's sluiten, zodat de gast niet alsnog betaalt voor een geannuleerde boeking.
    for (const p of x.betalingen.filter((p) => p.status === "open" && p.sessie_id)) {
      try { await stopSessie(x.b.is_test, (await koppeling(h.owner_id, x.b.is_test)).account_id, p.sessie_id); }
      catch { if ((await bijwerken(p, x)).stand === "betaald") throw new Fout("De gast heeft net betaald. Ververs de pagina en probeer het opnieuw.", 409); }
    }
    let over = terug;
    for (const p of [...x.betalingen].reverse().filter((p) => p.status === "betaald")) {
      const deel = cent(Math.min(over, Number(p.bedrag) - Number(p.terugbetaald)));
      if (!(deel > 0)) continue;
      if (p.betaling_id) {
        const k = await koppeling(h.owner_id, x.b.is_test);
        await stortTerug(x.b.is_test, k.account_id, p.betaling_id, deel, `terug-${p.id}-${p.terugbetaald}-${deel}`);
      }
      ok(await db.from("gast_betalingen").update({ terugbetaald: cent(Number(p.terugbetaald) + deel) }).eq("id", p.id).select("id"));
      over = cent(over - deel);
    }
    ok(await db.from("gast_betalingen").update({ status: "mislukt" }).eq("booking_id", x.b.id).eq("status", "open").select("id"));
    ok(await db.from("bookings").update({
      status: "geannuleerd", updated_at: new Date().toISOString(), ...(betaald > 0 && terug >= betaald - 0.004 ? { betaalstatus: "terugbetaald" } : {}),
    }).eq("id", x.b.id).select("id"));
    if (!x.b.hold_until) await verstuur((await laad({ id: x.b.id }))!, "annulering", { terug });
    return json({ ok: true });
  }
  throw new Fout("Onbekende actie.");
}

// ---- Dagelijkse run: herinneringen en aankomstinformatie; ook het vangnet voor mislukte mails en gemiste webhooks ----
async function dag(vandaag: string) {
  await db.rpc("siteboekingen_opruimen");
  const start = new Date().toISOString();
  const sinds = new Date(Date.now() - 2 * 86400000).toISOString();
  const openstaand = ok(await db.from("gast_betalingen").select("*").eq("status", "open").not("sessie_id", "is", null).gte("created_at", sinds)) as Any[];
  for (const p of openstaand) { try { await bijwerken(p, (await laad({ id: p.booking_id }))!); } catch (e) { console.error("dag betaling", (e as Error).message); } }
  const lijst = ok(await db.from("bookings").select("id").eq("source", "site").neq("status", "geannuleerd").is("hold_until", null).not("token", "is", null).gt("departure", vandaag)) as Any[];
  for (const { id } of lijst) {
    try {
      let x = (await laad({ id }))!;
      const oud = (Date.now() - Date.parse(x.b.created_at)) / 86400000;
      if (x.b.betaalstatus === "open") {
        if (x.b.betaalwijze === "overboeking") {
          await verstuur(x, "reservering");
          await verstuur(x, "eigenaar_nieuw");
          if (oud >= 5) { await verstuur(x, "aanbetaling_herinnering"); await verstuur(x, "eigenaar_aanbetaling_open"); }
        }
        continue;
      }
      x = await verwerk(id); // stuurt ook de aankomstinformatie als het zover is
      if (x.b.betaalstatus === "aanbetaald" && x.b.rest_voor) {
        if (oud >= 1 && plusDagen(x.b.rest_voor, -7) <= vandaag) await verstuur(x, "rest_herinnering");
        if (x.b.rest_voor < vandaag) await verstuur(x, "eigenaar_rest_laat");
      }
    } catch (e) { console.error("dag", id, (e as Error).message); }
  }
  const tel: Record<string, number> = {};
  for (const m of ok(await db.from("gast_mails").select("soort").gte("created_at", start)) as Any[]) tel[m.soort] = (tel[m.soort] ?? 0) + 1;
  return json({ ok: true, boekingen: lijst.length, verstuurd: tel });
}
// Het bericht zelf vertrouwen we niet (iedereen kan het sturen): we nemen er alleen een nummer uit dat wij kennen
// en vragen de stand op bij Stripe. Een fout geeft 500, dan probeert Stripe het later opnieuw.
async function webhook(e: Any) {
  const o = e.data?.object ?? {};
  if (e.type === "account.updated") {
    const k = ok(await db.from("betaal_koppelingen").select("*").eq("account_id", String(o.id ?? "")).maybeSingle()) as Any;
    if (k) ok(await db.from("betaal_koppelingen").update({ ...await leesAccount(k.is_test, k.account_id), updated_at: new Date().toISOString() }).eq("owner_id", k.owner_id).select("owner_id"));
    return;
  }
  const q = db.from("gast_betalingen").select("*");
  const p = String(e.type).startsWith("checkout.session.") ? ok(await q.eq("sessie_id", String(o.id ?? "")).maybeSingle()) as Any
    : e.type === "charge.refunded" ? ok(await q.eq("betaling_id", String(o.payment_intent ?? "")).maybeSingle()) as Any : null;
  if (p) await bijwerken(p, (await laad({ id: p.booking_id }))!);
}
async function dagGeheim() {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("huusta-boeken:" + Deno.env.get("RESEND_API_KEY")));
  return Array.from(new Uint8Array(h), (x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "methode" }, 405);
  try {
    const v = await req.json().catch(() => ({}));
    if (v.object === "event") { await webhook(v); return json({ received: true }); }
    switch (v.actie) {
      case "prijs": return json((await reken(v)).o);
      case "boek": return await boek(v);
      case "status": return await status(v.token);
      case "betaal": {
        const x = await viaToken(v.token);
        if (x.b.betaalwijze !== "online" || x.b.conflict || (x.b.status === "geannuleerd" && !x.b.hold_until)) throw new Fout("dicht", 409);
        return json({ checkoutUrl: await startBetaling(x) });
      }
      case "dag":
        if (!Deno.env.get("RESEND_API_KEY") || req.headers.get("x-huusta-secret") !== await dagGeheim()) throw new Fout("geen toegang", 403);
        return await dag(vandaagNL());
      default: return await eigenaar(req, v);
    }
  } catch (e) {
    if (e instanceof BoekFout) return json({ error: e.code, ...e.extra }, 400);
    if (e instanceof Fout) return json({ error: e.message }, e.status);
    console.error("boeken", (e as Error).message);
    if (e instanceof DienstFout) return json({ error: "betaaldienst" }, 502);
    return json({ error: "storing" }, 500);
  }
});
