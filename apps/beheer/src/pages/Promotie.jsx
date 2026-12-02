import { useState } from 'react'
import { AiKnop, Card, Rijen, SaveBar, useConcept, useHuis } from '../lib.jsx'

export default function Promotie() {
  const { house } = useHuis()
  const k = useConcept()
  const { c, set } = k
  const [onderwerp, setOnderwerp] = useState('')
  const [posts, setPosts] = useState(null)
  const [gekopieerd, setGekopieerd] = useState('')
  const actief = (c.promos || []).filter((x) => x.active && x.title)
  const site = house.site_status === 'live' && house.slug ? `https://${house.slug}.huusta.com` : ''
  const kopieer = (t, id) => { navigator.clipboard?.writeText(t); setGekopieerd(id); setTimeout(() => setGekopieerd(''), 1500) }

  return (
    <div className="stack">
      <h1>Promotie</h1>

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
