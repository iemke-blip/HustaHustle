import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

// Eén mail nakijken, aanpassen en versturen vanaf iemke@huusta.com (edge function mail-verzenden).
// Gebruikt op Mails, bij Wacht op jou (Agents) en op de leadpagina.
export default function MailEditor({ mail, onClose, onDone, compact }) {
  const bewerkbaar = mail.status !== 'verzonden'
  const [aan, setAan] = useState(mail.aan)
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
    const { error } = await supabase.from('mail_concepten')
      .update({ aan: aan.trim(), onderwerp, tekst, updated_at: new Date().toISOString() }).eq('id', mail.id)
    if (error) throw error
  }

  async function verstuur() {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(aan.trim())) return setMelding({ fout: true, tekst: 'Vul een geldig e-mailadres in.' })
    if (!onderwerp.trim() || !tekst.trim()) return setMelding({ fout: true, tekst: 'Onderwerp en tekst mogen niet leeg zijn.' })
    setBezig(true); setMelding(null)
    try { await opslaan() } catch (e) { setBezig(false); return setMelding({ fout: true, tekst: e.message }) }
    const { data, error } = await supabase.functions.invoke('mail-verzenden', { body: { actie: 'verzenden', id: mail.id, onderwerp, tekst } })
    setBezig(false)
    if (error || !data?.ok) {
      let msg = data?.error
      if (!msg && error?.context?.json) { try { msg = (await error.context.json()).error } catch { /* leeg */ } }
      return setMelding({ fout: true, tekst: msg || 'Versturen mislukt.' })
    }
    onDone?.({ verzonden: true })
  }

  async function schrappen() {
    if (!window.confirm('Deze mail niet versturen?')) return
    await supabase.from('mail_concepten').update({ status: 'geschrapt', updated_at: new Date().toISOString() }).eq('id', mail.id)
    onDone?.({ verzonden: false })
  }

  return (
    <div className={compact ? 'maileditor compact' : 'card maileditor'} style={compact ? undefined : { marginTop: 16 }}>
      <div className="row between">
        <h2 style={{ margin: 0, fontSize: compact ? '1rem' : undefined }}>{bewerkbaar ? 'Mail aan' : 'Verzonden aan'} {mail.aan_naam || mail.aan}</h2>
        {onClose && <button className="link" onClick={onClose}>Sluiten</button>}
      </div>
      <p className="muted small">{mail.stap ? `${mail.stap} · ` : ''}gemaakt door {mail.bron}</p>
      <div className="mailgrid">
        <div>
          <label>Aan
            <input type="email" value={aan} disabled={!bewerkbaar} onChange={(e) => setAan(e.target.value)} />
          </label>
          <label>Onderwerp
            <input value={onderwerp} disabled={!bewerkbaar} onChange={(e) => setOnderwerp(e.target.value)} />
          </label>
          <label>Tekst
            <textarea rows={14} value={tekst} disabled={!bewerkbaar} onChange={(e) => setTekst(e.target.value)} />
          </label>
          <p className="muted small">Lege regel is een nieuwe alinea. Links (ook huusta.com/...) worden vanzelf klikbaar. Logo, bedrijfsgegevens en afmeldregel komen er automatisch onder.</p>
        </div>
        <div>
          <div className="small muted" style={{ marginBottom: 4 }}>Zo ziet de ontvanger het</div>
          <iframe title="Voorbeeld" srcDoc={html} sandbox="" style={{ width: '100%', height: 440, border: '1px solid var(--hh-line)', borderRadius: 8, background: '#fff' }} />
        </div>
      </div>
      {melding && <p className={melding.fout ? 'error' : ''}>{melding.tekst}</p>}
      {bewerkbaar && (
        <div className="row">
          <button onClick={verstuur} disabled={bezig}>{bezig ? 'Versturen…' : 'Verstuur vanaf iemke@huusta.com'}</button>
          <button className="secondary" disabled={bezig} onClick={async () => { try { await opslaan(); setMelding({ tekst: 'Opgeslagen.' }) } catch (e) { setMelding({ fout: true, tekst: e.message }) } }}>Opslaan</button>
          <button className="link" onClick={schrappen}>Niet versturen</button>
        </div>
      )}
    </div>
  )
}

// Rij bolletjes: ● per verzonden mail, ○ voor een mail die klaarstaat.
export function MailDots({ verzonden = 0, klaar = 0, titel }) {
  if (!verzonden && !klaar) return <span className="muted small">–</span>
  const t = titel || `${verzonden} verzonden${klaar ? `, ${klaar} klaar om te versturen` : ''}`
  return (
    <span className="maildots" title={t} aria-label={t}>
      {Array.from({ length: verzonden }, (_, i) => <i key={'v' + i} className="dot on" />)}
      {Array.from({ length: klaar }, (_, i) => <i key={'k' + i} className="dot" />)}
    </span>
  )
}
