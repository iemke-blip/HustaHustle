import { useState } from 'react'
import { supabase } from '../supabase.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [vergeten, setVergeten] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
    if (error) setError(error.message === 'Invalid login credentials' ? 'E-mailadres of wachtwoord klopt niet.' : error.message)
    setBusy(false)
  }

  return (
    <div className="center card narrow">
      <img src="/logo-horizontal.png" alt="Huusta" className="logo" />
      <h1>Inloggen</h1>
      <p className="muted">De beheeromgeving van je vakantiehuis: teksten, foto’s, prijzen en promotie.</p>
      <form onSubmit={submit} className="stack">
        <label>E-mailadres<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Wachtwoord<input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Bezig…' : 'Inloggen'}</button>
      </form>
      <p className="small"><button className="link" onClick={() => setVergeten(!vergeten)}>Wachtwoord vergeten?</button></p>
      {vergeten && <p className="small muted">Mail naar <a href="mailto:hallo@huusta.com">hallo@huusta.com</a>; je krijgt dan een nieuwe link waarmee je zelf een nieuw wachtwoord kiest.</p>}
      <p className="small muted">Nog geen account? Je krijgt een uitnodigingslink van Huusta zodra je website wordt gebouwd.</p>
    </div>
  )
}
