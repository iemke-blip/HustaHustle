import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase.js'

const COUNTRIES = ['Oostenrijk', 'Frankrijk', 'Spanje', 'Italië', 'Portugal', 'Kroatië', 'Duitsland', 'Zwitserland', 'Griekenland', 'Noorwegen', 'Zweden']
const TYPES = ['vakantiehuis', 'chalet', 'appartement', 'gîte', 'finca', 'agriturismo']

const buildQuery = ({ type, region, country }) =>
  [type, region, country, 'huren van eigenaar'].filter(Boolean).join(' ')

export default function Search({ profile }) {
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

  async function markAgency(r) {
    setError('')
    let url = r.link
    try { url = new URL(r.link).origin } catch { /* laat staan */ }
    const { error } = await supabase.from('rental_agencies').insert({
      domain: r.domain, name: r.title.split(/[|–\-:]/)[0].trim().slice(0, 80), url,
      country: f.country, region: f.region || null, added_by: profile?.id ?? null,
    })
    if (error && error.code !== '23505') return setError(error.message) // 23505 = staat er al
    setData((d) => ({ ...d, agencies: (d.agencies || 0) + 1, results: d.results.filter((x) => x.domain !== r.domain) }))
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
      <p className="muted">Zoekt via Google naar vakantiehuizen met een eigen site. Airbnb, Booking en andere grote portals worden eruit gefilterd. Kom je een kleinere bemiddelaar tegen, klik dan op "Is een verhuurpartij": die komt in het overzicht Verhuurpartijen en verschijnt niet meer als lead. Elke zoekopdracht kost 1 Serper-tegoed.</p>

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
            {data.results.length} eigen sites gevonden, {data.skipped} portals overgeslagen
            {data.agencies > 0 && <>, {data.agencies} <Link to="/verhuurpartijen">verhuurpartijen</Link> verborgen</>} · pagina {data.page}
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
                          : <div className="row" style={{ gap: 6 }}>
                              <button className="secondary" onClick={() => makeLead(r)}>Maak lead</button>
                              <button className="link small" onClick={() => markAgency(r)} title="Bemiddelaar of verhuursite: niet als lead tonen, wel bewaren in Verhuurpartijen">Is een verhuurpartij</button>
                            </div>}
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
