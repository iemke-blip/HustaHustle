import { useState } from 'react'
import { supabase } from '../supabase.js'
import { KANS, KANS_UITLEG } from '../pages/Leads.jsx'

const BOEKEN = [
  ['direct', 'Direct boeken en betalen'],
  ['aanvraag', 'Kalender of prijzen, boeken op aanvraag'],
  ['formulier', 'Alleen contactformulier of mail'],
  ['geen', 'Geen contact of boeken'],
]

// Check van de eigen website van een lead. De kans (owners.kans) rekent de database zelf uit.
export default function Sitecheck({ owner, profile, onSaved }) {
  const s = owner.sitecheck || {}
  const [f, setF] = useState({
    boeken: s.boeken || '', agenda: !!s.agenda, platforms: !!s.platforms, verouderd: !!s.verouderd,
    mobiel: s.mobiel ?? '', vindbaar: s.vindbaar ?? '', notitie: s.notitie || '',
  })
  const [edit, setEdit] = useState(!owner.sitecheck)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const kans = KANS.find(([k]) => k === owner.kans)

  async function save(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const num = (v) => (v === '' || v == null ? null : Number(v))
    const sitecheck = {
      boeken: f.boeken || null, agenda: f.agenda, platforms: f.platforms, verouderd: f.verouderd,
      mobiel: num(f.mobiel), vindbaar: num(f.vindbaar), notitie: f.notitie.trim() || null,
      door: profile?.full_name || 'CRM', datum: new Date().toISOString().slice(0, 10),
    }
    const { error } = await supabase.from('owners').update({ sitecheck: f.boeken ? sitecheck : null }).eq('id', owner.id)
    if (!error) await supabase.from('events').insert({ owner_id: owner.id, actor: profile?.id, kind: 'gewijzigd', data: { sitecheck: f.boeken || 'leeg' } })
    setBusy(false)
    if (error) return setError(error.message)
    setEdit(false)
    onSaved?.()
  }

  return (
    <section className="card">
      <div className="row between"><h2>Eigen website</h2>{kans && <span className={`badge k-${kans[0]}`}>Kans: {kans[1]}</span>}</div>
      {kans && <p className="muted small">{KANS_UITLEG[kans[0]]}</p>}
      {!edit ? (
        <>
          <dl className="facts">
            <dt>Boeken</dt><dd>{(BOEKEN.find(([k]) => k === s.boeken) || [])[1] || '–'}</dd>
            <dt>Op platforms</dt><dd>{s.platforms ? 'Ja (Booking/Airbnb/Expedia)' : s.platforms === false ? 'Nee' : 'Onbekend'}</dd>
            <dt>Agenda gekoppeld</dt><dd>{s.agenda ? 'Ja' : 'Nee'}</dd>
            <dt>Mobiel / vindbaar</dt><dd>{s.mobiel ?? '–'} / {s.vindbaar ?? '–'}{s.verouderd && ' · verouderd'}</dd>
            {s.notitie && <><dt>Notitie</dt><dd>{s.notitie}</dd></>}
            <dt>Gecheckt</dt><dd className="small">{[s.datum, s.door].filter(Boolean).join(' · ')}</dd>
          </dl>
          <button className="link" onClick={() => setEdit(true)}>Aanpassen</button>
        </>
      ) : (
        <form onSubmit={save} className="stackform">
          <label>Boeken op hun site
            <select value={f.boeken} onChange={set('boeken')}>
              <option value="">Nog niet gecheckt</option>
              {BOEKEN.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <label><input type="checkbox" checked={f.platforms} onChange={set('platforms')} /> Staat ook op Booking, Airbnb of Expedia</label>
          <label><input type="checkbox" checked={f.agenda} onChange={set('agenda')} /> Agenda al gekoppeld (channel manager of iCal)</label>
          <label><input type="checkbox" checked={f.verouderd} onChange={set('verouderd')} /> Site oogt verouderd of werkt slecht op de telefoon</label>
          <div className="row" style={{ gap: 8 }}>
            <label>Mobiel (0-100)<input type="number" min="0" max="100" value={f.mobiel} onChange={set('mobiel')} /></label>
            <label>Vindbaar (0-100)<input type="number" min="0" max="100" value={f.vindbaar} onChange={set('vindbaar')} /></label>
          </div>
          <label>Notitie<input value={f.notitie} onChange={set('notitie')} /></label>
          {error && <p className="error">{error}</p>}
          <div className="row" style={{ gap: 8 }}>
            <button disabled={busy}>Opslaan</button>
            {owner.sitecheck && <button type="button" className="secondary" onClick={() => setEdit(false)}>Annuleren</button>}
          </div>
        </form>
      )}
    </section>
  )
}
