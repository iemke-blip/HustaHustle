// Tests voor de Channex-koppeling.
//   Rekenregels (zonder netwerk):       deno test -A supabase/functions/channex/test.ts
//   Ook tegen Channex staging:          CHANNEX_API_KEY=... deno test -A supabase/functions/channex/test.ts
// De database wordt nagebootst in het geheugen (NepDb), Channex is bij de tweede variant echt (staging).
Deno.env.set("HUUSTA_TEST", "1");
Deno.env.set("SUPABASE_URL", "https://vnkqiorzrawvhysrbkmj.supabase.co");
import { assert, assertEquals } from "jsr:@std/assert@1";
import { beschikbaarheid, beschikbaarheidPerDag, tarieven, tarievenPerDag, verschil, type Unit } from "./ari.ts";
import { korting, magAankomst, magVertrek, minNachten, prijsVoor, schatting, vanaf, verblijf, wisseldag } from "./prijs.js";

// ---------------------------------------------------------------------------
// Rekenregels
// ---------------------------------------------------------------------------

// Trattenbach: beneden, boven klein, boven groot, boven samen (klein+groot), hele huis.
const units: Unit[] = [
  { id: "bg", parts: ["bg"], price_pct: 45, min_nights: null, active: true, channex_room_type_id: "rt-bg", channex_rate_plan_id: "rp-bg" },
  { id: "bk", parts: ["bk"], price_pct: 30, min_nights: null, active: true, channex_room_type_id: "rt-bk", channex_rate_plan_id: "rp-bk" },
  { id: "bgr", parts: ["bgr"], price_pct: 60, min_nights: null, active: true, channex_room_type_id: "rt-bgr", channex_rate_plan_id: "rp-bgr" },
  { id: "boven", parts: ["bk", "bgr"], price_pct: 85, min_nights: null, active: true, channex_room_type_id: "rt-boven", channex_rate_plan_id: "rp-boven" },
  { id: "huis", parts: ["bg", "bk", "bgr"], price_pct: 100, min_nights: 3, active: true, channex_room_type_id: "rt-huis", channex_rate_plan_id: "rp-huis" },
];
const opDag = (vals: any[], rt: string, d: string) => vals.find((v) => v.room_type_id === rt && v.date_from <= d && d <= v.date_to)?.availability;

Deno.test("boeking van boven klein sluit boven samen en het hele huis, niet beneden", () => {
  const av = beschikbaarheid(units, [{ unit_id: "bk", arrival: "2027-02-10", departure: "2027-02-13", status: "nieuw" }], "2027-02-01", 30);
  assertEquals(opDag(av, "rt-bk", "2027-02-11"), 0);
  assertEquals(opDag(av, "rt-boven", "2027-02-11"), 0);
  assertEquals(opDag(av, "rt-huis", "2027-02-12"), 0);
  assertEquals(opDag(av, "rt-bg", "2027-02-11"), 1);
  assertEquals(opDag(av, "rt-bgr", "2027-02-11"), 1);
  assertEquals(opDag(av, "rt-huis", "2027-02-13"), 1, "vertrekdag is weer vrij");
  // Per eenheid hooguit drie bereiken: vrij, bezet, vrij.
  assertEquals(av.filter((v) => v.room_type_id === "rt-huis").length, 3);
});

Deno.test("geannuleerde boeking telt niet, onbekende eenheid blokkeert alles", () => {
  const av = beschikbaarheid(units, [
    { unit_id: "bg", arrival: "2027-03-01", departure: "2027-03-05", status: "geannuleerd" },
    { unit_id: null, arrival: "2027-03-10", departure: "2027-03-11", status: "nieuw" },
  ], "2027-03-01", 20);
  assertEquals(opDag(av, "rt-bg", "2027-03-02"), 1);
  for (const u of units) assertEquals(opDag(av, u.channex_room_type_id!, "2027-03-10"), 0);
});

Deno.test("prijzen per eenheid volgen de prijsregels en het percentage", () => {
  const pricing = { base: 200, weekend_pct: 10, min_nights: 2, seasons: [{ from: "2027-12-19", to: "2028-01-05", price: 400, min_nights: 7 }] };
  assertEquals(prijsVoor("2027-06-07", pricing, "2027-01-01"), 200); // maandag
  assertEquals(prijsVoor("2027-06-11", pricing, "2027-01-01"), 220); // vrijdag
  assertEquals(minNachten("2027-12-20", pricing), 7);
  const rs = tarieven(units, pricing, "2027-06-07", 7, "2027-01-01") as any[];
  const huisMa = rs.find((r) => r.rate_plan_id === "rp-huis" && r.date_from <= "2027-06-07" && "2027-06-07" <= r.date_to);
  assertEquals(huisMa.rate, "200.00");
  assertEquals(huisMa.min_stay_arrival, 3, "eenheid heeft eigen minimum");
  const bgVr = rs.find((r) => r.rate_plan_id === "rp-bg" && r.date_from <= "2027-06-11" && "2027-06-11" <= r.date_to);
  assertEquals(bgVr.rate, "99.00"); // 45% van 220
  assertEquals(bgVr.min_stay_arrival, 2);
  const zonder = tarieven(units, {}, "2027-06-07", 3) as any[];
  assert(zonder.every((r) => r.stop_sell === true), "zonder prijs niet verkopen");
});

Deno.test("alleen wijzigingen: één prijsdag aanpassen geeft één bereik, niets aanpassen niets", () => {
  const pricing = { base: 200, min_nights: 2 };
  const oud = tarievenPerDag(units, pricing, "2027-06-01", 60, "2027-01-01");
  // Volledige sync: per eenheid één bereik (geen weekendtoeslag), samen in één aanroep.
  const vol = verschil(oud, null, "rate_plan_id", (v) => ({ ...v }));
  assertEquals(vol.length, units.length);
  assertEquals(verschil(oud, oud, "rate_plan_id", (v) => ({ ...v })), []);
  // Seizoen van 3 dagen erbij: alleen die dagen, per eenheid één bereik.
  const nieuw = tarievenPerDag(units, { ...pricing, seasons: [{ from: "2027-06-10", to: "2027-06-12", price: 300 }] }, "2027-06-01", 60, "2027-01-01");
  const d = verschil(nieuw, oud, "rate_plan_id", (v) => ({ ...v })) as any[];
  assertEquals(d.length, units.length);
  const huis = d.find((r) => r.rate_plan_id === "rp-huis");
  assertEquals([huis.date_from, huis.date_to, huis.rate], ["2027-06-10", "2027-06-12", "300.00"]);
});

Deno.test("alleen wijzigingen: boeking van boven klein raakt alleen die data en eenheden", () => {
  const leeg = beschikbaarheidPerDag(units, [], "2027-02-01", 30);
  const na = beschikbaarheidPerDag(units, [{ unit_id: "bk", arrival: "2027-02-10", departure: "2027-02-13", status: "nieuw" }], "2027-02-01", 30);
  const d = verschil(na, leeg, "room_type_id", (v) => ({ availability: v })) as any[];
  assertEquals(d.map((r) => r.room_type_id).sort(), ["rt-bk", "rt-boven", "rt-huis"]);
  assert(d.every((r) => r.date_from === "2027-02-10" && r.date_to === "2027-02-12" && r.availability === 0));
});

// ---------------------------------------------------------------------------
// Nagebootste database (alleen wat de functie gebruikt)
// ---------------------------------------------------------------------------

type Row = Record<string, any>;
export class NepDb {
  tables: Record<string, Row[]> = {};
  seq = 1;
  from(t: string) { this.tables[t] ??= []; return new Q(this, t); }
}
class Q {
  f: ((r: Row) => boolean)[] = [];
  op = "select"; val: any = null; opts: any = {}; terug = false; een: "" | "single" | "maybe" = "";
  constructor(public db: NepDb, public t: string) {}
  select(_c?: string) { if (this.op !== "select") this.terug = true; return this; }
  insert(v: any) { this.op = "insert"; this.val = v; return this; }
  update(v: any) { this.op = "update"; this.val = v; return this; }
  upsert(v: any, o: any) { this.op = "upsert"; this.val = v; this.opts = o; return this; }
  delete() { this.op = "delete"; return this; }
  eq(k: string, v: any) { this.f.push((r) => r[k] === v); return this; }
  neq(k: string, v: any) { this.f.push((r) => r[k] !== v); return this; }
  gte(k: string, v: any) { this.f.push((r) => r[k] >= v); return this; }
  lt(k: string, v: any) { this.f.push((r) => r[k] < v); return this; }
  in(k: string, v: any[]) { this.f.push((r) => v.includes(r[k])); return this; }
  is(k: string, v: any) { this.f.push((r) => (r[k] ?? null) === v); return this; }
  not(k: string, _o: string, _v: null) { this.f.push((r) => r[k] != null); return this; }
  order(_k: string, _o?: unknown) { return this; }
  limit(_n: number) { return this; }
  single() { this.een = "single"; return this; }
  maybeSingle() { this.een = "maybe"; return this; }
  nieuw(r: Row): Row { return { id: crypto.randomUUID(), created_at: new Date(Date.now() + this.db.seq++).toISOString(), ...r }; }
  run() {
    const rows = this.db.tables[this.t];
    let out: Row[] = [];
    if (this.op === "select") out = rows.filter((r) => this.f.every((f) => f(r)));
    if (this.op === "insert") { out = [this.val].flat().map((r) => this.nieuw(r)); rows.push(...out); }
    if (this.op === "update") { out = rows.filter((r) => this.f.every((f) => f(r))); out.forEach((r) => Object.assign(r, this.val)); }
    if (this.op === "delete") { out = rows.filter((r) => this.f.every((f) => f(r))); this.db.tables[this.t] = rows.filter((r) => !out.includes(r)); }
    if (this.op === "upsert") {
      const keys = this.opts.onConflict.split(",");
      for (const v of [this.val].flat()) {
        const er = rows.find((r) => keys.every((k: string) => r[k] === v[k]));
        if (er) { Object.assign(er, v); out.push(er); } else { const n = this.nieuw(v); rows.push(n); out.push(n); }
      }
    }
    const data = this.een ? (out[0] ?? null) : (this.op === "select" || this.terug ? out : null);
    if (this.een === "single" && !out[0]) return { data: null, error: { message: "geen rij" } };
    return { data: structuredClone(data), error: null };
  }
  then(ok: (v: any) => any, nok?: (e: any) => any) { try { return Promise.resolve(this.run()).then(ok, nok); } catch (e) { return Promise.reject(e).then(ok, nok); } }
}

// ---------------------------------------------------------------------------
// Tegen Channex staging (alleen met CHANNEX_API_KEY)
// ---------------------------------------------------------------------------

const KEY = Deno.env.get("CHANNEX_API_KEY");
Deno.test({ name: "Trattenbach koppelen, synchroniseren en een boeking verwerken (Channex staging)", ignore: !KEY, sanitizeResources: false, sanitizeOps: false, fn: async (t) => {
  const { deps, handler } = await import("./index.ts");
  const { cx, afgeleidGeheim } = await import("./api.ts");
  const db = new NepDb();
  // deno-lint-ignore no-explicit-any
  deps.admin = () => db as any;
  // deno-lint-ignore no-explicit-any
  deps.user = () => ({ auth: { getUser: async () => ({ data: { user: { id: "u1", email: "test@huusta.com" } } }) }, from: (t: string) => db.from(t) }) as any;

  const house = db.from("houses").nieuw({
    owner_id: "o1", name: `Trattenbach 21 (test ${new Date().toISOString().slice(0, 16)})`, country: "Oostenrijk", region: "Pinzgau",
    address: "Trattenbach 21, 5742 Wald im Pinzgau", sleeps: 10, channex_property_id: null,
    content: { place: "Wald im Pinzgau", coords: [47.2489, 12.2245], tz: "Europe/Vienna", pricing: { base: 450, weekend_pct: 10, min_nights: 3,
      seasons: [{ name: "Kerst", from: "2026-12-19", to: "2027-01-06", price: 750, min_nights: 7 }] } },
  });
  db.tables.houses = [house];
  db.tables.onboarding_steps = [{ owner_id: "o1", step: "kanalen", status: "open" }];
  db.tables.house_units = [
    ["Beneden (8 pers.)", 8, ["bg"], 45], ["Boven klein (4 pers.)", 4, ["bk"], 30], ["Boven groot (10 pers., sauna)", 10, ["bgr"], 65],
    ["Boven samen (10 pers.)", 10, ["bk", "bgr"], 85], ["Hele huis (10 pers.)", 10, ["bg", "bk", "bgr"], 100],
  ].map(([title, max_guests, parts, price_pct], i) => db.from("house_units").nieuw({ house_id: house.id, title, max_guests, parts, price_pct, min_nights: null, sort: i, active: true }));
  const roep = async (body: unknown, headers: Record<string, string> = {}) => {
    const r = await handler(new Request("http://x/", { method: "POST", body: JSON.stringify(body), headers: { authorization: "Bearer x", ...headers } }));
    const j = await r.json();
    if (r.status >= 300) throw new Error(`${r.status} ${JSON.stringify(j)}`);
    return j;
  };

  let pid = "";
  await t.step("koppel", async () => {
    const r = await roep({ actie: "koppel", house_id: house.id });
    console.log("koppel:", r);
    pid = r.property_id;
    assert(pid);
    assertEquals(r.eenheden, 5);
    assert(db.tables.house_units.every((u) => u.channex_room_type_id && u.channex_rate_plan_id));
    assertEquals(db.tables.onboarding_steps[0].status, "bezig");
    // Tweede keer koppelen maakt niets dubbel.
    await roep({ actie: "koppel", house_id: house.id });
    const rts = await cx("GET", `/room_types?filter[property_id]=${pid}&pagination[limit]=100`);
    assertEquals(rts.data.length, 5);
  });

  await t.step("prijzen staan in Channex", async () => {
    const boven = db.tables.house_units.find((u) => u.title.startsWith("Boven samen"))!;
    const r = await cx("GET", `/restrictions?filter[property_id]=${pid}&filter[date][gte]=2027-03-01&filter[date][lte]=2027-03-07&filter[restrictions]=rate,min_stay_arrival`);
    const dag = r.data[boven.channex_rate_plan_id]["2027-03-01"]; // maandag
    console.log("boven samen 1 maart:", dag);
    assertEquals(Number(dag.rate), Math.round(450 * 0.85));
    assertEquals(dag.min_stay_arrival, 3);
    const kerst = r.data; void kerst;
  });

  await t.step("boeking van boven klein (via Channex) sluit boven samen en hele huis", async () => {
    // Testboeking aanmaken in Channex via de Booking CRS-app (zoals een OTA-boeking binnenkomt).
    const klein = db.tables.house_units.find((u) => u.title.startsWith("Boven klein"))!;
    try {
      await cx("POST", "/applications/install", { application_installation: { property_id: pid, application_code: "booking_crs" } });
    } catch (e) { console.log("CRS-app:", (e as Error).message); }
    const b = await cx("POST", "/bookings", { booking: {
      property_id: pid, ota_reservation_code: `HUUSTA-TEST-${Date.now()}`, ota_name: "Offline", arrival_date: "2027-03-10", departure_date: "2027-03-13",
      currency: "EUR", payment_collect: "property", payment_type: "bank_transfer",
      customer: { name: "Test", surname: "Gast", mail: "gast@example.com", country: "NL" },
      rooms: [{ room_type_id: klein.channex_room_type_id, rate_plan_id: klein.channex_rate_plan_id,
        days: { "2027-03-10": "140.00", "2027-03-11": "140.00", "2027-03-12": "140.00" }, occupancy: { adults: 2, children: 0, infants: 0 } }],
    } });
    console.log("testboeking:", b.data.id);
    // Webhook nabootsen zoals Channex hem stuurt (de echte webhook komt na deploy).
    const geheim = await afgeleidGeheim(KEY!);
    const rev = b.data.attributes?.revision_id;
    await roep({ event: "booking", property_id: pid, payload: rev ? { booking_id: b.data.id, revision_id: rev, property_id: pid } : {} }, { "x-huusta-secret": geheim });
    const rijen = db.tables.bookings ?? [];
    console.log("bookings:", rijen.map((r) => [r.status, r.arrival, r.departure, r.guest_name, r.unit_id === klein.id]));
    assertEquals(rijen.length, 1);
    assertEquals(rijen[0].unit_id, klein.id);
    // Channex verwerkt ARI-updates in een wachtrij: even geduld.
    const verwacht = { "Beneden": 1, "Boven klein": 0, "Boven groot": 1, "Boven samen": 0, "Hele huis": 0 };
    let per: Record<string, number> = {};
    for (let i = 0; i < 12; i++) {
      const av = await cx("GET", `/availability?filter[property_id]=${pid}&filter[date][gte]=2027-03-10&filter[date][lte]=2027-03-12`);
      per = Object.fromEntries(db.tables.house_units.map((u) => [u.title.split(" (")[0], av.data[u.channex_room_type_id]["2027-03-11"]]));
      if (JSON.stringify(per) === JSON.stringify(verwacht)) break;
      await new Promise((r) => setTimeout(r, 5000));
    }
    console.log("beschikbaar 11 maart:", per);
    assertEquals(per, verwacht);

    // Annuleren (zoals een gast dat op Booking.com doet): alles weer vrij.
    const boekingBody = { property_id: pid, ota_reservation_code: b.data.attributes.ota_reservation_code, ota_name: "Offline",
      arrival_date: "2027-03-10", departure_date: "2027-03-13", currency: "EUR", status: "cancelled",
      customer: { name: "Test", surname: "Gast", mail: "gast@example.com", country: "NL" },
      rooms: [{ room_type_id: klein.channex_room_type_id, rate_plan_id: klein.channex_rate_plan_id,
        days: { "2027-03-10": "140.00", "2027-03-11": "140.00", "2027-03-12": "140.00" }, occupancy: { adults: 2, children: 0, infants: 0 } }] };
    await cx("PUT", `/bookings/${b.data.id}`, { booking: boekingBody });
    for (let i = 0; i < 6 && db.tables.bookings[0].status !== "geannuleerd"; i++) {
      await roep({ event: "booking_cancellation", property_id: pid, payload: {} }, { "x-huusta-secret": geheim }); // zonder revision: via de feed
      if (db.tables.bookings[0].status !== "geannuleerd") await new Promise((r) => setTimeout(r, 4000));
    }
    assertEquals(db.tables.bookings[0].status, "geannuleerd");
    const alleVrij = { "Beneden": 1, "Boven klein": 1, "Boven groot": 1, "Boven samen": 1, "Hele huis": 1 };
    for (let i = 0; i < 12; i++) {
      const av = await cx("GET", `/availability?filter[property_id]=${pid}&filter[date][gte]=2027-03-10&filter[date][lte]=2027-03-12`);
      per = Object.fromEntries(db.tables.house_units.map((u) => [u.title.split(" (")[0], av.data[u.channex_room_type_id]["2027-03-11"]]));
      if (JSON.stringify(per) === JSON.stringify(alleVrij)) break;
      await new Promise((r) => setTimeout(r, 5000));
    }
    console.log("na annuleren, 11 maart:", per);
    assertEquals(per, alleVrij);
  });

  await t.step("kanalen-link (Airbnb/Booking koppelen)", async () => {
    const r = await roep({ actie: "kanalen", house_id: house.id });
    console.log("kanalen-url:", r.url.replace(/oauth_session_key=[^&]+/, "oauth_session_key=…"));
    assert(r.url.includes("/auth/exchange?"));
  });

  await t.step("nachtelijke run", async () => {
    const r = await roep({ actie: "nacht" }, { "x-huusta-secret": await afgeleidGeheim(KEY!) });
    console.log("nacht:", JSON.stringify(r));
    const fout = await handler(new Request("http://x/", { method: "POST", body: "{}", headers: { "x-huusta-secret": "fout" } }));
    assertEquals(fout.status, 401);
  });

  console.log("logboek:", (db.tables.channex_log ?? []).map((l) => `${l.ok ? "ok " : "FOUT"} ${l.kind}: ${l.message}`).join("\n"));
} });

Deno.test("verblijf: week- en maandkorting, schatting en vanaf-prijs", () => {
  const p = { base: 100, discounts: { week_pct: 10, month_pct: 25 } };
  assertEquals(korting(6, p), null);
  assertEquals(korting(7, p), { soort: "week", pct: 10 });
  assertEquals(korting(28, p), { soort: "maand", pct: 25 });
  const w = verblijf("2027-05-01", 7, p, "2027-01-01")!;
  assertEquals([w.sub, w.korting!.bedrag, w.totaal], [700, 70, 630]);
  assertEquals(verblijf("2027-05-01", 3, { seasons: [{ from: "2027-05-01", to: "2027-05-02", price: 90 }] }, "2027-01-01"), null);
  const s = schatting({ from: 180, regio: "bergen" }, "2026-12-13")!;
  assertEquals(vanaf(s, "2026-12-13"), 180);
  assertEquals(prijsVoor("2027-01-12", s, "2026-12-13"), 270); // skiseizoen x1,5
});

Deno.test("wisseldag per seizoen: hoogseizoen zaterdag en min. 7, laagseizoen vrij en min. 3", () => {
  const p = { base: 150, changeover: "vrij", min_nights: 3, seasons: [{ from: "2027-07-01", to: "2027-08-31", price: 300, min_nights: 7, changeover: "zaterdag" }] };
  assertEquals(wisseldag("2027-07-10", p), 6);
  assertEquals(wisseldag("2027-05-12", p), null);
  assert(magAankomst("2027-07-10", p) && !magAankomst("2027-07-12", p));
  assert(magVertrek("2027-07-10", "2027-07-17", p) && !magVertrek("2027-07-10", "2027-07-16", p));
  assert(magVertrek("2027-05-12", "2027-05-15", p) && !magVertrek("2027-05-12", "2027-05-14", p));
  const rs = tarieven(units, p, "2027-07-05", 7, "2027-01-01") as any[];
  const ma = rs.find((r) => r.rate_plan_id === "rp-huis" && r.date_from <= "2027-07-05" && "2027-07-05" <= r.date_to);
  const za = rs.find((r) => r.rate_plan_id === "rp-huis" && r.date_from <= "2027-07-10" && "2027-07-10" <= r.date_to);
  assertEquals([ma.closed_to_arrival, ma.closed_to_departure], [true, true]);
  assertEquals([za.closed_to_arrival, za.closed_to_departure], [false, false]);
});
