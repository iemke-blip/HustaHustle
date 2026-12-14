import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { MailDots } from '../components/MailEditor.jsx'
import { INTEREST, PLATFORMS, SOURCES, STATUSES, fmtDate, sourceLabel, statusLabel } from '../labels.js'

export const CATEGORIEEN = [['eigenaar', 'Huiseigenaren'], ['makelaar', 'Makelaars'], ['facility', 'Facility-bedrijven'], ['', 'Alles']]

// Kans bij leads met een eigen website (owners.kans, afgeleid uit owners.sitecheck).
export const KANS = [['hoog', 'Hoog'], ['midden', 'Midden'], ['laag', 'Laag'], ['overslaan', 'Overslaan']]
export const KANS_UITLEG = {
  hoog: 'Eigen site mist direct boeken en is verouderd, traag of slecht vindbaar',
  midden: 'Staat op Booking/Airbnb/Expedia zonder gekoppelde agenda of direct boeken',
  laag: 'Goede eigen site; alleen contactformulier of aanvraag, niet op de platforms',
  overslaan: 'Site is al direct boekbaar met gekoppelde agenda',
}
const kansLabel = (k) => (KANS.find(([x]) => x === k) || [])[1]

const siteToken = (r) => (r.houses || []).flatMap((h) => h.previews || []).map((p) => p.token).find(Boolean)
const heeftSite = (r) => !!siteToken(r)
const isBenaderd = (r) => r.status !== 'gevonden' || (r.contacts || []).some((c) => c.channel === 'mail')

export default function Leads() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [source, setSource] = useState('')
  const [country, setCountry] = useState('')
  const [campaign, setCampaign] = useState('')
  const [q, setQ] = useState('')
  const [platform, setPlatform] = useState('')
  const [onlyNew, setOnlyNew] = useState(false)
  const [site, setSite] = useState('')
  const [benaderd, setBenaderd] = useState('')
  const [kans, setKans] = useState('')
  const [cat, setCatState] = useState(() => { try { return localStorage.getItem('leads.categorie') || 'eigenaar' } catch { return 'eigenaar' } })
  const setCat = (c) => { setCatState(c); setStatus(''); try { localStorage.setItem('leads.categorie', c) } catch { /* geen opslag */ } }

  useEffect(() => {
    supabase
      .from('owners')
      .select('id, name, email, categorie, phone, status, interest, kans, source, country, region, utm_campaign, listing_platform, listing_new, listing_first_seen, updated_at, houses(name, existing_site_url, previews(token)), contacts(channel), mail_concepten(status), assigned:profiles!owners_assigned_to_fkey(full_name)')
      .eq('is_test', false)
      .order('updated_at', { ascending: false })
      .limit(1000)
      .then(({ data, error }) => {
        if (error) setError(error.message)
        setRows(data || [])
      })
  }, [])

  const countries = useMemo(() => [...new Set((rows || []).map((r) => r.country).filter(Boolean))].sort(), [rows])

  const campaigns = useMemo(() => [...new Set((rows || []).map((r) => r.utm_campaign).filter(Boolean))].sort(), [rows])

  const perCat = useMemo(() => {
    const c = {}
    for (const r of rows || []) c[r.categorie] = (c[r.categorie] || 0) + 1
    return c
  }, [rows])
  const inCat = useMemo(() => (rows || []).filter((r) => !cat || r.categorie === cat), [rows, cat])

  const counts = useMemo(() => {
    const c = {}
    for (const r of inCat) c[r.status] = (c[r.status] || 0) + 1
    return c
  }, [inCat])

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return inCat.filter((r) => {
      if (status && r.status !== status) return false
      if (source && r.source !== source) return false
      if (country && r.country !== country) return false
      if (campaign && r.utm_campaign !== campaign) return false
      if (platform && r.listing_platform !== platform) return false
      if (onlyNew && !r.listing_new) return false
      if (site === 'met' && !heeftSite(r)) return false
      if (site === 'zonder' && heeftSite(r)) return false
      if (benaderd === 'wel' && !isBenaderd(r)) return false
      if (benaderd === 'niet' && isBenaderd(r)) return false
      if (kans === 'geen' && r.houses?.some((h) => h.existing_site_url)) return false
      if (kans === 'nietgecheckt' && (r.kans || !r.houses?.some((h) => h.existing_site_url))) return false
      if (kans && !['geen', 'nietgecheckt'].includes(kans) && r.kans !== kans) return false
      if (!needle) return true
      const hay = [r.name, r.email, r.phone, r.region, ...(r.houses || []).map((h) => h.name)].join(' ').toLowerCase()
      return hay.includes(needle)
    })
  }, [inCat, status, source, country, campaign, platform, onlyNew, site, benaderd, kans, q])

  if (rows === null) return <p>Laden…</p>

  return (
    <>
      <div className="row between">
        <h1>Leads</h1>
        <Link to="/nieuw" className="button">Lead toevoegen</Link>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="row" style={{ gap: 8, margin: '4px 0 12px', flexWrap: 'wrap' }}>
        {CATEGORIEEN.map(([k, label]) => (
          <button key={k} className={cat === k ? '' : 'secondary'} onClick={() => setCat(k)}>
            {label} ({k ? perCat[k] || 0 : rows.length})
          </button>
        ))}
      </div>

      <div className="chips">
        <button className={status === '' ? 'chip on' : 'chip'} onClick={() => setStatus('')}>
          Alle <b>{inCat.length}</b>
        </button>
        {STATUSES.filter(([k]) => counts[k]).map(([k, label]) => (
          <button key={k} className={status === k ? 'chip on' : 'chip'} onClick={() => setStatus(k)}>
            {label} <b>{counts[k]}</b>
          </button>
        ))}
      </div>

      <div className="filters">
        <input placeholder="Zoek op naam, huis, e-mail, telefoon of regio" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">Alle bronnen</option>
          {SOURCES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">Alle landen</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
          <option value="">Alle platforms</option>
          {PLATFORMS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select value={site} onChange={(e) => setSite(e.target.value)}>
          <option value="">Voorbeeldsite: alle</option>
          <option value="met">Met voorbeeldsite</option>
          <option value="zonder">Zonder voorbeeldsite</option>
        </select>
        <select value={benaderd} onChange={(e) => setBenaderd(e.target.value)}>
          <option value="">Benaderd: alle</option>
          <option value="wel">Wel benaderd</option>
          <option value="niet">Nog niet benaderd</option>
        </select>
        <select value={kans} onChange={(e) => setKans(e.target.value)} title="Kans bij leads met een eigen website">
          <option value="">Kans eigen site: alle</option>
          {KANS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          <option value="nietgecheckt">Eigen site, nog niet gecheckt</option>
          <option value="geen">Geen eigen site</option>
        </select>
        <label className="chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} /> Nieuwe advertenties
        </label>
        {campaigns.length > 0 && (
          <select value={campaign} onChange={(e) => setCampaign(e.target.value)}>
            <option value="">Alle campagnes</option>
            {campaigns.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="muted">Geen leads gevonden.</p>
      ) : (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Huis / eigenaar</th>
                <th>Status</th>
                <th>Voorbeeldsite</th>
                <th>Mails</th>
                <th>Kans</th>
                <th>Interesse</th>
                <th>Bron</th>
                <th>Gebied</th>
                <th>Verkoper</th>
                <th>Bijgewerkt</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link to={`/lead/${r.id}`}>{r.houses?.[0]?.name || r.name || r.email || 'Naamloos'}</Link>
                    {r.houses?.[0]?.name && r.name && <div className="muted small">{r.name}</div>}
                    {r.listing_new && <span className="badge s-nieuw">Nieuw op {r.listing_platform === 'gids' ? 'gids' : r.listing_platform}</span>}
                  </td>
                  <td><span className={`badge s-${r.status}`}>{statusLabel(r.status)}</span></td>
                  <td>{siteToken(r) ? <a href={`https://huusta.com/p/?intern#${siteToken(r)}`} target="_blank" rel="noreferrer">Bekijk</a> : <span className="muted">nog niet</span>}</td>
                  <td><MailDots verzonden={(r.contacts || []).filter((c) => c.channel === 'mail').length} klaar={(r.mail_concepten || []).filter((m) => m.status === 'concept').length} /></td>
                  <td>{r.kans ? <span className={`badge k-${r.kans}`} title={KANS_UITLEG[r.kans]}>{kansLabel(r.kans)}</span> : r.houses?.some((h) => h.existing_site_url) ? <span className="muted small">check</span> : <span className="muted">–</span>}</td>
                  <td>{INTEREST[r.interest]}</td>
                  <td>{sourceLabel(r.source)}</td>
                  <td>{[r.region, r.country].filter(Boolean).join(', ')}</td>
                  <td>{r.assigned?.full_name || <span className="muted">–</span>}</td>
                  <td className="small">{fmtDate(r.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
