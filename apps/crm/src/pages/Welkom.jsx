import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabase.js'

// Eenmalige inloglink voor medewerkers: zelf een wachtwoord kiezen, daarna meteen ingelogd.
export default function Welkom() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.functions.invoke('eigenaar-account', { body: { actie: 'medewerker_info', token } }).then(({ data, error }) => {
      if (error || data?.error) setError(data?.error || 'Deze link is verlopen of al gebruikt. Vraag om een nieuwe.')
      else setInfo(data)
    })
  }, [token])

  async function submit(e) {
    e.preventDefault()
    if (pw !== pw2) return setError('De twee wachtwoorden zijn niet gelijk.')
    if (pw.length < 10) return setError('Kies een wachtwoord van minstens 10 tekens.')
    setBusy(true)
    setError('')
    const { data, error } = await supabase.functions.invoke('eigenaar-account', { body: { actie: 'medewerker_welkom', token, wachtwoord: pw } })
    if (error || data?.error) {
      setBusy(false)
      return setError(data?.error || 'Er ging iets mis. Probeer het nog eens.')
    }
    const { error: le } = await supabase.auth.signInWithPassword({ email: data.email, password: pw })
    setBusy(false)
    if (le) return setError('Je wachtwoord is ingesteld, maar inloggen lukte niet. Probeer het via het inlogscherm.')
    navigate('/agents', { replace: true })
  }

  return (
    <form className="center card narrow" onSubmit={submit}>
      <img src="/logo-horizontal.png" alt="Huusta" style={{ height: 32, marginBottom: 12 }} />
      <h1>Kies je wachtwoord</h1>
      {!info && !error && <p>Laden…</p>}
      {info && (
        <>
          <p className="muted">Welkom {info.naam}. Je logt voortaan in met <b>{info.email}</b>.</p>
          <label>
            Nieuw wachtwoord (minstens 10 tekens)
            <input type="password" required minLength={10} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
          </label>
          <label>
            Nog een keer
            <input type="password" required value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
          </label>
        </>
      )}
      {error && <p className="error">{error}</p>}
      {info && <button disabled={busy}>{busy ? 'Bezig…' : 'Opslaan en inloggen'}</button>}
    </form>
  )
}
