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
