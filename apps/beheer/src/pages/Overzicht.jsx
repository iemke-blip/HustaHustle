import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { Card, useHuis } from '../lib.jsx'

// Wat is al ingevuld? Elke regel linkt naar het scherm waar het kan.
function checks(h, refs) {
  const c = h.content || {}
  const photos = h.photos || []
  const amen = Object.values(c.amenities || {}).filter((a) => a && a.on).length
  const p = c.pricing || {}
  return [
    ['Korte zin en beschrijving', !!(c.intro && c.houseP), '/teksten'],
    ['Hoofdfoto en minstens 4 andere foto’s', photos.some((x) => x.key === 'hero') && photos.length >= 5, '/fotos'],
    ['Minstens 8 faciliteiten aangevinkt', amen >= 8, '/faciliteiten'],
    ['Ligging op de kaart (voor weer en kaart)', !!c.coords, '/omgeving'],
    ['Minstens 3 tips in de omgeving', (c.places || []).length >= 3, '/omgeving'],
    ['Reviews van gasten of je score op Booking/Airbnb', (c.reviews || []).some((r) => !r.hidden && r.text) || (c.reviewScores || []).some((x) => x.score && x.count), '/reviews'],
    ['Webcam in de buurt', (c.webcams || []).some((w) => w.src), '/omgeving'],
    ['Basisprijs per nacht en schoonmaak', !!(p.base && p.clean !== undefined && p.clean !== ''), '/prijzen'],
    ['Drukke periodes (vakanties en evenementen)', (p.periods || []).length > 0, '/prijzen'],
    ['Vergelijkbare huizen op Booking.com (3 of meer)', refs >= 3, '/prijzen'],
    ['Airbnb en Booking.com gekoppeld', !!h.channex_property_id, '/kanalen'],
    ['Teksten in het Engels en Duits', !!(c.i18n && c.i18n.en && c.i18n.de), '/teksten'],
  ]
}

export default function Overzicht() {
  const { house, owner } = useHuis()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [refs, setRefs] = useState(0)
  useEffect(() => { supabase.from('price_references').select('id', { count: 'exact', head: true }).eq('house_id', house.id).then(({ count }) => setRefs(count || 0)) }, [house.id])
  const list = checks(house, refs)
  const done = list.filter((x) => x[1]).length
  const live = house.site_status === 'live' && house.slug

  async function voorbeeld() {
    setBusy(true); setError('')
    const w = window.open('', '_blank')
    const { data, error } = await supabase.rpc('eigenaar_voorbeeldlink', { p_house_id: house.id })
    if (error) { setError(error.message); w?.close() } else if (w) w.location = `https://huusta.com/p/#${data}`
    setBusy(false)
  }

  return (
    <div className="stack">
      <h1>{house.name || 'Je vakantiehuis'}</h1>
      <div className="grid2">
        <Card title="Je website">
          {live
            ? <p>Je site staat live op <a href={`https://${house.slug}.huusta.com`} target="_blank" rel="noreferrer">{house.slug}.huusta.com</a>.</p>
            : <p>Je site is nog niet live. Vul hiernaast aan wat nog ontbreekt; Huusta zet hem daarna samen met jou online.</p>}
          <p className="muted small">Wat je hier opslaat, staat direct op je site.</p>
          <button className="secondary" onClick={voorbeeld} disabled={busy}>{live ? 'Bekijk als voorbeeld' : 'Bekijk je site (voorbeeld)'}</button>
          {error && <p className="error">{error}</p>}
        </Card>
        <Card title={`Compleet: ${done} van ${list.length}`}>
          <div className="meter"><span style={{ width: `${(done / list.length) * 100}%` }} /></div>
          <ul className="checks">
            {list.map(([label, ok, to]) => <li key={label} className={ok ? 'ok' : ''}><Link to={to}>{ok ? '✓' : '○'} {label}</Link></li>)}
          </ul>
        </Card>
      </div>
      <Card title="Hulp nodig?">
        <p>Mail naar <a href="mailto:hallo@huusta.com">hallo@huusta.com</a>. Bij de AI-knoppen (✦) krijg je een voorstel; je bepaalt zelf of je het overneemt.</p>
        <p className="muted small">Ingelogd voor {owner.name || owner.email}.</p>
      </Card>
    </div>
  )
}
