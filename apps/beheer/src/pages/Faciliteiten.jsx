import { Card, SaveBar, useConcept } from '../lib.jsx'

// [groep, ruimtes in de template, [[sleutel, icoon, naam, doelgroep]]]. Doelgroep: kids, sport, werk, ouderen, tieners.
export const GROEPEN = [
  ['Slapen', ['bedroom'], [['bedden', 'bed-double', 'Bedden'], ['linnen', 'bed', 'Beddengoed en handdoeken'], ['baby', 'baby', 'Babybedje en kinderstoel', 'kids']]],
  ['Keuken', ['kitchen'], [['servies', 'utensils', 'Borden, bestek en pannen'], ['vaatwasser', 'refrigerator', 'Vaatwasser'], ['koffie', 'coffee', 'Koffiezetapparaat'], ['oven', 'cooking-pot', 'Oven en magnetron'], ['eettafel', 'users', 'Eettafel']]],
  ['Comfort', ['living', 'extra'], [['sauna', 'heater', 'Sauna', 'sport'], ['kachel', 'flame', 'Houtkachel of open haard'], ['wifi', 'wifi', 'Wifi', 'tieners,werk'], ['werkplek', 'laptop', 'Werkplek', 'werk'], ['tv', 'tv', 'Tv met streaming'], ['airco', 'air-vent', 'Airco'], ['verwarming', 'thermometer', 'Vloerverwarming of cv'], ['spellen', 'dices', 'Spellen en boeken', 'kids']]],
  ['Buiten', ['terrace'], [['terras', 'sun', 'Terras of balkon'], ['tuin', 'trees', 'Tuin'], ['bbq', 'flame-kindling', 'Barbecue'], ['zwembad', 'waves', 'Zwembad'], ['jacuzzi', 'bath', 'Jacuzzi of hottub'], ['speeltoestel', 'tent-tree', 'Speeltoestellen', 'kids']]],
  ['Sport en winter', [], [['skiruimte', 'snowflake', 'Skiruimte met droogrek', 'sport'], ['fietsen', 'bike', 'Fietsenstalling of fietsen', 'sport'], ['laadpaal', 'plug-zap', 'Laadpaal voor de auto']]],
  ['Praktisch', [], [['parkeren', 'car', 'Parkeren bij het huis'], ['wasmachine', 'washing-machine', 'Wasmachine'], ['droger', 'wind', 'Droger'], ['strijk', 'shirt', 'Strijkijzer en -plank'], ['huisdier', 'paw-print', 'Huisdieren welkom'], ['drempelvrij', 'accessibility', 'Drempelvrij of gelijkvloers', 'ouderen'], ['trappen', 'footprints', 'Trappen in huis', 'ouderen']]],
  ['Veiligheid', [], [['rookmelder', 'bell-ring', 'Rookmelders', 'kids'], ['blusser', 'fire-extinguisher', 'Brandblusser'], ['ehbo', 'cross', 'EHBO-doos', 'kids'], ['nood', 'door-open', 'Noodnummers in huis']]],
]

// Zet de vinkjes om naar het formaat dat de template leest (content.amen).
export function toAmen(a) {
  return GROEPEN.map(([titel, ruimtes, items]) => [titel, ruimtes,
    items.filter(([k]) => a[k] && a[k].on).map(([k, icon, naam, doel]) => [icon, naam, 'ja', a[k].note || '', doel || ''])])
    .filter((g) => g[2].length)
}

export default function Faciliteiten() {
  const k = useConcept()
  const a = k.c.amenities || {}
  const zet = (key, v) => k.set('amenities', { ...a, [key]: { ...(a[key] || {}), ...v } })
  const aantal = Object.values(a).filter((x) => x && x.on).length

  return (
    <div className="stack">
      <h1>Faciliteiten</h1>
      <p className="muted">Vink aan wat er is en zet er een korte toelichting bij, zoals “voor 10 personen” of “op aanvraag, gratis”. {aantal} aangevinkt.</p>
      {GROEPEN.map(([titel, , items]) => (
        <Card key={titel} title={titel}>
          <div className="facs">
            {items.map(([key, , naam]) => (
              <div key={key} className={a[key]?.on ? 'fac on' : 'fac'}>
                <label className="check"><input type="checkbox" checked={!!a[key]?.on} onChange={(e) => zet(key, { on: e.target.checked })} /> {naam}</label>
                {a[key]?.on && <input placeholder="Toelichting (optioneel)" value={a[key].note || ''} onChange={(e) => zet(key, { note: e.target.value })} />}
              </div>
            ))}
          </div>
        </Card>
      ))}
      <SaveBar concept={k} extra={() => ({ amen: toAmen(k.c.amenities || {}) })} />
    </div>
  )
}
