// Prijs en regels van een verblijf op de eigen site. De server rekent altijd zelf; wat de browser stuurt telt niet.
// Zelfde prijsregels als het beheer, de site en Channex (prijs.js).
// @ts-ignore gedeeld JavaScript-bestand zonder types
import { kortingscode, magAankomst, magVertrek, minNachten, vanaf, verblijf } from "../channex/prijs.js";

// deno-lint-ignore no-explicit-any
type Any = any;
export type Eenheid = { id: string; title: string; max_guests: number; price_pct: number | string; min_nights: number | null; active: boolean };
export type Instelling = { aanbetaling_pct: number; rest_dagen: number };
export type Regel = { soort: string; bedrag: number; nachten?: number; pct?: number; code?: string; personen?: number; tarief?: number };
export type Offerte = { regels: Regel[]; totaal: number; aanbetaling: number; rest_voor: string | null; nachten: number; unit_id: string | null };

export class BoekFout extends Error {
  constructor(public code: string, public extra: Record<string, unknown> = {}) { super(code); }
}

const DAG = 86400000;
const num = (v: unknown) => { const n = Number(v); return v === "" || v == null || !Number.isFinite(n) ? 0 : n; };
const cent = (n: number) => Math.round(n * 100) / 100;
export const plusDagen = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAG).toISOString().slice(0, 10);
export const isDatum = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(Date.parse(s)).toISOString().slice(0, 10) === s;
// "Vandaag" in Nederland, niet in UTC.
export const vandaagNL = (nu = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(nu);

// Geldige kortingscodes uit het beheer: aanbiedingen met code en de terugkeercode voor oud-gasten.
export function codes(c: Any, vandaag: string) {
  const uit = (c.promos ?? []).filter((p: Any) => p && p.active && String(p.code ?? "").trim() && num(p.pct) > 0 && (!p.to || p.to >= vandaag));
  const t = c.terugkeer ?? {};
  if (t.aan && num(t.pct) > 0 && String(t.code ?? "").trim()) uit.push({ code: t.code, pct: t.pct, min_nights: t.min_nights });
  return uit;
}

export function offerte(o: {
  content: Any; sleeps?: number | null; units: Eenheid[]; unit_id?: string | null; unit_naam?: string | null;
  arrival: string; departure: string; adults: number; children: number; code?: string | null; inst: Instelling; vandaag: string;
}): Offerte {
  const c = o.content ?? {}, P = c.pricing ?? {}, prijs = c.price ?? {};
  if (!isDatum(o.arrival) || !isDatum(o.departure) || o.departure <= o.arrival) throw new BoekFout("datum");
  if (o.arrival < o.vandaag || o.arrival > plusDagen(o.vandaag, 730)) throw new BoekFout("datum");
  const nachten = Math.round((Date.parse(o.departure) - Date.parse(o.arrival)) / DAG);
  if (nachten > 60) throw new BoekFout("datum");
  if (!Number.isInteger(o.adults) || !Number.isInteger(o.children) || o.adults < 1 || o.children < 0) throw new BoekFout("gasten");

  const actief = o.units.filter((u) => u.active);
  if (o.units.length && !actief.length) throw new BoekFout("eenheid");
  let unit = o.unit_id ? actief.find((u) => u.id === o.unit_id) : undefined;
  if (o.unit_id && !unit) throw new BoekFout("eenheid");
  if (!unit && actief.length === 1) unit = actief[0];
  const naam = (unit?.title ?? o.unit_naam ?? "").trim().toLowerCase();
  const siteUnits = (c.units ?? []).filter((x: Any) => x && x.name);
  const su = siteUnits.find((x: Any) => String(x.name).trim().toLowerCase() === naam);

  const max = unit?.max_guests || num(su?.max) || num(c.guests) || num(o.sleeps) || 2;
  if (o.adults + o.children > max) throw new BoekFout("gasten", { max });

  // Factor op de huisprijs: percentage van de eenheid (zelfde als Channex), anders eenheid.from / huis.from zoals op de site.
  let f = 1;
  if (unit) f = num(unit.price_pct) / 100 || 1;
  else if (su && siteUnits.length > 1) {
    const hf = num(prijs.from) || num(vanaf(P, o.vandaag));
    if (!num(su.from) || !hf) throw new BoekFout("prijs");
    f = num(su.from) / hf;
  }

  const min = Math.max(1, unit?.min_nights || minNachten(o.arrival, P));
  if (!magAankomst(o.arrival, P)) throw new BoekFout("wisseldag");
  if (nachten < min) throw new BoekFout("nachten", { min });
  if (!unit?.min_nights && !magVertrek(o.arrival, o.departure, P)) throw new BoekFout("wisseldag");
  const v = verblijf(o.arrival, nachten, P, o.vandaag);
  if (!v) throw new BoekFout("prijs");

  const regels: Regel[] = [];
  const sub = Math.round(v.sub * f);
  regels.push({ soort: "verblijf", nachten, bedrag: sub });
  let verblijfNetto = sub;
  if (v.korting) {
    const k = Math.round(v.korting.bedrag * f);
    regels.push({ soort: v.korting.soort, pct: v.korting.pct, bedrag: -k });
    verblijfNetto -= k;
  }
  if (o.code) {
    const kc = kortingscode(o.code, codes(c, o.vandaag), o.arrival, nachten);
    if (!kc) throw new BoekFout("code");
    const k = Math.round((verblijfNetto * kc.pct) / 100);
    regels.push({ soort: "code", code: kc.code, pct: kc.pct, bedrag: -k });
    verblijfNetto -= k;
  }
  const clean = num(su?.clean) || num(P.clean) || num(prijs.clean);
  if (clean > 0) regels.push({ soort: "schoonmaak", bedrag: cent(clean) });
  const tb = num(P.tourist_tax);
  if (tb > 0) regels.push({ soort: "toeristenbelasting", personen: o.adults, nachten, tarief: tb, bedrag: cent(o.adults * nachten * tb) });

  const totaal = cent(regels.reduce((s, r) => s + r.bedrag, 0));
  if (!(totaal >= 1)) throw new BoekFout("prijs");
  // Aanbetaling in hele euro's. Ligt de aankomst binnen de termijn voor de restbetaling, dan alles ineens.
  const restVoor = plusDagen(o.arrival, -o.inst.rest_dagen);
  const alles = o.inst.aanbetaling_pct >= 100 || restVoor <= o.vandaag;
  const aanbetaling = alles ? totaal : Math.min(totaal, Math.max(1, Math.ceil((totaal * o.inst.aanbetaling_pct) / 100)));
  return { regels, totaal, aanbetaling, rest_voor: aanbetaling < totaal ? restVoor : null, nachten, unit_id: unit?.id ?? null };
}
