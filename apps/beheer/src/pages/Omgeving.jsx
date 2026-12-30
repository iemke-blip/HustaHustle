import { useEffect, useState } from 'react'
import { AiKnop, Card, Rijen, SaveBar, useConcept } from '../lib.jsx'

const CATS = ['Eten en drinken', 'Skiën', 'Wandelen en fietsen', 'Met kinderen', 'Cultuur', 'Boodschappen', 'Water', 'Safari en natuur']

// Weer van Open-Meteo (gratis, zonder sleutel); dezelfde bron als de site.
function WeerNu({ coords, tz }) {
  const [w, setW] = useState(null)
  useEffect(() => {
    if (!coords) return
    setW(null)
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords[0]}&longitude=${coords[1]}&current=temperature_2m,snow_depth,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=${encodeURIComponent(tz || 'auto')}`)
      .then((r) => r.json()).then(setW).catch(() => setW(false))
  }, [coords?.[0], coords?.[1], tz]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!coords) return <p className="muted small">Kies eerst de ligging; dan tonen we hier en op je site het weer.</p>
  if (w === false) return <p className="muted small">Weer kon niet geladen worden.</p>
  if (!w?.current) return <p className="muted small">Weer laden…</p>
  return (
    <p className="weer">Nu {Math.round(w.current.temperature_2m)}°C{w.current.snow_depth > 0 ? `, ${Math.round(w.current.snow_depth * 100)} cm sneeuw` : ''}.
      {' '}Komende dagen {w.daily.temperature_2m_min.map((m, i) => `${Math.round(m)}° tot ${Math.round(w.daily.temperature_2m_max[i])}°`).join(', ')}.</p>
  )
}

function Ligging({ c, set }) {
  const [q, setQ] = useState(c.place || '')
  const [res, setRes] = useState([])
  const [busy, setBusy] = useState(false)
  async function zoek(e) {
    e.preventDefault(); setBusy(true)
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=nl&name=${encodeURIComponent(q)}`).then((x) => x.json()).catch(() => ({}))
    setRes(r.results || []); setBusy(false)
  }
  const kies = (p) => { set('coords', [p.latitude, p.longitude]); set('tz', p.timezone); if (!c.place) set('place', p.name); setRes([]) }
  return (
    <>
      <form onSubmit={zoek} className="row">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Plaats, bijv. Wald im Pinzgau" />
        <button className="secondary" disabled={busy || !q}>Zoek</button>
      </form>
      {res.length > 0 && <ul className="keuzes">{res.map((p) => <li key={p.id}><button type="button" className="link" onClick={() => kies(p)}>{p.name}, {p.admin1 ? p.admin1 + ', ' : ''}{p.country} ({p.elevation} m)</button></li>)}</ul>}
      {c.coords && <p className="small">Ligging: {c.coords[0].toFixed(4)}, {c.coords[1].toFixed(4)} ({c.tz}) · <a href={`https://www.openstreetmap.org/?mlat=${c.coords[0]}&mlon=${c.coords[1]}#map=14/${c.coords[0]}/${c.coords[1]}`} target="_blank" rel="noreferrer">bekijk op de kaart</a></p>}
      <div className="grid2">
        <label>Breedtegraad (precies)<input type="number" step="any" value={c.coords?.[0] ?? ''} onChange={(e) => set('coords', [Number(e.target.value), c.coords?.[1] ?? 0])} /></label>
        <label>Lengtegraad (precies)<input type="number" step="any" value={c.coords?.[1] ?? ''} onChange={(e) => set('coords', [c.coords?.[0] ?? 0, Number(e.target.value)])} /></label>
      </div>
      <label>Adres op je site (optioneel)<input value={c.address || ''} onChange={(e) => set('address', e.target.value)} placeholder="Straat 1, postcode en plaats, land" /></label>
      <p className="muted small">Dit adres is voor iedereen zichtbaar en de route gaat ernaartoe. Laat je het leeg, dan zien gasten alleen de plaats en een globale kaart.</p>
      <p className="muted small">Zonder adres tonen we de ligging bij benadering. Wil je de exacte plek: kopieer de coördinaten uit Google Maps (rechtsklik op het huis).</p>
    </>
  )
}

export default function Omgeving() {
  const k = useConcept()
  const { c, set } = k
  const [voorstel, setVoorstel] = useState(null)
  const tips = (c.tips || []).map(([t, p]) => ({ t, p }))

  return (
    <div className="stack">
      <h1>Omgeving, weer en webcam</h1>
      <Card title="Ligging en weer" intro="Met de ligging tonen we het actuele weer en een kaart op je site.">
        <Ligging c={c} set={set} />
        <WeerNu coords={c.coords} tz={c.tz} />
      </Card>

      <Card title="Tips in de buurt" intro="Restaurants, skischolen, wandelingen, uitjes met kinderen. Jouw eigen favorieten zijn goud waard."
        action={<AiKnop tool="omgeving" label="Stel plekken voor" input={() => ({})} onResult={setVoorstel} />}>
        {voorstel && (
          <div className="voorstel">
            <strong>Voorstellen</strong> <span className="muted small">{voorstel.let_op}</span>
            <ul>{voorstel.places.map((p) => <li key={p.name}><b>{p.name}</b> · {p.category} · {p.distance} · <span className="muted">{p.why}</span></li>)}</ul>
            <button type="button" onClick={() => { set('places', [...(c.places || []), ...voorstel.places]); setVoorstel(null) }}>Alles toevoegen</button>
            <button type="button" className="link" onClick={() => setVoorstel(null)}>Niet gebruiken</button>
          </div>
        )}
        <Rijen rows={c.places || []} onChange={(v) => set('places', v)} nieuw={{ cat: CATS[0] }}
          fields={[['name', 'Naam'], ['cat', 'Soort', 'select', CATS], ['category', 'Omschrijving'], ['distance', 'Afstand'], ['why', 'Jouw tip', 'wide']]} />
      </Card>

      <Card title="Agenda" intro="Evenementen die gasten niet willen missen. Voorbije data verdwijnen vanzelf van je site.">
        <Rijen rows={c.agenda || []} onChange={(v) => set('agenda', v)} nieuw={{}}
          fields={[['title', 'Wat'], ['date', 'Van', 'date'], ['to', 'Tot (optioneel)', 'date'], ['where', 'Waar en hoe laat']]} />
      </Card>

      <Card title="Webcam" intro="Plak de link naar een webcambeeld (een .jpg dat steeds ververst) uit de buurt, bijvoorbeeld van het skigebied of het toeristenbureau. De eerste toon je op je site.">
        <Rijen rows={c.webcams || []} onChange={(v) => set('webcams', v)} nieuw={{}}
          fields={[['title', 'Naam, bijv. Webcam Königsleiten 1.600 m'], ['src', 'Link naar het beeld (.jpg)', 'wide'], ['href', 'Link naar de webcampagina (optioneel)', 'wide']]} />
        {(c.webcams || []).filter((w) => w.src).slice(0, 1).map((w) => <img key={w.src} src={w.src} alt={w.title} className="foto" onError={(e) => { e.currentTarget.replaceWith(Object.assign(document.createElement('p'), { className: 'error small', textContent: 'Dit beeld laadt niet. Gebruik de link naar het plaatje zelf (rechtsklik op het beeld, Afbeeldingsadres kopiëren).' })) }} />)}
        <p className="muted small">Tip: veel webcams in de Alpen staan op feratel.com, panomax.com of foto-webcam.eu. Vraag bij twijfel of je het beeld mag tonen.</p>
      </Card>

      <Card title="Jouw tips voor gasten" intro="Korte tips die op de site bij de omgeving staan.">
        <Rijen rows={tips} onChange={(v) => set('tips', v.map((x) => [x.t || '', x.p || '']))} nieuw={{}} fields={[['t', 'Titel'], ['p', 'Tip', 'wide']]} />
      </Card>
      <SaveBar concept={k} />
    </div>
  )
}
