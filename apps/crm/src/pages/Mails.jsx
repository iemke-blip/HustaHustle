import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'

// Mails: concepten van de agents (en eigen mails) nakijken en versturen vanaf iemke@huusta.com.
// Versturen gaat via de edge function mail-verzenden (Resend), zodat links schoon aankomen.

const TABS = { concept: 'Klaar om te versturen', verzonden: 'Verzonden', fout: 'Mislukt' }

export default function Mails() {
  const [tab, setTab] = useState('concept')
  const [mails, setMails] = useState(null)
  const [open, setOpen] = useState(null)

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
            <button key={k} className={tab === k ? '' : 'secondary'} onClick={() => { setTab(k); setOpen(null) }}>{v}</button>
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
      {open && <MailVenster mail={open} onClose={() => setOpen(null)} onDone={() => { setOpen(null); load() }} />}
    </>
  )
}

function MailVenster({ mail, onClose, onDone }) {
  const bewerkbaar = mail.status !== 'verzonden'
  const [onderwerp, setOnderwerp] = useState(mail.onderwerp)
  const [tekst, setTekst] = useState(mail.tekst)
  const [html, setHtml] = useState('')
  const [bezig, setBezig] = useState(false)
  const [melding, setMelding] = useState(null)

  useEffect(() => {
    const t = setTimeout(async () => {
      const { data } = await supabase.functions.invoke('mail-verzenden', { body: { actie: 'voorbeeld', id: mail.id, tekst } })
      if (data?.html) setHtml(data.html)
    }, 400)
    return () => clearTimeout(t)
  }, [mail.id, tekst])

  async function opslaan() {
    await supabase.from('mail_concepten').update({ onderwerp, tekst, updated_at: new Date().toISOString() }).eq('id', mail.id)
  }

  async function verstuur() {
    setBezig(true); setMelding(null)
    await opslaan()
    const { data, error } = await supabase.functions.invoke('mail-verzenden', { body: { actie: 'verzenden', id: mail.id, onderwerp, tekst } })
    setBezig(false)
    if (error || !data?.ok) {
      let msg = data?.error
      if (!msg && error?.context?.json) { try { msg = (await error.context.json()).error } catch { /* leeg */ } }
      return setMelding({ fout: true, tekst: msg || 'Versturen mislukt.' })
    }
    onDone()
  }

  async function schrappen() {
    await supabase.from('mail_concepten').update({ status: 'geschrapt', updated_at: new Date().toISOString() }).eq('id', mail.id)
    onDone()
  }

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="row between">
        <h2 style={{ margin: 0 }}>Aan {mail.aan_naam || mail.aan}</h2>
        <button className="link" onClick={onClose}>Sluiten</button>
      </div>
      <p className="muted small">{mail.aan}{mail.stap ? ` · ${mail.stap}` : ''} · gemaakt door {mail.bron}</p>
      <div className="mailgrid">
        <div>
          <label>Onderwerp
            <input value={onderwerp} disabled={!bewerkbaar} onChange={(e) => setOnderwerp(e.target.value)} />
          </label>
          <label>Tekst
            <textarea rows={16} value={tekst} disabled={!bewerkbaar} onChange={(e) => setTekst(e.target.value)} />
          </label>
          <p className="muted small">Lege regel is een nieuwe alinea. Links (ook huusta.com/...) worden vanzelf klikbaar.</p>
        </div>
        <div>
          <div className="small muted" style={{ marginBottom: 4 }}>Zo ziet de ontvanger het</div>
          <iframe title="Voorbeeld" srcDoc={html} sandbox="" style={{ width: '100%', height: 460, border: '1px solid var(--hh-line)', borderRadius: 8, background: '#fff' }} />
        </div>
      </div>
      {melding && <p className={melding.fout ? 'error' : ''}>{melding.tekst}</p>}
      {bewerkbaar && (
        <div className="row">
          <button onClick={verstuur} disabled={bezig}>{bezig ? 'Versturen…' : 'Verstuur vanaf iemke@huusta.com'}</button>
          <button className="secondary" onClick={async () => { await opslaan(); setMelding({ tekst: 'Opgeslagen.' }) }}>Opslaan</button>
          <button className="link" onClick={schrappen}>Niet versturen</button>
        </div>
      )}
    </div>
  )
}
