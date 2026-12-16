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

// Korting voor een lang verblijf (Iemke 13 dec): de eigenaar kiest zelf op mijn.huusta.com.
// p.discounts = { week_pct, month_pct }: vanaf 7 nachten weekkorting, vanaf 28 nachten maandkorting (niet samen).
export function korting(nachten, p) {
  const d = (p && p.discounts) || {}
  if (nachten >= 28 && num(d.month_pct) > 0) return { soort: 'maand', pct: num(d.month_pct) }
  if (nachten >= 7 && num(d.week_pct) > 0) return { soort: 'week', pct: num(d.week_pct) }
  return null
}

// Prijs voor een heel verblijf: elke nacht volgens prijsVoor, daarna de korting voor de lengte.
// Geeft null als een nacht geen prijs heeft (dan is die periode niet te boeken of op aanvraag).
export function verblijf(aankomst, nachten, p, vandaag = iso(new Date())) {
  if (!aankomst || !(nachten > 0)) return null
  const perNacht = []
  for (let i = 0; i < nachten; i++) {
    const v = prijsVoor(iso(new Date(Date.parse(aankomst + 'T00:00:00Z') + i * DAG)), p, vandaag)
    if (!v) return null
    perNacht.push(v)
  }
  const sub = perNacht.reduce((a, b) => a + b, 0)
  const k = korting(nachten, p)
  const bedrag = k ? Math.round((sub * k.pct) / 100) : 0
  return { nachten, perNacht, sub, korting: k ? { ...k, bedrag } : null, totaal: sub - bedrag, gemiddeld: Math.round((sub - bedrag) / nachten), min: minNachten(aankomst, p) }
}

// Laagste prijs per nacht in de komende periode (standaard een jaar): de "vanaf"-prijs.
export function vanaf(p, vandaag = iso(new Date()), dagen = 365) {
  let lo = null
  for (let i = 0; i < dagen; i++) {
    const v = prijsVoor(iso(new Date(Date.parse(vandaag + 'T00:00:00Z') + i * DAG)), p, vandaag)
    if (v && (lo == null || v < lo)) lo = v
  }
  return lo
}

// ---- Prijsschatting voor huizen zonder eigen prijs (voorbeeldsites) ----
// Opslag: houses.content.prijsindicatie = { from, regio, n, gasten, periode, datum, bron, basis[] }.
//   from  = 25e percentiel per nacht van vergelijkbare huizen op Booking.com in een rustige week (gemeten).
//   regio = 'kust' | 'land' | 'bergen' | 'noorden': bepaalt het seizoensverloop hieronder.
// schatting() maakt daar een prijsmodel van in dezelfde vorm als content.pricing, zodat de site
// precies zo rekent als bij een eigenaar met eigen prijzen. Aannames, geen metingen: alleen als indicatie tonen.
const SEIZOEN = {
  kust: [['06-01', '06-30', 1.25], ['07-01', '08-31', 1.6], ['09-01', '09-30', 1.25]],
  land: [['06-01', '06-30', 1.15], ['07-01', '08-31', 1.4], ['09-01', '09-30', 1.15]],
  bergen: [['12-19', '12-31', 1.5], ['01-01', '03-31', 1.5], ['07-01', '08-31', 1.2]],
  noorden: [['02-01', '03-31', 1.2], ['06-15', '08-20', 1.3]],
}
// Nederlandse schoolvakanties (rijksoverheid.nl, alle regio's samen); zomer zit al in het seizoen.
export const SCHOOLVAKANTIES = [
  ['herfstvakantie', '2026-10-10', '2026-10-25', 15], ['kerstvakantie', '2026-12-19', '2027-01-03', 20],
  ['voorjaarsvakantie', '2027-02-13', '2027-02-28', 15], ['meivakantie', '2027-04-24', '2027-05-09', 10],
  ['herfstvakantie', '2027-10-16', '2027-10-31', 15], ['kerstvakantie', '2027-12-25', '2028-01-09', 20],
  ['voorjaarsvakantie', '2028-02-19', '2028-03-05', 15], ['meivakantie', '2028-04-22', '2028-05-07', 10],
]
export function schatting(pi, vandaag = iso(new Date())) {
  const base = Math.round(num(pi && pi.from))
  if (!base) return null
  const j = Number(vandaag.slice(0, 4))
  const seasons = []
  for (const y of [j, j + 1]) for (const [a, b, f] of SEIZOEN[pi.regio] || SEIZOEN.kust) {
    seasons.push({ name: 'seizoen', from: `${y}-${a}`, to: `${y}-${b}`, price: Math.round((base * f) / 5) * 5 })
  }
  const periods = SCHOOLVAKANTIES.map(([title, from, to, uplift]) => ({ title, from, to, kind: 'schoolvakantie', uplift }))
  return { base, seasons, periods, weekend_pct: 0, schatting: true }
}

// ---- Wisseldag (Iemke 13 dec): vaste aankomst- en vertrekdag, per seizoen of als basisregel ----
// p.changeover en seasons[].changeover: '' = zelfde als de basisregel (bij de basis: vrij), 'vrij', of een dag.
// Bijvoorbeeld hoogseizoen min. 7 nachten en wissel op zaterdag, laagseizoen min. 3 nachten en vrij.
export const WISSELDAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag']
const dagNr = (v) => { const i = WISSELDAGEN.indexOf(String(v || '').toLowerCase()); return i < 0 ? null : i }
const weekdag = (datum) => new Date(datum + 'T12:00:00Z').getUTCDay()
// Vaste wisseldag (0 = zondag ... 6 = zaterdag) voor een verblijf dat op deze datum begint, of null (vrij).
export function wisseldag(datum, p) {
  p = p || {}
  const s = (p.seasons || []).find((x) => x.from && x.to && datum >= x.from && datum <= x.to && x.changeover)
  return dagNr(s ? s.changeover : p.changeover)
}
export function magAankomst(datum, p) {
  const w = wisseldag(datum, p)
  return w == null || weekdag(datum) === w
}
// Vertrek mag als het verblijf lang genoeg is en (bij een vaste wisseldag) op die dag eindigt.
export function magVertrek(aankomst, vertrek, p) {
  const n = Math.round((Date.parse(vertrek) - Date.parse(aankomst)) / DAG)
  if (n < minNachten(aankomst, p)) return false
  const w = wisseldag(aankomst, p)
  return w == null || weekdag(vertrek) === w
}

// Kortingscode in het boekingsformulier van de eigen site (aanbiedingen met code en de terugkeercode voor oud-gasten).
// codes: [{ code, pct, from, to, min_nights, titel }]; from/to gelden voor de aankomstdatum. Geeft { code, pct, titel } of null.
export function kortingscode(invoer, codes, aankomst, nachten) {
  const k = String(invoer || '').trim().toUpperCase()
  if (!k) return null
  for (const c of codes || []) {
    if (!c || String(c.code || '').trim().toUpperCase() !== k || !(Number(c.pct) > 0)) continue
    if (c.from && aankomst < c.from) continue
    if (c.to && aankomst > c.to) continue
    if (Number(c.min_nights) > 0 && nachten < Number(c.min_nights)) continue
    return { code: k, pct: Math.min(100, Number(c.pct)), titel: c.titel || '' }
  }
  return null
}
