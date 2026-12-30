// Vliegvelden en treinstations bij het huis (Iemke, 27 dec 2026): GET /api/reis?lat=..&lon=..
// De lijst zit in worker/reisdata.json (gemaakt met scripts/reis/maak.py). Afstand en rijtijd over de weg komen van de
// gratis OSRM-server van FOSSGIS (OpenStreetMap); één vraag per plek, daarna 30 dagen in de Cloudflare-cache.
// Is die server er niet, dan geven we de afstand hemelsbreed (vogel: true) en bewaren we het antwoord niet.
// Bewust geen vluchten of tickets: de gast blijft op de site.
import DATA from './reisdata.json'

const BEWAAR = 60 * 60 * 24 * 30
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS' }
// Verre bestemmingen: verder dan ~3.800 km van Utrecht (de Canarische Eilanden, Turkije en Cyprus vallen er dus buiten).
// Dan noemen we ook het vliegveld waar je vanuit Nederland rechtstreeks op vliegt. Alleen landen die we nagekeken hebben;
// voor andere verre landen blijft dat weg en staan er gewoon de vliegvelden in de buurt.
const UTRECHT = [52.09, 5.12], VER = 3800, AANKOMST = ['JNB', 'CPT']
const OSRM = 'https://routing.openstreetmap.de/routed-car/route/v1/driving/'

export async function reis(request, env, ctx) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  const q = new URL(request.url).searchParams, lat = Number(q.get('lat')), lon = Number(q.get('lon'))
  if (!q.get('lat') || !q.get('lon') || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json({ error: 'lat en lon zijn verplicht (graden)' }, 400, 'no-store')
  // Afronden op ~1 km: huizen op dezelfde plek delen één antwoord, en de precieze ligging gaat niet naar buiten.
  const r = n => Math.round(n * 100) / 100, ver = isVer(lat, lon), sleutel = 'https://huusta.com/api/reis?v=' + (ver ? 2 : 1) + '&lat=' + r(lat) + '&lon=' + r(lon)
  const hit = await caches.default.match(sleutel)
  if (hit) return hit
  const K = ver ? kandidatenVer(r(lat), r(lon)) : kandidaten(r(lat), r(lon))
  let wegen = null, geenWeg = false
  try { wegen = await rijden(r(lat), r(lon), K) } catch (e) { geenWeg = e.message === 'geen weg' }
  const bewaar = wegen ? BEWAAR : geenWeg ? 60 * 60 * 24 : 0
  const antwoord = json({ ...kies(K, wegen), ...(ver && { ver, aankomst: aankomst(K, wegen) }), vogel: !wegen }, 200, bewaar ? 'public, max-age=' + bewaar : 'no-store')
  if (bewaar) ctx.waitUntil(caches.default.put(sleutel, antwoord.clone()))
  return antwoord
}

function hemelsbreed(a, b, c, d) {
  const R = Math.PI / 180, x = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(x))
}
const dichtbij = (lijst, lat, lon, n, max) => lijst.map(x => ({ x, km: hemelsbreed(lat, lon, x[0], x[1]) })).filter(k => k.km <= max).sort((a, b) => a.km - b.km).slice(0, n)

// Ruim kiezen op hemelsbreed; de weg beslist daarna wat echt het dichtstbij is (bergen, baaien).
export function kandidaten(lat, lon) {
  const V = dichtbij(DATA.vliegvelden, lat, lon, 5, 250), G = dichtbij(DATA.vliegvelden.filter(x => x[4]), lat, lon, 2, 250)
  const S = dichtbij(DATA.stations, lat, lon, 4, 80), GS = dichtbij(DATA.stations.filter(x => x[3]), lat, lon, 3, 100), uniek = L => L.filter((k, i) => L.findIndex(o => o.x === k.x) === i)
  return [...uniek([...V, ...G]).map(k => ({ soort: 'v', naam: k.x[2], code: k.x[3], groot: !!k.x[4], land: k.x[5], km: k.km, lat: k.x[0], lon: k.x[1] })),
    ...uniek([...S, ...GS]).map(k => ({ soort: 's', naam: k.x[2], groot: !!k.x[3], km: k.km, lat: k.x[0], lon: k.x[1] }))]
}

export const isVer = (lat, lon) => hemelsbreed(UTRECHT[0], UTRECHT[1], lat, lon) > VER

// Ver weg: vliegvelden over de grens vallen af (Maputo voor een huis bij het Krugerpark), de aankomsthaven komt erbij.
export function kandidatenVer(lat, lon) {
  const K = kandidaten(lat, lon), h = dichtbij(DATA.vliegvelden.filter(x => AANKOMST.includes(x[3])), lat, lon, 1, 1500)[0]
  if (!h) return K
  return [...K.filter(k => k.soort !== 'v' || k.land === h.x[5]), { soort: 'a', naam: h.x[2], code: h.x[3], land: h.x[5], km: h.km, lat: h.x[0], lon: h.x[1] }]
}
export function aankomst(K, wegen) {
  const i = K.findIndex(k => k.soort === 'a')
  return i < 0 ? null : { naam: K[i].naam, code: K[i].code, km: Math.max(1, Math.round(wegen ? wegen[i].km : K[i].km)) }
}

// Eén rit huis, plek, huis, plek enzovoort: elke even etappe is de weg van de plek naar het huis of terug.
async function rijden(lat, lon, K) {
  if (!K.length) return []
  const punten = [lon + ',' + lat]
  K.forEach(k => punten.push(k.lon + ',' + k.lat, lon + ',' + lat))
  const res = await fetch(OSRM + punten.join(';') + '?overview=false&steps=true', { headers: { 'user-agent': 'huusta-reis/1.0' }, signal: AbortSignal.timeout(9000) })
  // 400 = geen route tussen twee van de plekken, bijvoorbeeld een eiland zonder veerboot.
  if (!res.ok) throw new Error(res.status === 400 ? 'geen weg' : 'osrm ' + res.status)
  const d = await res.json()
  return K.map((k, i) => { const e = d.routes[0].legs[i * 2 + 1]; return { ver: d.waypoints[i * 2 + 1].distance > 3000, km: e.distance / 1000, min: e.duration / 60, boot: e.steps.some(s => s.mode === 'ferry') } })
}

export function kies(K, wegen) {
  const L = K.map((k, i) => { const w = wegen && wegen[i]; return { ...k, km: w ? w.km : k.km, boot: !!(w && w.boot),
    // Rijtijd telt mee in de volgorde (bergwegen), maar OSRM rekent bij vliegvelden soms een omweg; daarom een bovengrens.
    tijd: w ? Math.min(w.min, w.km * 1.1 + 10) : k.km, ver: !!(w && w.ver) } })
    // Ligt de dichtstbijzijnde weg ver van de plek, dan komt de auto er niet (Tanger vanaf Spanje).
    .filter(k => !k.ver).sort((a, b) => a.tijd - b.tijd)
  const V = L.filter(k => k.soort === 'v'), S = L.filter(k => k.soort === 's')
  // Met de boot alleen als dat veel sneller is dan over land (Corfu vanaf Saranda) of als er geen andere weg is.
  const land = V.find(v => !v.boot), Vb = land ? V.filter(v => !v.boot || v.tijd < land.tijd * 0.7) : V
  const grens = Vb.length ? Math.max(90, Vb[0].tijd * 2) : 0
  let v = Vb.filter(k => k.tijd <= grens).slice(0, wegen ? 3 : 1)
  const g = Vb.find(k => k.groot) || V.find(k => k.groot)
  if (wegen && g && !v.includes(g) && g.tijd <= 180) v = [...v.slice(0, 2), g]
  const s = S.filter(k => !k.boot && k.tijd <= (wegen ? 90 : 60)), groot = s.find(k => k.groot)
  // Een klein station alleen noemen als het echt scheelt.
  const klein = s[0] && s[0] !== groot && (!groot || groot.km > s[0].km * 1.3 + 5) && s[0]
  const uit = k => ({ naam: k.naam, ...(k.code && { code: k.code }), km: Math.max(1, Math.round(k.km)), ...(k.boot && { boot: true }) })
  const opKm = L => L.filter(Boolean).sort((a, b) => a.km - b.km).map(uit)
  return { vliegvelden: opKm(v), stations: opKm([klein, groot]) }
}

function json(data, status, cache) {
  return new Response(JSON.stringify(data), { status, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } })
}
