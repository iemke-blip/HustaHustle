// Eén worker voor alle Huusta-adressen. Op host kiest hij welke map uit dist/ hij serveert:
//   crm.huusta.com          -> dist/crm  (single-page app: onbekende paden geven index.html)
//   mijn.huusta.com         -> dist/beheer (beheeromgeving voor eigenaren, single-page app)
//   www.huusta.com          -> doorsturen naar huusta.com
//   <naam>.huusta.com       -> live site van een klant: dist/site/p/live/ haalt de inhoud
//                              op via site_get(<naam>); bestanden (template, scripts) uit dist/site
//   huusta.com en de rest   -> dist/site (landingspagina, /voorbeeld/, /p/)
//   /api/klimaat (elke host) -> klimaatoverzicht per maand voor de gastenwebsites (worker/klimaat.js)
//   /api/reis (elke host) -> vliegvelden en treinstations bij het huis, met kilometers (worker/reis.js)
//   /api/omgevingsfoto (elke host) -> eigen kopie van omgevingsfoto's van Wikimedia Commons (worker/foto.js)
import { klimaat } from './klimaat.js'
import { reis } from './reis.js'
import { omgevingsfoto } from './foto.js'

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const host = url.hostname

    if (url.pathname === '/api/klimaat') return klimaat(request, env, ctx)
    if (url.pathname === '/api/reis') return reis(request, env, ctx)
    if (url.pathname === '/api/omgevingsfoto') return omgevingsfoto(request, env, ctx)

    if (host.startsWith('www.')) {
      url.hostname = host.slice(4)
      return Response.redirect(url.toString(), 301)
    }

    // Beheeromgeving voor eigenaren (lokaal: ?__mijn).
    if (host.startsWith('mijn.') || (host === '127.0.0.1' || host === 'localhost') && url.searchParams.has('__mijn')) {
      const res = await serve(env, request, url, '/beheer' + url.pathname)
      return res.status === 404 ? serve(env, request, url, '/beheer/') : res
    }

    // Lokaal (wrangler dev) kun je het CRM openen met ?__crm.
    const isCrm = host.startsWith('crm.') || (host === '127.0.0.1' || host === 'localhost') && url.searchParams.has('__crm')
    const prefix = isCrm ? '/crm' : '/site'

    // Klantsite op een subdomein: de pagina zelf is altijd p/live/, de rest komt uit de site.
    const slug = klantSlug(host)
    if (slug) {
      if (url.pathname === '/' || url.pathname === '/index.html') {
        const res = await serve(env, request, url, '/site/p/live/')
        if (slug !== TESTHUIS) return res
        const h = new Headers(res.headers)
        h.set('x-robots-tag', 'noindex, nofollow')
        return new Response(res.body, { status: res.status, headers: h })
      }
      if (url.pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n', { headers: { 'content-type': 'text/plain' } })
      const res = await serve(env, request, url, '/site' + url.pathname)
      if (res.status === 404) return serve(env, request, url, '/site/p/live/')
      return res
    }

    let res = await serve(env, request, url, prefix + url.pathname)
    if (res.status === 404 && isCrm) res = await serve(env, request, url, '/crm/')
    if (res.status === 404) {
      const body = await serve(env, request, url, '/site/404.html')
      if (body.ok) return new Response(body.body, { status: 404, headers: body.headers })
    }
    return res
  },
}

// Eén label vóór huusta.com dat niet van ons zelf is, bijv. chalet-trattenbach.huusta.com.
// Lokaal testen: open /p/live/?site=<naam>.
const TESTHUIS = 'testhuis' // proefboekingen, zie supabase/migrations/20261223000400_testhuis.sql
const EIGEN = new Set(['crm', 'www', 'mijn'])
function klantSlug(host) {
  const m = /^([a-z0-9-]+)\.huusta\.com$/.exec(host)
  if (!m || EIGEN.has(m[1])) return null
  return m[1]
}

async function serve(env, request, url, path) {
  const target = new URL(url)
  target.pathname = path
  target.searchParams.delete('__crm')
  target.searchParams.delete('__mijn')
  const res = await env.ASSETS.fetch(new Request(target, request))
  // Doorverwijzingen van de assets (bijv. map zonder slash) zonder onze /crm- of /site-prefix teruggeven.
  const loc = res.headers.get('Location')
  if (loc && res.status >= 300 && res.status < 400) {
    const l = new URL(loc, target)
    l.host = url.host
    l.protocol = url.protocol
    l.pathname = l.pathname.replace(/^\/(crm|site|beheer)(?=\/|$)/, '') || '/'
    const h = new Headers(res.headers)
    h.set('Location', l.toString())
    return new Response(null, { status: res.status, headers: h })
  }
  return res
}
