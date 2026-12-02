import { useState } from 'react'
import { photoUrl, supabase } from '../supabase.js'
import { Card, useHuis } from '../lib.jsx'

// Foto's die de template gebruikt. Bestandsnaam in de bucket: <house_id>/img/<key>.jpg
const KEYS = [
  ['hero', 'Hoofdfoto (groot bovenaan)', 'Het huis van buiten, op z’n mooist: zon, blauwe lucht of sneeuw.'],
  ['living', 'Woonkamer', 'Breed vanuit een hoek, met daglicht.'], ['kitchen', 'Keuken', 'De hele keuken, of de gedekte tafel.'],
  ['bedroom', 'Slaapkamer', 'Het bed vanaf de deur.'], ['terrace', 'Terras of tuin', 'Met uitzicht.'],
  ['extra', 'Iets bijzonders', 'Sauna, zwembad, open haard of uitzicht.'], ['owner', 'Foto van jou', 'Gasten boeken graag bij een gezicht.'],
  ['detail', 'Sfeerdetail', 'Een gedekte tafel, de kachel, een kop koffie op het balkon.'], ['sfeer1', 'Sfeer 1', 'De omgeving of een activiteit.'],
  ['sfeer2', 'Sfeer 2', ''], ['sfeer3', 'Sfeer 3', ''],
]
const MAX = 2400

// Verkleint grote foto's in de browser naar max. 2400 px breed (sneller laden, kleinere bucket).
async function verklein(file) {
  if (!file.type.startsWith('image/')) throw new Error('Kies een foto (jpg, png of heic).')
  const img = await createImageBitmap(file).catch(() => null)
  if (!img) return file
  const f = Math.min(1, MAX / Math.max(img.width, img.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * f), height: Math.round(img.height * f) })
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise((ok) => canvas.toBlob((b) => ok(b || file), 'image/jpeg', 0.86))
}

export default function Fotos() {
  const { house, setHouse } = useHuis()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const photos = house.photos || []
  const have = Object.fromEntries(photos.map((p) => [p.key, p]))

  async function bewaar(next) {
    const { data, error } = await supabase.from('houses').update({ photos: next }).eq('id', house.id).select('*').single()
    if (error) setError(error.message); else setHouse(data)
  }
  async function upload(key, file) {
    if (!file) return
    setBusy(key); setError('')
    try {
      const blob = await verklein(file)
      const { error } = await supabase.storage.from('huisfotos').upload(`${house.id}/img/${key}.jpg`, blob, { upsert: true, contentType: 'image/jpeg', cacheControl: '60' })
      if (error) throw error
      await bewaar([...photos.filter((p) => p.key !== key), { key, caption: have[key]?.caption || '', v: Date.now() }])
    } catch (e) { setError(e.message) }
    setBusy('')
  }
  async function remove(key) {
    setBusy(key)
    await supabase.storage.from('huisfotos').remove([`${house.id}/img/${key}.jpg`])
    await bewaar(photos.filter((p) => p.key !== key))
    setBusy('')
  }
  const caption = (key, v) => setHouse({ ...house, photos: photos.map((p) => (p.key === key ? { ...p, caption: v } : p)) })

  return (
    <div className="stack">
      <h1>Foto’s</h1>
      <p className="muted">Liggende foto’s werken het best. Grote bestanden verkleinen we automatisch. Een korte omschrijving helpt gasten die slecht zien, en Google.</p>
      {error && <p className="error">{error}</p>}
      <div className="fotos">
        {KEYS.map(([key, label, tip]) => (
          <Card key={key} title={label}>
            {have[key] ? <img src={photoUrl(house.id, have[key])} alt={have[key].caption || label} className="foto" /> : <div className="foto leeg">{tip || 'Nog geen foto'}</div>}
            <div className="row">
              <label className="upload">{busy === key ? 'Bezig…' : have[key] ? 'Vervang' : 'Kies foto'}
                <input type="file" accept="image/*" hidden disabled={!!busy} onChange={(e) => upload(key, e.target.files[0])} />
              </label>
              {have[key] && <button className="link danger" onClick={() => remove(key)} disabled={!!busy}>Verwijder</button>}
            </div>
            {have[key] && <input placeholder="Omschrijving, bijv. Woonkamer met houtkachel" value={have[key].caption || ''} onChange={(e) => caption(key, e.target.value)} onBlur={() => bewaar(photos)} />}
          </Card>
        ))}
      </div>
    </div>
  )
}
