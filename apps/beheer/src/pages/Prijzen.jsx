import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase.js'
import { AiKnop, Card, Rijen, SaveBar, eur, useConcept, useHuis } from '../lib.jsx'
import { WISSELDAGEN, iso, prijsVoor, schatting } from '../prijs.js'

const SOORTEN = ['schoolvakantie', 'feestdag', 'evenement', 'beurs of congres', 'sport']
const DAG = 86400000

function Kalender({ p }) {
  const maanden = useMemo(() => {
    const start = new Date(); start.setDate(1)
    return Array.from({ length: 12 }, (_, i) => {
      const m = new Date(start.getFullYear(), start.getMonth() + i, 1)
      const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
      return { label: m.toLocaleDateString('nl-NL', { month: 'short', year: '2-digit' }), dagen: Array.from({ length: n }, (_, d) => iso(new Date(Date.UTC(m.getFullYear(), m.getMonth(), d + 1)))) }
    })
  }, [])
  const alle = maanden.flatMap((m) => m.dagen.map((d) => prijsVoor(d, p))).filter(Boolean)
  if (!alle.length) return <p className="muted small">Vul een basisprijs in om de kalender te zien.</p>
  const lo = Math.min(...alle), hi = Math.max(...alle)
  const kleur = (v) => { const t = hi === lo ? 0.3 : (v - lo) / (hi - lo); return `hsl(${190 - t * 160}, 70%, ${92 - t * 35}%)` }
  return (
    <div className="kalender">
      {maanden.map((m) => (
        <div key={m.label} className="kal-rij">
          <span className="kal-m">{m.label}</span>
          {m.dagen.map((d) => { const v = prijsVoor(d, p); return <span key={d} className="kal-d" title={`${d}: ${eur(v)}`} style={{ background: v ? kleur(v) : '#eee' }}>{Number(d.slice(8))}</span> })}
        </div>
      ))}
      <p className="small muted">Van {eur(lo)} tot {eur(hi)} per nacht. Beweeg over een dag voor de prijs.</p>
    </div>
  )
}

function Referenties({ house, eigen }) {
  const [rows, setRows] = useState([])
  const [nieuw, setNieuw] = useState({ name: '', booking_url: '', sleeps: '', price_high_season: '', price_low_season: '' })
  const [error, setError] = useState('')
  const load = () => supabase.from('price_references').select('*').eq('house_id', house.id).order('checked_on').then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [house.id]) // eslint-disable-line react-hooks/exhaustive-deps
  async function add(e) {
    e.preventDefault(); setError('')
    if (!/^https?:\/\/(www\.)?booking\.com\//.test(nieuw.booking_url)) return setError('Plak een link van booking.com.')
    const row = { ...nieuw, house_id: house.id, sleeps: nieuw.sleeps || null, price_high_season: nieuw.price_high_season || null, price_low_season: nieuw.price_low_season || null }
    const { error } = await supabase.from('price_references').insert(row)
    if (error) setError(error.message); else { setNieuw({ name: '', booking_url: '', sleeps: '', price_high_season: '', price_low_season: '' }); load() }
  }
  async function del(id) { await supabase.from('price_references').delete().eq('id', id); load() }
  const gem = (k) => { const v = rows.map((r) => Number(r[k])).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }
  return (
    <>
      {rows.length > 0 && (
        <table className="tabel">
          <thead><tr><th>Huis</th><th>Gasten</th><th>Laagseizoen</th><th>Hoogseizoen</th><th>Gecheckt</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.id}><td><a href={r.booking_url} target="_blank" rel="noreferrer">{r.name}</a></td><td>{r.sleeps || '–'}</td><td>{eur(r.price_low_season)}</td><td>{eur(r.price_high_season)}</td><td>{r.checked_on}</td><td><button className="link danger" onClick={() => del(r.id)}>Verwijder</button></td></tr>)}
            <tr className="som"><td>Gemiddeld</td><td /><td>{eur(gem('price_low_season'))}</td><td>{eur(gem('price_high_season'))}</td><td colSpan={2}>Jij: {eur(eigen.lo)} tot {eur(eigen.hi)}</td></tr>
          </tbody>
        </table>
      )}
      <form onSubmit={add} className="rij">
        <label>Naam<input value={nieuw.name} onChange={(e) => setNieuw({ ...nieuw, name: e.target.value })} required /></label>
        <label className="wide">Link op booking.com<input value={nieuw.booking_url} onChange={(e) => setNieuw({ ...nieuw, booking_url: e.target.value })} required /></label>
        <label>Gasten<input type="number" value={nieuw.sleeps} onChange={(e) => setNieuw({ ...nieuw, sleeps: e.target.value })} /></label>
        <label>Prijs/nacht laag<input type="number" value={nieuw.price_low_season} onChange={(e) => setNieuw({ ...nieuw, price_low_season: e.target.value })} /></label>
        <label>Prijs/nacht hoog<input type="number" value={nieuw.price_high_season} onChange={(e) => setNieuw({ ...nieuw, price_high_season: e.target.value })} /></label>
        <div className="rij-acties"><button className="secondary">Toevoegen</button></div>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  )
}

export default function Prijzen() {
  const { house } = useHuis()
  const k = useConcept()
  const p = k.c.pricing || {}
  const zet = (key, v) => k.set('pricing', { ...p, [key]: v })
  const [voorstel, setVoorstel] = useState(null)

  const jaar = useMemo(() => Array.from({ length: 365 }, (_, i) => prijsVoor(iso(new Date(Date.now() + i * DAG)), p)).filter(Boolean), [p])
  const eigen = { lo: jaar.length ? Math.min(...jaar) : null, hi: jaar.length ? Math.max(...jaar) : null }
  // Wat de site toont ("vanaf"), afgeleid bij opslaan.
  const extra = () => ({ price: { ...(k.c.price || {}), from: eigen.lo ?? undefined, top: eigen.hi ?? undefined, clean: p.clean === '' ? undefined : p.clean } })
  const nr = (key, label, ph) => <label>{label}<input type="number" value={p[key] ?? ''} placeholder={ph} onChange={(e) => zet(key, e.target.value === '' ? '' : Number(e.target.value))} /></label>
  const regel = (key, label, dLabel) => (
    <div className="grid2">
      <label>{label}: korting %<input type="number" value={p[key]?.pct ?? ''} onChange={(e) => zet(key, { ...(p[key] || {}), pct: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
      <label>{dLabel}<input type="number" value={p[key]?.days ?? ''} onChange={(e) => zet(key, { ...(p[key] || {}), days: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
    </div>
  )

  return (
    <div className="stack">
      <h1>Prijzen</h1>
      <p className="muted">Stel je prijzen één keer in; ze passen zich vanzelf aan op weekenden, vakanties en evenementen. Zijn Airbnb en Booking.com gekoppeld (scherm Kanalen), dan gaan dezelfde prijzen daar automatisch heen.</p>

      {!(Number(p.base) > 0 || (p.seasons || []).length) && k.c.prijsindicatie?.from > 0 && (
        <div className="voorstel">
          <strong>Nog geen prijzen?</strong> <span className="muted small">Op je voorbeeldsite stond een schatting vanaf € {k.c.prijsindicatie.from} per nacht, op basis van vergelijkbare huizen in de buurt, met seizoenen en schoolvakanties. Neem die over als begin en pas hem daarna aan.</span>
          <div><button type="button" onClick={() => { const s = schatting(k.c.prijsindicatie); if (s) { delete s.schatting; k.set('pricing', { ...p, ...s }) } }}>Schatting overnemen</button></div>
        </div>
      )}

      <Card title="Basis">
        <div className="grid3">
          {nr('base', 'Prijs per nacht (normaal)', 'bijv. 180')}
          {nr('weekend_pct', 'Vrijdag en zaterdag: + %', 'bijv. 10')}
          {nr('min_nights', 'Minimaal aantal nachten', 'bijv. 3')}
          <label>Wisseldag (aankomst en vertrek)<select value={p.changeover ?? ''} onChange={(e) => zet('changeover', e.target.value)}><option value="">Vrij te kiezen</option>{WISSELDAGEN.slice(1).concat('zondag').map((d) => <option key={d} value={d}>Alleen op {d}</option>)}</select></label>
          {nr('clean', 'Eindschoonmaak (eenmalig)', 'bijv. 120')}
          {nr('tourist_tax', 'Toeristenbelasting p.p.p.n.', 'bijv. 2,50')}
          {nr('floor', 'Nooit lager dan (per nacht)', 'bijv. 140')}
        </div>
      </Card>

      <Card title="Seizoenen" intro="Een andere prijs per nacht, minimum verblijf en wisseldag in bepaalde periodes, bijvoorbeeld het skiseizoen of juli en augustus.">
        <Rijen rows={p.seasons || []} onChange={(v) => zet('seasons', v)} nieuw={{}}
          fields={[['name', 'Naam'], ['from', 'Van', 'date'], ['to', 'Tot en met', 'date'], ['price', 'Prijs per nacht', 'number'], ['min_nights', 'Min. nachten', 'number'], ['changeover', 'Wisseldag', 'select', ['', 'vrij', ...WISSELDAGEN.slice(1), 'zondag']]]} />
        <p className="muted small">Wisseldag leeg = zoals bij Basis. Bijvoorbeeld: hoogseizoen minimaal 7 nachten met wissel op zaterdag, laagseizoen minimaal 3 nachten en vrij. Gasten kunnen op je site alleen die dagen kiezen, en Airbnb en Booking.com krijgen dezelfde regel.</p>
      </Card>

      <Card title="Drukke periodes (dynamic pricing)" intro="Schoolvakanties in Nederland, Duitsland en België, feestdagen, evenementen en beurzen in de buurt. In die periodes gaat je prijs met het percentage omhoog."
        action={<AiKnop tool="evenementen" label="Zoek drukke periodes" input={() => ({ van: iso(new Date()), tot: iso(new Date(Date.now() + 365 * DAG)) })} onResult={setVoorstel} />}>
        {voorstel && (
          <div className="voorstel">
            <strong>Voorstellen</strong> <span className="muted small">{voorstel.let_op}</span>
            <ul>{voorstel.events.map((e) => <li key={e.title + e.from}><b>{e.title}</b> {e.from} t/m {e.to} · {e.kind} · +{e.uplift}% <span className="muted">{e.why}</span></li>)}</ul>
            <button type="button" onClick={() => { zet('periods', [...(p.periods || []), ...voorstel.events.map(({ title, from, to, kind, uplift }) => ({ title, from, to, kind, uplift }))]); setVoorstel(null) }}>Alles toevoegen</button>
            <button type="button" className="link" onClick={() => setVoorstel(null)}>Niet gebruiken</button>
          </div>
        )}
        <Rijen rows={p.periods || []} onChange={(v) => zet('periods', v)} nieuw={{ kind: 'evenement', uplift: 15 }}
          fields={[['title', 'Wat'], ['from', 'Van', 'date'], ['to', 'Tot en met', 'date'], ['kind', 'Soort', 'select', SOORTEN], ['uplift', '+ %', 'number']]} />
      </Card>

      <Card title="Korting voor een lang verblijf" intro="Gasten die langer blijven krijgen korting op de nachtprijs. Vanaf 7 nachten geldt de weekkorting, vanaf 28 nachten de maandkorting (niet allebei). Je site rekent het meteen uit zodra een gast data kiest.">
        <div className="grid2">
          <label>Weekkorting (7+ nachten) %<input type="number" min="0" max="50" value={p.discounts?.week_pct ?? ''} placeholder="bijv. 10" onChange={(e) => zet('discounts', { ...(p.discounts || {}), week_pct: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
          <label>Maandkorting (28+ nachten) %<input type="number" min="0" max="70" value={p.discounts?.month_pct ?? ''} placeholder="bijv. 25" onChange={(e) => zet('discounts', { ...(p.discounts || {}), month_pct: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
        </div>
        <p className="muted small">Geldt op je eigen site. Op Airbnb en Booking.com zet je dezelfde korting (nog) zelf aan in je account daar.</p>
      </Card>

      <Card title="Korting op het juiste moment">
        {regel('lastminute', 'Last minute', 'Als de aankomst binnen zoveel dagen is')}
        {regel('early', 'Vroegboek', 'Als er minstens zoveel dagen tussen boeken en aankomst zitten')}
        <p className="muted small">Een lege week vlak voor aankomst levert niets op; een kleine korting vaak wel.</p>
      </Card>

      <Card title="Je prijzen komende 12 maanden"><Kalender p={p} /></Card>

      <Card title="Vergelijkbare huizen op Booking.com" intro="Zet 3 tot 5 huizen in de buurt met ongeveer evenveel gasten hierin, met hun prijs per nacht. Zo zie je of je goed zit.">
        <Referenties house={house} eigen={eigen} />
      </Card>
      <SaveBar concept={k} extra={extra} />
    </div>
  )
}
