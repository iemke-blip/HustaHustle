// De hele keten van boeken tot aankomstmail tegen een lokale database, met een nagebootste Stripe en Resend.
// Draait alleen met BOEKEN_KETEN=http://... (adres van de nabootsing); anders overgeslagen. Raakt nooit echte accounts.
import { assert, assertEquals } from "jsr:@std/assert@1";
import { plusDagen, vandaagNL } from "./reken.ts";
// deno-lint-ignore no-explicit-any
type Any = any;
const B = Deno.env.get("BOEKEN_KETEN") ?? "", ignore = !B;
const post = async (pad: string, body: unknown, h: Record<string, string> = {}) => {
  const r = await fetch(B + pad, { method: "POST", headers: { "Content-Type": "application/json", ...h }, body: JSON.stringify(body) });
  return { s: r.status, d: await r.json() as Any };
};
const fn = (body: unknown, h = {}) => post("/functions/v1/boeken", body, h);
let S: Record<string, string> = {};
const db = async (method: string, pad: string, body?: unknown, h: Record<string, string> = S) => {
  const r = await fetch(`${B}/rest/v1/${pad}`, { method, headers: { ...h, "Content-Type": "application/json", Prefer: "return=representation" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  return (t ? JSON.parse(t) : null) as Any;
};
const st = async () => (await fetch(B + "/_st")).json() as Any;
const mails = async (aan: string) => ((await st()).mails as Any[]).filter((m) => m.to[0] === aan);
const kop = (t: string) => ({ Authorization: `Bearer ${t}`, apikey: "x" });
const v = vandaagNL(), ver = plusDagen(v, 200), g = (n: number) => plusDagen(ver, n);
const gast = (email: string) => ({ voornaam: "Eva", achternaam: "Bos", email, telefoon: "+31612345678", land: "Nederland", bericht: "Hoi" });
const boek = (slug: string, van: number, tot: number, email: string, extra = {}) => fn({ actie: "boek", slug, arrival: g(van), departure: g(tot), adults: 2, children: 0, lang: "nl", gast: gast(email), ...extra });
const USER = "11111111-1111-1111-1111-111111111111";
let own = {}, huis: Any, huisB: Any, units: Any[] = [];
const dag = async (bron = "re_test") => {
  const x = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("huusta-boeken:" + bron));
  return fn({ actie: "dag" }, { "x-huusta-secret": Array.from(new Uint8Array(x), (y) => y.toString(16).padStart(2, "0")).join("") });
};

Deno.test({ name: "voorbereiden", ignore, sanitizeResources: false, fn: async () => {
  S = kop((await post("/_jwt", { role: "service_role" })).d.t);
  own = kop((await post("/_jwt", { role: "authenticated", sub: USER })).d.t);
  const [o] = await db("POST", "owners", { name: "Jan Test", email: "eigenaar@test.nl", source: "website", is_test: true, customer_user_id: USER });
  const [o2] = await db("POST", "owners", { name: "Piet", email: "piet@test.nl", source: "website" });
  const content = { guests: 6, pricing: { base: 100, clean: 50, tourist_tax: 2 } };
  [huis] = await db("POST", "houses", { owner_id: o.id, name: "Chalet Test", slug: "chalet-test", site_status: "live", content });
  [huisB] = await db("POST", "houses", { owner_id: o2.id, name: "Huis Piet", slug: "huis-piet", site_status: "live", content });
  units = await db("POST", "house_units", [
    { house_id: huis.id, title: "Boven", parts: ["boven"], price_pct: 50, max_guests: 4, sort: 0 }, { house_id: huis.id, title: "Beneden", parts: ["beneden"], price_pct: 60, max_guests: 4, sort: 1 },
    { house_id: huis.id, title: "Hele huis", parts: ["boven", "beneden"], price_pct: 100, max_guests: 6, sort: 2 }]);
  assertEquals(units.length, 3);
} });
Deno.test({ name: "dicht zolang de eigenaar het niet heeft aangezet", ignore, sanitizeResources: false, fn: async () => {
  assertEquals((await boek("chalet-test", 0, 7, "a@test.nl")).d.error, "dicht");
  assertEquals((await post("/rest/v1/rpc/boek_info", { p_slug: "chalet-test" })).d.open, false);
} });
Deno.test({ name: "betaalaccount maken en goedgekeurd krijgen", ignore, sanitizeResources: false, fn: async () => {
  await db("POST", "boek_instellingen", { house_id: huis.id, online_aan: true, betaalwijze: "online", contact_email: "jan@test.nl" }, own);
  assertEquals((await fn({ actie: "betaalaccount", house_id: huis.id }, own)).d, { ingesteld: true, test: true, account: false });
  assertEquals((await fn({ actie: "betaalaccount_maken", house_id: huisB.id, land: "NL", soort: "individual" }, own)).s, 403);
  assertEquals((await fn({ actie: "betaalaccount_maken", house_id: huis.id, land: "NL", soort: "individual" })).s, 401);
  const a = await fn({ actie: "betaalaccount_maken", house_id: huis.id, land: "NL", soort: "individual" }, own);
  assertEquals([a.d.account, a.d.kan_ontvangen, a.d.sleutel], [true, false, "pk_test_x"]);
  assertEquals((await boek("chalet-test", 0, 7, "a@test.nl")).d.error, "dicht");
  const s = await st(); s.acc.acct_0 = { id: "acct_0", charges_enabled: true, capabilities: { card_payments: "active", bancontact_payments: "active", ideal_payments: "pending" }, requirements: {} };
  await post("/_set", { acc: s.acc }); await post("/_ev", { type: "account.updated", object: { id: "acct_0" } });
  const i = (await post("/rest/v1/rpc/boek_info", { p_slug: "chalet-test" })).d;
  assertEquals([i.open, i.methoden], [true, ["card", "bancontact"]]);
  // de eigenaar kan de koppeling niet zelf lezen of aanpassen
  assertEquals(await db("GET", "betaal_koppelingen", undefined, own), []);
} });
let tkn = "", id = "";
Deno.test({ name: "boeken, betalen, bevestigen", ignore, sanitizeResources: false, fn: async () => {
  const p = (await fn({ actie: "prijs", slug: "chalet-test", unit_id: units[0].id, arrival: g(0), departure: g(7), adults: 2, children: 0 })).d;
  assertEquals([p.totaal, p.aanbetaling], [428, 129]);
  assertEquals((await boek("chalet-test", 0, 7, "a@test.nl", { unit_id: units[0].id, totaal: 1 })).d.error, "prijs_gewijzigd");
  assertEquals((await fn({ actie: "boek", slug: "chalet-test", gast: { email: "x" } })).d.velden, ["voornaam", "achternaam", "email", "telefoon"]);
  const b = (await boek("chalet-test", 0, 7, "a@test.nl", { unit_id: units[0].id, totaal: 428 })).d;
  tkn = b.token;
  assertEquals((await fn({ actie: "status", token: tkn })).d.stand, "wacht");
  assertEquals((await mails("a@test.nl")).length, 0);
  // hold blokkeert overlap, een andere eenheid en aansluitende week niet
  assertEquals((await boek("chalet-test", 6, 9, "b@test.nl", { unit_id: units[0].id })).d.error, "bezet");
  assertEquals((await boek("chalet-test", 6, 9, "b@test.nl", { unit_id: units[2].id })).d.error, "bezet");
  assert((await boek("chalet-test", 0, 7, "b@test.nl", { unit_id: units[1].id })).d.checkoutUrl);
  assert((await boek("chalet-test", 7, 9, "b@test.nl", { unit_id: units[0].id })).d.checkoutUrl);
  await (await fetch(b.checkoutUrl + "?api")).text();
  const s = (await fn({ actie: "status", token: tkn })).d;
  assertEquals([s.stand, s.betaald, s.nu, s.aankomst], ["bevestigd", 129, { bedrag: 299, soort: "rest" }, undefined]);
  assertEquals((await mails("a@test.nl")).map((m) => m.subject), ["[TEST] Je boeking bij Chalet Test is bevestigd"]);
  assertEquals((await mails("a@test.nl"))[0].reply_to, "jan@test.nl");
  assertEquals((await mails("jan@test.nl")).length, 1);
  const pay = (await st()).calls.find((c: Any) => c[1] === "/v1/checkout/sessions");
  assertEquals([pay[2], pay[3]["line_items[0][price_data][unit_amount]"]], ["acct_0", "12900"]);
  assert(!Object.keys(pay[3]).some((k) => k.includes("application_fee")));
  // dezelfde melding nog eens: geen dubbele mail
  await post("/_ev", { type: "checkout.session.completed", object: { id: Object.keys((await st()).ses)[0] } });
  assertEquals((await mails("a@test.nl")).length, 1);
  [{ id }] = await db("GET", `bookings?token=eq.${tkn}`);
} });
Deno.test({ name: "tegelijk boeken: precies één krijgt de week", ignore, sanitizeResources: false, fn: async () => {
  const r = await Promise.all(Array.from({ length: 8 }, (_, i) => boek("chalet-test", 20, 27, `t${i}@test.nl`, { unit_id: units[i % 2 ? 0 : 2].id })));
  assertEquals(r.map((x) => x.d.checkoutUrl ? "ja" : x.d.error).sort(), [...Array(7).fill("bezet"), "ja"]);
} });
Deno.test({ name: "herinnering, restbetaling en aankomstinformatie via de dagelijkse run", ignore, sanitizeResources: false, fn: async () => {
  assertEquals((await dag("fout")).s, 403);
  await db("PATCH", `bookings?id=eq.${id}`, { rest_voor: plusDagen(v, 5), created_at: "2026-01-01T00:00:00Z" });
  assertEquals((await dag()).d.verstuurd, { rest_herinnering: 1 });
  assertEquals((await dag()).d.verstuurd, {});
  const a = (await fn({ actie: "betaal", token: tkn })).d.checkoutUrl;
  assertEquals((await fn({ actie: "betaal", token: tkn })).d.checkoutUrl, a); // zelfde betaalpagina, niet twee
  await (await fetch(a + "?api&stil")).text(); // webhook gemist: status haalt het zelf op
  assertEquals((await fn({ actie: "status", token: tkn })).d.betaald, 428);
  assertEquals((await fn({ actie: "betaal", token: tkn })).d.error, "betaald");
  await db("PATCH", `bookings?id=eq.${id}`, { arrival: plusDagen(v, 6), departure: plusDagen(v, 13) });
  await dag();
  assertEquals((await mails("jan@test.nl")).filter((m) => m.subject.includes("Aankomstinformatie")).length, 1);
  await db("PATCH", `boek_instellingen?house_id=eq.${huis.id}`, { adres: "Dorpsweg 1", aankomst: { nl: "Sleutelkastje 1234" } }, own);
  assertEquals((await dag()).d.verstuurd, { aankomst: 1 });
  assert((await mails("a@test.nl")).at(-1).text.includes("Sleutelkastje 1234"));
  assertEquals((await fn({ actie: "status", token: tkn })).d.aankomst.adres, "Dorpsweg 1");
} });
Deno.test({ name: "annuleren met terugbetaling zet de data open", ignore, sanitizeResources: false, fn: async () => {
  assertEquals((await fn({ actie: "annuleer", house_id: huis.id, booking_id: id, terug: 500 }, own)).s, 400);
  assertEquals((await fn({ actie: "annuleer", house_id: huis.id, booking_id: id, terug: 400 }, own)).s, 200);
  assertEquals((await st()).ref.map((r: Any) => r.amount), ["29900", "10100"]);
  assertEquals((await fn({ actie: "status", token: tkn })).d.stand, "geannuleerd");
  assert((await mails("a@test.nl")).at(-1).text.includes("€ 400,00"));
} });
Deno.test({ name: "te laat betaald: vrij dan toch bevestigd, bezet dan conflict", ignore, sanitizeResources: false, fn: async () => {
  const oud = { hold_until: "2026-01-01T00:00:00Z" };
  const a = (await boek("chalet-test", 40, 45, "laat@test.nl", { unit_id: units[0].id })).d;
  await db("PATCH", `bookings?token=eq.${a.token}`, oud);
  await post("/rest/v1/rpc/siteboekingen_opruimen", {}, S);
  assertEquals((await fn({ actie: "status", token: a.token })).d.stand, "verlopen");
  await (await fetch(a.checkoutUrl + "?api")).text();
  assertEquals((await fn({ actie: "status", token: a.token })).d.stand, "bevestigd");
  const b = (await boek("chalet-test", 50, 55, "pech@test.nl", { unit_id: units[0].id })).d;
  await db("PATCH", `bookings?token=eq.${b.token}`, oud);
  await db("POST", "bookings", { house_id: huis.id, source: "blokkade", arrival: g(52), departure: g(53) });
  await (await fetch(b.checkoutUrl + "?api")).text();
  assertEquals((await fn({ actie: "status", token: b.token })).d.stand, "conflict");
  assertEquals((await mails("pech@test.nl")).map((m) => m.subject), ["[TEST] Over je betaling voor Chalet Test"]);
} });
Deno.test({ name: "Stripe of mail stuk: data weer vrij, mail later alsnog", ignore, sanitizeResources: false, fn: async () => {
  await post("/_set", { fail: "stripe" });
  assertEquals((await boek("chalet-test", 60, 65, "stuk@test.nl", { unit_id: units[0].id })).s, 502);
  await post("/_set", { fail: "mail" });
  const a = (await boek("chalet-test", 60, 65, "stuk@test.nl", { unit_id: units[0].id })).d;
  await (await fetch(a.checkoutUrl + "?api")).text();
  assertEquals((await fn({ actie: "status", token: a.token })).d.stand, "bevestigd");
  assertEquals((await mails("stuk@test.nl")).length, 0);
  await post("/_set", { fail: null });
  await dag();
  assertEquals((await mails("stuk@test.nl")).length, 1);
} });
Deno.test({ name: "overboeking: meteen definitief, eigenaar vinkt af", ignore, sanitizeResources: false, fn: async () => {
  await db("POST", "boek_instellingen", { house_id: huisB.id, online_aan: true, betaalwijze: "overboeking", iban: "NL91ABNA0417164300", iban_naam: "P. Piet" });
  const a = (await boek("huis-piet", 0, 5, "over@test.nl")).d;
  let s = (await fn({ actie: "status", token: a.token })).d;
  assertEquals([s.stand, s.iban, s.nu.bedrag], ["gereserveerd", "NL91ABNA0417164300", 171]);
  assertEquals((await boek("huis-piet", 2, 4, "x@test.nl")).d.error, "bezet");
  const [b] = await db("GET", `bookings?token=eq.${a.token}`);
  assertEquals((await fn({ actie: "ontvangen", house_id: huisB.id, booking_id: b.id, soort: "aanbetaling" }, own)).s, 403);
  const staf = "22222222-2222-2222-2222-222222222222";
  await db("PATCH", `owners?id=eq.${huisB.owner_id}`, { customer_user_id: staf });
  const piet = kop((await post("/_jwt", { role: "authenticated", sub: staf })).d.t);
  const vink = () => fn({ actie: "ontvangen", house_id: huisB.id, booking_id: b.id, soort: "aanbetaling" }, piet);
  assertEquals((await vink()).s, 200);
  assertEquals((await vink()).s, 409);
  s = (await fn({ actie: "status", token: a.token })).d;
  assertEquals([s.stand, s.betaald, s.nu.soort], ["bevestigd", 171, "rest"]);
  assertEquals((await mails("over@test.nl")).length, 2);
  assert(!(await mails("over@test.nl"))[0].subject.includes("[TEST]"));
  assertEquals((await fn({ actie: "betaal", token: a.token })).s, 409);
} });
Deno.test({ name: "openbare gegevens zonder gasten; onbekende token en slug", ignore, sanitizeResources: false, fn: async () => {
  const i = await (await fetch(`${B}/rest/v1/rpc/boek_info`, { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"p_slug":"chalet-test"}' })).text();
  assert(!/test\.nl|Eva|Sleutelkastje|NL91/.test(i));
  assert(JSON.parse(i).bezet.length > 2);
  assertEquals((await fn({ actie: "status", token: "a".repeat(40) })).s, 404);
  assertEquals((await fn({ actie: "prijs", slug: "nee" })).s, 404);
  for (const t of ["bookings", "gast_betalingen", "boek_instellingen", "gast_mails", "betaal_koppelingen"]) {
    const r = await (await fetch(`${B}/rest/v1/${t}?select=*`)).json(); assert(!Array.isArray(r) || r.length === 0, t);
  }
} });
