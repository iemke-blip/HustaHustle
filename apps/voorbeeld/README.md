# Voorbeeldsite per eigenaar

`/p/#<token>` toont de gastenwebsite-template met de gegevens van één huis uit Supabase
(`houses.content`, `houses.photos`, `houses.template`). De token komt uit de tabel `previews`
(30 dagen geldig). Het ophalen gaat via de functie `preview_get`, die elk bezoek logt in
`preview_views` en als `preview_bekeken` in de tijdlijn van de lead.

- `index.html`, `preview.js`: laden de template uit `/voorbeeld/template/` (zelfde site) en vullen hem.
- `base.js`: basisinstellingen, afgeleid van voorbeeldhuis Almenruh. Alles wat huisgebonden is,
  wordt door `preview.js` overschreven of leeg gemaakt.
- Foto's staan in de Supabase-bucket `huisfotos` als `<house_id>/img/<key>.jpg`, met keys
  hero, living, kitchen, bedroom, terrace, extra, owner, detail, sfeer1–3.

Uitrollen: kopieer deze map naar `p/` op de site waar `/voorbeeld/template/` staat.

- `vergelijk.html`: vergelijker met dezelfde token (`/p/vergelijk.html#<token>`). Leest `houses.content.vergelijker`
  (`rows` [onderdeel, uitleg, nu, voorbeeld, bevinding], `kansen` [titel, tekst], `gemeten`). Bezoek telt als versie `vergelijk`.
  De voorbeeldsite toont een knop erheen zodra die data er is.
- Prijzen (13 dec): het prijsblok toont standaard één "vanaf"-prijs; kiest de gast aankomst en vertrek, dan de prijs
  voor die periode (met week-/maandkorting en eindschoonmaak), ook in het boekscherm. Rekenen gaat met `/p/prijs.js`,
  bij het bouwen gemaakt uit `apps/beheer/src/prijs.js` (zelfde regels als beheer en Channex). Model:
  `content.pricing` van de eigenaar (mijn.huusta.com, incl. `discounts {week_pct, month_pct}`), of op voorbeeldsites
  zonder eigen prijs `content.prijsindicatie` = { from, regio ('kust'|'land'|'bergen'|'noorden'), n, gasten, periode,
  datum, bron, basis [{name, url, prijs, plaats}] }; `schatting()` maakt daar seizoenen + NL-schoolvakanties van.
  Schattingen nooit op live sites; uitleg en Booking-referenties achter "Hoe komt deze prijs tot stand?".
  Alleen een prijstekst (`price.note`) = alleen "vanaf" met "Alle prijzen".
  Wisseldag (13 dec): `pricing.changeover` en `seasons[].changeover` ('vrij' of een dag, leeg = basis); de kalender
  maakt andere aankomst-/vertrekdagen en te korte verblijven grijs (CalendarMonth `closed`), Channex krijgt
  closed_to_arrival/closed_to_departure.
- Direct boeken (16 dec): blok "Waarom direct bij ons boeken?" (`VHDirect` in `kit/Extra.jsx`, na de beschikbaarheid) met de extra's
  die de eigenaar op mijn.huusta.com/Promotie aanzet (`content.direct = { extras: { <sleutel>: { aan, tekst } }, eigen: [{ titel, tekst }] }`),
  plus de terugkeercode voor oud-gasten (`content.terugkeer = { aan, code, pct, min_nights }`). Live alleen wat aan staat; voorbeeldsites
  zonder keuze tonen een gemarkeerd voorbeeld. Het boekscherm heeft een kortingscodeveld (aanbiedingen met code + terugkeercode,
  `kortingscode()` in prijs.js) en de lijst "Inbegrepen als je direct boekt"; de gastenmap toont de terugkeercode.
  Let op: codes staan in de publieke content; bij echt online boeken (Mollie) de code ook op de server controleren.
- Proefsite (19 dec, experiment E9): eigenaren maken zelf een voorbeeldsite op `huusta.com/proefsite` (pagina in `apps/site/proefsite/`,
  edge function `supabase/functions/proefsite`). Eigen foto's en eigen tekst; een Airbnb/Booking-link wordt alleen als link bewaard
  (geen scraping), een eigen site wordt op verzoek van de eigenaar opgehaald. `content.proef = { datum, link, platform, eigen_site, bron }`
  laat op de voorbeeldsite de balk "Je gratis proefsite · Zet hem live" zien. Lead: bron `proefsite`, event `proefsite_gemaakt`, taak "Proefsite opvolgen".
- Verhuurbureau (30 dec): `content.direct = { uit: true, via: '<naam bureau>' }` haalt het blok en de teksten over direct boeken weg en zet "Boeken via <naam>" bij de prijs.
