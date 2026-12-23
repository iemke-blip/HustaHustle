// Tests voor de iCal-agendakoppeling (zonder netwerk): deno test -A supabase/functions/ical/test.ts
Deno.env.set("HUUSTA_TEST", "1");
Deno.env.set("SUPABASE_URL", "https://vnkqiorzrawvhysrbkmj.supabase.co");
Deno.env.set("HUUSTA_INTERN_SECRET", "geheim");
import { assert, assertEquals } from "jsr:@std/assert@1";
import { leesIcs, schrijfIcs } from "./ics.ts";
import { deps, handler } from "./index.ts";
import { NepDb } from "../channex/test.ts";

const AIRBNB = `BEGIN:VCALENDAR\r\nPRODID:-//Airbnb Inc//Hosting Calendar 1.0//EN\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nDTEND;VALUE=DATE:20991215\r\nDTSTART;VALUE=DATE:20991210\r\nUID:1418fb94e984-abc@airbnb.com\r\nDESCRIPTION:Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMXXXX\\nPhone Number (Last 4 Digits): 1234\r\nSUMMARY:Reserved\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTEND;VALUE=DATE:20991224\r\nDTSTART;VALUE=DATE:20991220\r\nUID:7f2a-def@airbnb.com\r\nSUMMARY:Airbnb (Not available)\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTSTART:20200101T150000Z\r\nDTEND:20200105T100000Z\r\nUID:oud@airbnb.com\r\nSUMMARY:Reserved\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;

Deno.test("Airbnb-agenda lezen, eigen agenda schrijven", () => {
  const b = leesIcs(AIRBNB);
  assertEquals(b.length, 3);
  assertEquals(b[0], { uid: "1418fb94e984-abc@airbnb.com", van: "2099-12-10", tot: "2099-12-15", titel: "Reserved" });
  assertEquals(b[2].van, "2020-01-01");
  const ics = schrijfIcs("Chalet - Beneden", [{ uid: "x@huusta.com", van: "2027-03-10", tot: "2027-03-13", titel: "Bezet" }], new Date("2026-12-23T10:00:00Z"));
  assert(ics.includes("DTSTART;VALUE=DATE:20270310\r\nDTEND;VALUE=DATE:20270313"));
  assert(ics.endsWith("END:VCALENDAR\r\n"));
  assertEquals(leesIcs(ics)[0].tot, "2027-03-13", "wat we schrijven kunnen we ook lezen");
});

Deno.test({ name: "iCal: exporteren per eenheid en importeren van Airbnb", sanitizeResources: false, sanitizeOps: false, fn: async (t) => {
  const db = new NepDb();
  // deno-lint-ignore no-explicit-any
  deps.admin = () => db as any;
  // deno-lint-ignore no-explicit-any
  deps.user = () => ({ auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) }, from: (x: string) => db.from(x) }) as any;
  let agenda = AIRBNB;
  deps.fetch = async (url: string) => url.startsWith("https://www.airbnb.com/") ? new Response(agenda) : new Response("nee", { status: 404 });

  const house = db.from("houses").nieuw({ owner_id: "o1", name: "Chalet", content: { guests: 10 } });
  db.tables.houses = [house];
  const tok = (n: number) => String(n).repeat(32).slice(0, 32);
  db.tables.house_units = [
    { id: "bg", house_id: house.id, title: "Beneden", parts: ["bg"], active: true, ical_token: tok(1), sort: 0 },
    { id: "bk", house_id: house.id, title: "Boven klein", parts: ["bk"], active: true, ical_token: tok(2), sort: 1 },
    { id: "huis", house_id: house.id, title: "Hele huis", parts: ["bg", "bk"], active: true, ical_token: tok(3), sort: 2 },
  ];
  db.tables.bookings = [
    { id: "b1", house_id: house.id, unit_id: "bk", source: "site", status: "nieuw", arrival: "2099-01-10", departure: "2099-01-13", guest_name: "Geheim" },
    { id: "b2", house_id: house.id, unit_id: null, source: "blokkade", status: "nieuw", arrival: "2099-02-01", departure: "2099-02-08" },
    { id: "b3", house_id: house.id, unit_id: "bg", source: "site", status: "geannuleerd", arrival: "2099-03-01", departure: "2099-03-05" },
  ];
  db.tables.ical_feeds = [];
  const post = async (body: unknown, headers: Record<string, string> = { authorization: "Bearer x" }) => {
    const r = await handler(new Request("http://x/ical", { method: "POST", body: JSON.stringify(body), headers }));
    return [r.status, await r.json()] as const;
  };
  const get = async (pad: string) => { const r = await handler(new Request(`http://x/ical/${pad}`)); return [r.status, await r.text()] as const; };

  await t.step("export: per eenheid alleen wat haar bezet, zonder gastgegevens", async () => {
    const [s1, beneden] = await get(`${tok(1)}.ics`);
    assertEquals(s1, 200);
    const bl = leesIcs(beneden);
    assertEquals(bl.map((b) => b.van), ["2099-02-01"], "blokkade hele huis wel, boven klein en geannuleerd niet");
    assert(!beneden.includes("Geheim"));
    const [, huis] = await get(`${tok(3)}.ics`);
    assertEquals(leesIcs(huis).map((b) => b.van).sort(), ["2099-01-10", "2099-02-01"], "hele huis bezet door boven klein");
    const [s404] = await get(`${"f".repeat(32)}.ics`);
    assertEquals(s404, 404);
  });

  await t.step("import: blokken van Airbnb worden boekingen; verlopen blokken niet", async () => {
    db.tables.ical_feeds.push(db.from("ical_feeds").nieuw({ house_id: house.id, unit_id: "huis", platform: "Airbnb", url: "https://www.airbnb.com/calendar/ical/123.ics?s=abc", actief: true }));
    const [s, r] = await post({ actie: "ophalen", house_id: house.id });
    assertEquals(s, 200);
    assertEquals(r.feeds[0].nieuw, 2);
    const ical = db.tables.bookings.filter((b) => b.source === "ical");
    assertEquals(ical.map((b) => [b.arrival, b.departure, b.unit_id, b.ota_name]), [["2099-12-10", "2099-12-15", "huis", "Airbnb"], ["2099-12-20", "2099-12-24", "huis", "Airbnb"]]);
    // Nog een keer ophalen verandert niets (geen onnodige updates naar Channex).
    const [, r2] = await post({ actie: "ophalen" }, { "x-huusta-secret": "geheim" });
    assertEquals([r2.feeds[0].nieuw, r2.feeds[0].geannuleerd], [0, 0]);
  });

  await t.step("import: verdwenen blok wordt geannuleerd; export naar Airbnb stuurt Airbnb-blokken niet terug", async () => {
    agenda = AIRBNB.replace(/BEGIN:VEVENT\r\nDTEND;VALUE=DATE:20991224[\s\S]*?END:VEVENT\r\n/, "");
    const [, r] = await post({ actie: "ophalen", house_id: house.id });
    assertEquals(r.feeds[0].geannuleerd, 1);
    const [, naarAirbnb] = await get(`${tok(1)}.ics?zonder=airbnb`);
    assertEquals(leesIcs(naarAirbnb).map((b) => b.van), ["2099-02-01"]);
    const [, naarBooking] = await get(`${tok(1)}.ics?zonder=booking`);
    assertEquals(leesIcs(naarBooking).map((b) => b.van).sort(), ["2099-02-01", "2099-12-10"], "Booking krijgt de Airbnb-boeking wel");
  });

  await t.step("foute link of foute sleutel", async () => {
    db.tables.ical_feeds.push(db.from("ical_feeds").nieuw({ house_id: house.id, unit_id: null, platform: "Booking.com", url: "https://admin.booking.com/hotel/ical/x.ics", actief: true }));
    const [, r] = await post({ actie: "ophalen", house_id: house.id });
    assert(r.feeds[1].fout.includes("404"));
    const [s] = await post({ actie: "ophalen" }, { "x-huusta-secret": "fout" });
    assertEquals(s, 401);
  });
} });
