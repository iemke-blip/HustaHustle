import { useCallback, useEffect, useState } from 'react'
import { ical, supabase } from '../supabase.js'
import { Card } from '../lib.jsx'

// Agenda koppelen via iCal (Basis-pakket): zonder channel manager, maar wel één agenda.
// Export: per eenheid een link die de eigenaar bij Airbnb/Booking/Vrbo plakt. Import: hun links hier.
const PLATFORMS = [
  ['Airbnb', 'airbnb', 'Agenda > Beschikbaarheid > Agenda\'s koppelen > Agenda importeren (plak hier de Huusta-link) en Agenda exporteren (kopieer die link hieronder).'],
  ['Booking.com', 'booking', 'Extranet > Tarieven en beschikbaarheid > Agenda synchroniseren > Agenda toevoegen (Huusta-link) en Agenda exporteren.'],
  ['Vrbo', 'vrbo', 'Agenda > Instellingen > Agenda importeren / exporteren.'],
  ['Overig', 'overig', 'Kijk bij de site naar "iCal", "agenda synchroniseren" of "agenda exporteren".'],
]
const tijd = (t) => (t ? new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'nog niet')

function KopieerLink({ url }) {
  const [ok, setOk] = useState(false)
  async function kopieer() { try { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* oude browser */ } }
  return (
    <div className="row" style={{ gap: 8 }}>
      <input readOnly value={url} onFocus={(e) => e.target.select()} style={{ flex: 1, fontSize: 13 }} />
      <button type="button" className="secondary" onClick={kopieer}>{ok ? 'Gekopieerd ✓' : 'Kopieer'}</button>
    </div>
  )
}

export default function Ical({ house, units, onGewijzigd }) {
  const [links, setLinks] = useState(null)
  const [feeds, setFeeds] = useState([])
  const [platform, setPlatform] = useState('Airbnb')
  const [nieuw, setNieuw] = useState({ url: '', unit_id: '' })
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [melding, setMelding] = useState('')

  const load = useCallback(async () => {
    const { data } = await supabase.from('ical_feeds').select('*').eq('house_id', house.id).order('created_at')
    setFeeds(data || [])
  }, [house.id])
  useEffect(() => { load(); ical('links', house.id).then((r) => setLinks(r.eenheden), (e) => setError(e.message)) }, [house.id, load])

  const slug = PLATFORMS.find((p) => p[0] === platform)?.[1] || 'overig'
  const uitleg = PLATFORMS.find((p) => p[0] === platform)?.[2]

  async function voegToe(e) {
    e.preventDefault(); setError(''); setMelding('')
    const url = nieuw.url.trim().replace(/^webcal:\/\//i, 'https://')
    if (!/^https:\/\//i.test(url)) return setError('Plak de volledige link van het platform (begint met https://).')
    setBusy('toevoegen')
    const { error } = await supabase.from('ical_feeds').insert({ house_id: house.id, platform, url, unit_id: nieuw.unit_id || null })
    if (error) { setError(error.message); setBusy(''); return }
    setNieuw({ url: '', unit_id: '' })
    await haalOp()
  }
  async function haalOp() {
    setBusy('ophalen'); setError(''); setMelding('')
    try {
      const r = await ical('ophalen', house.id)
      const fouten = r.feeds.filter((f) => f.fout).length
      setMelding(fouten ? `${fouten} agenda('s) gaven een fout; zie hieronder.` : 'Agenda\'s opgehaald.')
      onGewijzigd?.()
    } catch (e) { setError(e.message) }
    setBusy(''); load()
  }
  async function weg(id) {
    if (!confirm('Deze agenda loskoppelen? De geïmporteerde blokken verdwijnen ook.')) return
    await supabase.from('ical_feeds').delete().eq('id', id); load(); onGewijzigd?.()
  }
  const naam = (id) => units.find((u) => u.id === id)?.title || 'Hele huis'

  return (
    <Card title="Agenda koppelen met iCal" intro="Zo blijven Airbnb, Booking.com, Vrbo en je eigen site gelijk zonder channel manager. Het werkt twee kanten op: jij plakt de Huusta-link bij het platform, en de link van het platform hier. Platforms halen agenda's een paar keer per uur tot een paar keer per dag op; wij doen dat elk kwartier. Er blijft dus een korte tijd waarin dubbel boeken kan; met de live koppeling (Plus) is dat weg.">
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        {PLATFORMS.map(([p]) => <button key={p} type="button" className={platform === p ? '' : 'secondary'} onClick={() => setPlatform(p)}>{p}</button>)}
      </div>
      <p className="muted small">{uitleg} De menu's heten soms net iets anders; lukt het niet, dan doen we het samen.</p>

      <h3 style={{ margin: '8px 0 0' }}>1. Plak deze link bij {platform}</h3>
      {!links && !error && <p className="muted small">Links maken…</p>}
      {links?.map((u) => (
        <div key={u.id} className="stack" style={{ gap: 4 }}>
          {links.length > 1 && <b className="small">{u.title}</b>}
          <KopieerLink url={`${u.url}?zonder=${slug}`} />
        </div>
      ))}
      {links?.length > 1 && <p className="muted small">Verhuur je delen apart op het platform, plak dan bij elke advertentie de link van dat deel.</p>}

      <h3 style={{ margin: '8px 0 0' }}>2. Plak hier de exportlink van {platform}</h3>
      <form className="rij" onSubmit={voegToe}>
        <label className="wide">Link van {platform}<input value={nieuw.url} placeholder="https://…" onChange={(e) => setNieuw({ ...nieuw, url: e.target.value })} /></label>
        {units.length > 1 && <label>Voor<select value={nieuw.unit_id} onChange={(e) => setNieuw({ ...nieuw, unit_id: e.target.value })}>
          <option value="">Hele huis</option>{units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>}
        <div className="rij-acties"><button disabled={!!busy}>{busy === 'toevoegen' ? 'Toevoegen…' : 'Koppelen'}</button></div>
      </form>

      {feeds.length > 0 && (
        <table className="tabel">
          <thead><tr><th>Platform</th><th>Voor</th><th>Laatst opgehaald</th><th>Blokken</th><th /></tr></thead>
          <tbody>{feeds.map((f) => (
            <tr key={f.id}>
              <td>{f.platform}</td><td>{naam(f.unit_id)}</td>
              <td>{tijd(f.opgehaald_at)}{f.fout && <div className="error small">{f.fout}</div>}</td>
              <td>{f.aantal ?? '–'}</td>
              <td><button className="link danger" onClick={() => weg(f.id)}>Loskoppelen</button></td>
            </tr>
          ))}</tbody>
        </table>
      )}
      <div className="row">{feeds.length > 0 && <button type="button" className="secondary" onClick={haalOp} disabled={!!busy}>{busy === 'ophalen' ? 'Ophalen…' : 'Nu ophalen'}</button>}
        {melding && <span className="small"><b>{melding}</b></span>}</div>
      {error && <p className="error">{error}</p>}
    </Card>
  )
}
