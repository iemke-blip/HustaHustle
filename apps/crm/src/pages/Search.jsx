import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase.js'

const COUNTRIES = ['Oostenrijk', 'Frankrijk', 'Spanje', 'Italië', 'Portugal', 'Kroatië', 'Duitsland', 'Zwitserland', 'Griekenland', 'Noorwegen', 'Zweden']
const TYPES = ['vakantiehuis', 'chalet', 'appartement', 'gîte', 'finca', 'agriturismo']

const buildQuery = ({ type, region, country }) =>
  [type, region, country, 'huren van eigenaar'].filter(Boolean).join(' ')

export default function Search() {
  const [f, setF] = useState({ country: 'Oostenrijk', region: '', type: 'vakantiehuis' })
  const [query, setQuery] = useState(buildQuery({ country: 'Oostenrijk', region: '', type: 'vakantiehuis' }))
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const set = (k) => (e) => {
    const next = { ...f, [k]: e.target.value }
    setF(next)
    setQuery(buildQuery(next))
  }

  async function search(p = 1) {
    setBusy(true)
    setError('')
    const { data, error } = await supabase.functions.invoke('zoek-leads', { body: { query, page: p } })
    if (error) {
      let msg = error.message
      try { msg = (await error.context.json()).error || msg } catch { /* geen json */ }
      setError(msg)
      setData(null)
    } else {
      setData(data)
      setPage(p)
    }
    setBusy(false)
  }

  function makeLead(r) {
    let origin = r.link
    try { origin = new URL(r.link).origin } catch { /* laat staan */ }
    navigate('/nieuw', {
      state: {
        source: 'google', source_url: r.link, existing_site_url: origin,
        house_name: r.title.split(/[|–\-:]/)[0].trim().slice(0, 80),
        country: f.country, region: f.region,
      },
    })
  }

  return (
    <>
      <h1>Eigenaren zoeken</h1>
      <p className="muted">Zoekt via Google naar vakantiehuizen met een eigen site. Airbnb, Booking en andere portals worden eruit gefilterd. Elke zoekopdracht kost 1 Serper-tegoed.</p>

      <form className="card" onSubmit={(e) => { e.preventDefault(); search(1) }}>
        <div className="grid2">
          <label>Land
            <select value={f.country} onChange={set('country')}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>Regio of plaats (optioneel)<input value={f.region} onChange={set('region')} placeholder="bijv. Pinzgau" /></label>
          <label>Soort huis
            <select value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label>Zoekopdracht (aan te passen)<input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        </div>
        <button disabled={busy || query.trim().length < 3}>{busy ? 'Zoeken…' : 'Zoeken'}</button>
      </form>

      {error && <p className="error" style={{ marginTop: 16 }}>{error}</p>}

      {data && (
        <div style={{ marginTop: 20 }}>
          <p className="muted small">
            {data.results.length} eigen sites gevonden, {data.skipped} portals overgeslagen · pagina {data.page}
            {data.credits != null && <> · {data.credits} tegoed gebruikt</>}
          </p>
          {data.results.length === 0 ? <p className="muted">Geen eigen sites op deze pagina. Probeer een andere regio of de volgende pagina.</p> : (
            <div className="tablewrap">
              <table>
                <thead><tr><th>Site</th><th>Omschrijving</th><th></th></tr></thead>
                <tbody>
                  {data.results.map((r) => (
                    <tr key={r.domain}>
                      <td style={{ minWidth: 220 }}>
                        <a href={r.link} target="_blank" rel="noreferrer">{r.title}</a>
                        <div className="muted small">{r.domain}</div>
                      </td>
                      <td className="small">{r.snippet}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {r.blocked ? <span className="badge s-afgemeld">Geblokkeerd</span>
                          : r.existing_owner_id ? <Link to={`/lead/${r.existing_owner_id}`} className="badge s-gesprek">Al in CRM</Link>
                          : <button className="secondary" onClick={() => makeLead(r)}>Maak lead</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="row" style={{ marginTop: 12 }}>
            {page > 1 && <button className="secondary" disabled={busy} onClick={() => search(page - 1)}>Vorige pagina</button>}
            {page < 5 && <button className="secondary" disabled={busy} onClick={() => search(page + 1)}>Volgende pagina</button>}
          </div>
        </div>
      )}
    </>
  )
}
