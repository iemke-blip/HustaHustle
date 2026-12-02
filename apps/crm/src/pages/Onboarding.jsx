import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'

// Onboarding na een "ja": vaste stappenlijst per klant, subdomein per huis en de knop om live te gaan.
// De database bewaakt de regels (site_live_zetten weigert zolang verplichte stappen openstaan).

export const STEP_STATUS = [
  ['open', 'Open'], ['bezig', 'Bezig'], ['wacht_op_klant', 'Wacht op klant'], ['klaar', 'Klaar'], ['overgeslagen', 'Overgeslagen'],
]
const WIE = { huusta: 'Huusta', eigenaar: 'Eigenaar', iemke: 'Iemke' }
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

  const load = async () => {
    const { data, error: e } = await supabase.from('onboarding_steps').select('*').eq('owner_id', owner.id).order('sort')
    if (e) setError(e.message)
    setSteps(data || [])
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

      {steps.length === 0 ? (
        <>
          <p className="muted">Heeft deze eigenaar ja gezegd? Start de onboarding: er komt een vaste stappenlijst van intake tot live site.</p>
          <button onClick={start} disabled={busy || !house}>Onboarding starten</button>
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
