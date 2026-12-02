// Eén worker voor alle Huusta-adressen. Op host kiest hij welke map uit dist/ hij serveert:
//   crm.huusta.com          -> dist/crm  (single-page app: onbekende paden geven index.html)
//   mijn.huusta.com         -> dist/beheer (beheeromgeving voor eigenaren, single-page app)
//   www.huusta.com          -> doorsturen naar huusta.com
//   huusta.com en de rest   -> dist/site (landingspagina, /voorbeeld/, /p/)
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const host = url.hostname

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

    let res = await serve(env, request, url, prefix + url.pathname)
    if (res.status === 404 && isCrm) res = await serve(env, request, url, '/crm/')
    if (res.status === 404) {
      const body = await serve(env, request, url, '/site/404.html')
      if (body.ok) return new Response(body.body, { status: 404, headers: body.headers })
    }
    return res
  },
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
