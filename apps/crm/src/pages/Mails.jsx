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
      .select('id, owner_id, aan, aan_naam, onderwerp, tekst, stap, bron, status, fout, created_at, verzonden_at, owners(name, houses(name))')
      .eq('status', tab)
      .order(tab === 'verzonden' ? 'verzonden_at' : 'created_at', { ascending: false })
      .limit(200)
    setMails(data || [])
  }, [tab])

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
      {mails === null ? <p>Laden…</p> : mails.length === 0 ? <p className="muted">Niets in deze lijst.</p> : (
        <div className="tablewrap">
          <table>
            <thead><tr><th>Aan</th><th>Onderwerp</th><th>Soort</th><th>Lead</th><th>{tab === 'verzonden' ? 'Verzonden' : 'Gemaakt'}</th></tr></thead>
            <tbody>
              {mails.map((m) => (
                <tr key={m.id} onClick={() => setOpen(m)} style={{ cursor: 'pointer' }}>
                  <td>{m.aan_naam ? <>{m.aan_naam}<br /><span className="muted small">{m.aan}</span></> : m.aan}</td>
                  <td>{m.onderwerp}{m.fout && <div className="error small">{m.fout}</div>}</td>
                  <td className="small">{m.stap || '–'}</td>
                  <td className="small">{m.owner_id ? <Link to={`/lead/${m.owner_id}`} onClick={(e) => e.stopPropagation()}>{m.owners?.houses?.[0]?.name || m.owners?.name || 'Lead'}</Link> : '–'}</td>
                  <td className="small">{fmtDate(tab === 'verzonden' ? m.verzonden_at : m.created_at)}</td>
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

