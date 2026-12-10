import { useState } from 'react'
import { Link } from 'react-router-dom'
import { photoUrl } from '../supabase.js'
import { Card, useHuis } from '../lib.jsx'
import { GROEPEN } from './Faciliteiten.jsx'

// Kopieerblad voor het intakegesprek: alles wat Booking.com en Airbnb vragen, klaar om te plakken.
// Het account komt op naam van de eigenaar (identiteit, bank, sms-codes); Huusta vult de inhoud.

function Kopieer({ label, tekst, max, hint }) {
  const [ok, setOk] = useState(false)
  const t = (tekst ?? '').toString().trim()
  async function kopieer() {
    try { await navigator.clipboard.writeText(t); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* oude browser */ }
  }
  return (
    <div className="kopieer">
      <div className="kopieer-kop">
        <b>{label}</b>
        {max && <span className={t.length > max ? 'error small' : 'muted small'}>{t.length}/{max} tekens</span>}
        <button type="button" className="secondary" onClick={kopieer} disabled={!t}>{ok ? 'Gekopieerd ✓' : 'Kopieer'}</button>
      </div>
      {t ? <pre>{t}</pre> : <p className="muted small">Nog leeg. {hint}</p>}
    </div>
  )
}

const BOOKING = [
  'Ga met de eigenaar naar join.booking.com en kies "Vakantiewoning" (of "Appartement" bij losse appartementen).',
  'Maak het account aan met het e-mailadres van de eigenaar. De sms-code komt op zijn telefoon.',
  'Plak naam, adres, indeling, faciliteiten, huisregels en beschrijving van dit blad.',
  'Upload de foto\'s (download ze hieronder eerst). Booking vraagt er minstens 5.',
  'Prijs: vul de basisprijs in; daarna neemt de koppeling de prijzen over.',
  'De eigenaar vult zelf zijn bankrekening, factuurgegevens en identiteit in en accepteert het contract.',
  'In het extranet: Account > Connectivity provider > zoek "Channex" (volledig typen) > Volgende > voorwaarden accepteren.',
  'Noteer het property-ID (bovenaan het extranet) en verbind daarna in Huusta via Kanalen en boekingen > "Airbnb of Booking.com verbinden".',
]
const AIRBNB = [
  'Ga met de eigenaar naar airbnb.nl/host en log in of maak een account aan op zijn naam (identiteit en telefoon verifiëren).',
  'Kies "Huis" > "Een volledige woning". Bij losse appartementen: één advertentie per appartement.',
  'Plak titel (max 50 tekens), beschrijving, faciliteiten en huisregels van dit blad.',
  'Upload de foto\'s; Airbnb vraagt er minstens 5.',
  'De eigenaar vult zelf zijn uitbetaalmethode (bankrekening) en belastinggegevens in.',
  'Publiceer de advertentie. Verbind daarna in Huusta via Kanalen en boekingen > "Airbnb of Booking.com verbinden" > Airbnb: de eigenaar logt in en geeft toestemming.',
]

export default function Platforms() {
  const { house, owner } = useHuis()
  const c = house.content || {}
  const p = c.pricing || {}
  const [taal, setTaal] = useState('nl')
  const tr = taal === 'nl' ? c : { ...c, ...(c.i18n?.[taal] || {}) }
  const a = c.amenities || {}
  const faciliteiten = GROEPEN.map(([groep, , items]) => {
    const aan = items.filter(([k]) => a[k]?.on).map(([k, , naam]) => (a[k].note ? `${naam} (${a[k].note})` : naam))
    return aan.length ? `${groep}: ${aan.join(', ')}` : null
  }).filter(Boolean).join('\n')
  const indeling = (c.rooms || []).map(([r, o]) => (o ? `${r}: ${o}` : r)).join('\n')
  const beschrijving = [tr.intro, tr.houseP].filter(Boolean).join('\n\n')
  const titel = [house.name, c.place].filter(Boolean).join(' · ')
  const fotos = house.photos || []
  const geenVertaling = taal !== 'nl' && !c.i18n?.[taal]

  return (
    <div className="stack">
      <h1>Op Booking.com en Airbnb zetten</h1>
      <p className="muted">Dit blad gebruik je tijdens het intakegesprek (scherm delen). De eigenaar maakt het account op zijn eigen naam aan en vult alleen zijn sms-codes, identiteit en bankrekening in. Al het andere plak je vanaf hier. Daarna loopt alles via de koppeling op <Link to="/kanalen">Kanalen en boekingen</Link>.</p>

      <div className="grid2">
        <Card title="Stappen Booking.com"><ol className="stappen">{BOOKING.map((s) => <li key={s}>{s}</li>)}</ol></Card>
        <Card title="Stappen Airbnb"><ol className="stappen">{AIRBNB.map((s) => <li key={s}>{s}</li>)}</ol></Card>
      </div>

      <Card title="Gegevens" action={
        <select value={taal} onChange={(e) => setTaal(e.target.value)} style={{ width: 'auto' }}>
          <option value="nl">Nederlands</option><option value="en">Engels</option><option value="de">Duits</option>
        </select>}>
        {geenVertaling && <p className="error small">Er is nog geen {taal === 'en' ? 'Engelse' : 'Duitse'} vertaling. Maak die op het scherm <Link to="/teksten">Teksten</Link>; hieronder staat zolang het Nederlands.</p>}
        <Kopieer label="Naam van het huis (Booking)" tekst={house.name} hint="Vul hem in op Teksten." />
        <Kopieer label="Titel (Airbnb)" tekst={titel} max={50} />
        <Kopieer label="Adres" tekst={[house.address, house.address?.includes(c.place) ? null : c.place, house.country].filter(Boolean).join(', ')} hint="Het adres staat in het CRM." />
        <Kopieer label="Max. gasten en oppervlakte" tekst={[c.guests || house.sleeps ? `${c.guests || house.sleeps} gasten` : '', c.size].filter(Boolean).join(' · ')} />
        <Kopieer label="Beschrijving" tekst={beschrijving} max={500} hint="Schrijf hem op Teksten." />
        <p className="muted small">Airbnb toont 500 tekens in het eerste vak; de rest kan in "Je ruimte". Booking heeft geen harde grens.</p>
        <Kopieer label="Indeling (slaapkamers en bedden)" tekst={indeling} hint="Vul de indeling in op Teksten." />
        <Kopieer label="Faciliteiten" tekst={faciliteiten} hint="Vink ze aan op Faciliteiten." />
        <Kopieer label="Huisregels" tekst={(c.rules || []).join('\n')} />
        <Kopieer label="Registratienummer verhuur" tekst={c.reg} hint="Verplicht in veel landen; vul het in op Teksten." />
        <Kopieer label="Prijzen" tekst={[
          p.base && `Basisprijs per nacht: € ${p.base}`, p.min_nights && `Minimaal ${p.min_nights} nachten`,
          p.clean && `Eindschoonmaak: € ${p.clean}`, p.tourist_tax && `Toeristenbelasting: € ${p.tourist_tax} p.p.p.n.`,
        ].filter(Boolean).join('\n')} hint="Vul ze in op Prijzen." />
        <Kopieer label="Contact (eigenaar)" tekst={[owner.name, owner.email].filter(Boolean).join(' · ')} />
      </Card>

      <Card title={`Foto's (${fotos.length})`} intro="Download de foto's en upload ze bij Booking en Airbnb. Beide vragen er minstens 5; de eerste is de hoofdfoto.">
        {fotos.length === 0 ? <p className="muted small">Nog geen foto's. Voeg ze toe op <Link to="/fotos">Foto's</Link>.</p> : (
          <div className="fotos">
            {[...fotos].sort((x, y) => (x.key === 'hero' ? -1 : y.key === 'hero' ? 1 : 0)).map((f) => (
              <a key={f.key} href={photoUrl(house.id, f)} download={`${house.name || 'huis'}-${f.key}.jpg`} target="_blank" rel="noreferrer" className="foto-link">
                <img src={photoUrl(house.id, f)} alt={f.caption || f.key} className="foto" />
                <span className="small">{f.caption || f.key} · download</span>
              </a>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
