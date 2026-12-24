import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import MailEditor from '../components/MailEditor.jsx'

// Agents-dashboard: welke agents er zijn, wanneer ze draaien, wat ze laatst deden,
// wat op Iemke wacht en welke overdrachten tussen workflows blijven hangen.

const AGENT_STATUS = {
  actief: 'Actief',
  op_aanvraag: 'Op aanvraag',
  in_aanbouw: 'In aanbouw',
  gepauzeerd: 'Gepauzeerd',
}
const RUN_STATUS = { ok: 'Goed', waarschuwing: 'Let op', fout: 'Fout', bezig: 'Bezig' }
const SOORT = {
  goedkeuren: 'Goedkeuren',
  versturen: 'Concept versturen',
  beslissen: 'Beslissen',
  bellen: 'Bellen',
  doen: 'Doen',
}
const SIGNAAL = {
  ja_zonder_offerte: 'Ja, nog geen offerte',
  offerte_onbetaald: 'Offerte niet betaald',
  geen_onboarding: 'Onboarding niet gestart',
  loopt_vast: 'Loopt vast',
  reeks_loopt_door: 'Salesreeks loopt door',
  wacht_lang: 'Wacht al lang op jou',
}

const tz = 'Europe/Amsterdam'
const fmt = (d, opts) => new Intl.DateTimeFormat('nl-NL', { timeZone: tz, ...opts }).format(new Date(d))
const when = (d) => {
  if (!d) return '–'
  const day = fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' })
  const today = fmt(new Date(), { year: 'numeric', month: '2-digit', day: '2-digit' })
  const yest = fmt(Date.now() - 864e5, { year: 'numeric', month: '2-digit', day: '2-digit' })
  const time = fmt(d, { hour: '2-digit', minute: '2-digit' })
  if (day === today) return `vandaag ${time}`
  if (day === yest) return `gisteren ${time}`
  return `${fmt(d, { day: 'numeric', month: 'short' })} ${time}`
}

// Volgende run op basis van run_tijd (Amsterdamse tijd), als tekst
function nextRun(a) {
  if (a.status !== 'actief' || !a.run_tijd) return null
  const hhmm = a.run_tijd.slice(0, 5)
  const nowHHMM = fmt(new Date(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return nowHHMM < hhmm ? `vandaag ${hhmm}` : `morgen ${hhmm}`
}

// Een dagelijkse agent die langer dan 25 uur niet gedraaid heeft: waarschijnlijk gemist
const isLate = (a, last) =>
  a.status === 'actief' && a.run_tijd && (!last || Date.now() - new Date(last.started_at).getTime() > 25 * 3600e3)

export default function Agents({ profile }) {
  const [agents, setAgents] = useState(null)
  const [runs, setRuns] = useState([])
  const [tasks, setTasks] = useState([])
  const [signals, setSignals] = useState([])
  const [error, setError] = useState('')
  const [reject, setReject] = useState(null) // { id, reden }
  const [concepten, setConcepten] = useState({}) // taak-id -> mail die klaarstaat
  const [mailOpen, setMailOpen] = useState(null) // taak-id met open mail
  const [testdata, setTestdata] = useState([])
  const [cleanMsg, setCleanMsg] = useState('')
  const isAdmin = profile.role === 'beheerder'

  const load = useCallback(async () => {
    if (isAdmin) {
      const { data } = await supabase.from('owners').select('id, name, email, status, houses(name)').eq('is_test', true).order('created_at')
      setTestdata(data || [])
    }
    const [a, r, t, s] = await Promise.all([
      supabase.from('agents').select('*').order('sort'),
      supabase.from('agent_runs').select('*').order('started_at', { ascending: false }).limit(40),
      supabase
        .from('tasks')
        .select('id, title, due_at, created_at, owner_id, agent_id, soort, link, toelichting, owners(name, houses(name))')
        .not('agent_id', 'is', null)
        .is('done_at', null)
        .order('created_at'),
      supabase.rpc('agent_signalen'),
    ])
    const err = a.error || r.error || t.error || s.error
    setError(err ? err.message : '')
    setAgents(a.data || [])
    setRuns(r.data || [])
    setTasks(t.data || [])
    setSignals((s.data || []).filter((x) => x.soort !== 'wacht_lang'))
    // Mail die bij een taak "versturen" hoort: via ?id= in de link, anders de oudste klaarstaande mail van de lead.
    const mailId = (x) => (x.link || '').match(/#\/mails\?id=([0-9a-f-]{36})/)?.[1]
    const vt = (t.data || []).filter((x) => x.soort === 'versturen')
    const ids = vt.map(mailId).filter(Boolean)
    const owners = [...new Set(vt.filter((x) => !mailId(x) && x.owner_id).map((x) => x.owner_id))]
    const [byId, byOwner] = await Promise.all([
      ids.length ? supabase.from('mail_concepten').select('*').in('id', ids).eq('status', 'concept') : { data: [] },
      owners.length ? supabase.from('mail_concepten').select('*').in('owner_id', owners).eq('status', 'concept').order('created_at') : { data: [] },
    ])
    const m = {}
    for (const x of vt) {
      const id = mailId(x)
      const c = id ? (byId.data || []).find((y) => y.id === id) : (byOwner.data || []).find((y) => y.owner_id === x.owner_id)
      if (c) m[x.id] = c
    }
    setConcepten(m)
  }, [isAdmin])

  useEffect(() => { load() }, [load])

  async function cleanup(ids) {
    const { data, error } = await supabase.rpc('testdata_opruimen', { p_ids: ids })
    setCleanMsg(error ? `Opruimen lukte niet: ${error.message}` : `Opgeruimd: ${data.eigenaren} testrecord(s) en ${data.interne_kliks} eigen klik(s).`)
    load()
  }

  const [gekopieerd, setGekopieerd] = useState(null)
  const isMp = (t) => !!t.link && t.link.includes('marktplaats.nl') && !!t.toelichting
  // Contactformulier-/Facebook-taken: zelfde werkwijze, bericht kopiëren en de pagina openen.
  const isForm = (t) => !!t.link && !!t.toelichting && /^(Contactformulier|Facebook-bericht)/i.test(t.title || '')
  // Reageerde de lead per mail, dan staat er een link naar die mail in Gmail (antwoorden gaat via Marktplaats).
  const isGmail = (t) => !!t.link && !!t.toelichting && t.link.startsWith('https://mail.google.com/') && /^Marktplaats-antwoord/i.test(t.title || '')
  const isKopieer = (t) => isMp(t) || isForm(t) || isGmail(t)
  const isMpGesprek = (t) => /marktplaats\.nl\/(link\/)?messages\/[^/?#]+/.test(t.link || '')
  const isMpBerichten = (t) => /marktplaats\.nl\/messages\/?$/.test(t.link || '')
  function kopieerLabel(t) {
    if (isMpGesprek(t)) return 'Kopieer antwoord en open gesprek'
    if (isMpBerichten(t)) return 'Kopieer antwoord en open Marktplaats-berichten'
    if (isGmail(t)) return 'Kopieer antwoord en open de mail'
    if (isMp(t)) return 'Kopieer bericht en open advertentie'
    if ((t.title || '').startsWith('Facebook')) return 'Kopieer bericht en open Facebook'
    return 'Kopieer bericht en open contactformulier'
  }
  // Marktplaats-links zonder titelstuk geven "niet gevonden"; de korte link werkt altijd.
  const mpLink = (url) => { const m = (url || '').match(/marktplaats\.nl\/.*?\/(m\d+)(?:[-/?#]|$)/); return m ? `https://link.marktplaats.nl/${m[1]}` : url }
  function kopieer(t) {
    // Kopiëren starten terwijl het CRM nog focus heeft, en in dezelfde klik de advertentie of het gesprek openen.
    let gelukt = false
    try { const ta = document.createElement('textarea'); ta.value = t.toelichting; document.body.appendChild(ta); ta.select(); gelukt = document.execCommand('copy'); ta.remove() } catch { /* valt terug op clipboard-API */ }
    if (!gelukt) navigator.clipboard?.writeText(t.toelichting).catch(() => {})
    window.open(mpLink(t.link), '_blank', 'noopener')
    setGekopieerd(t.id); setTimeout(() => setGekopieerd(null), 4000)
  }
  async function verstuurd(t) {
    // Een verstuurd Marktplaats-/Facebook-bericht telt als benaderd.
    if (t.owner_id) await supabase.from('owners').update({ status: 'benaderd' }).eq('id', t.owner_id).eq('status', 'gevonden')
    await decide(t, 'klaar')
  }
  async function nietBeschikbaar(t) {
    await decide(t, 'niet_beschikbaar', 'advertentie staat niet meer op Marktplaats')
    if (t.owner_id) await supabase.from('owners').update({ listing_new: false }).eq('id', t.owner_id)
  }

  async function decide(t, besluit, reden) {
    await supabase.from('tasks').update({ done_at: new Date().toISOString() }).eq('id', t.id)
    await supabase.from('events').insert({
      owner_id: t.owner_id,
      actor: profile.id,
      kind: t.soort === 'goedkeuren' ? 'agent_besluit' : 'taak_af',
      data: { titel: t.title, agent: t.agent_id, taak_id: t.id, besluit, reden: reden || null },
    })
    setReject(null)
    load()
  }

  if (agents === null) return <p>Laden…</p>

  const lastRun = (id) => runs.find((r) => r.agent_id === id)
  const agentName = (id) => agents.find((a) => a.id === id)?.naam || id
  const leadName = (t) => t.owners?.houses?.[0]?.name || t.owners?.name

  return (
    <div className="stack">
      <div className="row between">
        <h1>Agents</h1>
        <button className="secondary" onClick={load}>Vernieuwen</button>
      </div>
      {error && <p className="error">Kon niet alles laden: {error}</p>}

      <section>
        <h2>Wacht op jou {tasks.length > 0 && <span className="badge s-nieuw">{tasks.length}</span>}</h2>
        {tasks.length === 0 ? (
          <p className="muted">Niets. De agents hebben niets van je nodig.</p>
        ) : (
          <div className="tablewrap">
            <table>
              <thead><tr><th>Wat</th><th>Van</th><th>Lead</th><th>Sinds</th><th></th></tr></thead>
              <tbody>
                {tasks.flatMap((t) => [
                  <tr key={t.id}>
                    <td>
                      {t.soort && <span className="badge">{SOORT[t.soort] || t.soort}</span>}{' '}
                      {concepten[t.id] ? <button className="link" onClick={() => setMailOpen(mailOpen === t.id ? null : t.id)}>{t.title}</button> : t.link ? <a href={mpLink(t.link).replace('/p/#', '/p/?intern#')} target="_blank" rel="noreferrer">{t.title}</a> : t.title}
                      {t.toelichting && <div className="small muted" style={isKopieer(t) ? { whiteSpace: 'pre-wrap', marginTop: 6 } : undefined}>{t.toelichting}</div>}
                    </td>
                    <td className="small">{agentName(t.agent_id)}</td>
                    <td>{t.owner_id ? <Link to={`/lead/${t.owner_id}`}>{leadName(t) || 'Lead'}</Link> : '–'}</td>
                    <td className="small">{when(t.created_at)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {t.soort === 'goedkeuren' ? (
                        reject?.id === t.id ? (
                          <div className="row">
                            <input
                              autoFocus
                              placeholder="Wat moet anders?"
                              value={reject.reden}
                              onChange={(e) => setReject({ id: t.id, reden: e.target.value })}
                            />
                            <button className="danger" onClick={() => decide(t, 'afgekeurd', reject.reden)}>Stuur terug</button>
                            <button className="link" onClick={() => setReject(null)}>Annuleer</button>
                          </div>
                        ) : (
                          <div className="row">
                            <button onClick={() => decide(t, 'akkoord')}>Akkoord</button>
                            <button className="secondary" onClick={() => setReject({ id: t.id, reden: '' })}>Niet akkoord</button>
                          </div>
                        )
                      ) : isKopieer(t) ? (
                        <div className="row">
                          <button onClick={() => kopieer(t)} title="Kopieert het bericht en opent de pagina in een nieuw tabblad">{gekopieerd === t.id ? 'Gekopieerd, plak het bericht' : kopieerLabel(t)}</button>
                          <button className="secondary" onClick={() => verstuurd(t)}>Verstuurd</button>
                          {isMp(t) && !isMpGesprek(t) && !isMpBerichten(t) && <button className="link" onClick={() => nietBeschikbaar(t)}>Niet meer beschikbaar</button>}
                        </div>
                      ) : t.soort === 'versturen' && concepten[t.id] ? (
                        <div className="row">
                          <button onClick={() => setMailOpen(mailOpen === t.id ? null : t.id)}>{mailOpen === t.id ? 'Sluit mail' : 'Bekijk en verstuur'}</button>
                          <button className="link" onClick={() => decide(t, 'klaar')}>Klaar</button>
                        </div>
                      ) : (
                        <button className="secondary" onClick={() => decide(t, 'klaar')}>Klaar</button>
                      )}
                    </td>
                  </tr>,
                  ...(mailOpen === t.id && concepten[t.id] ? [
                  <tr key={t.id + '-mail'}><td colSpan={5}>
                    <MailEditor key={concepten[t.id].id} mail={concepten[t.id]} compact={false} onClose={() => setMailOpen(null)}
                      onDone={({ verzonden }) => { setMailOpen(null); if (verzonden) decide(t, 'klaar'); else load() }} />
                  </td></tr>,
                ] : []),
                ])}
              </tbody>
            </table>
          </div>
        )}
        <p className="small muted">De agents lezen je besluit bij hun volgende run. Bij "Niet akkoord" gaat je toelichting mee.</p>
      </section>

      <section>
        <h2>De agents</h2>
        <div className="agentgrid">
          {agents.map((a) => {
            const last = lastRun(a.id)
            const late = isLate(a, last)
            const next = nextRun(a)
            return (
              <div key={a.id} className="card agentcard">
                <div className="row between">
                  <h3 style={{ margin: 0 }}>{a.naam}</h3>
                  <span className={`badge a-${a.status}`}>{AGENT_STATUS[a.status] || a.status}</span>
                </div>
                <p className="small muted">{a.rol}</p>
                <dl className="facts small">
                  <dt>Ritme</dt><dd>{a.ritme || '–'}</dd>
                  <dt>Laatste run</dt>
                  <dd>
                    {last ? (
                      <>
                        {when(last.started_at)} <span className={`badge r-${last.status}`}>{RUN_STATUS[last.status]}</span>
                      </>
                    ) : 'nog niet gelogd'}
                  </dd>
                  {next && (<><dt>Volgende run</dt><dd>{next}</dd></>)}
                  {a.thread_naam && (<><dt>Rapport in</dt><dd>thread “{a.thread_naam}”</dd></>)}
                </dl>
                {last?.samenvatting && <p className="small" style={{ marginBottom: 0 }}>{last.samenvatting}</p>}
                {late && <p className="warn small" style={{ marginBottom: 0 }}>Geen run in de afgelopen 25 uur. Is hij gemist?</p>}
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2>Overdrachten die blijven hangen</h2>
        {signals.length === 0 ? (
          <p className="muted">Alles loopt door. Geen lead of klant blijft tussen twee agents in hangen.</p>
        ) : (
          <div className="tablewrap">
            <table>
              <thead><tr><th>Signaal</th><th>Wat</th><th>Wie pakt het op</th><th>Sinds</th></tr></thead>
              <tbody>
                {signals.map((s, i) => (
                  <tr key={i}>
                    <td><span className="badge s-achterstand">{SIGNAAL[s.soort] || s.soort}</span></td>
                    <td>{s.owner_id ? <Link to={`/lead/${s.owner_id}`}>{s.titel}</Link> : s.titel}</td>
                    <td className="small">{agentName(s.agent_id)}</td>
                    <td className="small">{when(s.sinds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isAdmin && testdata.length > 0 && (
        <section>
          <h2>Testdata</h2>
          <p className="small muted">Deze records zijn als test gemarkeerd. Ze tellen nergens mee en staan niet in de leadlijst. Verwijderen kan niet ongedaan worden gemaakt.</p>
          <div className="tablewrap">
            <table>
              <tbody>
                {testdata.map((o) => (
                  <tr key={o.id}>
                    <td>{o.houses?.[0]?.name || o.name || o.email || 'Test'}</td>
                    <td className="small muted">{o.email || '–'}</td>
                    <td className="small">{o.status}</td>
                    <td style={{ width: 120 }}><button className="link" onClick={() => cleanup([o.id])}>Verwijderen</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="danger" onClick={() => cleanup(null)}>Alle testdata verwijderen ({testdata.length})</button>
          </div>
        </section>
      )}
      {cleanMsg && <p className="notice">{cleanMsg}</p>}

      <section>
        <h2>Logboek</h2>
        {runs.length === 0 ? <p className="muted">Nog geen runs gelogd.</p> : (
          <div className="tablewrap">
            <table>
              <thead><tr><th>Wanneer</th><th>Agent</th><th>Uitkomst</th><th>Samenvatting</th></tr></thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td className="small" style={{ whiteSpace: 'nowrap' }}>{when(r.started_at)}</td>
                    <td className="small">{agentName(r.agent_id)}</td>
                    <td><span className={`badge r-${r.status}`}>{RUN_STATUS[r.status]}</span></td>
                    <td className="small">
                      {r.samenvatting}
                      {r.voor_iemke > 0 && <b> · {r.voor_iemke} voor jou</b>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
