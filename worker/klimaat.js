// Klimaatoverzicht per maand voor de gastenwebsites: GET /api/klimaat?lat=..&lon=..[&elev=..]
// Haalt 10 volle jaren dagwaarden op uit het Open-Meteo-archief (ERA5) en rekent per maand gemiddelden uit.
// Het antwoord wordt 30 dagen bewaard in de Cloudflare-cache, dus Open-Meteo krijgt per huis zelden een vraag.
// Met de Cloudflare-secret OPEN_METEO_API_KEY gaat de vraag naar de betaalde (commerciële) Open-Meteo-API.
// Zonuren laten we bewust weg: ERA5 schat die in de bergen bijna dubbel zo hoog als gemeten.
// Een zonnige dag is hier een dag met gemiddeld minder dan 40% bewolking.
const JAREN = 10
const BEWAAR = 60 * 60 * 24 * 30
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS' }

export async function klimaat(request, env, ctx) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  const q = new URL(request.url).searchParams
  const lat = Number(q.get('lat')), lon = Number(q.get('lon'))
  const elev = q.get('elev') === null || q.get('elev') === '' ? null : Number(q.get('elev'))
  if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || (elev !== null && (!isFinite(elev) || elev < -500 || elev > 9000))) {
    return json({ error: 'lat en lon zijn verplicht (graden), elev optioneel (meters)' }, 400, 'no-store')
  }
  // Afronden op ~1 km en 10 m: zo delen huizen in dezelfde plek één cache-regel.
  const r = n => Math.round(n * 100) / 100
  const key = new URL('https://huusta.com/api/klimaat')
  key.searchParams.set('lat', r(lat)); key.searchParams.set('lon', r(lon))
  if (elev !== null) key.searchParams.set('elev', Math.round(elev / 10) * 10)
  const cache = caches.default
  const hit = await cache.match(key.toString())
  if (hit) return hit

  const tot = new Date().getUTCFullYear() - 1, van = tot - JAREN + 1
  const sleutel = env && env.OPEN_METEO_API_KEY
  const bron = new URL(sleutel ? 'https://customer-archive-api.open-meteo.com/v1/archive' : 'https://archive-api.open-meteo.com/v1/archive')
  bron.search = new URLSearchParams({
    latitude: r(lat), longitude: r(lon), start_date: van + '-01-01', end_date: tot + '-12-31', timezone: 'auto',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,cloud_cover_mean',
  })
  if (elev !== null) bron.searchParams.set('elevation', Math.round(elev / 10) * 10)
  if (sleutel) bron.searchParams.set('apikey', sleutel)
  const res = await fetch(bron, { headers: { 'user-agent': 'huusta-klimaat/1.0' } })
  if (!res.ok) return json({ error: 'klimaatbron niet bereikbaar (' + res.status + ')' }, 502, 'no-store')
  const data = await res.json()
  const uit = { van, tot, bron: 'Open-Meteo (ERA5)', hoogte: data.elevation, maanden: perMaand(data.daily) }
  const antwoord = json(uit, 200, 'public, max-age=' + BEWAAR)
  ctx.waitUntil(cache.put(key.toString(), antwoord.clone()))
  return antwoord
}

// Per maand (0 = januari): gemiddelde max/min, zonnige dagen, kans op neerslag,
// neerslag in mm per maand en dagen met sneeuwval. Dagen zonder waarde tellen niet mee.
export function perMaand(d) {
  const m = Array.from({ length: 12 }, () => ({ n: 0, tmax: 0, tmin: 0, zonnig: 0, nat: 0, mm: 0, sneeuw: 0, jaren: new Set() }))
  d.time.forEach((t, i) => {
    const v = [d.temperature_2m_max[i], d.temperature_2m_min[i], d.precipitation_sum[i], d.snowfall_sum[i], d.cloud_cover_mean[i]]
    if (v.some(x => x === null || x === undefined)) return
    const [tmax, tmin, mm, sneeuw, wolken] = v
    const s = m[Number(t.slice(5, 7)) - 1]
    s.n++; s.jaren.add(t.slice(0, 4))
    s.tmax += tmax; s.tmin += tmin; s.mm += mm
    if (wolken < 40) s.zonnig++
    if (mm >= 1) s.nat++
    if (sneeuw >= 1) s.sneeuw++
  })
  const een = x => Math.round(x * 10) / 10
  return m.map(s => {
    if (!s.n) return null
    const dagen = s.n / s.jaren.size // dagen per maand in de gemeten jaren
    return {
      tmax: een(s.tmax / s.n), tmin: een(s.tmin / s.n),
      zonnigeDagen: Math.round(s.zonnig / s.n * dagen),
      kansNeerslag: Math.round(s.nat / s.n * 100), neerslagMm: Math.round(s.mm / s.jaren.size),
      sneeuwDagen: een(s.sneeuw / s.n * dagen), kansSneeuw: Math.round(s.sneeuw / s.n * 100),
    }
  })
}

function json(body, status, cacheControl) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cacheControl, ...CORS } })
}
