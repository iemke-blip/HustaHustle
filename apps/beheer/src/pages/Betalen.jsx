import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { boeken, supabase } from '../supabase.js'
import { Card, SaveBar, useHuis } from '../lib.jsx'
import { iso } from '../prijs.js'

const STANDAARD = {
  online_aan: false, betaalwijze: 'overboeking', aanbetaling_pct: 30, rest_dagen: 42, annuleren_dagen: null, inchecken: '16:00', uitchecken: '10:00', borg: null,
  iban: '', iban_naam: '', contact_email: '', contact_telefoon: '', adres: '', aankomst: {}, aankomst_dagen: 7,
}
const bedrag = (v) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(v || 0)
const datum = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const cent = (v) => Math.round(v * 100) / 100
const STATUS = { open: 'Nog niet betaald', aanbetaald: 'Aanbetaling binnen', betaald: 'Alles betaald', terugbetaald: 'Terugbetaald' }

// Zelfde rekenwijze als de server (edge function boeken): eerst de aanbetaling, dan de rest.
export function stand(b, betalingen) {
  const betaald = cent(betalingen.filter((p) => p.booking_id === b.id && p.status === 'betaald').reduce((s, p) => s + Number(p.bedrag) - Number(p.terugbetaald), 0))
  const totaal = Number(b.amount), aan = Number(b.aanbetaling)
  if (b.status === 'geannuleerd' || betaald >= totaal - 0.004) return { betaald, nu: 0 }
  return betaald < aan - 0.004 ? { betaald, nu: cent(aan - betaald), soort: aan >= totaal ? 'volledig' : 'aanbetaling' } : { betaald, nu: cent(totaal - betaald), soort: 'rest' }
}

function Boeking({ b, betalingen, unit, houseId, reload }) {
  const s = stand(b, betalingen)
  const [stop, setStop] = useState(false)
  const [terug, setTerug] = useState(String(s.betaald || 0))
  const [bezig, setBezig] = useState(false)
  const [error, setError] = useState('')
  async function doe(actie, extra) {
    setBezig(true); setError('')
    try { await boeken(actie, houseId, { booking_id: b.id, ...extra }); setStop(false); await reload() } catch (e) { setError(e.message) }
    setBezig(false)
  }
  const weg = b.status === 'geannuleerd', over = b.betaalwijze === 'overboeking'
  return (
    <div className="review" style={weg ? { opacity: 0.6 } : undefined}>
      <div className="card-head">
        <div><b>{b.guest_name}</b> <span className="muted">{b.nummer}{unit ? ` · ${unit}` : ''}</span></div>
        <span className={`pill${b.conflict || weg || b.betaalstatus === 'open' ? ' uit' : ' ok'}`}>{b.conflict ? 'Dubbel: neem contact op' : weg ? 'Geannuleerd' : b.hold_until ? 'Gast is aan het betalen' : STATUS[b.betaalstatus]}</span>
      </div>
      <div>{datum(b.arrival)} tot {datum(b.departure)} · {b.adults + (b.children || 0)} gasten{b.aankomsttijd ? ` · aankomst ${b.aankomsttijd}` : ''}</div>
      <div className="small"><a href={`mailto:${b.guest_email}`}>{b.guest_email}</a> · <a href={`tel:${(b.guest_phone || '').replace(/[^\d+]/g, '')}`}>{b.guest_phone}</a></div>
      {b.notes && <p className="muted small" style={{ whiteSpace: 'pre-line' }}>“{b.notes}”</p>}
      <div className="small">Totaal {bedrag(b.amount)} · ontvangen {bedrag(s.betaald)}{s.betaald > 0 && s.nu > 0 && b.rest_voor ? ` · rest ${bedrag(s.nu)} uiterlijk ${datum(b.rest_voor)}` : ''}</div>
      {!weg && !b.hold_until && (
        <div className="row">
          {over && s.nu > 0 && <button type="button" disabled={bezig} onClick={() => doe('ontvangen', { soort: s.soort })}>{bedrag(s.nu)} is ontvangen</button>}
          {!stop && <button type="button" className="link danger" onClick={() => { setTerug(String(s.betaald || 0)); setStop(true) }}>Annuleren</button>}
        </div>
      )}
      {stop && (
        <div className="voorstel">
          <strong>Deze boeking annuleren?</strong>
          <span className="small">De dagen gaan weer open en de gast krijgt een mail.{s.betaald > 0 && over && ' Het bedrag maak je zelf terug over; wij noemen het in de mail.'}</span>
          {s.betaald > 0 && <label>Terug naar de gast (€)<input type="number" min="0" max={s.betaald} step="0.01" value={terug} onChange={(e) => setTerug(e.target.value)} /></label>}
          <div className="row"><button type="button" disabled={bezig} onClick={() => doe('annuleer', { terug: s.betaald > 0 ? Number(terug) : 0 })}>Ja, annuleren</button><button type="button" className="link" onClick={() => setStop(false)}>Toch niet</button></div>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  )
}

export default function Betalen() {
  const { house, owner } = useHuis()
  const [c, setC] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [rows, setRows] = useState([])
  const [betalingen, setBetalingen] = useState([])
  const [units, setUnits] = useState([])
  const [online, setOnline] = useState(false)
  const [taal, setTaal] = useState('nl')

  const load = useCallback(async () => {
    const [b, p, u] = await Promise.all([
      supabase.from('bookings').select('*').eq('house_id', house.id).eq('source', 'site').not('nummer', 'is', null).gte('departure', iso(new Date())).order('arrival'),
      supabase.from('gast_betalingen').select('*').eq('house_id', house.id),
      supabase.from('house_units').select('id, title').eq('house_id', house.id).order('sort'),
    ])
    // Afgebroken betalingen (nooit een echte boeking geworden) laten we weg.
    setRows((b.data || []).filter((x) => !x.hold_until || x.conflict || (x.status !== 'geannuleerd' && Date.parse(x.hold_until) > Date.now())))
    setBetalingen(p.data || []); setUnits(u.data || [])
    if (b.error || p.error) setError('De boekingen konden niet geladen worden. Ververs de pagina.')
  }, [house.id])
  useEffect(() => {
    let aan = true
    setC(null); setDirty(false); setStatus(''); setError(''); setOnline(false)
    supabase.from('boek_instellingen').select('*').eq('house_id', house.id).maybeSingle().then(({ data, error: e }) => {
      if (!aan) return
      if (e) setError('De instellingen konden niet geladen worden. Ververs de pagina.')
      else setC({ ...STANDAARD, contact_email: owner.email || '', ...(data || {}) })
    })
    boeken('betaalaccount', house.id).then((a) => { if (aan) setOnline(!!a.kan_ontvangen) }, () => {})
    load()
    return () => { aan = false }
  }, [house.id, load]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!c) return <div className="stack"><h1>Boeken en betalen</h1>{error ? <p className="error">{error}</p> : <p>Laden…</p>}</div>

  const zet = (k, v) => { setC((x) => ({ ...x, [k]: v })); setDirty(true); setStatus(''); setError('') }
  const over = c.betaalwijze === 'overboeking'
  const p = house.content?.pricing || {}
  const mist = [
    !(Number(p.base) > 0 || (p.seasons || []).some((s) => Number(s.price) > 0)) && <Link key="p" to="/prijzen">je prijs per nacht</Link>,
    over && !c.iban && 'je rekeningnummer', over && !c.iban_naam && 'de naam bij de rekening', !c.contact_email && 'je e-mailadres voor gasten', !over && !online && 'een goedgekeurd betaalaccount',
  ].filter(Boolean)

  async function save() {
    if (c.online_aan && mist.length) return setError('Vul eerst alles in wat hierboven nog mist, of zet online boeken uit.')
    setStatus('Opslaan…'); setError('')
    const { created_at: _c, updated_at: _u, ...rij } = c // eslint-disable-line no-unused-vars
    const leeg = (v) => (v === '' ? null : v)
    const { error: e } = await supabase.from('boek_instellingen').upsert({
      ...rij, house_id: house.id, iban: c.iban ? c.iban.replace(/\s/g, '').toUpperCase() : null, iban_naam: leeg(c.iban_naam?.trim()), contact_email: leeg(c.contact_email?.trim()),
      contact_telefoon: leeg(c.contact_telefoon?.trim()), adres: leeg(c.adres?.trim()), annuleren_dagen: leeg(c.annuleren_dagen), borg: leeg(c.borg),
    })
    if (e) {
      setStatus('')
      return setError(/iban/.test(e.message) ? 'Dit rekeningnummer klopt niet. Controleer het op tikfouten.' : /check constraint/.test(e.message) ? 'Een van de getallen klopt niet. Aanbetaling: 10 tot 100%. Restbetaling: 1 tot 180 dagen. Aankomstmail: 1 tot 30 dagen.' : e.message)
    }
    setDirty(false); setStatus('Opgeslagen')
  }
  const tekst = (k, label, extra = {}) => <label>{label}<input value={c[k] ?? ''} onChange={(e) => zet(k, e.target.value)} {...extra} /></label>
  const nr = (k, label, extra = {}) => <label>{label}<input type="number" value={c[k] ?? ''} onChange={(e) => zet(k, e.target.value === '' ? '' : Number(e.target.value))} {...extra} /></label>

  return (
    <div className="stack">
      <h1>Boeken en betalen</h1>
      <p className="muted">Gasten boeken op je eigen site en betalen rechtstreeks aan jou. Huusta houdt niets in.</p>

      {rows.length > 0 && (
        <Card title="Boekingen via je site">
          {rows.map((b) => <Boeking key={b.id} b={b} betalingen={betalingen} unit={units.find((u) => u.id === b.unit_id)?.title} houseId={house.id} reload={load} />)}
        </Card>
      )}

      <Card title="Online boeken">
        <label className="check"><input type="checkbox" checked={c.online_aan} onChange={(e) => zet('online_aan', e.target.checked)} />Gasten kunnen direct boeken op mijn site</label>
        {mist.length > 0 && <p className="small"><b>Nog nodig:</b> {mist.map((x, i) => <span key={i}>{i ? ', ' : ''}{x}</span>)}.</p>}
        {house.site_status !== 'live' && <p className="muted small">Je site staat nog niet live. Boeken kan zodra dat zo is.</p>}
        <p className="muted small">Een boeking zet de dagen meteen dicht, ook in de agenda’s van Airbnb en Booking.com die je onder <Link to="/kanalen">Kanalen en boekingen</Link> hebt gekoppeld. Die lezen je agenda op hun eigen moment, dus daar kan het een paar uur duren.</p>
      </Card>

      <Card title="Hoe betaalt je gast?">
        <label className="check"><input type="radio" name="wijze" style={{ width: 20, height: 20, accentColor: 'var(--hh-sea-deep)' }} checked={over} onChange={() => zet('betaalwijze', 'overboeking')} />Overboeking naar mijn rekening</label>
        <label className="check" style={online || !over ? undefined : { opacity: 0.6 }}><input type="radio" name="wijze" style={{ width: 20, height: 20, accentColor: 'var(--hh-sea-deep)' }} checked={!over} disabled={!online} onChange={() => zet('betaalwijze', 'online')} />iDEAL en creditcard{online ? '' : ' (volgt nog)'}</label>
        {over && (
          <>
            <div className="grid2">{tekst('iban', 'Rekeningnummer (IBAN)', { autoComplete: 'off', placeholder: 'NL00 BANK 0123 4567 89' })}{tekst('iban_naam', 'Op naam van')}</div>
            <p className="muted small">De gast krijgt je rekeningnummer direct na het boeken en betaalt binnen 3 dagen. Zie je het geld op je rekening? Klik dan hier op “is ontvangen”; de gast krijgt daarna vanzelf de bevestiging. Komt er niets binnen, dan kun je de boeking annuleren.</p>
          </>
        )}
      </Card>

      <Card title="Afspraken met je gast" intro="Dit ziet de gast voor het boeken. Wat je verandert, geldt voor nieuwe boekingen.">
        <div className="grid3">
          {nr('aanbetaling_pct', 'Aanbetaling (%)', { min: 10, max: 100 })}
          {nr('rest_dagen', 'Rest betaald: dagen voor aankomst', { min: 1, max: 180 })}
          {nr('annuleren_dagen', 'Gratis annuleren tot: dagen voor aankomst', { min: 0, max: 365, placeholder: 'leeg = kan niet' })}
          {tekst('inchecken', 'Aankomst vanaf', { type: 'time' })}
          {tekst('uitchecken', 'Vertrek voor', { type: 'time' })}
          {nr('borg', 'Borg (€)', { min: 0, placeholder: 'leeg = geen' })}
        </div>
        <p className="muted small">Boekt iemand kort van tevoren, dan betaalt die meteen het hele bedrag. De borg regel je zelf met de gast.</p>
      </Card>

      <Card title="Contact en aankomst" intro="Je e-mailadres en telefoonnummer staan in de mails aan de gast. Het adres en de aankomstinformatie krijgt de gast pas als alles betaald is.">
        <div className="grid2">{tekst('contact_email', 'E-mailadres voor gasten', { type: 'email' })}{tekst('contact_telefoon', 'Telefoonnummer voor gasten', { type: 'tel' })}</div>
        <div className="grid2">{tekst('adres', 'Adres van het huis')}{nr('aankomst_dagen', 'Aankomstmail: dagen voor aankomst', { min: 1, max: 30 })}</div>
        <div className="row">{[['nl', 'Nederlands'], ['en', 'Engels'], ['de', 'Duits']].map(([k, l]) => <button key={k} type="button" className={taal === k ? '' : 'secondary'} aria-pressed={taal === k} onClick={() => setTaal(k)}>{l}{c.aankomst?.[k] ? ' ✓' : ''}</button>)}</div>
        <label>Route, sleutel en wifi<textarea rows={7} value={c.aankomst?.[taal] || ''} onChange={(e) => zet('aankomst', { ...c.aankomst, [taal]: e.target.value })} placeholder="Bijvoorbeeld: waar je parkeert, waar de sleutel ligt en het wachtwoord van de wifi." /></label>
        <p className="muted small">Is een taal leeg, dan krijgt de gast de tekst in een andere taal die je wel hebt ingevuld.</p>
      </Card>

      <SaveBar concept={{ dirty, status, error, save }} />
    </div>
  )
}
