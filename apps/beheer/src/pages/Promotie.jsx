import { useState } from 'react'
import { AiKnop, Card, Rijen, SaveBar, useConcept, useHuis } from '../lib.jsx'

// Voordelen van direct boeken (Iemke 16 dec): de eigenaar zet extra's aan die gasten alleen krijgen als ze via de
// eigen site boeken. Komt in content.direct en verschijnt als blok "Waarom direct bij ons boeken?" op de site
// (apps/voorbeeld/preview.js + template kit/Extra.jsx, waar ook de vertalingen staan).
export const DIRECT_EXTRAS = [
  ['geenkosten', 'Geen boekingskosten', 'Bij jou betalen gasten geen boekingskosten. Op de platforms gaat er 15% of meer naar Airbnb of Booking.com, vaak verwerkt in de prijs voor de gast.', ''],
  ['besteprijs', 'Altijd de beste prijs', 'Alleen aanzetten als je prijs op je eigen site echt nooit hoger is dan op Booking of Airbnb.', 'Hier betaal je nooit meer dan op andere sites.'],
  ['welkom', 'Welkomstpakket', 'Bijvoorbeeld een fles wijn, streekproducten of ontbijt voor de eerste ochtend.', 'bijv. Fles wijn en kaas uit het dorp'],
  ['vroeglaat', 'Eerder inchecken of later uitchecken', 'Als het past met de schoonmaak.', 'bijv. Inchecken vanaf 13:00 als het huis klaar is'],
  ['beddengoed', 'Beddengoed en handdoeken inbegrepen', 'Handig als je dat via de platforms apart rekent.', ''],
  ['sauna', 'Sauna inbegrepen', 'Of een andere voorziening die je normaal apart rekent.', 'bijv. Sauna en hottub zonder extra kosten'],
  ['parkeren', 'Gratis parkeren', '', ''],
  ['annuleren', 'Soepeler annuleren', 'Ruimere annuleringsvoorwaarden dan op de platforms.', 'bijv. Gratis annuleren tot 14 dagen voor aankomst'],
  ['partner', 'Korting bij een lokale partner', 'Spreek iets af met een skischool, fietsverhuur of restaurant.', 'bijv. 10% korting bij Skischule Wald'],
  ['contact', 'Direct contact met de eigenaar', '', ''],
]

function codeVoor(naam) {
  const w = String(naam || '').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').trim().split(/\s+/).filter((x) => x.length > 2 && !/^(chalet|casa|villa|huis|haus|maison|the|het|de)$/i.test(x))[0] || 'WELKOM'
  return (w.slice(0, 10) + 'TERUG').toUpperCase()
}

export default function Promotie() {
  const { house } = useHuis()
  const k = useConcept()
  const { c, set } = k
  const [onderwerp, setOnderwerp] = useState('')
  const [posts, setPosts] = useState(null)
  const [gekopieerd, setGekopieerd] = useState('')
  const actief = (c.promos || []).filter((x) => x.active && x.title)
  const site = house.site_status === 'live' && house.slug ? `https://${house.slug}.huusta.com` : ''
  const direct = c.direct || {}
  const extras = direct.extras || {}
  const zetExtra = (k, v) => set('direct', { ...direct, extras: { ...extras, [k]: { ...(extras[k] || {}), ...v } } })
  const tk = c.terugkeer || {}
  const zetTk = (v) => set('terugkeer', { code: tk.code || codeVoor(house.name), pct: tk.pct ?? 10, ...tk, ...v })
  const siteNaam = site || 'onze eigen website'
  const minTxt = Number(tk.min_nights) > 0 ? ` (vanaf ${tk.min_nights} nachten)` : ''
  const kaartje = `Fijn dat je er was!\n\nKom je nog eens terug? Boek dan direct via ${siteNaam} met code ${tk.code || codeVoor(house.name)}. Je krijgt ${tk.pct ?? 10}% korting op je volgende verblijf${minTxt}.\n\nThanks for staying with us! Coming back? Book directly at ${siteNaam} with code ${tk.code || codeVoor(house.name)} for ${tk.pct ?? 10}% off your next stay.`
  const bedank = `Hoi [naam],\n\nBedankt voor je verblijf in ${house.name || 'ons huis'}. We hopen dat je het naar je zin hebt gehad. Als je een paar woorden over je verblijf wilt schrijven, helpt dat ons en toekomstige gasten enorm.\n\nKom je nog eens terug? Boek dan direct via ${siteNaam} met code ${tk.code || codeVoor(house.name)}. Je krijgt ${tk.pct ?? 10}% korting op je volgende verblijf${minTxt}.\n\nHartelijke groet,\n[je naam]`
  const print = () => {
    const w = window.open('', '_blank')
    if (!w) return
    const esc = (t) => t.replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x])
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Kaartje terugkeercode</title><style>body{font:16px/1.5 Georgia,serif;margin:0;display:grid;place-items:center;min-height:100vh}div{width:105mm;min-height:148mm;box-sizing:border-box;padding:14mm 12mm;border:1px dashed #999;white-space:pre-wrap}b{display:block;font:700 22px/1.2 system-ui,sans-serif;margin-bottom:10px}code{font:700 20px monospace;letter-spacing:2px}@media print{div{border:0}}</style><div><b>${esc(house.name || '')}</b>${esc(kaartje).replace(esc(tk.code || codeVoor(house.name)), '<code>$&</code>')}</div><script>print()<\/script>`)
    w.document.close()
  }
  const kopieer = (t, id) => { navigator.clipboard?.writeText(t); setGekopieerd(id); setTimeout(() => setGekopieerd(''), 1500) }

  return (
    <div className="stack">
      <h1>Promotie</h1>

      <Card title="Voordelen van direct boeken" intro="Geef gasten een reden om via je eigen site te boeken in plaats van via Booking of Airbnb. Wat je aanzet, staat op je site in het blok 'Waarom direct bij ons boeken?' en bij het boeken. Je eigen tekst vervangt de standaardzin.">
        <div className="stack">
          {DIRECT_EXTRAS.map(([k, label, uitleg, ph]) => (
            <div key={k} className="rij">
              <label className="check"><input type="checkbox" checked={!!(extras[k] && extras[k].aan)} onChange={(e) => zetExtra(k, { aan: e.target.checked })} /> {label}</label>
              {extras[k] && extras[k].aan && ph && <label className="wide">Eigen tekst (optioneel)<input value={extras[k].tekst || ''} placeholder={ph} onChange={(e) => zetExtra(k, { tekst: e.target.value })} /></label>}
              {uitleg && <span className="muted small" style={{ flexBasis: '100%' }}>{uitleg}</span>}
            </div>
          ))}
        </div>
        <h3>Eigen voordelen</h3>
        <Rijen rows={direct.eigen || []} onChange={(v) => set('direct', { ...direct, eigen: v })} nieuw={{}} leeg="Nog geen eigen voordelen. Bijvoorbeeld: gratis slee in de winter."
          fields={[['titel', 'Titel, bijv. Gratis slee'], ['tekst', 'Uitleg (optioneel)', 'wide']]} />
        <p className="muted small">Booking.com mag sinds 2024 in de EU (Digital Markets Act) geen gelijke of laagste prijs meer van je eisen, dus je mag op je eigen site goedkoper zijn of meer bieden. Prijs gelijk houden en extra's geven werkt vaak het best.</p>
      </Card>

      <Card title="Terugkerende gasten" intro="Een vaste kortingscode voor gasten die terugkomen. De code werkt in het boekingsformulier van je eigen site. Gasten die vaker komen boeken het makkelijkst direct.">
        <div className="rij">
          <label className="check"><input type="checkbox" checked={!!tk.aan} onChange={(e) => zetTk({ aan: e.target.checked })} /> Terugkeercode aan</label>
          <label>Code<input value={tk.code ?? codeVoor(house.name)} onChange={(e) => zetTk({ code: e.target.value.toUpperCase().replace(/\s+/g, '') })} /></label>
          <label>Korting %<input type="number" min="1" max="50" value={tk.pct ?? 10} onChange={(e) => zetTk({ pct: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
          <label>Min. nachten<input type="number" min="0" value={tk.min_nights ?? ''} onChange={(e) => zetTk({ min_nights: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
        </div>
        {tk.aan && (
          <>
            <p className="muted small">Op je site staat dan bij de voordelen "{tk.pct ?? 10}% korting als je terugkomt" (zonder de code). De code zelf staat in de gastenmap en geef je hieronder mee.</p>
            <div className="voorstel">
              <span className="muted small">Kaartje voor in het huis of de gastenmap</span>
              <p style={{ whiteSpace: 'pre-wrap' }}>{kaartje}</p>
              <div className="row">
                <button type="button" className="secondary" onClick={() => kopieer(kaartje, 'kaart')}>{gekopieerd === 'kaart' ? 'Gekopieerd' : 'Kopieer'}</button>
                <button type="button" className="secondary" onClick={print}>Print kaartje (A6)</button>
              </div>
            </div>
            <div className="voorstel">
              <span className="muted small">Bedankmail na het verblijf, voor gasten die direct boekten</span>
              <p style={{ whiteSpace: 'pre-wrap' }}>{bedank}</p>
              <button type="button" className="secondary" onClick={() => kopieer(bedank, 'mail')}>{gekopieerd === 'mail' ? 'Gekopieerd' : 'Kopieer'}</button>
            </div>
            <p className="muted small">Let op: stuur de code nooit via de berichten van Airbnb of Booking.com. Airbnb verbiedt dat je gasten via hun berichten naar je eigen site stuurt. Een kaartje in het huis en je eigen mail aan gasten die direct boekten kan wel.</p>
          </>
        )}
      </Card>

      <Card title="Aanbiedingen en kortingscodes" intro="Bijvoorbeeld 10% korting voor terugkerende gasten, of een lege week in maart. Met een code geldt de korting alleen voor wie de code heeft; zonder code voor iedereen in die periode.">
        <Rijen rows={c.promos || []} onChange={(v) => set('promos', v)} nieuw={{ active: true, pct: 10 }}
          fields={[['title', 'Naam, bijv. Lente-actie'], ['code', 'Code (optioneel)'], ['pct', 'Korting %', 'number'], ['from', 'Aankomst van', 'date'], ['to', 'Aankomst tot', 'date'], ['min_nights', 'Min. nachten', 'number'], ['active', 'Actief', 'check']]} />
        <p className="muted small">De korting wordt toegepast in het boekingsformulier van je eigen site zodra online boeken aan staat. Op Airbnb en Booking.com zet je acties in hun eigen omgeving.</p>
      </Card>

      <Card title="Social posts" intro="Laat de AI-hulp posts schrijven voor Instagram en Facebook. Kopieer, pas aan en plaats ze zelf, met je eigen foto’s."
        action={<AiKnop tool="social" label="Schrijf 3 posts" input={() => ({ onderwerp, aanbieding: actief.map((x) => `${x.title}: ${x.pct}% korting${x.code ? ` met code ${x.code}` : ''}`).join('; ') })} onResult={(r) => setPosts(r.posts)} />}>
        <label>Waarover? (optioneel)<input value={onderwerp} onChange={(e) => setOnderwerp(e.target.value)} placeholder="bijv. de eerste sneeuw, de sauna, nog vrij in de herfstvakantie" /></label>
        {posts && posts.map((p, i) => {
          const tekst = `${p.tekst}\n\n${p.hashtags.map((h) => (h.startsWith('#') ? h : '#' + h)).join(' ')}`
          return (
            <div key={i} className="voorstel">
              <span className="muted small">{p.kanaal}</span>
              <p style={{ whiteSpace: 'pre-wrap' }}>{tekst}</p>
              <button type="button" className="secondary" onClick={() => kopieer(tekst, 'p' + i)}>{gekopieerd === 'p' + i ? 'Gekopieerd' : 'Kopieer'}</button>
            </div>
          )
        })}
      </Card>

      <Card title="Deel je site">
        {site ? (
          <>
            <p><a href={site} target="_blank" rel="noreferrer">{site}</a></p>
            <div className="row">
              <button type="button" className="secondary" onClick={() => kopieer(site, 'site')}>{gekopieerd === 'site' ? 'Gekopieerd' : 'Kopieer link'}</button>
              <a className="btn secondary" href={`https://wa.me/?text=${encodeURIComponent(`Ons vakantiehuis ${house.name || ''}: direct boeken bij ons, zonder boekingskosten. ${site}`)}`} target="_blank" rel="noreferrer">Deel via WhatsApp</a>
            </div>
            <p className="muted small">Zet de link ook in je Instagram-bio, op je Facebook-pagina en in je e-mailhandtekening. Let op: Airbnb en Booking.com staan niet toe dat je hun gasten naar je eigen site stuurt.</p>
          </>
        ) : <p className="muted">Zodra je site live staat, vind je hier je link om te delen.</p>}
      </Card>
      <SaveBar concept={k} />
    </div>
  )
}
