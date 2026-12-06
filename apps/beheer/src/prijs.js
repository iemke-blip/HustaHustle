// Prijs per nacht volgens de prijsregels van de eigenaar (houses.content.pricing).
// LET OP: dit bestand staat twee keer in de repo en moet gelijk blijven:
//   apps/beheer/src/prijs.js (beheeromgeving, kalender) en supabase/functions/channex/prijs.js (Airbnb/Booking via Channex).
// scripts/build-cloudflare.sh controleert dat.
const DAG = 86400000
const num = (v, d = 0) => (v === '' || v == null || isNaN(Number(v)) ? d : Number(v))
export const iso = (d) => d.toISOString().slice(0, 10)

// p = content.pricing; datum en vandaag als 'YYYY-MM-DD'.
export function prijsVoor(datum, p, vandaag = iso(new Date())) {
  p = p || {}
  const s = (p.seasons || []).find((x) => x.from && x.to && datum >= x.from && datum <= x.to && num(x.price))
  let prijs = s ? num(s.price) : num(p.base)
  if (!prijs) return null
  const dow = new Date(datum + 'T12:00:00Z').getUTCDay()
  if (dow === 5 || dow === 6) prijs *= 1 + num(p.weekend_pct) / 100
  const ups = (p.periods || []).filter((x) => x.from && datum >= x.from && datum <= (x.to || x.from)).map((x) => num(x.uplift))
  if (ups.length) prijs *= 1 + Math.max(...ups) / 100
  const dagen = Math.round((Date.parse(datum) - Date.parse(vandaag)) / DAG)
  if (p.lastminute?.days && dagen <= num(p.lastminute.days)) prijs *= 1 - num(p.lastminute.pct) / 100
  else if (p.early?.days && dagen >= num(p.early.days)) prijs *= 1 - num(p.early.pct) / 100
  if (p.floor && prijs < num(p.floor)) prijs = num(p.floor)
  return Math.round(prijs)
}

// Minimaal aantal nachten bij aankomst op deze datum: seizoen gaat voor de basisregel.
export function minNachten(datum, p) {
  p = p || {}
  const s = (p.seasons || []).find((x) => x.from && x.to && datum >= x.from && datum <= x.to && num(x.min_nights))
  return Math.max(1, num(s?.min_nights, num(p.min_nights, 1)))
}
