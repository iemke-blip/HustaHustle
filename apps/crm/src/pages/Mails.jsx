import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'
import MailEditor from '../components/MailEditor.jsx'

// Mails: concepten van de agents (en eigen mails) nakijken en versturen vanaf iemke@huusta.com.
// Versturen gaat via de edge function mail-verzenden (Resend), zodat links schoon aankomen.

const TABS = { concept: 'Klaar om te versturen', verzonden: 'Verzonden', fout: 'Mislukt' }

export default function Mails() {
  const [tab, setTab] = useState('concept')
  const [mails, setMails] = useState(null)
  const [open, setOpen] = useState(null)
  const [params, setParams] = useSearchParams()
  const [soort, setSoort] = useState('')
  const [zoek, setZoek] = useState('')
  const [gekozen, setGekozen] = useState(() => new Set())
  const [bulk, setBulk] = useState(null) // { klaar, totaal, fouten: [] }

  // Link vanuit een taak: crm.huusta.com/#/mails?id=<mail>
  useEffect(() => {
    const id = params.get('id')
    if (!id) return
    supabase.from('mail_concepten').select('*, owners(name, houses(name))').eq('id', id).maybeSingle()
      .then(({ data }) => { if (data) { setTab(data.status === 'verzonden' ? 'verzonden' : data.status === 'fout' ? 'fout' : 'concept'); setOpen(data) } })
  }, [params])

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('mail_concepten')
      .select('id, owner_id, aan, aan_naam, onderwerp, tekst, stap, bron, status, fout, created_at, verzonden_at, afgeleverd_at, bounce_at, bounce_reden, klacht_at, geopend_at, opens, owners(name, houses(name))')
      .eq('status', tab)
      .order(tab === 'verzonden' ? 'verzonden_at' : 'created_at', { ascending: tab !== 'verzonden' })
      .limit(300)
    setMails(data || [])
    setGekozen(new Set())
  }, [tab])

  const soorten = [...new Set((mails || []).map((m) => m.stap).filter(Boolean))]
  const q = zoek.trim().toLowerCase()
  const zichtbaar = (mails || []).filter((m) => (!soort || m.stap === soort) && (!q ||
    [m.aan, m.aan_naam, m.onderwerp, m.owners?.name, m.owners?.houses?.[0]?.name].some((v) => v && v.toLowerCase().includes(q))))
  const kanVersturen = tab !== 'verzonden'

  function wissel(id) {
    setGekozen((g) => { const n = new Set(g); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  async function verstuurGekozen() {
    const lijst = zichtbaar.filter((m) => gekozen.has(m.id))
    if (!lijst.length) return
    if (!window.confirm(`${lijst.length} mail(s) nu versturen vanaf iemke@huusta.com?`)) return
    const fouten = []
    setBulk({ klaar: 0, totaal: lijst.length, fouten })
    for (let i = 0; i < lijst.length; i++) {
      const m = lijst[i]
      const { data, error } = await supabase.functions.invoke('mail-verzenden', { body: { actie: 'verzenden', id: m.id } })
      if (error || !data?.ok) {
        let msg = data?.error
        if (!msg && error?.context?.json) { try { msg = (await error.context.json()).error } catch { /* leeg */ } }
        fouten.push(`${m.aan}: ${msg || 'mislukt'}`)
      }
      setBulk({ klaar: i + 1, totaal: lijst.length, fouten: [...fouten] })
      await new Promise((r) => setTimeout(r, 700)) // rustig tempo, goed voor de afleverbaarheid
    }
    load()
  }

  useEffect(() => { setMails(null); load() }, [load])

  return (
    <>
      <div className="row between">
        <h1>Mails</h1>
        <div className="row">
          {Object.entries(TABS).map(([k, v]) => (
            <button key={k} className={tab === k ? '' : 'secondary'} onClick={() => { setTab(k); setOpen(null); setParams({}) }}>{v}</button>
          ))}
        </div>
      </div>
      <p className="muted small">Mails gaan vanaf iemke@huusta.com in de Huusta-opmaak. Antwoorden komen binnen in Gmail, en je krijgt een kopie van elke verzonden mail.</p>
      {mails?.length > 0 && (
        <input type="search" placeholder="Zoek op naam, mailadres of onderwerp" value={zoek}
          onChange={(e) => { setZoek(e.target.value); setGekozen(new Set()) }} style={{ maxWidth: 360, margin: '8px 0' }} />
      )}
      {kanVersturen && mails?.length > 0 && (
        <div className="row" style={{ flexWrap: 'wrap', margin: '8px 0' }}>
          <select value={soort} onChange={(e) => { setSoort(e.target.value); setGekozen(new Set()) }}>
            <option value="">Alle soorten ({mails.length})</option>
            {soorten.map((k) => <option key={k} value={k}>{k} ({mails.filter((m) => m.stap === k).length})</option>)}
          </select>
          <button className="secondary" onClick={() => setGekozen(new Set(zichtbaar.slice(0, 20).map((m) => m.id)))}>Selecteer de eerste 20</button>
          {gekozen.size > 0 && <button className="link" onClick={() => setGekozen(new Set())}>Selectie wissen</button>}
          <button disabled={!gekozen.size || (bulk && bulk.klaar < bulk.totaal)} onClick={verstuurGekozen}>Verstuur geselecteerde ({gekozen.size})</button>
        </div>
      )}
      {bulk && (
        <p className={bulk.fouten.length ? 'error' : ''}>
          {bulk.klaar < bulk.totaal ? `Bezig: ${bulk.klaar} van ${bulk.totaal} verstuurd…` : `Klaar: ${bulk.totaal - bulk.fouten.length} van ${bulk.totaal} verstuurd.`}
          {bulk.fouten.map((f) => <span key={f} className="small" style={{ display: 'block' }}>{f}</span>)}
        </p>
      )}
      {tab === 'verzonden' && mails?.length > 0 && (
        <p className="small muted">
          {zichtbaar.filter((m) => m.afgeleverd_at).length} afgeleverd · {zichtbaar.filter((m) => m.geopend_at).length} geopend · {zichtbaar.filter((m) => m.bounce_at || m.klacht_at).length} gebounced of als spam gemeld.
          {' '}Gemeten vanaf 13 dec; geopend is een ondergrens, want sommige mailprogramma's laden geen afbeeldingen (en Apple Mail telt soms als geopend).
        </p>
      )}
      {mails === null ? <p>Laden…</p> : zichtbaar.length === 0 ? <p className="muted">Niets in deze lijst.</p> : (
        <div className="tablewrap">
          <table>
            <thead><tr>{kanVersturen && <th></th>}<th>Aan</th><th>Onderwerp</th><th>Soort</th><th>Lead</th><th>{tab === 'verzonden' ? 'Verzonden' : 'Gemaakt'}</th>{tab === 'verzonden' && <th>Stand</th>}</tr></thead>
            <tbody>
              {zichtbaar.map((m) => (
                <tr key={m.id} onClick={() => setOpen(m)} style={{ cursor: 'pointer' }}>
                  {kanVersturen && <td onClick={(e) => e.stopPropagation()} style={{ width: 32 }}><input type="checkbox" checked={gekozen.has(m.id)} onChange={() => wissel(m.id)} /></td>}
                  <td>{m.aan_naam ? <>{m.aan_naam}<br /><span className="muted small">{m.aan}</span></> : m.aan}</td>
                  <td>{m.onderwerp}{m.fout && <div className="error small">{m.fout}</div>}</td>
                  <td className="small">{m.stap || '–'}</td>
                  <td className="small">{m.owner_id ? <Link to={`/lead/${m.owner_id}`} onClick={(e) => e.stopPropagation()}>{m.owners?.houses?.[0]?.name || m.owners?.name || 'Lead'}</Link> : '–'}</td>
                  <td className="small">{fmtDate(tab === 'verzonden' ? m.verzonden_at : m.created_at)}</td>
                  {tab === 'verzonden' && <td className="small"><Stand m={m} /></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && <MailEditor key={open.id} mail={open} onClose={() => { setOpen(null); setParams({}) }} onDone={() => { setOpen(null); setParams({}); load() }} />}
    </>
  )
}


function Stand({ m }) {
  if (m.bounce_at) return <span className="error" title={m.bounce_reden || ''}>Gebounced</span>
  if (m.klacht_at) return <span className="error">Als spam gemeld</span>
  if (m.geopend_at) return <span title={`Eerst geopend ${fmtDate(m.geopend_at)}`}>Geopend{m.opens > 1 ? ` (${m.opens}×)` : ''}</span>
  if (m.afgeleverd_at) return <span className="muted">Afgeleverd</span>
  return <span className="muted">–</span>
}
