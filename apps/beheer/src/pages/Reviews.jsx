import { useState } from 'react'
import { Card, Rijen, SaveBar, useConcept } from '../lib.jsx'

// Gastenreviews op de site: houses.content.reviews (losse reviews) en content.reviewScores (totaalscore per platform).
// Regels (ACM): echte gasten, bron erbij, ook kritische reviews tonen. Verbergen mag alleen met een geldige reden.
export const BRONNEN = ['Eigen gasten', 'Eigen site', 'Gastenboek', 'Per mail of brief', 'Google']
export const PLATFORMS = ['Booking.com', 'Airbnb', 'Google', 'Tripadvisor', 'Expedia', 'Vrbo']
export const REDENEN = ['Bevat persoonsgegevens', 'Beledigend of discriminerend', 'Geen echte gast', 'Gaat niet over het huis']

const nieuw = () => ({ id: Math.random().toString(36).slice(2, 10), name: '', from: '', date: new Date().toISOString().slice(0, 7), score: '', scale: 10, text: '', source: 'Eigen gasten', stay: '', hidden: false, added_by: 'eigenaar' })

function ReviewRij({ r, onChange, onDelete }) {
  const upd = (k, v) => onChange({ ...r, [k]: v })
  return (
    <div className={r.hidden ? 'review verborgen' : 'review'}>
      <div className="grid3">
        <label>Naam gast<input value={r.name || ''} onChange={(e) => upd('name', e.target.value)} placeholder="bijv. Marieke" /></label>
        <label>Woonplaats<input value={r.from || ''} onChange={(e) => upd('from', e.target.value)} placeholder="bijv. Utrecht" /></label>
        <label>Maand van verblijf<input type="month" value={r.date || ''} onChange={(e) => upd('date', e.target.value)} /></label>
        <label>Cijfer (leeg = geen)<input type="number" step="0.1" min="0" max={r.scale || 10} value={r.score ?? ''} onChange={(e) => upd('score', e.target.value === '' ? '' : Number(e.target.value))} /></label>
        <label>Schaal<select value={r.scale || 10} onChange={(e) => upd('scale', Number(e.target.value))}><option value={10}>van 10</option><option value={5}>van 5 (sterren)</option></select></label>
        <label>Bron<select value={r.source || 'Eigen gasten'} onChange={(e) => upd('source', e.target.value)}>{[...new Set([...BRONNEN, r.source || 'Eigen gasten'])].map((b) => <option key={b}>{b}</option>)}</select></label>
      </div>
      <label>Review<textarea rows={3} value={r.text || ''} onChange={(e) => upd('text', e.target.value)} placeholder="Wat de gast schreef, letterlijk" /></label>
      <label>Soort verblijf (optioneel)<input value={r.stay || ''} onChange={(e) => upd('stay', e.target.value)} placeholder="bijv. Gezin met 2 kinderen, skiweek" /></label>
      <div className="row" style={{ gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <label className="check"><input type="checkbox" checked={!!r.hidden} onChange={(e) => onChange({ ...r, hidden: e.target.checked, hide_reason: e.target.checked ? r.hide_reason || REDENEN[0] : undefined })} /> Niet tonen op de site</label>
        {r.hidden && <select value={r.hide_reason || REDENEN[0]} onChange={(e) => upd('hide_reason', e.target.value)} style={{ width: 'auto' }}>{REDENEN.map((x) => <option key={x}>{x}</option>)}</select>}
        <span className="muted small" style={{ marginLeft: 'auto' }}>{r.added_by === 'sales-agent' ? 'Overgenomen van je eigen site' : r.added_by === 'huusta' ? 'Toegevoegd door Huusta' : ''}</span>
        <button type="button" className="link danger" onClick={onDelete}>Verwijder</button>
      </div>
    </div>
  )
}

export default function Reviews() {
  const k = useConcept()
  const { c, set } = k
  const reviews = c.reviews || []
  const scores = c.reviewScores || []
  const [filter, setFilter] = useState('alle')
  const zichtbaar = reviews.filter((r) => !r.hidden && r.text)
  const metCijfer = zichtbaar.filter((r) => r.score !== '' && r.score != null)
  const gem = metCijfer.length ? metCijfer.reduce((t, r) => t + (Number(r.score) * 10) / (r.scale || 10), 0) / metCijfer.length : null
  const lijst = reviews.map((r, i) => [r, i]).filter(([r]) => filter === 'alle' || (filter === 'verborgen' ? r.hidden : !r.hidden))
    .sort(([a], [b]) => String(b.date || '').localeCompare(String(a.date || '')))
  const zet = (i, r) => set('reviews', reviews.map((x, j) => (j === i ? r : x)))
  const weg = (i) => { if (confirm('Deze review echt verwijderen? Verbergen kan ook.')) set('reviews', reviews.filter((_, j) => j !== i)) }

  return (
    <div className="stack">
      <h1>Reviews</h1>
      <p className="muted">
        Reviews van eerdere gasten zijn voor nieuwe gasten de belangrijkste reden om te boeken. Op je site staan ze onder “Wat gasten zeggen”, met bron en datum.
        Nu zichtbaar: <b>{zichtbaar.length}</b> {zichtbaar.length === 1 ? 'review' : 'reviews'}{gem !== null && <>, gemiddeld <b>{gem.toFixed(1).replace('.', ',')}</b></>}.
      </p>

      <Card title="Je score op Booking.com, Airbnb en Google"
        intro="Vul je totaalscore, het aantal reviews en de link naar je advertentie in. Op je site staat dan bijvoorbeeld “9,4 · 37 reviews · Booking.com”, en wie erop klikt leest alle reviews daar. Werk dit af en toe bij.">
        <Rijen rows={scores} onChange={(v) => set('reviewScores', v)} nieuw={{ source: 'Booking.com', score: '', scale: 10, count: '', url: '' }}
          leeg="Nog geen scores van platforms."
          fields={[['source', 'Platform', 'select', PLATFORMS], ['score', 'Score', 'number'], ['scale', 'Schaal (5 of 10)', 'number'], ['count', 'Aantal reviews', 'number'], ['url', 'Link naar je advertentie', 'wide']]} />
        <p className="muted small">Booking.com scoort van 10, Airbnb en Google van 5 sterren.</p>
      </Card>

      <Card title="Reviews op je site" action={<button type="button" className="secondary" onClick={() => set('reviews', [nieuw(), ...reviews])}>+ Review toevoegen</button>}
        intro="Zet hier reviews die gasten jou zelf gaven: via je eigen site, je gastenboek, per mail of na een boeking via Huusta. Neem de tekst letterlijk over, met de naam die de gast zelf gebruikte.">
        <div className="row" style={{ gap: 8 }}>
          {[['alle', 'Alle'], ['zichtbaar', 'Zichtbaar'], ['verborgen', 'Verborgen']].map(([f, l]) => <button key={f} type="button" className={filter === f ? '' : 'secondary'} onClick={() => setFilter(f)}>{l}</button>)}
        </div>
        {lijst.length === 0 && <p className="muted small">Nog geen reviews. Heb je reviews op je oude site of in een gastenboek? Neem ze hier over, of vraag ons het voor je te doen.</p>}
        <div className="stack">{lijst.map(([r, i]) => <ReviewRij key={r.id || i} r={r} onChange={(v) => zet(i, v)} onDelete={() => weg(i)} />)}</div>
      </Card>

      <Card title="Wat wel en niet mag">
        <ul className="small" style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
          <li><b>Toon alle echte reviews, ook kritische.</b> Alleen de goede laten zien is volgens de ACM misleidend. Verbergen kan alleen met een reden: persoonsgegevens, beledigend, geen echte gast of niet over het huis.</li>
          <li><b>Geen teksten van Airbnb of Booking.com overnemen.</b> Hun voorwaarden staan dat niet toe. Je totaalscore met een link ernaartoe mag wel (hierboven). Zodra je kalender via Huusta aan Airbnb en Booking.com gekoppeld is, halen we die reviews op de officiële manier op.</li>
          <li><b>Nooit zelf reviews schrijven of laten schrijven.</b> Kreeg een gast korting of iets gratis voor een review, zet dat er dan bij.</li>
          <li>Onder de reviews zetten we automatisch waar ze vandaan komen en hoe de score berekend is.</li>
        </ul>
      </Card>

      <SaveBar concept={k} />
    </div>
  )
}
