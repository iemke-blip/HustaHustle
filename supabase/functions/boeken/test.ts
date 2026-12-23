// deno test -A supabase/functions/boeken/test.ts
// Rekenregels en mailteksten; de hele keten (database, betalen, mails) staat in keten.test.ts.
import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import { eigenaarmail, gastmail, html } from "./mails.ts";
import { BoekFout, offerte } from "./reken.ts";
import { formulier } from "./stripe.ts";

const vandaag = "2027-01-10";
const inst = { aanbetaling_pct: 30, rest_dagen: 42 };
const basis = {
  content: { guests: 8, pricing: { base: 100, clean: 80, tourist_tax: 2.5, min_nights: 3, discounts: { week_pct: 10 } }, promos: [{ active: true, code: "ZOMER", pct: 10 }] },
  units: [], arrival: "2027-06-05", departure: "2027-06-12", adults: 2, children: 1, inst, vandaag,
};
const fout = (o: Record<string, unknown>, code: string) =>
  assertEquals((assertThrows(() => offerte({ ...basis, ...o } as typeof basis), BoekFout) as BoekFout).code, code);
const eenheid = (o = {}) => ({ id: "u1", title: "Boven", max_guests: 4, price_pct: 65, min_nights: null, active: true, ...o });

Deno.test("prijs: weekkorting, code, schoonmaak en toeristenbelasting", () => {
  const o = offerte({ ...basis, code: "zomer" });
  assertEquals(o.regels.map((r) => [r.soort, r.bedrag]), [["verblijf", 700], ["week", -70], ["code", -63], ["schoonmaak", 80], ["toeristenbelasting", 35]]);
  assertEquals([o.totaal, o.aanbetaling, o.rest_voor], [682, 205, "2027-04-24"]);
});
Deno.test("dicht bij aankomst: alles ineens", () => {
  const o = offerte({ ...basis, arrival: "2027-02-05", departure: "2027-02-10" });
  assertEquals([o.aanbetaling === o.totaal, o.rest_voor], [true, null]);
});
Deno.test("eenheid: percentage en maximum van de eenheid", () => {
  const o = offerte({ ...basis, units: [eenheid(), eenheid({ id: "u2", title: "Hele huis", price_pct: 100, max_guests: 8 })], unit_id: "u1" });
  assertEquals([o.regels[0].bedrag, o.unit_id], [455, "u1"]);
  fout({ units: [eenheid()], adults: 4 }, "gasten");
  fout({ units: [eenheid()], unit_id: "anders" }, "eenheid");
});
Deno.test("regels van de eigenaar gelden", () => {
  fout({ departure: "2027-06-07" }, "nachten");
  fout({ arrival: "2027-01-09" }, "datum");
  fout({ arrival: "2027-02-31" }, "datum");
  fout({ code: "NEP" }, "code");
  fout({ adults: 0 }, "gasten");
  fout({ adults: 1.5 }, "gasten");
  fout({ content: { guests: 8 } }, "prijs");
  fout({ content: { guests: 8, pricing: { base: 100, changeover: "zondag" } } }, "wisseldag");
});
Deno.test("stripe-formulier: geneste velden", () => assertEquals(decodeURIComponent(formulier({ a: { b: { 0: "x" } }, c: true, d: undefined }).toString()), "a[b][0]=x&c=true"));

const g = {
  huis: "Chalet <b>", unit: null, link: "https://x.huusta.com/#boeking=abc", betaald: 205, nu: 477, eigenaar: "Jan",
  inst: { iban: "NL91ABNA0417164300", iban_naam: "J. Jansen", inchecken: "16:00", uitchecken: "10:00", adres: "Dorp 1", aankomst: { nl: "Sleutelkastje 1234" } },
  b: { ...offerte({ ...basis }), nummer: "HU-ABC234", guest_name: "Eva Bos", guest_email: "eva@test.nl", arrival: "2027-06-05", departure: "2027-06-12", adults: 2, children: 1, amount: 745, lang: "nl", betaalwijze: "overboeking", voorwaarden: { annuleren_dagen: 30, borg: 300 } },
};
Deno.test("mails: elke soort in elke taal, zonder lege waarden", () => {
  for (const lang of ["nl", "en", "de"]) for (const s of ["reservering", "bevestiging", "aanbetaling_herinnering", "rest_herinnering", "rest_ontvangen", "aankomst", "annulering", "conflict"] as const) {
    const m = gastmail(s, { ...g, b: { ...g.b, lang } }, { terug: 100 });
    assert(!/undefined|null|NaN|Invalid/.test(m.onderwerp + m.tekst), s + lang + m.tekst);
  }
  for (const s of ["eigenaar_nieuw", "eigenaar_rest", "eigenaar_aanbetaling_open", "eigenaar_rest_laat", "eigenaar_aankomst_leeg", "eigenaar_conflict", "eigenaar_dubbel"] as const) assert(!/undefined|null|NaN/.test(eigenaarmail(s, g).tekst), s);
  assert(gastmail("reservering", g).tekst.includes("NL91ABNA0417164300"));
  assert(!gastmail("bevestiging", g).tekst.includes("Sleutelkastje"));
  assert(!html(g.huis, "hoi <script>", "nl", "").includes("<script>"));
});
