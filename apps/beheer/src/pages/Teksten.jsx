import { useState } from 'react'
import { AiKnop, Card, SaveBar, lines, useConcept, useHuis } from '../lib.jsx'

export const TEMPLATES = [
  ['alpenlicht', 'Alpenlicht (bergen, licht)'], ['hutte', 'Hütte (warm, donker hout)'], ['raster', 'Raster (modern)'],
  ['zomerdal', 'Zomerdal (meer, het zuiden)'], ['boutique', 'Boutique (luxe)'], ['spinnaker', 'Spinnaker (kust, zeilen)'], ['longboard', 'Longboard (surf, strand)'],
]
const unpairs = (a, sep) => (a || []).map(([x, y]) => (y ? `${x}${sep} ${y}` : x)).join('\n')
const pairs = (s, sep) => lines(s).map((l) => { const i = l.indexOf(sep); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()] })

function Voorstel({ v, onUse, onClose }) {
  return (
    <div className="voorstel">
      <strong>Voorstel</strong>
      {Object.entries(v).map(([k, t]) => <p key={k}><span className="muted small">{k}</span><br />{t}</p>)}
      <button type="button" onClick={onUse}>Overnemen</button> <button type="button" className="link" onClick={onClose}>Niet gebruiken</button>
    </div>
  )
}

export default function Teksten() {
  const { house } = useHuis()
  const k = useConcept(['name', 'template'])
  const { c, set } = k
  const o = c.owner || {}
  const [voorstel, setVoorstel] = useState(null)
  const [notities, setNotities] = useState('')
  const [vertaling, setVertaling] = useState(null)
  const i18n = c.i18n || {}

  const txt = (key, label, rows, ph) => (
    <label>{label}{rows ? <textarea rows={rows} value={c[key] || ''} placeholder={ph} onChange={(e) => set(key, e.target.value)} />
      : <input value={c[key] || ''} placeholder={ph} onChange={(e) => set(key, e.target.value)} />}</label>
  )

  return (
    <div className="stack">
      <h1>Teksten</h1>
      <Card title="Naam en uitstraling">
        <div className="grid2">
          <label>Naam van het huis<input value={k.velden.name || ''} onChange={(e) => k.setVeld('name', e.target.value)} /></label>
          <label>Template<select value={k.velden.template || 'alpenlicht'} onChange={(e) => k.setVeld('template', e.target.value)}>{TEMPLATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          {txt('place', 'Plaats', 0, 'bijv. Wald im Pinzgau')}
          <label>Max. gasten<input type="number" value={c.guests ?? house.sleeps ?? ''} onChange={(e) => set('guests', e.target.value === '' ? undefined : Number(e.target.value))} /></label>
          {txt('size', 'Oppervlakte', 0, 'bijv. 140 m²')}
          <label>Seizoen op de foto’s<select value={c.season || 'zomer'} onChange={(e) => set('season', e.target.value)}><option value="zomer">Zomer</option><option value="winter">Winter</option></select></label>
        </div>
      </Card>

      <Card title="Beschrijving" action={<AiKnop tool="schrijf" label="Schrijf voor mij" input={() => ({ notities })} onResult={setVoorstel} />}>
        <label>Wat moet een gast weten? (alleen voor de AI-hulp, wordt niet getoond)<textarea rows={2} value={notities} onChange={(e) => setNotities(e.target.value)} placeholder="bijv. 5 min lopen naar de skibus, grote tuin, ideaal voor twee gezinnen" /></label>
        {voorstel && <Voorstel v={voorstel} onClose={() => setVoorstel(null)} onUse={() => { set('intro', voorstel.intro); set('houseT', voorstel.houseT); set('houseP', voorstel.houseP); setVoorstel(null) }} />}
        {txt('intro', 'Korte zin onder de naam', 0, 'bijv. Chalet met sauna aan de rand van het dorp')}
        {txt('houseT', 'Kop boven de beschrijving')}
        {txt('houseP', 'Beschrijving van het huis', 6)}
        <div className="row"><AiKnop tool="verbeter" label="Maak beschrijving beter" disabled={!c.houseP} input={() => ({ tekst: c.houseP, doel: 'beschrijving van het huis' })} onResult={(r) => setVoorstel({ houseP: r.tekst, uitleg: r.uitleg, intro: c.intro, houseT: c.houseT })} /></div>
      </Card>

      <Card title="Kenmerken, indeling en huisregels">
        <div className="grid2">
          <label>Kenmerken (één per regel)<textarea rows={5} value={(c.pills || []).join('\n')} onChange={(e) => set('pills', lines(e.target.value))} placeholder={'8 gasten\n4 slaapkamers\nEigen sauna'} /></label>
          <label>Drie voordelen (titel: tekst)<textarea rows={5} value={unpairs(c.ben, ':')} onChange={(e) => set('ben', pairs(e.target.value, ':').slice(0, 3))} placeholder={'Direct bij de eigenaar: geen boekingskosten'} /></label>
          <label>Indeling (ruimte: omschrijving)<textarea rows={5} value={unpairs(c.rooms, ':')} onChange={(e) => set('rooms', pairs(e.target.value, ':'))} placeholder={'Slaapkamer 1: 2-persoonsbed\nBadkamer: inloopdouche'} /></label>
          <label>Huisregels (één per regel)<textarea rows={5} value={(c.rules || []).join('\n')} onChange={(e) => set('rules', lines(e.target.value))} placeholder={'Aankomst vanaf 16:00\nGeen feesten'} /></label>
        </div>
      </Card>

      <Card title="Over jou">
        <div className="grid2">
          <label>Naam zoals gasten je zien<input value={o.name || ''} onChange={(e) => set('owner', { ...o, name: e.target.value })} placeholder="bijv. Anna en Mark" /></label>
          {txt('contact', 'Contact op de site', 0, 'Telefoon en/of e-mail')}
        </div>
        <label>Kort verhaal (waarom dit huis, wat je gasten wilt meegeven)<textarea rows={4} value={o.intro || ''} onChange={(e) => set('owner', { ...o, intro: e.target.value })} /></label>
        {txt('reg', 'Registratienummer verhuur (als je dat hebt)', 0, 'verplicht in veel landen')}
      </Card>

      <Card title="Engels en Duits" intro="Gasten uit het buitenland lezen je site in hun eigen taal. Laat de AI-hulp vertalen en controleer het even.">
        <div className="row">
          {['en', 'de'].map((taal) => (
            <AiKnop key={taal} tool="vertaal" label={taal === 'en' ? 'Vertaal naar Engels' : 'Vertaal naar Duits'} disabled={!c.houseP}
              input={() => ({ taal, velden: { intro: c.intro || '', houseT: c.houseT || '', houseP: c.houseP || '', ownerIntro: o.intro || '' } })}
              onResult={(r) => setVertaling({ taal, velden: r.velden })} />
          ))}
        </div>
        {vertaling && (
          <div className="voorstel">
            <strong>{vertaling.taal === 'en' ? 'Engels' : 'Duits'}</strong>
            {Object.entries(vertaling.velden).map(([key, t]) => (
              <label key={key}>{key}<textarea rows={key === 'houseP' || key === 'ownerIntro' ? 5 : 2} value={t} onChange={(e) => setVertaling({ ...vertaling, velden: { ...vertaling.velden, [key]: e.target.value } })} /></label>
            ))}
            <button type="button" onClick={() => { set('i18n', { ...i18n, [vertaling.taal]: vertaling.velden }); setVertaling(null) }}>Overnemen</button>
            <button type="button" className="link" onClick={() => setVertaling(null)}>Niet gebruiken</button>
          </div>
        )}
        <p className="small muted">Klaar: {['en', 'de'].filter((t) => i18n[t]).map((t) => (t === 'en' ? 'Engels' : 'Duits')).join(' en ') || 'nog niets'}.</p>
      </Card>
      <SaveBar concept={k} />
    </div>
  )
}
