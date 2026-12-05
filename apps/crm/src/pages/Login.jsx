import { useState } from 'react'
import { supabase } from '../supabase.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Inloggen mislukt. Controleer je e-mailadres en wachtwoord.')
    setBusy(false)
  }

  return (
    <form className="center card narrow" onSubmit={submit}>
      <img src="/logo-horizontal.png" alt="Huusta" style={{ height: 32, marginBottom: 12 }} />
      <h1>CRM</h1>
      <label>
        E-mailadres
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
      </label>
      <label>
        Wachtwoord
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Bezig…' : 'Inloggen'}</button>
      <p className="muted small">Een account of een nieuw wachtwoord krijg je via een inloglink van een beheerder.</p>
    </form>
  )
}
