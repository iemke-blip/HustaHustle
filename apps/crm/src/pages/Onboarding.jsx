import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'

// Onboarding na een "ja": vaste stappenlijst per klant, subdomein per huis en de knop om live te gaan.
// De database bewaakt de regels (site_live_zetten weigert zolang verplichte stappen openstaan).

export const STEP_STATUS = [
  ['open', 'Open'], ['bezig', 'Bezig'], ['wacht_op_klant', 'Wacht op klant'], ['klaar', 'Klaar'], ['overgeslagen', 'Overgeslagen'],
]
const WIE = { huusta: 'Huusta', eigenaar: 'Eigenaar', iemke: 'Iemke' }
const OFFER_STATUS = { concept: 'Concept', verstuurd: 'Verstuurd', geaccepteerd: 'Akkoord, nog niet betaald', betaald: 'Betaald', verlopen: 'Verlopen', ingetrokken: 'Ingetrokken' }
const SUB_STATUS = { actief: 'Actief', achterstand: 'Achterstand', opgezegd: 'Opgezegd', gestopt: 'Gestopt' }
const eur = (v) => (v === null || v === undefined ? '–' : `€ ${Number(v).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
const SITE_STATUS = { concept: 'Nog niet live', live: 'Live', gepauzeerd: 'Gepauzeerd (boeken uit)', offline: 'Offline' }

// Huisnaam naar subdomein: kleine letters, geen accenten, streepjes.
export const toSlug = (s) =>
  (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-').slice(0, 40)

export default function Onboarding({ owner, onChange }) {
  const house = owner.houses?.[0]
  const [steps, setSteps] = useState(null)
  const [slug, setSlug] = useState(house?.slug || toSlug(house?.name))
  const [free, setFree] = useState(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [offers, setOffers] = useState([])
  const [subs, setSubs] = useState([])
  const [invoices, setInvoices] = useState([])
  const [packages, setPackages] = useState([])
  const [offer, setOffer] = useState({ package: 'plus', billing: 'maand', amount: '', note: '' })

  const load = async () => {
    const [st, of, sb, iv, pk] = await Promise.all([
      supabase.from('onboarding_steps').select('*').eq('owner_id', owner.id).order('sort'),
      supabase.from('agreements').select('*').eq('owner_id', owner.id).order('created_at', { ascending: false }),
      supabase.from('subscriptions').select('*').eq('owner_id', owner.id).order('created_at', { ascending: false }),
      supabase.from('invoices').select('*').eq('owner_id', owner.id).order('created_at', { ascending: false }),
      supabase.from('packages').select('*').eq('active', true).order('sort'),
    ])
    if (st.error) setError(st.error.message)
    setSteps(st.data || [])
    setOffers(of.data || [])
    setSubs(sb.data || [])
    setInvoices(iv.data || [])
    setPackages(pk.data || [])
  }
  useEffect(() => { load() }, [owner.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSlug(house?.slug || toSlug(house?.name)) }, [house?.id, house?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!slug || slug === house?.slug) { setFree(null); return }
    const t = setTimeout(async () => {
      const { data } = await supabase.rpc('slug_vrij', { p_slug: slug, p_house: house?.id ?? null })
      setFree(!!data)
    }, 300)
    return () => clearTimeout(t)
  }, [slug, house?.id, house?.slug])

  async function run(fn) {
    setBusy(true); setError(''); setMsg('')
    try { await fn(); await load(); onChange?.() } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  const must = ({ data, error: e }) => { if (e) throw e; return data }

  const makeOffer = (e) => { e.preventDefault(); return run(async () => {
    const a = must(await supabase.rpc('offerte_maken', {
      p_owner: owner.id, p_package: offer.package, p_billing: offer.billing,
      p_first_amount: offer.amount === '' ? null : Number(offer.amount), p_note: offer.note.trim() || null,
    }))
    const url = `https://huusta.com/offerte/#${a.token}`
    navigator.clipboard?.writeText(url)
    setMsg(`Offerte gemaakt, link gekopieerd: ${url}`)
  }) }
  const withdraw = (a) => run(async () => { must(await supabase.from('agreements').update({ status: 'ingetrokken' }).eq('id', a.id)) })
  const pk = packages.find((p) => p.code === offer.package)
  const terms = Number(pk?.setup_terms || 1)
  const firstTerm = pk ? (terms > 1 ? Number(pk.setup) - Math.round((Number(pk.setup) / terms) * 100) / 100 * (terms - 1) : Number(pk.setup)) : 0
  const defaultFirst = pk ? (offer.billing === 'jaar' ? pk.first_year : Math.round((firstTerm + Number(pk.monthly)) * 100) / 100) : null

  const start = () => run(async () => { must(await supabase.rpc('onboarding_start', { p_owner: owner.id })) })
  const setStatus = (s, status) => run(async () => { must(await supabase.from('onboarding_steps').update({ status }).eq('id', s.id)) })
  const saveSlug = () => run(async () => {
    must(await supabase.from('houses').update({ slug }).eq('id', house.id))
    setMsg(`Subdomein vastgelegd: ${slug}.huusta.com`)
  })
  const goLive = () => run(async () => {
    if (!window.confirm(`De site gaat openbaar op https://${house.slug}.huusta.com. Doorgaan?`)) return
    const r = must(await supabase.rpc('site_live_zetten', { p_house: house.id }))
    setMsg(`Live: ${r.url}`)
  })
  const setSite = (site_status) => run(async () => {
    must(await supabase.from('houses').update({ site_status }).eq('id', house.id))
    await supabase.from('events').insert({ owner_id: owner.id, kind: 'site_status', data: { naar: site_status } })
  })

  if (steps === null) return null
  const required = steps.filter((s) => s.verplicht && s.step !== 'live')
  const done = required.filter((s) => ['klaar', 'overgeslagen'].includes(s.status)).length
  const ready = steps.length > 0 && done === required.length && !!house?.slug

  return (
    <section className="card">
      <h2>Onboarding tot livegang</h2>
      {error && <p className="error">{error}</p>}
      {msg && <p className="muted small">{msg}</p>}

      <h3 style={{ marginBottom: 6 }}>Offerte en betaling</h3>
      {offers.length > 0 && (
        <div className="stack" style={{ gap: 6, marginBottom: 12 }}>
          {offers.map((a) => (
            <div key={a.id} className="small">
              <b>{a.package}</b> · {a.billing === 'jaar' ? 'eerste jaar in één keer' : a.setup_terms > 1 ? `opzet in ${a.setup_terms} termijnen + per maand` : 'opzet + per maand'} · eerste betaling {eur(a.first_amount)} excl. btw ·{' '}
              <span className="badge">{OFFER_STATUS[a.status] || a.status}</span>
              {a.token && ['verstuurd', 'geaccepteerd'].includes(a.status) && <> · <button type="button" className="link" onClick={() => navigator.clipboard?.writeText(`https://huusta.com/offerte/#${a.token}`)}>Kopieer link</button> · <button type="button" className="link" onClick={() => withdraw(a)} disabled={busy}>Intrekken</button></>}
              {a.accepted_at && <div className="muted">Akkoord van {a.accepted_name} op {fmtDate(a.accepted_at)}{a.paid_at && `, betaald ${fmtDate(a.paid_at)}`}</div>}
            </div>
          ))}
        </div>
      )}
      {subs.map((sb) => (
        <p key={sb.id} className="small">{sb.soort === 'opzet_termijn' ? 'Opzettermijnen' : 'Abonnement'} {sb.package}: <b>{SUB_STATUS[sb.status] || sb.status}</b>, {eur(sb.amount)} per {sb.soort === 'opzet_termijn' ? 'termijn' : 'maand'} excl. btw, afschrijven vanaf {new Date(sb.start_date).toLocaleDateString('nl-NL')}{!sb.mollie_subscription_id && <span className="error small"> (nog niet in Mollie)</span>}</p>
      ))}
      {invoices.length > 0 && (
        <p className="small muted">Facturen: {invoices.map((i) => `${i.number || 'concept'} ${eur(i.amount)} ${i.status}`).join(' · ')}</p>
      )}
      {!offers.some((a) => ['verstuurd', 'geaccepteerd', 'betaald'].includes(a.status)) && (
        <form onSubmit={makeOffer} className="stack" style={{ gap: 8, marginBottom: 16 }}>
          <div className="grid2">
            <label>Pakket<select value={offer.package} onChange={(e) => setOffer({ ...offer, package: e.target.value })}>
              {packages.map((p) => <option key={p.code} value={p.code}>{p.name} ({eur(p.monthly)} p/m, opzet {eur(p.setup)}{p.setup_terms > 1 ? ` in ${p.setup_terms} termijnen` : ''})</option>)}
            </select></label>
            <label>Betaalwijze<select value={offer.billing} onChange={(e) => setOffer({ ...offer, billing: e.target.value })}>
              <option value="maand">Opzet + per maand</option><option value="jaar">Eerste jaar in één bedrag</option>
            </select></label>
          </div>
          <div className="grid2">
            <label>Eerste betaling excl. btw<input type="number" step="0.01" value={offer.amount} onChange={(e) => setOffer({ ...offer, amount: e.target.value })} placeholder={defaultFirst !== null ? String(defaultFirst) : ''} /></label>
            <label>Persoonlijke regel (optioneel)<input value={offer.note} onChange={(e) => setOffer({ ...offer, note: e.target.value })} placeholder="bijv. Zoals besproken aan de telefoon" /></label>
          </div>
          <div><button disabled={busy || !house}>Offerte maken en link kopiëren</button></div>
          <p className="muted small">De klant geeft op de link akkoord en betaalt meteen. Vanaf dat moment loopt het abonnement en start de onboarding vanzelf.</p>
        </form>
      )}

      <h3 style={{ marginBottom: 6 }}>Stappen</h3>
      {steps.length === 0 ? (
        <>
          <p className="muted small">De onboarding start vanzelf zodra de eerste betaling binnen is. Uitzondering (bijv. pilot zonder betaling)? Start hem met de hand.</p>
          <button className="link" onClick={start} disabled={busy || !house}>Onboarding met de hand starten</button>
          {!house && <p className="muted small">Voeg eerst een huis toe.</p>}
        </>
      ) : (
        <>
          <p className="muted small">{done} van {required.length} verplichte stappen klaar.</p>
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {steps.map((s) => (
                <tr key={s.id} style={{ borderTop: '1px solid var(--hh-line)' }}>
                  <td style={{ padding: '6px 0' }}>
                    {s.title}{!s.verplicht && <span className="muted small"> (optioneel)</span>}
                    {s.notes && <div className="muted small" style={{ whiteSpace: 'pre-wrap' }}>{s.notes}</div>}
                  </td>
                  <td className="muted small" style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}>{WIE[s.wie]}</td>
                  <td style={{ padding: '6px 0', whiteSpace: 'nowrap' }}>
                    <select value={s.status} onChange={(e) => setStatus(s, e.target.value)} disabled={busy || s.step === 'live'}>
                      {STEP_STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                    {s.done_at && <div className="muted small">{fmtDate(s.done_at)}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {house && (
            <div className="stack" style={{ marginTop: 16, gap: 8 }}>
              <label>Subdomein
                <div className="row" style={{ gap: 8 }}>
                  <input value={slug} onChange={(e) => setSlug(toSlug(e.target.value))} placeholder="naam-van-het-huis" />
                  <span className="muted">.huusta.com</span>
                  <button type="button" onClick={saveSlug} disabled={busy || !slug || slug === house.slug || free === false}>Vastleggen</button>
                </div>
              </label>
              {free === false && <p className="error small">Dit subdomein is al bezet of niet toegestaan.</p>}
              {free === true && <p className="muted small">Vrij.</p>}
              <p className="small">
                Site: <b>{SITE_STATUS[house.site_status] || house.site_status}</b>
                {house.slug && house.site_status !== 'concept' && <> · <a href={`https://${house.slug}.huusta.com`} target="_blank" rel="noreferrer">{house.slug}.huusta.com</a></>}
                {house.live_at && <span className="muted"> · live sinds {fmtDate(house.live_at)}</span>}
              </p>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                {house.site_status !== 'live' && <button onClick={goLive} disabled={busy || !ready}>Zet live</button>}
                {house.site_status === 'live' && <button className="link" onClick={() => setSite('gepauzeerd')} disabled={busy}>Boeken pauzeren</button>}
                {house.site_status === 'gepauzeerd' && <button className="link" onClick={() => setSite('live')} disabled={busy}>Boeken weer aan</button>}
                {['live', 'gepauzeerd'].includes(house.site_status) && <button className="link" onClick={() => setSite('offline')} disabled={busy}>Offline halen</button>}
              </div>
              {!ready && house.site_status !== 'live' && <p className="muted small">Live zetten kan zodra alle verplichte stappen klaar of overgeslagen zijn en het subdomein vastligt.</p>}
            </div>
          )}
        </>
      )}
    </section>
  )
}
