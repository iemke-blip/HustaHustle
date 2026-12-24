import { useCallback, useEffect, useState } from 'react'
import { CATEGORIEEN } from './Leads.jsx'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../supabase.js'
import HouseSite from './HouseSite.jsx'
import BeheerToegang from './BeheerToegang.jsx'
import Onboarding from './Onboarding.jsx'
import LeadMails from '../components/LeadMails.jsx'
import Sitecheck from '../components/Sitecheck.jsx'
import { EVENT_LABELS, INTEREST, ontwerpTekst, trechterTekst, platformLabel, STATUSES, fmtDate, sourceLabel, statusLabel } from '../labels.js'

function eventText(ev) {
  const d = ev.data || {}
  if (ev.kind === 'ontwerp_gekozen') return ontwerpTekst(d)
  if (ev.kind === 'ontwerp_gestart') return trechterTekst(ev.ontwerp_trechter?.stappen)
  if (ev.kind === 'preview_bekeken') return d.maak ? 'Via de link met Maak hem van jou' : ''
  if (ev.kind === 'status') return `${statusLabel(d.van)} → ${statusLabel(d.naar)}`
  if (ev.kind === 'notitie') return d.tekst
  if (ev.kind === 'taak' || ev.kind === 'taak_af') return d.titel
  if (ev.kind === 'aangemaakt') return d.bron ? `Bron: ${sourceLabel(d.bron)}` : ''
  if (ev.kind === 'blokkade') return d.reden
  if (ev.kind === 'gewijzigd') return Object.keys(d).join(', ')
  if (ev.kind === 'onboarding_stap') return `${d.titel}: ${d.naar}`
  if (ev.kind === 'site_live') return d.url
  if (ev.kind === 'mail_verzonden') return [d.stap, d.onderwerp].filter(Boolean).join(': ')
  if (ev.kind === 'site_status') return d.naar
  if (ev.kind === 'onboarding_gestart') return d.pakket ? `Pakket: ${d.pakket}` : ''
  return ''
}

export default function LeadDetail({ profile }) {
  const { id } = useParams()
  const [owner, setOwner] = useState(null)
  const [events, setEvents] = useState([])
  const [tasks, setTasks] = useState([])
  const [note, setNote] = useState('')
  const [task, setTask] = useState({ title: '', due: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [o, ev, t] = await Promise.all([
      supabase.from('owners').select('*, houses(*), assigned:profiles!owners_assigned_to_fkey(full_name)').eq('id', id).maybeSingle(),
      supabase.from('events').select('id, kind, data, created_at, actor, ontwerp_trechter(stappen)').eq('owner_id', id).order('created_at', { ascending: false }),
      supabase.from('tasks').select('id, title, due_at, done_at').eq('owner_id', id).order('done_at', { nullsFirst: true }).order('due_at'),
    ])
    if (o.error) setError(o.error.message)
    setOwner(o.data ?? false)
    setEvents(ev.data || [])
    setTasks(t.data || [])
  }, [id])

  useEffect(() => { load() }, [load])

  async function run(fn) {
    setBusy(true)
    setError('')
    try {
      await fn()
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  const must = ({ error }) => { if (error) throw error }

  const changeStatus = (status) =>
    run(async () => {
      if (status === 'afgemeld') {
        if (!window.confirm('Op de blokkadelijst zetten? Deze eigenaar wordt dan nooit meer benaderd. De voorbeeldsite gaat meteen dicht en vannacht worden alle gegevens gewist. Tot die tijd kun je de status terugzetten.')) return
        const site = owner.houses?.[0]?.existing_site_url?.toLowerCase() || null
        must(await supabase.from('suppression_list').insert({
          email: owner.email?.toLowerCase() || null, phone: owner.phone || null, site_url: site,
          reason: 'Afgemeld of nee gezegd',
        }))
        must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'blokkade', data: { reden: 'Afgemeld of nee gezegd' } }))
        must(await supabase.from('sequence_enrollments').update({ stopped_at: new Date().toISOString(), stop_reason: 'afgemeld' }).eq('owner_id', id).is('stopped_at', null))
      }
      must(await supabase.from('owners').update({ status }).eq('id', id)) // trigger logt de wijziging
    })

  const changeInterest = (interest) =>
    run(async () => {
      must(await supabase.from('owners').update({ interest }).eq('id', id))
      must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'gewijzigd', data: { interesse: interest } }))
    })

  const changeCategorie = (categorie) =>
    run(async () => {
      must(await supabase.from('owners').update({ categorie }).eq('id', id))
      must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'gewijzigd', data: { categorie } }))
    })

  const assignMe = () =>
    run(async () => {
      must(await supabase.from('owners').update({ assigned_to: profile.id }).eq('id', id))
      must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'gewijzigd', data: { toegewezen_aan: profile.full_name } }))
    })

  const addNote = (e) => {
    e.preventDefault()
    if (!note.trim()) return
    run(async () => {
      must(await supabase.from('notes').insert({ owner_id: id, body: note.trim(), author: profile.id }))
      must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'notitie', data: { tekst: note.trim() } }))
      setNote('')
    })
  }

  const addTask = (e) => {
    e.preventDefault()
    if (!task.title.trim()) return
    run(async () => {
      must(await supabase.from('tasks').insert({
        owner_id: id, title: task.title.trim(), due_at: task.due ? new Date(task.due).toISOString() : null, assigned_to: profile.id,
      }))
      must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'taak', data: { titel: task.title.trim() } }))
      setTask({ title: '', due: '' })
    })
  }

  const toggleNew = () =>
    run(async () => {
      must(await supabase.from('owners').update({ listing_new: !owner.listing_new }).eq('id', id))
    })

  const addHouse = () =>
    run(async () => {
      must(await supabase.from('houses').insert({ owner_id: id, name: owner.name ? `Huis van ${owner.name}` : 'Nieuw huis', country: owner.country, region: owner.region }))
    })

  const finishTask = (t) =>
    run(async () => {
      must(await supabase.from('tasks').update({ done_at: new Date().toISOString() }).eq('id', t.id))
      must(await supabase.from('events').insert({ owner_id: id, actor: profile.id, kind: 'taak_af', data: { titel: t.title } }))
    })

  if (owner === null) return <p>Laden…</p>
  if (owner === false) return <p>Lead niet gevonden, of je hebt er geen toegang toe. <Link to="/">Terug</Link></p>

  const house = owner.houses?.[0] || {}

  return (
    <>
      <p><Link to="/">← Alle leads</Link></p>
      <div className="row between" style={{ flexWrap: 'wrap' }}>
        <h1>{house.name || owner.name || owner.email || 'Naamloos'}</h1>
        <span className={`badge s-${owner.status}`}>{statusLabel(owner.status)}</span>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="cols">
        <div className="stack">
          <section className="card">
            <h2>Gegevens</h2>
            <dl className="facts">
              <dt>Eigenaar</dt><dd>{owner.name || '–'}</dd>
              <dt>E-mail</dt><dd>{owner.email ? <a href={`mailto:${owner.email}`}>{owner.email}</a> : '–'}</dd>
              <dt>Telefoon</dt><dd>{owner.phone || '–'}{owner.phone && (owner.phone_is_business ? ' (zakelijk)' : ' (niet als zakelijk gemarkeerd: niet bellen)')}</dd>
              <dt>Huis</dt><dd>{house.name || '–'}{house.sleeps ? `, ${house.sleeps} slaapplaatsen` : ''}</dd>
              <dt>Eigen site</dt><dd>{house.existing_site_url ? <a href={house.existing_site_url} target="_blank" rel="noreferrer">{house.existing_site_url}</a> : '–'}</dd>
              <dt>Gebied</dt><dd>{[owner.region, owner.country].filter(Boolean).join(', ') || '–'}</dd>
              <dt>Bron</dt><dd>{sourceLabel(owner.source)}{owner.source_url && <> · <a href={owner.source_url} target="_blank" rel="noreferrer">link</a></>}</dd>
              {owner.listing_platform && <><dt>Advertentie</dt><dd>
                {owner.listing_new && <span className="badge s-nieuw" style={{ marginRight: 6 }}>Nieuw</span>}
                {owner.listing_url ? <a href={owner.listing_url} target="_blank" rel="noreferrer">{platformLabel(owner.listing_platform)}</a> : platformLabel(owner.listing_platform)}
                <span className="muted small">{owner.listing_first_seen && ` · eerst gezien ${new Date(owner.listing_first_seen).toLocaleDateString('nl-NL')}`}{owner.listing_reviews != null && ` · ${owner.listing_reviews} reviews`}</span>
                {' '}<button className="link small" onClick={toggleNew} disabled={busy}>{owner.listing_new ? 'Niet meer als nieuw markeren' : 'Markeer als nieuw'}</button>
              </dd></>}
              {owner.utm_campaign && <><dt>Campagne</dt><dd>{owner.utm_campaign}{[owner.utm_source, owner.utm_medium, owner.utm_content].filter(Boolean).length > 0 && <span className="muted small"> · {[owner.utm_source, owner.utm_medium, owner.utm_content].filter(Boolean).join(' / ')}</span>}</dd></>}
              {owner.quiz_answers && <><dt>Quiz</dt><dd className="small">{Object.entries(owner.quiz_answers).map(([k, v]) => <div key={k}><b>{k}:</b> {String(v)}</div>)}</dd></>}
              <dt>Toestemming</dt><dd>{owner.consent_at ? fmtDate(owner.consent_at) : 'Niet vastgelegd'}</dd>
              <dt>Verkoper</dt><dd>{owner.assigned?.full_name || <>– <button className="link" onClick={assignMe} disabled={busy}>Aan mij toewijzen</button></>}</dd>
              <dt>Aangemaakt</dt><dd>{fmtDate(owner.created_at)}</dd>
            </dl>
          </section>

          {(house.existing_site_url || owner.sitecheck) && <Sitecheck key={owner.updated_at} owner={owner} profile={profile} onSaved={load} />}

          <section className="card">
            <h2>Status en interesse</h2>
            <div className="grid2">
              <label>Status
                <select value={owner.status} onChange={(e) => changeStatus(e.target.value)} disabled={busy}>
                  {STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
              <label>Interesse
                <select value={owner.interest} onChange={(e) => changeInterest(e.target.value)} disabled={busy}>
                  {Object.entries(INTEREST).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
              <label>Soort lead
                <select value={owner.categorie || 'eigenaar'} onChange={(e) => changeCategorie(e.target.value)} disabled={busy}>
                  {CATEGORIEEN.filter(([k]) => k).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
            </div>
            <p className="muted small">"Afgemeld of nee" zet de eigenaar ook op de blokkadelijst en stopt de mailreeks.</p>
          </section>

          <section className="card">
            <h2>Taken</h2>
            {tasks.length > 0 && (
              <ul className="tasklist">
                {tasks.map((t) => (
                  <li key={t.id} className={t.done_at ? 'done' : ''}>
                    <input type="checkbox" checked={!!t.done_at} disabled={!!t.done_at || busy} onChange={() => finishTask(t)} />
                    <span>{t.title}{t.due_at && <span className="muted small"> · {fmtDate(t.due_at)}</span>}</span>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={addTask} className="grid2">
              <label>Nieuwe taak<input value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} placeholder="bijv. Bellen over preview" /></label>
              <label>Wanneer<input type="datetime-local" value={task.due} onChange={(e) => setTask({ ...task, due: e.target.value })} /></label>
              <div><button className="secondary" disabled={busy}>Taak toevoegen</button></div>
            </form>
          </section>

          <BeheerToegang owner={owner} onChange={load} />
        </div>

        <div className="stack">
          <LeadMails owner={owner} profile={profile} onChange={load} />

          <section className="card">
            <h2>Notitie toevoegen</h2>
            <form onSubmit={addNote}>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Wat is er besproken?" style={{ width: '100%' }} />
              <div style={{ marginTop: 8 }}><button className="secondary" disabled={busy}>Opslaan</button></div>
            </form>
          </section>

          <section className="card">
            <h2>Tijdlijn</h2>
            {events.length === 0 ? <p className="muted">Nog niets gebeurd.</p> : (
              <ul className="timeline">
                {events.map((ev) => (
                  <li key={ev.id}>
                    <div className="when">{fmtDate(ev.created_at)}</div>
                    <b>{EVENT_LABELS[ev.kind] || ev.kind}</b>
                    {eventText(ev) && <div style={{ whiteSpace: 'pre-wrap' }}>{eventText(ev)}</div>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="stack" style={{ marginTop: 20 }}>
        {(owner.houses || []).length > 0 && <Onboarding owner={owner} onChange={load} />}
        {(owner.houses || []).map((h) => <HouseSite key={h.id} house={h} ownerId={id} profile={profile} onChange={load} />)}
        {(owner.houses || []).length === 0 && (
          <section className="card">
            <h2>Voorbeeldsite</h2>
            <p className="muted">Deze lead heeft nog geen huis. Voeg er een toe om een voorbeeldsite te maken.</p>
            <button onClick={addHouse} disabled={busy}>Huis toevoegen</button>
          </section>
        )}
      </div>
    </>
  )
}
