// Tests voor de gasteninbox (berichten en reviews), met een nagebootst Channex en een nagebootste database.
//   deno test -A supabase/functions/channex/berichten.test.ts
Deno.env.set("HUUSTA_TEST", "1");
Deno.env.set("SUPABASE_URL", "https://vnkqiorzrawvhysrbkmj.supabase.co");
Deno.env.set("CHANNEX_API_KEY", Deno.env.get("CHANNEX_API_KEY") ?? "nep-sleutel");
Deno.env.set("CHANNEX_BASE_URL", "https://nep.channex.test/api/v1");
import { assert, assertEquals } from "jsr:@std/assert@1";
import { NepDb } from "./test.ts";
import { afgeleidGeheim } from "./api.ts";
import { deps, handler } from "./index.ts";

// --- Nep-Channex ----------------------------------------------------------
const PID = "prop-1";
const verzoeken: { method: string; path: string; body: any }[] = [];
const threads: Record<string, any> = {
  "t-1": { id: "t-1", type: "message_thread", attributes: { title: "Anna Schmidt", provider: "BookingCom", is_closed: false,
    last_message: { message: "Gibt es eine Sauna?", sender: "guest", inserted_at: "2027-01-10T09:00:00" }, last_message_received_at: "2027-01-10T09:00:00" },
    relationships: { booking: { data: { id: "bk-1" } }, property: { data: { id: PID } } } },
};
const berichten: Record<string, any[]> = {
  "t-1": [
    { id: "m-1", attributes: { message: "Hallo, wir kommen am Samstag.", sender: "guest", inserted_at: "2027-01-09T18:00:00", attachments: [] } },
    { id: "m-2", attributes: { message: "Gibt es eine Sauna?", sender: "guest", inserted_at: "2027-01-10T09:00:00", attachments: ["attachments/abc.jpg"] } },
  ],
};
const reviews = [{ id: "r-1", attributes: { ota: "AirBNB", reviewer_name: "Joost", overall_score: 9.5, content: "Prachtig huis!", is_replied: false,
  reply: null, is_hidden: false, expired_at: "2099-01-01T00:00:00", received_at: "2027-01-05T10:00:00", booking_id: "bk-0" } }];
let appGeinstalleerd = false;

const echteFetch = globalThis.fetch;
globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (url.host !== "nep.channex.test") return echteFetch(input, init);
  const path = url.pathname.replace("/api/v1", "") + url.search;
  const method = init?.method ?? "GET";
  const body = init?.body ? JSON.parse(String(init.body)) : null;
  verzoeken.push({ method, path, body });
  const ok = (d: unknown) => new Response(JSON.stringify(d), { status: 200 });
  const p = url.pathname.replace("/api/v1", "");
  if (p === "/applications/installed") return ok({ data: appGeinstalleerd ? [{ attributes: { property_id: PID, application_code: "channex_messages" } }] : [], meta: { total: appGeinstalleerd ? 1 : 0 } });
  if (p === "/applications/install") { appGeinstalleerd = true; return ok({ data: {} }); }
  if (!appGeinstalleerd) return new Response(JSON.stringify({ errors: { code: "forbidden", title: "Forbidden" } }), { status: 403 });
  if (p === "/message_threads") return ok({ data: Object.values(threads), meta: { total: 1 } });
  let m = p.match(/^\/message_threads\/([^/]+)$/);
  if (m) return ok({ data: threads[m[1]] });
  m = p.match(/^\/message_threads\/([^/]+)\/messages$/);
  if (m && method === "GET") return ok({ data: berichten[m[1]], meta: { total: berichten[m[1]].length } });
  if (m && method === "POST") {
    const nieuw = { id: `m-${Date.now()}`, attributes: { message: body.message.message, sender: "property", inserted_at: "2027-01-10T10:00:00", attachments: [] } };
    berichten[m[1]].push(nieuw);
    return ok({ data: nieuw });
  }
  if (p === "/reviews") return ok({ data: reviews, meta: { total: reviews.length } });
  m = p.match(/^\/reviews\/([^/]+)\/reply$/);
  if (m) { reviews[0].attributes.is_replied = true; return ok({ meta: { message: "Success" } }); }
  return new Response(JSON.stringify({ errors: { code: "resource_not_found", title: "Resource Not Found" } }), { status: 404 });
};

// --- Database en aanroepen ------------------------------------------------
const db = new NepDb();
// deno-lint-ignore no-explicit-any
deps.admin = () => db as any;
// deno-lint-ignore no-explicit-any
deps.user = () => ({ auth: { getUser: async () => ({ data: { user: { id: "u1", email: "eigenaar@example.com" } } }) }, from: (t: string) => db.from(t) }) as any;
const meldingen: any[] = [];
deps.melden = () => async (houseId, m) => { meldingen.push({ houseId, ...m }); };
const house = db.from("houses").nieuw({ owner_id: "o1", name: "Trattenbach 21", channex_property_id: PID });
db.tables.houses = [house];

async function roep(body: unknown, headers: Record<string, string> = {}) {
  const r = await handler(new Request("http://x/", { method: "POST", body: JSON.stringify(body), headers: { authorization: "Bearer x", ...headers } }));
  const j = await r.json();
  if (r.status >= 300) throw new Error(`${r.status} ${JSON.stringify(j)}`);
  return j;
}

Deno.test({ name: "gasteninbox: ophalen, lezen, antwoorden, reviews en webhook", sanitizeResources: false, sanitizeOps: false, fn: async (t) => {
  await t.step("inbox verversen zet de berichten-app aan bij 403 en haalt gesprekken en reviews op", async () => {
    const r = await roep({ actie: "inbox", house_id: house.id, verversen: true });
    assertEquals(r.fouten, []);
    assert(appGeinstalleerd, "app aangezet");
    assertEquals(r.gesprekken.length, 1);
    assertEquals(r.gesprekken[0].provider, "Booking.com");
    assertEquals(r.gesprekken[0].ongelezen, 1, "laatste bericht van de gast = ongelezen");
    assertEquals(r.reviews.length, 1);
    assertEquals(r.reviews[0].ota, "Airbnb");
    assertEquals(r.reviews[0].score, 9.5);
    // Nog een keer verversen telt niet dubbel.
    const r2 = await roep({ actie: "inbox", house_id: house.id, verversen: true });
    assertEquals(r2.gesprekken[0].ongelezen, 1);
  });

  const gid = db.tables.gast_gesprekken[0].id;
  await t.step("gesprek openen haalt berichten op en markeert als gelezen", async () => {
    const r = await roep({ actie: "gesprek", house_id: house.id, gesprek_id: gid });
    assertEquals(r.berichten.length, 2);
    assertEquals(r.berichten[0].afzender, "gast");
    assertEquals(r.berichten[1].bijlagen[0].url, "https://nep.channex.test/api/v1/attachments/abc.jpg");
    assertEquals(db.tables.gast_gesprekken[0].ongelezen, 0);
    const r2 = await roep({ actie: "gesprek", house_id: house.id, gesprek_id: gid });
    assertEquals(r2.berichten.length, 2, "geen dubbele berichten");
  });

  await t.step("antwoord versturen gaat naar Channex en staat in het gesprek", async () => {
    await roep({ actie: "stuur", house_id: house.id, gesprek_id: gid, tekst: "Ja, im oberen Apartment." });
    const post = verzoeken.find((v) => v.method === "POST" && v.path.startsWith("/message_threads/t-1/messages"));
    assertEquals(post?.body, { message: { message: "Ja, im oberen Apartment." } });
    const eigen = db.tables.gast_berichten.filter((b) => b.afzender === "eigenaar");
    assertEquals(eigen.length, 1);
    assertEquals(eigen[0].verstuurd_door, "u1");
    assertEquals(db.tables.gast_gesprekken[0].laatste_afzender, "eigenaar");
    let fout = "";
    try { await roep({ actie: "stuur", house_id: house.id, gesprek_id: gid, tekst: "  " }); } catch (e) { fout = (e as Error).message; }
    assert(fout.includes("Leeg bericht"));
  });

  await t.step("review beantwoorden", async () => {
    const rid = db.tables.platform_reviews[0].id;
    await roep({ actie: "review_antwoord", house_id: house.id, review_id: rid, tekst: "Dank je, Joost!" });
    assertEquals(verzoeken.find((v) => v.path === "/reviews/r-1/reply")?.body, { reply: { reply: "Dank je, Joost!" } });
    assertEquals(db.tables.platform_reviews[0].beantwoord, true);
    assertEquals(db.tables.platform_reviews[0].antwoord, "Dank je, Joost!");
  });

  await t.step("webhook: nieuw bericht van de gast komt binnen, telt als ongelezen en meldt de eigenaar", async () => {
    const geheim = await afgeleidGeheim(Deno.env.get("CHANNEX_API_KEY")!);
    threads["t-1"].attributes.last_message = { message: "Und Handtücher?", sender: "guest", inserted_at: "2027-01-10T11:00:00" };
    threads["t-1"].attributes.last_message_received_at = "2027-01-10T11:00:00";
    await roep({ event: "message", property_id: PID, timestamp: "2027-01-10T11:00:00Z", payload: {
      id: "m-9", message: "Und Handtücher?", sender: "guest", property_id: PID, booking_id: "bk-1", message_thread_id: "t-1", attachments: [] } },
      { "x-huusta-secret": geheim });
    assert(db.tables.gast_berichten.some((b) => b.channex_message_id === "m-9" && b.afzender === "gast"));
    assertEquals(db.tables.gast_gesprekken[0].ongelezen, 1);
    assertEquals(meldingen.at(-1), { houseId: house.id, soort: "bericht", ota: "Booking.com", gast: "Anna Schmidt", tekst: "Und Handtücher?" });
    // Nieuwe review via webhook.
    await roep({ event: "review", property_id: PID, payload: { id: "r-2", ota: "BookingCom", overall_score: 7.5, content: "Gut", reviewer_name: "Kai", received_at: "2027-01-11T10:00:00" } },
      { "x-huusta-secret": geheim });
    assertEquals(db.tables.platform_reviews.length, 2);
    assertEquals(meldingen.at(-1).soort, "review");
    // Onbekende property: genegeerd, geen fout (anders blijft Channex het opnieuw proberen).
    const r = await roep({ event: "message", property_id: "onbekend", payload: { message_thread_id: "t-1" } }, { "x-huusta-secret": geheim });
    assertEquals(r.genegeerd, "onbekende property");
  });

  await t.step("een ander huis kan niet bij dit gesprek", async () => {
    const ander = db.from("houses").nieuw({ owner_id: "o2", name: "Ander huis", channex_property_id: "prop-2" });
    db.tables.houses.push(ander);
    let fout = "";
    try { await roep({ actie: "gesprek", house_id: ander.id, gesprek_id: gid }); } catch (e) { fout = (e as Error).message; }
    assert(fout.startsWith("4"), fout);
  });
} });
