import { useEffect, useState } from 'react'
import { PREVIEW_BASE, supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'
import { BEHEER_BASE } from './BeheerToegang.jsx'

export const TEMPLATES = [
  ['alpenlicht', 'Alpenlicht (berg, licht)'], ['hutte', 'Hütte (hut, warm, donker)'], ['raster', 'Raster (modern)'],
  ['zomerdal', 'Zomerdal (meer, zuiden)'], ['boutique', 'Boutique (luxe)'], ['spinnaker', 'Spinnaker (kust, zeilen)'], ['longboard', 'Longboard (surf, strand)'],
]

// Foto's die de template gebruikt. Bestandsnaam in de bucket: <house_id>/img/<key>.jpg
const PHOTO_KEYS = [
  ['hero', 'Hoofdfoto (groot bovenaan)'], ['living', 'Woonkamer'], ['kitchen', 'Keuken'], ['bedroom', 'Slaapkamer'],
  ['terrace', 'Terras of tuin'], ['extra', 'Extra (sauna, zwembad, uitzicht)'], ['owner', 'Foto van de eigenaar'],
  ['detail', 'Sfeerdetail'], ['sfeer1', 'Sfeer 1'], ['sfeer2', 'Sfeer 2'], ['sfeer3', 'Sfeer 3'],
]

const lines = (s) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean)
const pairs = (s, sep) => lines(s).map((l) => { const i = l.indexOf(sep); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
const unlines = (a) => (a || []).join('\n')
const unpairs = (a, sep) => (a || []).map(([x, y]) => (y ? `${x}${sep} ${y}` : x)).join('\n')

function toForm(h) {
  const c = h.content || {}
  const p = c.price || {}
  const o = c.owner || {}
  return {
    template: h.template || 'alpenlicht', place: c.place || '', guests: c.guests ?? h.sleeps ?? '', size: c.size || '', season: c.season || 'zomer',
    intro: c.intro || '', houseT: c.houseT || '', houseP: c.houseP || '', pills: unlines(c.pills), ben: unpairs(c.ben, ':'),
    rooms: unpairs(c.rooms, ':'), rules: unlines(c.rules), ownerName: o.name || '', ownerIntro: o.intro || '',
    from: p.from ?? '', clean: p.clean ?? '', note: p.note || '', lat: c.coords?.[0] ?? '', lon: c.coords?.[1] ?? '', contact: c.contact || '',
  }
}

function toContent(f) {
  const num = (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v))
  return {
    place: f.place.trim(), guests: num(f.guests), size: f.size.trim(), season: f.season, intro: f.intro.trim(), houseT: f.houseT.trim(),
    houseP: f.houseP.trim(), pills: lines(f.pills), ben: pairs(f.ben, ':').slice(0, 3), rooms: pairs(f.rooms, ':'), rules: lines(f.rules),
    owner: { name: f.ownerName.trim(), intro: f.ownerIntro.trim() },
    price: { from: num(f.from), clean: num(f.clean), note: f.note.trim() },
    coords: num(f.lat) !== undefined && num(f.lon) !== undefined ? [num(f.lat), num(f.lon)] : undefined,
    contact: f.contact.trim(),
  }
}

export default function HouseSite({ house, ownerId, profile, onChange }) {
  const [f, setF] = useState(() => toForm(house))
  const [photos, setPhotos] = useState(house.photos || [])
  const [previews, setPreviews] = useState([])
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const loadPreviews = async () => {
    const { data } = await supabase.from('previews').select('id, token, expires_at, created_at, preview_views(viewed_at, intern)').eq('house_id', house.id).order('created_at', { ascending: false })
    setPreviews(data || [])
  }
  useEffect(() => { loadPreviews() }, [house.id]) // eslint-disable-line react-hooks/exhaustive-deps

  async function save(e) {
    e?.preventDefault()
    setBusy(true); setError(''); setMsg('')
    // Laatste stand ophalen en alleen de velden van dit formulier overschrijven; de rest van content
    // (reviews, vergelijker, omgeving, prijzen uit de beheeromgeving) blijft staan.
    const { data: vers } = await supabase.from('houses').select('content').eq('id', house.id).single()
    const content = { ...((vers && vers.content) || house.content || {}), ...toContent(f) }
    const { error } = await supabase.from('houses').update({ template: f.template, content, photos, updated_at: new Date().toISOString() }).eq('id', house.id)
    if (error) setError(error.message)
    else {
      await supabase.from('events').insert({ owner_id: ownerId, actor: profile.id, kind: 'gewijzigd', data: { voorbeeldsite: 'inhoud bijgewerkt' } })
      setMsg('Opgeslagen.')
      onChange?.()
    }
    setBusy(false)
  }

  async function upload(key, file, caption) {
    if (!file) return
    setBusy(true); setError('')
    const { error } = await supabase.storage.from('huisfotos').upload(`${house.id}/img/${key}.jpg`, file, { upsert: true, contentType: file.type || 'image/jpeg', cacheControl: '60' })
    if (error) setError(error.message)
    else {
      const next = [...photos.filter((p) => p.key !== key), { key, caption: caption || '', v: Date.now() }]
      setPhotos(next)
      await supabase.from('houses').update({ photos: next }).eq('id', house.id)
    }
    setBusy(false)
  }

  async function setCaption(key, caption) {
    const next = photos.map((p) => (p.key === key ? { ...p, caption } : p))
    setPhotos(next)
    await supabase.from('houses').update({ photos: next }).eq('id', house.id)
  }

  async function removePhoto(key) {
    await supabase.storage.from('huisfotos').remove([`${house.id}/img/${key}.jpg`])
    const next = photos.filter((p) => p.key !== key)
    setPhotos(next)
    await supabase.from('houses').update({ photos: next }).eq('id', house.id)
  }

  async function makePreview() {
    setBusy(true); setError('')
    await save()
    const { error } = await supabase.from('previews').insert({ house_id: house.id })
    if (error) setError(error.message)
    else {
      await supabase.from('events').insert({ owner_id: ownerId, actor: profile.id, kind: 'gewijzigd', data: { voorbeeldsite: 'previewlink gemaakt' } })
      await loadPreviews()
    }
    setBusy(false)
  }

  const photoUrl = (p) => supabase.storage.from('huisfotos').getPublicUrl(`${house.id}/img/${p.key}.jpg`).data.publicUrl + `?v=${p.v || ''}`
  const active = previews.filter((p) => new Date(p.expires_at) > new Date())

  return (
    <section className="card">
      <h2>Voorbeeldsite{house.name ? `: ${house.name}` : ''}</h2>
      {error && <p className="error">{error}</p>}

      <div className="stack" style={{ gap: 8, marginBottom: 16 }}>
        {active.length === 0 ? <p className="muted small">Nog geen geldige previewlink.</p> : active.map((p) => {
          const url = `${PREVIEW_BASE}#${p.token}`
          const views = p.preview_views.filter((v) => !v.intern)
          return (
            <div key={p.id} className="small">
              <a href={`${PREVIEW_BASE}?intern#${p.token}`} target="_blank" rel="noreferrer" title="Jouw eigen klik telt niet mee">{url}</a>
              <button type="button" className="link" onClick={() => navigator.clipboard?.writeText(url)}>Kopieer</button>
              <div className="muted">Geldig tot {fmtDate(p.expires_at)} · {views.length}× bekeken door de lead{views.length > 0 && `, laatst ${fmtDate(views.map((v) => v.viewed_at).sort().pop())}`}</div>
            </div>
          )
        })}
        <div><button type="button" onClick={makePreview} disabled={busy}>{active.length ? 'Nieuwe previewlink' : 'Maak previewlink'}</button></div>
        <p className="muted small">Elke keer dat de lead de link opent, komt dat in de tijdlijn. Jouw eigen klik hier telt niet mee; kopieer de link voor in een mail.</p>
      </div>

      <form onSubmit={save} className="stack" style={{ gap: 12 }}>
        <div className="grid2">
          <label>Template<select value={f.template} onChange={set('template')}>{TEMPLATES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label>Seizoen op de foto's<select value={f.season} onChange={set('season')}><option value="zomer">Zomer</option><option value="winter">Winter</option></select></label>
          <label>Plaats<input value={f.place} onChange={set('place')} placeholder="bijv. Wald im Pinzgau" /></label>
          <label>Max. gasten<input type="number" value={f.guests} onChange={set('guests')} /></label>
          <label>Oppervlakte<input value={f.size} onChange={set('size')} placeholder="bijv. 140 m²" /></label>
          <label>Contact (zoals op de site)<input value={f.contact} onChange={set('contact')} placeholder="Telefoon en e-mail van de eigenaar" /></label>
        </div>
        <label>Korte zin onder de naam<input value={f.intro} onChange={set('intro')} placeholder="bijv. Chalet met sauna aan de rand van het dorp" /></label>
        <label>Kop bij de beschrijving<input value={f.houseT} onChange={set('houseT')} /></label>
        <label>Beschrijving van het huis<textarea value={f.houseP} onChange={set('houseP')} rows={4} /></label>
        <div className="grid2">
          <label>Kenmerken (één per regel)<textarea value={f.pills} onChange={set('pills')} rows={5} placeholder={'8 gasten\n4 slaapkamers\nEigen sauna'} /></label>
          <label>Drie voordelen (titel: tekst)<textarea value={f.ben} onChange={set('ben')} rows={5} placeholder={'Direct bij de eigenaar: geen platformkosten\n…'} /></label>
          <label>Indeling (ruimte: omschrijving)<textarea value={f.rooms} onChange={set('rooms')} rows={5} placeholder={'Slaapkamer 1: 2-persoonsbed\nBadkamer: inloopdouche'} /></label>
          <label>Huisregels (één per regel)<textarea value={f.rules} onChange={set('rules')} rows={5} /></label>
        </div>
        <div className="grid2">
          <label>Naam eigenaar(s) op de site<input value={f.ownerName} onChange={set('ownerName')} placeholder="bijv. Anna en Mark" /></label>
          <label>Prijs vanaf (per nacht, €)<input type="number" value={f.from} onChange={set('from')} /></label>
          <label>Schoonmaak (€)<input type="number" value={f.clean} onChange={set('clean')} /></label>
          <label>Prijsnotitie<input value={f.note} onChange={set('note')} placeholder="bijv. minimaal 7 nachten in juli" /></label>
          <label>Breedtegraad (voor kaart en weer)<input value={f.lat} onChange={set('lat')} placeholder="47.31" /></label>
          <label>Lengtegraad<input value={f.lon} onChange={set('lon')} placeholder="12.49" /></label>
        </div>
        <label>Verhaal van de eigenaar<textarea value={f.ownerIntro} onChange={set('ownerIntro')} rows={3} /></label>
        <div className="row" style={{ gap: 12 }}><button disabled={busy}>Opslaan</button>{msg && <span className="muted small">{msg}</span>}</div>
      </form>

      <Reviews house={house} ownerId={ownerId} />

      <h3 style={{ marginTop: 24 }}>Foto's</h3>
      <p className="muted small">Gebruik alleen foto's van de eigenaar zelf (bijv. van hun eigen site). Liggend werkt het best.</p>
      <div className="photogrid">
        {PHOTO_KEYS.map(([key, label]) => {
          const p = photos.find((x) => x.key === key)
          return (
            <div key={key} className="photoslot">
              <div className="small"><b>{label}</b></div>
              {p ? <img src={photoUrl(p)} alt="" /> : <div className="photoempty muted small">Geen foto</div>}
              <input type="file" accept="image/*" disabled={busy} onChange={(e) => upload(key, e.target.files[0], p?.caption)} />
              {p && <>
                <input defaultValue={p.caption} placeholder="Bijschrift" onBlur={(e) => e.target.value !== p.caption && setCaption(key, e.target.value)} />
                <button type="button" className="link small" onClick={() => removePhoto(key)}>Verwijderen</button>
              </>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// Gastenreviews van dit huis (houses.content.reviews / reviewScores). Beheren gaat in de beheeromgeving,
// waar medewerkers kunnen meekijken; zo is er één scherm met de regels erbij.
function Reviews({ house, ownerId }) {
  const c = house.content || {}
  const all = c.reviews || []
  const shown = all.filter((r) => !r.hidden && r.text)
  const scores = (c.reviewScores || []).filter((s) => s.score && s.count)
  const fmt = (n) => String(n).replace('.', ',')
  return (
    <div style={{ marginTop: 24 }}>
      <h3>Reviews</h3>
      <p className="small">
        {shown.length} zichtbaar{all.length > shown.length ? `, ${all.length - shown.length} verborgen` : ''}
        {scores.map((s) => <span key={s.source}> · {s.source} {fmt(s.score)}/{s.scale || 10} ({s.count})</span>)}
        {' · '}<a href={`${BEHEER_BASE}/#/reviews?eigenaar=${ownerId}`} target="_blank" rel="noreferrer">Reviews beheren</a>
      </p>
      {shown.slice(0, 3).map((r, i) => (
        <blockquote key={r.id || i} className="small" style={{ margin: '6px 0', paddingLeft: 10, borderLeft: '3px solid #ddd' }}>
          {r.score != null && r.score !== '' ? <b>{fmt(r.score)}/{r.scale || 10} </b> : null}“{String(r.text).slice(0, 220)}{String(r.text).length > 220 ? '…' : ''}”
          <span className="muted"> {r.name}{r.from ? `, ${r.from}` : ''} · {r.source}{r.date ? ` · ${r.date}` : ''}</span>
        </blockquote>
      ))}
      {!shown.length && !scores.length && <p className="muted small">Nog geen reviews. De sales-agent neemt reviews van de eigen site mee; de eigenaar kan ze ook zelf toevoegen.</p>}
    </div>
  )
}
