import { useCallback, useEffect, useState } from 'react'
import { channex, supabase } from '../supabase.js'
import { Card, Rijen, eur, useHuis } from '../lib.jsx'
import Ical from './Ical.jsx'
import { geldig } from './Agenda.jsx'

const vandaag = () => new Date().toISOString().slice(0, 10)
const datum = (d) => new Date(d + 'T12:00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })
const tijd = (t) => (t ? new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–')
const KANAAL = { ABB: 'Airbnb', BDC: 'Booking.com', VRB: 'Vrbo', GHA: 'Google' }

// Eenheden: wat je los verhuurt. "Delen" zijn de fysieke ruimtes; eenheden die een deel delen,
// kunnen niet tegelijk geboekt worden (bijv. "boven klein" en "boven samen").
function Eenheden({ house, units, setUnits, onSaved }) {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { setRows(units.map((u) => ({ ...u, delen: (u.parts || []).join(', ') }))) }, [units])

  async function save() {
    setStatus('Opslaan…'); setError('')
    const weg = units.filter((u) => !rows.some((r) => r.id === u.id))
    for (const u of weg) {
      const { error } = await supabase.from('house_units').delete().eq('id', u.id)
      if (error) { setError(error.message); setStatus(''); return }
    }
    const data = rows.map((r, i) => ({
      ...(r.id ? { id: r.id } : {}), house_id: house.id, title: r.title || `Eenheid ${i + 1}`, sort: i,
      max_guests: Number(r.max_guests) || 2, price_pct: Number(r.price_pct) || 100, min_nights: r.min_nights ? Number(r.min_nights) : null,
      parts: (r.delen || 'huis').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean), active: r.active !== false,
    }))
    const nieuw = data.filter((d) => !d.id), bestaand = data.filter((d) => d.id)
    const r1 = bestaand.length ? await supabase.from('house_units').upsert(bestaand).select('*') : { data: [] }
    const r2 = nieuw.length ? await supabase.from('house_units').insert(nieuw).select('*') : { data: [] }
    if (r1.error || r2.error) { setError((r1.error || r2.error).message); setStatus(''); return }
    setUnits([...(r1.data || []), ...(r2.data || [])].sort((a, b) => a.sort - b.sort))
    setStatus('Opgeslagen')
    onSaved()
  }

  return (
    <Card title="Wat verhuur je?" intro="Verhuur je het huis in delen (bijvoorbeeld losse appartementen), zet dan elk deel hier, plus de combinaties die gasten samen kunnen boeken. Geef elke fysieke ruimte een korte naam bij Delen. Is een deel geboekt, dan gaan alle combinaties met dat deel automatisch dicht.">
      <Rijen rows={rows} onChange={setRows} nieuw={{ title: '', max_guests: 4, delen: '', price_pct: 100, active: true }}
        leeg="Nog niets ingesteld: we verhuren het hele huis als één geheel."
        fields={[['title', 'Naam (zoals gasten hem zien)', 'wide'], ['max_guests', 'Max. gasten', 'number'], ['delen', 'Delen (komma’s)', 'wide'],
          ['price_pct', '% van je prijs', 'number'], ['min_nights', 'Min. nachten', 'number'], ['active', 'Te boeken', 'check']]} />
      <p className="muted small">Voorbeeld: Beneden (delen: beneden), Boven klein (boven-klein), Boven groot (boven-groot), Boven samen (boven-klein, boven-groot), Hele huis (beneden, boven-klein, boven-groot). De prijs is een percentage van je prijzen op het scherm Prijzen; leeg minimum = volgens je prijsregels.</p>
      <div className="row"><button onClick={save}>Opslaan</button><span className="muted small">{status}</span>{error && <span className="error">{error}</span>}</div>
    </Card>
  )
}

function Boekingen({ house, units, bookings, reload, bijwerken }) {
  const [blok, setBlok] = useState({ arrival: '', departure: '', unit_id: '', notes: '' })
  const [error, setError] = useState('')
  const naam = (id) => units.find((u) => u.id === id)?.title || 'Hele huis'
  async function blokkeer(e) {
    e.preventDefault(); setError('')
    if (!blok.arrival || !blok.departure || blok.departure <= blok.arrival) return setError('Kies een begin- en einddatum (einde na begin).')
    const { error } = await supabase.from('bookings').insert({ house_id: house.id, source: 'blokkade', arrival: blok.arrival, departure: blok.departure, unit_id: blok.unit_id || null, notes: blok.notes || null })
    if (error) return setError(error.message)
    setBlok({ arrival: '', departure: '', unit_id: '', notes: '' }); await reload(); bijwerken()
  }
  async function weg(id) { await supabase.from('bookings').delete().eq('id', id); await reload(); bijwerken() }
  return (
    <Card title="Boekingen en blokkades" intro="Boekingen van Airbnb, Booking.com en je eigen site komen hier vanzelf binnen. Zelf in het huis of onderhoud? Blokkeer de periode; dan is hij overal dicht.">
      {bookings.length === 0 ? <p className="muted small">Nog geen boekingen vanaf vandaag.</p> : (
        <table className="tabel">
          <thead><tr><th>Aankomst</th><th>Vertrek</th><th>Wat</th><th>Via</th><th>Gast</th><th>Bedrag</th><th /></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} style={b.status === 'geannuleerd' ? { opacity: 0.5, textDecoration: 'line-through' } : undefined}>
                <td>{datum(b.arrival)}</td><td>{datum(b.departure)}</td><td>{naam(b.unit_id)}</td>
                <td>{b.source === 'blokkade' ? <span className="pill">Blokkade</span> : (b.ota_name || (b.source === 'site' ? 'Eigen site' : b.source === 'handmatig' ? 'Zelf ingevoerd' : b.source))}{b.status === 'geannuleerd' && ' (geannuleerd)'}</td>
                <td>{b.guest_name || b.notes || '–'}{b.adults ? <span className="muted small"> · {b.adults + (b.children || 0)} pers.</span> : null}</td>
                <td>{b.amount ? eur(b.amount) : '–'}</td>
                <td>{b.source === 'blokkade' && <button className="link danger" onClick={() => weg(b.id)}>Verwijder</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form className="rij" onSubmit={blokkeer}>
        <label>Van<input type="date" value={blok.arrival} min={vandaag()} onChange={(e) => setBlok({ ...blok, arrival: e.target.value })} /></label>
        <label>Tot (vertrekdag)<input type="date" value={blok.departure} min={blok.arrival || vandaag()} onChange={(e) => setBlok({ ...blok, departure: e.target.value })} /></label>
        <label>Wat<select value={blok.unit_id} onChange={(e) => setBlok({ ...blok, unit_id: e.target.value })}>
          <option value="">Hele huis</option>{units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>
        <label className="wide">Notitie<input value={blok.notes} placeholder="bijv. zelf in het huis" onChange={(e) => setBlok({ ...blok, notes: e.target.value })} /></label>
        <div className="rij-acties"><button className="secondary">Blokkeer</button></div>
      </form>
      {error && <p className="error">{error}</p>}
    </Card>
  )
}

export default function Kanalen() {
  const { house, setHouse } = useHuis()
  const [units, setUnits] = useState([])
  const [bookings, setBookings] = useState([])
  const [logboek, setLog] = useState([])
  const [info, setInfo] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [melding, setMelding] = useState('')
  const [frame, setFrame] = useState('')
  const [pakket, setPakket] = useState(null)

  const load = useCallback(async () => {
    const [u, b, l, h] = await Promise.all([
      supabase.from('house_units').select('*').eq('house_id', house.id).order('sort'),
      supabase.from('bookings').select('*').eq('house_id', house.id).gte('departure', vandaag()).order('arrival'),
      supabase.from('channex_log').select('*').eq('house_id', house.id).order('created_at', { ascending: false }).limit(8),
      supabase.from('houses').select('*').eq('id', house.id).single(),
    ])
    setUnits(u.data || []); setBookings((b.data || []).filter(geldig)); setLog(l.data || [])
    if (h.data) setHouse(h.data)
  }, [house.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); channex('status', house.id).then(setInfo, () => setInfo({ ingesteld: false })) }, [house.id]) // eslint-disable-line react-hooks/exhaustive-deps
  // Pakket van de eigenaar: Basis koppelt via iCal, Plus en Premium live via Channex.
  useEffect(() => {
    supabase.from('agreements').select('package, accepted_at').eq('owner_id', house.owner_id).order('accepted_at', { ascending: false, nullsFirst: false }).limit(1)
      .then(({ data }) => setPakket(data?.[0]?.package || ''))
  }, [house.owner_id])

  const gekoppeld = !!house.channex_property_id
  const basis = pakket === 'basis' && !gekoppeld
  async function doe(actie, label) {
    setBusy(actie); setError(''); setMelding('')
    try {
      const r = await channex(actie, house.id)
      if (actie === 'kanalen') setFrame(r.url)
      else setMelding(label)
    } catch (e) { setError(e.message) }
    setBusy(''); load()
  }
  // Na een blokkade of een wijziging van de eenheden: Channex bijwerken (stil op de achtergrond).
  // Channex krijgt wijzigingen vanzelf (databasetrigger); hier alleen het scherm verversen.
  const bijwerken = () => { if (gekoppeld) setTimeout(load, 4000) }

  return (
    <div className="stack">
      <h1>Kanalen en boekingen</h1>
      <p className="muted">Eén kalender voor je eigen site, Airbnb en Booking.com. Je prijzen en beschikbaarheid gaan automatisch naar alle kanalen; boekingen komen hier binnen en sluiten de data overal.</p>
      {info?.test && <p className="staffbar">Testomgeving van Channex: boekingen en kanalen hier zijn niet echt.</p>}

      {basis && <Ical house={house} units={units} onGewijzigd={load} />}
      {basis && <p className="muted small">Live koppeling met Airbnb en Booking.com, inclusief prijzen en gastberichten op één plek, zit in het Plus-pakket. Vraag ons gerust naar overstappen.</p>}
      {!basis && <Card title="Koppeling" action={gekoppeld ? <span className="pill ok">Gekoppeld</span> : <span className="pill">Nog niet gekoppeld</span>}>
        {info && !info.ingesteld && <p className="muted">De koppeling wordt nog door Huusta aangezet.</p>}
        {gekoppeld ? (
          <>
            <p className="small">Laatst bijgewerkt: {tijd(house.channex_synced_at)}. Wijzig je prijzen, eenheden of boekingen, dan gaan de wijzigingen binnen een minuut naar alle kanalen. Elke nacht controleren we alles nog eens (voor last-minute- en vroegboekkorting).</p>
            {house.channex_error && <p className="error small">Laatste fout: {house.channex_error}</p>}
            <div className="row">
              <button onClick={() => doe('kanalen')} disabled={!!busy}>{busy === 'kanalen' ? 'Openen…' : 'Airbnb of Booking.com verbinden'}</button>
              <button className="secondary" onClick={() => doe('sync', 'Prijzen en beschikbaarheid zijn opnieuw verstuurd.')} disabled={!!busy}>{busy === 'sync' ? 'Bezig…' : 'Nu bijwerken'}</button>
              <button className="link" onClick={() => doe('koppel', 'Huis en eenheden zijn bijgewerkt in Channex.')} disabled={!!busy}>{busy === 'koppel' ? 'Bezig…' : 'Eenheden opnieuw doorsturen'}</button>
            </div>
          </>
        ) : (
          <>
            <p>Stel hieronder eerst in wat je verhuurt (of laat het leeg voor het hele huis) en vul je prijzen in. Klik dan op koppelen; daarna verbind je je eigen Airbnb- en Booking.com-account.</p>
            <div className="row"><button onClick={() => doe('koppel', 'Gekoppeld. Verbind nu Airbnb of Booking.com.')} disabled={!!busy || (info && !info.ingesteld)}>{busy === 'koppel' ? 'Koppelen… (kan even duren)' : 'Koppelen'}</button></div>
          </>
        )}
        {info?.kanalen?.length > 0 && (
          <p className="small">Verbonden: {info.kanalen.map((k) => <span key={k.naam} className={k.actief ? 'pill ok' : 'pill uit'} style={{ marginRight: 6 }}>{KANAAL[k.kanaal] || k.kanaal || k.naam}{k.actief ? '' : ' (uit)'}</span>)}</p>
        )}
        {melding && <p className="small"><b>{melding}</b></p>}
        {error && <p className="error">{error}</p>}
        {frame && (
          <>
            <p className="muted small">Log in met je eigen Airbnb- of Booking.com-account en kies welke advertentie bij welk deel van je huis hoort. Het account blijft van jou.</p>
            <iframe className="kanaal-frame" src={frame} title="Kanalen verbinden" />
            <button className="link" onClick={() => { setFrame(''); channex('status', house.id).then(setInfo, () => {}) }}>Klaar, sluiten</button>
          </>
        )}
      </Card>}

      <Eenheden house={house} units={units} setUnits={setUnits} onSaved={() => { if (gekoppeld) doe('koppel', 'Eenheden opgeslagen en doorgestuurd.') }} />
      <Boekingen house={house} units={units} bookings={bookings} reload={load} bijwerken={bijwerken} />
      {!basis && !gekoppeld && <Ical house={house} units={units} onGewijzigd={load} />}

      {logboek.length > 0 && (
        <Card title="Logboek">
          <ul className="log">{logboek.map((l) => <li key={l.id} className={l.ok ? '' : 'fout'}>{tijd(l.created_at)} · {l.message}</li>)}</ul>
        </Card>
      )}
    </div>
  )
}
