import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { PLATFORMS, SOURCES } from '../labels.js'

const empty = {
  source: 'google', source_url: '', name: '', email: '', phone: '', phone_is_business: false,
  house_name: '', existing_site_url: '', country: '', region: '', sleeps: '', assign_me: true,
  listing_platform: '', listing_url: '', listing_first_seen: new Date().toISOString().slice(0, 10), listing_reviews: '', listing_new: false,
}

const clean = (s) => s.trim() || null
const normUrl = (u) => {
  const v = u.trim()
  if (!v) return null
  return /^https?:\/\//i.test(v) ? v : `https://${v}`
}

// Zoekt of de eigenaar op de blokkadelijst staat of al in het CRM zit.
async function checkLead(f) {
  const email = clean(f.email)?.toLowerCase()
  const phone = clean(f.phone)
  const site = normUrl(f.existing_site_url)?.toLowerCase()
  const blocked = []
  const dupes = []

  const ors = []
  if (email) ors.push(`email.eq."${email}"`)
  if (phone) ors.push(`phone.eq."${phone}"`)
  if (site) ors.push(`site_url.ilike."${site}"`)
  if (ors.length) {
    const { data } = await supabase.from('suppression_list').select('reason, created_at').or(ors.join(','))
    blocked.push(...(data || []))
  }
  if (email) {
    const { data } = await supabase.from('owners').select('id, name, email').eq('email', email)
    dupes.push(...(data || []).map((o) => ({ id: o.id, label: o.name || o.email, why: 'zelfde e-mailadres' })))
  }
  if (site) {
    const { data } = await supabase.from('houses').select('owner_id, name, existing_site_url').ilike('existing_site_url', site)
    dupes.push(...(data || []).map((h) => ({ id: h.owner_id, label: h.name || h.existing_site_url, why: 'zelfde website' })))
  }
  if (phone) {
    const { data } = await supabase.from('owners').select('id, name, phone').eq('phone', phone)
    dupes.push(...(data || []).map((o) => ({ id: o.id, label: o.name || o.phone, why: 'zelfde telefoonnummer' })))
  }
  return { blocked, dupes }
}

export default function NewLead({ profile }) {
  const location = useLocation()
  const [f, setF] = useState({ ...empty, ...(location.state || {}) })
  const [check, setCheck] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const set = (k) => (e) => {
    setCheck(null)
    setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = check || (await checkLead(f))
      setCheck(result)
      if (result.blocked.length) return
      if (result.dupes.length && !check) return // eerst tonen, tweede klik slaat toch op

      const { data: owner, error: e1 } = await supabase
        .from('owners')
        .insert({
          name: clean(f.name), email: clean(f.email)?.toLowerCase() ?? null, phone: clean(f.phone),
          phone_is_business: f.phone_is_business, source: f.source, source_url: normUrl(f.source_url),
          country: clean(f.country), region: clean(f.region),
          assigned_to: f.assign_me ? profile.id : null,
          listing_platform: f.listing_platform || null, listing_url: normUrl(f.listing_url),
          listing_first_seen: f.listing_platform ? f.listing_first_seen || null : null,
          listing_reviews: f.listing_reviews === '' ? null : Number(f.listing_reviews),
          listing_new: !!f.listing_platform && f.listing_new,
        })
        .select('id')
        .single()
      if (e1) throw e1

      const { error: e2 } = await supabase.from('houses').insert({
        owner_id: owner.id, name: clean(f.house_name), existing_site_url: normUrl(f.existing_site_url),
        country: clean(f.country), region: clean(f.region),
        listing_urls: f.source_url.trim() && f.source !== 'google' ? [normUrl(f.source_url)] : [],
        sleeps: f.sleeps ? Number(f.sleeps) : null,
      })
      if (e2) throw e2

      await supabase.from('events').insert({
        owner_id: owner.id, actor: profile.id, kind: 'aangemaakt', data: { bron: f.source, bron_url: normUrl(f.source_url) },
      })
      navigate(`/lead/${owner.id}`)
    } catch (err) {
      setError(err.code === '23505' ? 'Deze eigenaar of website staat al in het CRM.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ maxWidth: 760 }}>
      <h1>Lead toevoegen</h1>
      <p className="muted">Leg vast waar je de gegevens vond. Dat is nodig voor de AVG en om te zien waar de tractie zit.</p>

      <h2>Bron</h2>
      <div className="grid2">
        <label>Bron
          <select value={f.source} onChange={set('source')}>
            {SOURCES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label>Link waar je de eigenaar vond
          <input value={f.source_url} onChange={set('source_url')} placeholder="bijv. Marktplaats-advertentie of zoekresultaat" required />
        </label>
      </div>

      <h2>Advertentie (optioneel)</h2>
      <p className="muted small">Staat de eigenaar met het huis op Marktplaats, Airbnb, Booking of een gids? Vul het hier in. Nieuwe verhuurders met nog geen of weinig reviews vind je daarna terug met het filter "Nieuwe advertenties".</p>
      <div className="grid2">
        <label>Platform
          <select value={f.listing_platform} onChange={set('listing_platform')}>
            <option value="">Geen of onbekend</option>
            {PLATFORMS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label>Link naar de advertentie<input value={f.listing_url} onChange={set('listing_url')} disabled={!f.listing_platform} /></label>
        <label>Eerst gezien op<input type="date" value={f.listing_first_seen} onChange={set('listing_first_seen')} disabled={!f.listing_platform} /></label>
        <label>Aantal reviews<input type="number" min="0" value={f.listing_reviews} onChange={(e) => { setCheck(null); setF({ ...f, listing_reviews: e.target.value, listing_new: e.target.value !== '' && Number(e.target.value) <= 2 ? true : f.listing_new }) }} disabled={!f.listing_platform} /></label>
      </div>
      <label style={{ flexDirection: 'row', alignItems: 'center' }}>
        <input type="checkbox" checked={f.listing_new} onChange={set('listing_new')} disabled={!f.listing_platform} /> Nieuwe advertentie (net online, nog geen of weinig reviews)
      </label>

      <h2>Huis</h2>
      <div className="grid2">
        <label>Naam van het huis<input value={f.house_name} onChange={set('house_name')} /></label>
        <label>Eigen website (als die er is)<input value={f.existing_site_url} onChange={set('existing_site_url')} placeholder="www.chalet-voorbeeld.at" /></label>
        <label>Land<input value={f.country} onChange={set('country')} placeholder="Oostenrijk" /></label>
        <label>Regio of plaats<input value={f.region} onChange={set('region')} placeholder="Pinzgau" /></label>
        <label>Slaapplaatsen<input type="number" min="1" value={f.sleeps} onChange={set('sleeps')} /></label>
      </div>

      <h2>Eigenaar</h2>
      <div className="grid2">
        <label>Naam<input value={f.name} onChange={set('name')} /></label>
        <label>E-mailadres<input type="email" value={f.email} onChange={set('email')} /></label>
        <label>Telefoon<input value={f.phone} onChange={set('phone')} /></label>
        <label style={{ flexDirection: 'row', alignItems: 'center', marginTop: 22 }}>
          <input type="checkbox" checked={f.phone_is_business} onChange={set('phone_is_business')} />
          Zakelijk nummer, staat op hun eigen verhuursite
        </label>
      </div>
      <label style={{ flexDirection: 'row', alignItems: 'center' }}>
        <input type="checkbox" checked={f.assign_me} onChange={set('assign_me')} /> Aan mij toewijzen
      </label>

      {check?.blocked.length > 0 && (
        <p className="error">Deze eigenaar staat op de blokkadelijst ({check.blocked[0].reason}) en mag niet benaderd worden. Niet opgeslagen.</p>
      )}
      {check?.dupes.length > 0 && !check.blocked.length && (
        <div className="warn">
          Mogelijk dubbel:{' '}
          {check.dupes.map((d, i) => (
            <span key={i}>{i > 0 && ', '}<Link to={`/lead/${d.id}`}>{d.label}</Link> ({d.why})</span>
          ))}
          . Klik nogmaals op Opslaan om toch een nieuwe lead te maken.
        </div>
      )}
      {error && <p className="error">{error}</p>}

      <div className="row" style={{ marginTop: 16 }}>
        <button disabled={busy || check?.blocked.length > 0}>{busy ? 'Bezig…' : 'Opslaan'}</button>
        <Link to="/">Annuleren</Link>
      </div>
    </form>
  )
}
