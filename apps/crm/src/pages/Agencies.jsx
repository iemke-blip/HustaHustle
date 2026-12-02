import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'

const empty = { url: '', name: '', country: '', region: '', notes: '' }

function domainOf(url) {
  try {
    return new URL(/^https?:\/\//.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return null
  }
}

export default function Agencies({ profile }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [country, setCountry] = useState('')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('rental_agencies').select('*').order('country').order('region').order('domain')
    if (error) setError(error.message)
    setRows(data || [])
  }, [])

  useEffect(() => { load() }, [load])

  const countries = useMemo(() => [...new Set((rows || []).map((r) => r.country).filter(Boolean))].sort(), [rows])
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (rows || []).filter((r) => {
      if (country && r.country !== country) return false
      if (!needle) return true
      return [r.domain, r.name, r.region, r.notes].join(' ').toLowerCase().includes(needle)
    })
  }, [rows, country, q])

  async function add(e) {
    e.preventDefault()
    const domain = domainOf(form.url.trim())
    if (!domain) return setError('Vul een geldige website in.')
    setBusy(true)
    setError('')
    const url = /^https?:\/\//.test(form.url.trim()) ? form.url.trim() : `https://${form.url.trim()}`
    const { error } = await supabase.from('rental_agencies').insert({
      domain, url, name: form.name.trim() || null, country: form.country.trim() || null,
      region: form.region.trim() || null, notes: form.notes.trim() || null, added_by: profile.id,
    })
    if (error) setError(error.code === '23505' ? `${domain} staat er al in.` : error.message)
    else { setForm(empty); await load() }
    setBusy(false)
  }

  async function saveNotes(r, notes) {
    if ((r.notes || '') === notes) return
    const { error } = await supabase.from('rental_agencies').update({ notes: notes || null }).eq('id', r.id)
    if (error) setError(error.message)
    else setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, notes } : x)))
  }

  async function remove(r) {
    if (!window.confirm(`${r.domain} uit de lijst halen? Het domein verschijnt dan weer als lead in Zoeken.`)) return
    const { error } = await supabase.from('rental_agencies').delete().eq('id', r.id)
    if (error) setError(error.message)
    else setRows((rs) => rs.filter((x) => x.id !== r.id))
  }

  if (rows === null) return <p>Laden…</p>

  return (
    <>
      <h1>Verhuurpartijen</h1>
      <p className="muted">Bemiddelaars en verhuursites waar we woningen van klanten kunnen aanmelden. Ze komen hier via de knop "Is een verhuurpartij" bij Zoeken, of je voegt ze zelf toe.</p>
      {error && <p className="error">{error}</p>}

      <form className="card" onSubmit={add}>
        <div className="grid2">
          <label>Website<input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="bijv. alpenchalets.at" /></label>
          <label>Naam<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Land<input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} list="agency-countries" /></label>
          <label>Regio<input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></label>
        </div>
        <label>Notitie<input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="bijv. commissie, voorwaarden, contactpersoon" /></label>
        <datalist id="agency-countries">{countries.map((c) => <option key={c} value={c} />)}</datalist>
        <div style={{ marginTop: 8 }}><button className="secondary" disabled={busy || !form.url.trim()}>Toevoegen</button></div>
      </form>

      <div className="filters" style={{ marginTop: 20 }}>
        <input placeholder="Zoek op naam, domein, regio of notitie" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">Alle landen</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {shown.length === 0 ? <p className="muted">Nog geen verhuurpartijen.</p> : (
        <div className="tablewrap">
          <table>
            <thead><tr><th>Partij</th><th>Gebied</th><th>Notitie</th><th>Toegevoegd</th><th></th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>
                    <a href={r.url || `https://${r.domain}`} target="_blank" rel="noreferrer">{r.name || r.domain}</a>
                    {r.name && <div className="muted small">{r.domain}</div>}
                  </td>
                  <td>{[r.region, r.country].filter(Boolean).join(', ') || <span className="muted">–</span>}</td>
                  <td style={{ minWidth: 220 }}>
                    <input defaultValue={r.notes || ''} onBlur={(e) => saveNotes(r, e.target.value.trim())} placeholder="Notitie" style={{ width: '100%' }} />
                  </td>
                  <td className="small">{fmtDate(r.created_at)}</td>
                  <td><button className="link small" onClick={() => remove(r)}>Verwijderen</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
