import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'
import MailEditor, { MailDots } from './MailEditor.jsx'

const STAP = { A: 'Mail A', B: 'Mail B', C: 'Mail C', D: 'Mail D' }

// Mails van één lead: wat is verstuurd (bolletjes + geschiedenis) en wat klaarstaat (vervolgmail).
export default function LeadMails({ owner, profile, onChange }) {
  const [sent, setSent] = useState(null)
  const [concepts, setConcepts] = useState([])
  const [open, setOpen] = useState(null) // id van geopende geschiedenis-mail
  const [edit, setEdit] = useState(null) // concept dat open staat

  const load = useCallback(async () => {
    const [c, m] = await Promise.all([
      supabase.from('contacts').select('id, sequence_step, subject, body, sent_at').eq('owner_id', owner.id).eq('channel', 'mail').order('sent_at'),
      supabase.from('mail_concepten').select('*').eq('owner_id', owner.id).eq('status', 'concept').order('created_at'),
    ])
    setSent(c.data || [])
    setConcepts(m.data || [])
  }, [owner.id])

  useEffect(() => { load() }, [load])

  async function nieuweMail() {
    const { data, error } = await supabase.from('mail_concepten').insert({
      owner_id: owner.id, aan: owner.email || '', aan_naam: owner.name || null,
      onderwerp: '', tekst: `Hoi ${owner.name?.split(' ')[0] || ''},\n\n\n\nGroet,\nIemke`, stap: 'los', bron: profile.full_name || 'crm',
    }).select().single()
    if (error) return alert(error.message)
    setEdit(data)
    load()
  }

  if (sent === null) return null
  const volgende = concepts[0]

  return (
    <section className="card">
      <div className="row between">
        <h2 style={{ margin: 0 }}>Mails</h2>
        <MailDots verzonden={sent.length} klaar={concepts.length} />
      </div>

      {sent.length === 0 ? <p className="muted small">Nog geen mail verstuurd.</p> : (
        <ul className="mailhist">
          {sent.map((m) => (
            <li key={m.id}>
              <button className="link" onClick={() => setOpen(open === m.id ? null : m.id)}>
                {STAP[m.sequence_step] ? `${STAP[m.sequence_step]}: ` : ''}{m.subject || '(geen onderwerp)'}
              </button>
              <span className="muted small"> · {fmtDate(m.sent_at)}</span>
              {open === m.id && <pre>{m.body || 'Tekst niet bewaard (verstuurd via Gmail).'}</pre>}
            </li>
          ))}
        </ul>
      )}

      {edit ? (
        <MailEditor key={edit.id} mail={edit} compact onClose={() => { setEdit(null); load() }}
          onDone={() => { setEdit(null); load(); onChange?.() }} />
      ) : (
        <div className="row" style={{ marginTop: 8 }}>
          {volgende && (
            <button onClick={() => setEdit(volgende)}>
              {volgende.stap === 'belaanbod' ? 'Belaanbod bekijken en versturen' : `Vervolgmail bekijken${STAP[volgende.stap] ? ` (${STAP[volgende.stap]})` : ''}`}
            </button>
          )}
          <button className={volgende ? 'secondary' : ''} onClick={nieuweMail} disabled={!owner.email}>Nieuwe mail</button>
        </div>
      )}
      {concepts.length > 1 && !edit && <p className="muted small">Er staan {concepts.length} mails klaar voor deze lead; de oudste staat bovenaan.</p>}
    </section>
  )
}
