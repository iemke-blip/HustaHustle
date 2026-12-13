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
