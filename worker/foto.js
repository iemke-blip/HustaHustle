// Omgevingsfoto's van Wikimedia Commons via ons eigen adres: GET /api/omgevingsfoto?pad=/wikipedia/commons/thumb/...
// Bezoekers haalden ze eerst rechtstreeks bij Wikimedia; die weigert soms (429, te veel verzoeken) en dan bleef het vak leeg.
// Nu bewaart de Cloudflare-cache een eigen kopie (tot een jaar), dus Wikimedia krijgt per foto zelden een vraag.
// Maker, licentie en link naar Commons staan onder elke foto (kit/Extra.jsx, AreaPhotos).
// Lukt het ophalen niet, dan sturen we door naar het origineel; de pagina verbergt de foto als ook dat niet lukt.
const BEWAAR = 60 * 60 * 24 * 365
const PAD = /^\/wikipedia\/commons\/(thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/[^?#\\]+\.jpe?g$/i

export async function omgevingsfoto(request, env, ctx) {
  const pad = new URL(request.url).searchParams.get('pad') || ''
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Alleen GET', { status: 405 })
  if (!PAD.test(pad) || pad.length > 900) return new Response('Onbekende foto', { status: 400 })
  // pad is nog gecodeerd zoals op Commons (%27 enzovoort) en gaat zo door.
  const bron = 'https://' + (/^\/wikipedia\/commons\/thumb\//.test(pad) ? 'thumb' : 'upload') + '.wikimedia.org' + pad
  if (!PAD.test(new URL(bron).pathname)) return new Response('Onbekende foto', { status: 400 }) // geen ../ eruit
  const cache = caches.default
  const key = 'https://huusta.com/api/omgevingsfoto?pad=' + encodeURIComponent(pad)
  const hit = await cache.match(key)
  if (hit) return hit
  for (let i = 0; i < 2; i++) {
    let res
    try { res = await fetch(bron, { headers: { 'user-agent': 'huusta-omgevingsfoto/1.0' } }) } catch { continue }
    if (res.ok && /^image\/jpeg/.test(res.headers.get('content-type') || '')) {
      const uit = new Response(res.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=' + BEWAAR + ', immutable', 'x-content-type-options': 'nosniff' } })
      ctx.waitUntil(cache.put(key, uit.clone()))
      return uit
    }
    if (res.status === 404) break
    await new Promise(r => setTimeout(r, 600))
  }
  return new Response(null, { status: 302, headers: { location: bron, 'cache-control': 'no-store' } })
}
