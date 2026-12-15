import { useCallback, useEffect, useRef, useState } from 'react'
import { ai, channex } from '../supabase.js'
import { Card, useHuis } from '../lib.jsx'
import { Link } from 'react-router-dom'

// Gasteninbox: berichten en reviews van Airbnb, Booking.com en Expedia, via Channex.
// Antwoorden gaan terug naar het platform van de gast; de AI-hulp stelt alleen voor.
const tijd = (t) => (t ? new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const dag = (t) => (t ? new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const score = (s) => (s == null ? '' : Number(s).toLocaleString('nl-NL', { maximumFractionDigits: 1 }))

function Voorstel({ input, onResult }) {
  const { house } = useHuis()
  const [busy, setBusy] = useState(false)
  const [aanwijzing, setAanwijzing] = useState('')
  const [error, setError] = useState('')
  const [letOp, setLetOp] = useState('')
  async function go() {
    setBusy(true); setError(''); setLetOp('')
    try {
      const r = await ai('gastantwoord', house.id, { ...input(), aanwijzing })
      onResult(r.tekst); setLetOp(r.let_op || '')
    } catch (e) { setError(e.message) }
    setBusy(false)
  }
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <input value={aanwijzing} onChange={(e) => setAanwijzing(e.target.value)} placeholder="Optioneel: wat wil je zeggen? bijv. 'sleutel ligt in kluisje, code volgt'" style={{ flex: '1 1 260px' }} />
        <button type="button" className="ai-btn" onClick={go} disabled={busy}>{busy ? 'Even denken…' : '✦ Stel een antwoord voor'}</button>
      </div>
      {letOp && <p className="small let-op">Let op: {letOp}</p>}
      {error && <p className="error small">{error}</p>}
    </div>
  )
}

function Gesprek({ house, gesprek, onTerug, onVerstuurd }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tekst, setTekst] = useState('')
  const [bezig, setBezig] = useState(false)
  const eind = useRef(null)
  const laad = useCallback(async () => {
    setError('')
    try { setData(await channex('gesprek', house.id, { gesprek_id: gesprek.id })) } catch (e) { setError(e.message) }
  }, [house.id, gesprek.id])
  useEffect(() => { setData(null); setTekst(''); laad() }, [laad])
  useEffect(() => { eind.current?.scrollIntoView({ block: 'nearest' }) }, [data])

  async function stuur(e) {
    e.preventDefault()
    if (!tekst.trim()) return
    setBezig(true); setError('')
    try { await channex('stuur', house.id, { gesprek_id: gesprek.id, tekst }); setTekst(''); await laad(); onVerstuurd() } catch (e) { setError(e.message) }
    setBezig(false)
  }
  const berichten = data?.berichten || []
  return (
    <Card title={gesprek.titel || 'Gast'} action={<button type="button" className="secondary" onClick={onTerug}>← Alle gesprekken</button>}
      intro={`Via ${gesprek.provider || 'platform'}${gesprek.channex_booking_id ? '' : ' · vraag zonder boeking'}. Je antwoord komt bij de gast binnen in de app van ${gesprek.provider || 'het platform'}.`}>
      {!data && !error && <p className="muted">Berichten ophalen…</p>}
      <div className="chat">
        {berichten.map((b) => (
          <div key={b.id} className={`bubbel ${b.afzender}`}>
            {b.tekst && <div className="bubbel-tekst">{b.tekst}</div>}
            {(b.bijlagen || []).map((x, i) => x.url && <a key={i} href={x.url} target="_blank" rel="noreferrer">Bijlage {i + 1}</a>)}
            <div className="bubbel-tijd">{b.afzender === 'eigenaar' ? 'Jij' : b.afzender === 'gast' ? 'Gast' : 'Systeem'} · {tijd(b.verzonden_at)}{b.status === 'mislukt' && <span className="error"> · niet aangekomen</span>}</div>
          </div>
        ))}
        <div ref={eind} />
      </div>
      {gesprek.gesloten
        ? <p className="muted small">Dit gesprek is gesloten op het platform; antwoorden kan niet meer.</p>
        : (
          <form className="stack" style={{ gap: 8 }} onSubmit={stuur}>
            <Voorstel input={() => ({ soort: 'bericht', platform: gesprek.provider, berichten: berichten.map((b) => ({ afzender: b.afzender, tekst: b.tekst })) })} onResult={setTekst} />
            <textarea rows={5} value={tekst} onChange={(e) => setTekst(e.target.value)} placeholder="Typ je antwoord aan de gast" />
            <p className="muted small">Deel geen telefoonnummer, mailadres of externe links vóór de boeking rond is: Airbnb en Booking.com halen die weg en kunnen je advertentie blokkeren.</p>
            <div className="row"><button disabled={bezig || !tekst.trim()}>{bezig ? 'Versturen…' : 'Verstuur naar gast'}</button></div>
          </form>
        )}
      {error && <p className="error">{error}</p>}
    </Card>
  )
}

function ReviewKaart({ house, r, onKlaar }) {
  const [open, setOpen] = useState(false)
  const [tekst, setTekst] = useState('')
  const [bezig, setBezig] = useState(false)
  const [error, setError] = useState('')
  const verlopen = r.verloopt_at && new Date(r.verloopt_at) < new Date()
  async function stuur() {
    setBezig(true); setError('')
    try { await channex('review_antwoord', house.id, { review_id: r.id, tekst }); setOpen(false); onKlaar() } catch (e) { setError(e.message) }
    setBezig(false)
  }
  return (
    <div className="review">
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <b>{r.gast_naam || 'Gast'} <span className="muted">· {r.ota} · {dag(r.ontvangen_at)}</span></b>
        {r.score != null && <span className="pill">{score(r.score)} / 10</span>}
      </div>
      {r.inhoud ? <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{r.inhoud}</p> : <p className="muted small" style={{ margin: 0 }}>Alleen een cijfer, geen tekst.</p>}
      {r.verborgen && <p className="muted small" style={{ margin: 0 }}>Airbnb toont deze review pas als jij de gast ook beoordeeld hebt (in de Airbnb-app).</p>}
      {r.antwoord && <div className="antwoord"><b className="small">Jouw antwoord</b><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{r.antwoord}</p></div>}
      {r.antwoord_fout && <p className="error small">Het platform weigerde je antwoord: {r.antwoord_fout}</p>}
      {!r.beantwoord && !verlopen && !open && <div><button type="button" className="secondary" onClick={() => setOpen(true)}>Beantwoorden</button>{r.verloopt_at && <span className="muted small"> kan tot {dag(r.verloopt_at)}</span>}</div>}
      {!r.beantwoord && verlopen && <p className="muted small">Beantwoorden kan niet meer (termijn verlopen).</p>}
      {open && (
        <div className="stack" style={{ gap: 8 }}>
          <Voorstel input={() => ({ soort: 'review', platform: r.ota, score: r.score, gast: r.gast_naam, tekst: r.inhoud })} onResult={setTekst} />
          <textarea rows={4} value={tekst} onChange={(e) => setTekst(e.target.value)} placeholder="Je antwoord is openbaar: iedereen op het platform kan het lezen." />
          <div className="row" style={{ gap: 8 }}>
            <button type="button" onClick={stuur} disabled={bezig || !tekst.trim()}>{bezig ? 'Plaatsen…' : 'Plaats antwoord'}</button>
            <button type="button" className="link" onClick={() => setOpen(false)}>Annuleren</button>
          </div>
          {error && <p className="error small">{error}</p>}
        </div>
      )}
    </div>
  )
}

export default function Inbox() {
  const { house } = useHuis()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [bezig, setBezig] = useState(false)
  const [tab, setTab] = useState('berichten')
  const [open, setOpen] = useState(null)

  const laad = useCallback(async (verversen = false) => {
    setBezig(true); setError('')
    try { setData(await channex('inbox', house.id, { verversen })) } catch (e) { setError(e.message) }
    setBezig(false)
  }, [house.id])
  useEffect(() => { setOpen(null); laad(true) }, [laad])
  useEffect(() => { const t = setInterval(() => laad(false), 60000); return () => clearInterval(t) }, [laad])

  const gesprekken = data?.gesprekken || []
  const reviews = data?.reviews || []
  const ongelezen = gesprekken.reduce((t, g) => t + (g.ongelezen || 0), 0)
  const teBeantwoorden = reviews.filter((r) => !r.beantwoord && !(r.verloopt_at && new Date(r.verloopt_at) < new Date())).length

  if (data && !data.gekoppeld) {
    return (
      <div className="stack">
        <h1>Inbox gasten</h1>
        <Card title="Nog niet gekoppeld">
          <p>Hier komen de berichten en reviews van je gasten op Airbnb, Booking.com en Expedia samen, zodat je alles op één plek beantwoordt. Koppel eerst je huis op het scherm <Link to="/kanalen">Kanalen en boekingen</Link>.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="stack">
      <h1>Inbox gasten</h1>
      <p className="muted">Berichten en reviews van Airbnb, Booking.com en Expedia op één plek. Je krijgt een mail bij elk nieuw bericht. Berichten van andere sites lees je in hun eigen app.</p>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className={tab === 'berichten' ? '' : 'secondary'} onClick={() => { setTab('berichten'); setOpen(null) }}>Berichten{ongelezen ? ` (${ongelezen} nieuw)` : ''}</button>
        <button type="button" className={tab === 'reviews' ? '' : 'secondary'} onClick={() => setTab('reviews')}>Reviews{teBeantwoorden ? ` (${teBeantwoorden} te beantwoorden)` : ''}</button>
        <button type="button" className="link" onClick={() => laad(true)} disabled={bezig} style={{ marginLeft: 'auto' }}>{bezig ? 'Bijwerken…' : 'Ververs'}</button>
      </div>
      {error && <p className="error">{error}</p>}
      {data?.fouten?.length > 0 && <p className="error small">Niet alles kon worden opgehaald: {data.fouten.join('; ')}</p>}

      {tab === 'berichten' && open && (
        <Gesprek house={house} gesprek={open} onTerug={() => { setOpen(null); laad(false) }} onVerstuurd={() => laad(false)} />
      )}
      {tab === 'berichten' && !open && (
        <Card>
          {!data && <p className="muted">Laden…</p>}
          {data && !gesprekken.length && <p className="muted">Nog geen berichten. Zodra een gast je via Airbnb, Booking.com of Expedia een bericht stuurt, staat het hier.</p>}
          <div className="gesprekken">
            {gesprekken.map((g) => (
              <button key={g.id} type="button" className={g.ongelezen ? 'gesprek nieuw' : 'gesprek'} onClick={() => setOpen(g)}>
                <span className="gesprek-kop"><b>{g.titel || 'Gast'}</b><span className="muted small">{tijd(g.laatste_at)}</span></span>
                <span className="muted small">{g.provider}{g.channex_booking_id ? '' : ' · vraag'}{g.gesloten ? ' · gesloten' : ''}</span>
                <span className="gesprek-tekst">{g.laatste_afzender === 'eigenaar' ? 'Jij: ' : ''}{g.laatste_bericht || ''}</span>
                {g.ongelezen > 0 && <span className="pill">{g.ongelezen} nieuw</span>}
              </button>
            ))}
          </div>
        </Card>
      )}
      {tab === 'reviews' && (
        <Card intro="Reviews die gasten op Airbnb, Booking.com en Expedia schreven. Een antwoord is openbaar en laat nieuwe gasten zien dat je betrokken bent. Wil je een review ook op je eigen site? Op het scherm Reviews staat wat wel en niet mag.">
          {data && !reviews.length && <p className="muted">Nog geen reviews binnen via de platforms.</p>}
          <div className="stack">{reviews.map((r) => <ReviewKaart key={r.id} house={house} r={r} onKlaar={() => laad(false)} />)}</div>
        </Card>
      )}
    </div>
  )
}
