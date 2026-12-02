import { useState } from 'react'
import { supabase } from '../supabase.js'

// Login voor de eigenaar op mijn.huusta.com: uitnodigingslink maken (ook voor "wachtwoord vergeten")
// en meekijken in de beheeromgeving van deze eigenaar.
export const BEHEER_BASE = import.meta.env.VITE_BEHEER_BASE || 'https://mijn.huusta.com'

export default function BeheerToegang({ owner, onChange }) {
  const [link, setLink] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function maak() {
    setBusy(true); setError(''); setCopied(false)
    const { data, error } = await supabase.functions.invoke('eigenaar-account', { body: { actie: 'uitnodigen', owner_id: owner.id } })
    if (error) {
      let msg = error.message
      try { msg = (await error.context.json()).error || msg } catch { /* standaard */ }
      setError(msg)
    } else { setLink(data); onChange?.() }
    setBusy(false)
  }

  return (
    <section className="card">
      <h2>Beheeromgeving eigenaar</h2>
      <p className="small">
        {owner.customer_user_id ? 'De eigenaar heeft een login voor mijn.huusta.com.' : 'De eigenaar heeft nog geen login voor mijn.huusta.com.'}
      </p>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="secondary" onClick={maak} disabled={busy || !owner.email}>
          {owner.customer_user_id ? 'Nieuwe inloglink (wachtwoord vergeten)' : 'Maak uitnodigingslink'}
        </button>
        <a className="small" href={`${BEHEER_BASE}/#/?eigenaar=${owner.id}`} target="_blank" rel="noreferrer">Meekijken in de beheeromgeving</a>
      </div>
      {!owner.email && <p className="muted small">Vul eerst het e-mailadres van de eigenaar in.</p>}
      {error && <p className="error">{error}</p>}
      {link && (
        <div className="small" style={{ marginTop: 8 }}>
          <a href={link.link} target="_blank" rel="noreferrer">{link.link}</a>{' '}
          <button className="link" onClick={() => { navigator.clipboard?.writeText(link.link); setCopied(true) }}>{copied ? 'Gekopieerd' : 'Kopieer'}</button>
          <div className="muted">Eenmalig, 7 dagen geldig. Stuur hem mee in je mail aan {owner.email}; de eigenaar kiest er zelf een wachtwoord mee. Open hem niet zelf, anders is hij gebruikt.</div>
        </div>
      )}
    </section>
  )
}
