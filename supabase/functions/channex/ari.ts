// ARI = availability, rates & inventory: wat we naar Channex sturen.
// Pure functies (geen database of netwerk), zodat ze los te testen zijn: deno test supabase/functions/channex/
import { magAankomst, minNachten, prijsVoor, wisseldag } from "./prijs.js";

export type Unit = {
  id: string; parts: string[]; price_pct: number | string; min_nights: number | null; active: boolean;
  channex_room_type_id?: string | null; channex_rate_plan_id?: string | null;
};
export type Booking = { unit_id: string | null; arrival: string; departure: string; status: string };

const DAG = 86400000;
export const plusDagen = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAG).toISOString().slice(0, 10);

// Opeenvolgende dagen met dezelfde waarden samenvoegen tot één bereik (minder data, minder API-aanroepen).
function bereiken<T>(van: string, dagen: number, waarde: (d: string) => T): { date_from: string; date_to: string; v: T }[] {
  const out: { date_from: string; date_to: string; v: T }[] = [];
  for (let i = 0; i < dagen; i++) {
    const d = plusDagen(van, i);
    const v = waarde(d);
    const last = out[out.length - 1];
    if (last && JSON.stringify(last.v) === JSON.stringify(v)) last.date_to = d;
    else out.push({ date_from: d, date_to: d, v });
  }
  return out;
}

// Welke fysieke delen zijn op datum d bezet? Een boeking zonder eenheid (of van een onbekende) bezet alles.
export function bezetteDelen(units: Unit[], bookings: Booking[], d: string): Set<string> {
  const alle = new Set(units.flatMap((u) => u.parts));
  const bezet = new Set<string>();
  for (const b of bookings) {
    if (b.status === "geannuleerd" || !(b.arrival <= d && d < b.departure)) continue;
    const u = units.find((x) => x.id === b.unit_id);
    for (const p of u ? u.parts : alle) bezet.add(p);
  }
  return bezet;
}

// Beschikbaarheid per eenheid: 1 als geen van zijn delen bezet is, anders 0.
export function beschikbaarheid(units: Unit[], bookings: Booking[], van: string, dagen: number) {
  const values: { room_type_id: string; date_from: string; date_to: string; availability: number }[] = [];
  for (const u of units) {
    if (!u.channex_room_type_id) continue;
    for (const r of bereiken(van, dagen, (d) => {
      if (!u.active) return 0;
      const bezet = bezetteDelen(units, bookings, d);
      return u.parts.some((p) => bezet.has(p)) ? 0 : 1;
    })) values.push({ room_type_id: u.channex_room_type_id, date_from: r.date_from, date_to: r.date_to, availability: r.v });
  }
  return values;
}

// Prijs en minimaal aantal nachten per eenheid per dag. Geen prijs = niet verkopen (stop_sell).
export function tarieven(units: Unit[], pricing: Record<string, unknown>, van: string, dagen: number, vandaag = van) {
  const values: Record<string, unknown>[] = [];
  for (const u of units) {
    if (!u.channex_rate_plan_id) continue;
    const pct = Number(u.price_pct) || 100;
    for (const r of bereiken(van, dagen, (d) => {
      const p = prijsVoor(d, pricing, vandaag);
      if (!p || !u.active) return { stop_sell: true };
      // Vaste wisseldag: alleen aankomst en vertrek op die dag (per seizoen; vertrek volgens het seizoen van die datum).
      const w = wisseldag(d, pricing), dow = new Date(d + "T12:00:00Z").getUTCDay();
      return { rate: Math.round((p * pct) / 100).toFixed(2), min_stay_arrival: u.min_nights || minNachten(d, pricing), stop_sell: false,
        closed_to_arrival: !magAankomst(d, pricing), closed_to_departure: w != null && dow !== w };
    })) values.push({ rate_plan_id: u.channex_rate_plan_id, date_from: r.date_from, date_to: r.date_to, ...r.v });
  }
  return values;
}

// ---------------------------------------------------------------------------
// Alleen wijzigingen versturen (Channex: "delta updates on change events")
// ---------------------------------------------------------------------------

export type PerDag<T> = Record<string, Record<string, T>>; // sleutel (room type / rate plan) -> datum -> waarde

export function beschikbaarheidPerDag(units: Unit[], bookings: Booking[], van: string, dagen: number): PerDag<number> {
  const uit: PerDag<number> = {};
  const datums = Array.from({ length: dagen }, (_, i) => plusDagen(van, i));
  const bezet = Object.fromEntries(datums.map((d) => [d, bezetteDelen(units, bookings, d)]));
  for (const u of units) {
    if (!u.channex_room_type_id) continue;
    const per: Record<string, number> = {};
    for (const d of datums) per[d] = !u.active || u.parts.some((p) => bezet[d].has(p)) ? 0 : 1;
    uit[u.channex_room_type_id] = per;
  }
  return uit;
}

export type Tarief = { rate?: string; min_stay_arrival?: number; stop_sell: boolean; closed_to_arrival?: boolean; closed_to_departure?: boolean };

export function tarievenPerDag(units: Unit[], pricing: Record<string, unknown>, van: string, dagen: number, vandaag = van): PerDag<Tarief> {
  const uit: PerDag<Tarief> = {};
  for (const u of units) {
    if (!u.channex_rate_plan_id) continue;
    const pct = Number(u.price_pct) || 100;
    const per: Record<string, Tarief> = {};
    for (let i = 0; i < dagen; i++) {
      const d = plusDagen(van, i);
      const p = prijsVoor(d, pricing, vandaag);
      if (!p || !u.active) { per[d] = { stop_sell: true }; continue; }
      const w = wisseldag(d, pricing), dow = new Date(d + "T12:00:00Z").getUTCDay();
      per[d] = { rate: Math.round((p * pct) / 100).toFixed(2), min_stay_arrival: u.min_nights || minNachten(d, pricing), stop_sell: false,
        closed_to_arrival: !magAankomst(d, pricing), closed_to_departure: w != null && dow !== w };
    }
    uit[u.channex_rate_plan_id] = per;
  }
  return uit;
}

// Vergelijk met wat eerder is verstuurd; geef alleen de gewijzigde dagen terug, samengevoegd tot bereiken.
// Zonder eerdere waarden (oud ontbreekt) gaat alles mee: dat is de volledige sync.
export function verschil<T>(nieuw: PerDag<T>, oud: PerDag<T> | null, veld: string, waarde: (v: T) => Record<string, unknown>) {
  const values: Record<string, unknown>[] = [];
  for (const [sleutel, per] of Object.entries(nieuw)) {
    const vorig = oud?.[sleutel];
    let open: { date_from: string; date_to: string; v: T } | null = null;
    const sluit = () => { if (open) values.push({ [veld]: sleutel, date_from: open.date_from, date_to: open.date_to, ...waarde(open.v) }); open = null; };
    for (const d of Object.keys(per).sort()) {
      const v = per[d];
      const gewijzigd = !vorig || JSON.stringify(vorig[d]) !== JSON.stringify(v);
      if (!gewijzigd) { sluit(); continue; }
      if (open && JSON.stringify(open.v) === JSON.stringify(v) && plusDagen(open.date_to, 1) === d) open.date_to = d;
      else { sluit(); open = { date_from: d, date_to: d, v }; }
    }
    sluit();
  }
  return values;
}
