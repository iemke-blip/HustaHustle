#!/usr/bin/env bash
# Bouwt alles wat de Cloudflare-worker serveert in ./dist:
#   dist/crm/   het CRM (crm.huusta.com)
#   dist/site/  de publieke site (huusta.com): landingspagina, voorbeeldhuizen en previewlinks (/p/)
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
# De prijsregels staan in de beheeromgeving en in de Channex-koppeling; ze moeten gelijk zijn.
cmp -s apps/beheer/src/prijs.js supabase/functions/channex/prijs.js || echo "WAARSCHUWING: apps/beheer/src/prijs.js en supabase/functions/channex/prijs.js verschillen" >&2
(cd apps/crm && npm ci && npm run build)
cp -a apps/crm/dist dist/crm
(cd apps/beheer && npm ci && npm run build)
cp -a apps/beheer/dist dist/beheer
cp -a apps/site dist/site
# Template-JSX vooraf vertalen (snelle voorbeeld- en klantsites, geen Babel in de browser).
(cd scripts/kit && npm ci --silent) && node scripts/kit/compile.js dist/site/voorbeeld/template/kit Chrome Live Share Extra Home Huis3D ZomerDag HuisEerst MaakEigen Surf Sferen HuisCompleet Unit Booking BoekLive Omgeving Guest Privacy App
node scripts/kit/css.js dist/site/voorbeeld/template
# Previewlinks: bron is apps/voorbeeld (README blijft buiten de site).
mkdir -p dist/site/p && cp apps/voorbeeld/index.html apps/voorbeeld/vergelijk.html apps/voorbeeld/preview.js apps/voorbeeld/base.js apps/voorbeeld/aanvul.js apps/voorbeeld/opzet.js apps/voorbeeld/rekensom.js dist/site/p/
# Prijsregels ook in de browser (prijs per periode, kortingen, schatting): zelfde bron als beheer en Channex.
{ echo '(function () {'; sed 's/^export //' apps/beheer/src/prijs.js; echo 'window.VHPrijs = { prijsVoor, minNachten, korting, verblijf, vanaf, schatting, iso, wisseldag, magAankomst, magVertrek, WISSELDAGEN, kortingscode };'; echo '})();'; } > dist/site/p/prijs.js
# Live klantsites (<naam>.huusta.com): dezelfde renderer, zonder noindex.
mkdir -p dist/site/p/live && cp apps/voorbeeld/live.html dist/site/p/live/index.html
# Offertepagina (huusta.com/offerte/#<token>): akkoord en eerste betaling via Mollie.
mkdir -p dist/site/offerte && cp apps/offerte/index.html dist/site/offerte/index.html
# De landingspagina direct op / (de ../../-paden vallen daar terug op de root).
cp apps/site/ui_kits/hustahustle-landing/index.html dist/site/index.html
# SEO: FAQ-schema uit de vragen op de pagina.
node scripts/seo.js dist/site/index.html dist/site/ui_kits/hustahustle-landing/index.html
node scripts/partners.js dist/site
