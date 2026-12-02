import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { account, supabase } from '../supabase.js'

// Uitnodigingslink: de eigenaar kiest hier een wachtwoord en is daarna meteen ingelogd.
export default function Welkom() {
  const { token } = useParams()
  const nav = useNavigate()
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { account({ actie: 'info', token }).then(setInfo, (e) => setError(e.message)) }, [token])

  async function submit(e) {
    e.preventDefault()
    if (pw.length < 10) return setError('Kies een wachtwoord van minstens 10 tekens.')
    if (pw !== pw2) return setError('De twee wachtwoorden zijn niet gelijk.')
    setBusy(true); setError('')
    try {
      const { email } = await account({ actie: 'welkom', token, wachtwoord: pw })
      await supabase.auth.signOut()
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
      if (error) throw error
      nav('/', { replace: true })
    } catch (e) { setError(e.message) }
    setBusy(false)
  }

  return (
    <div className="center card narrow">
      <img src="/logo-horizontal.png" alt="Huusta" className="logo" />
      {!info && !error && <p>Laden…</p>}
      {!info && error && (<><h1>Link werkt niet</h1><p>{error}</p><p className="small"><a href="#/">Naar inloggen</a></p></>)}
      {info && (<>
        <h1>Welkom{info.naam ? `, ${info.naam}` : ''}</h1>
        <p>Kies een wachtwoord voor je beheeromgeving. Je logt voortaan in met <b>{info.email}</b>.</p>
        <form onSubmit={submit} className="stack">
          <label>Nieuw wachtwoord (minstens 10 tekens)<input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></label>
          <label>Herhaal wachtwoord<input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required /></label>
          {error && <p className="error">{error}</p>}
          <button disabled={busy}>{busy ? 'Bezig…' : 'Opslaan en inloggen'}</button>
        </form>
      </>)}
    </div>
  )
}
