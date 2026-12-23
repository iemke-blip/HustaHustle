import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { Card, eur, useHuis } from '../lib.jsx'
import { iso } from '../prijs.js'

// Maandagenda met doorlopende balken: van het midden van de aankomstdag tot het midden van de
// vertrekdag, zodat een wisseldag past zonder dat boekingen elkaar raken.
const DAG = 86400000
const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']
const ms = (d) => Date.parse(d + 'T00:00:00Z')
const kort = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

export const soort = (b) => (b.source === 'blokkade' ? 'zelf' : b.source === 'channex' ? 'platform' : 'eigen')
export const via = (b) => (b.source === 'blokkade' ? 'Blokkade' : b.source === 'site' ? 'Eigen site' : b.source === 'handmatig' ? 'Zelf ingevoerd' : b.ota_name || 'Platform')
// Een gast die nog aan het betalen is houdt de dagen kort vast; na afloop telt de rij niet meer mee.
export const geldig = (b) => !b.hold_until || Date.parse(b.hold_until) > Date.now()
export const wie = (b) => (b.source === 'blokkade' ? b.notes || 'Geblokkeerd' : b.guest_name || 'Gast')

// Weken (maandag eerst) die de maand dekken; maand is 0-11.
export function weken(jaar, maand) {
  const eerste = Date.UTC(jaar, maand, 1), laatste = Date.UTC(jaar, maand + 1, 0)
  const start = eerste - ((new Date(eerste).getUTCDay() + 6) % 7) * DAG
  const uit = []
  for (let w = start; w <= laatste; w += 7 * DAG) uit.push(w)
  return uit
}

// Balken binnen één week, in procenten, elk op de eerste vrije regel.
export function balken(week, boekingen) {
  const eind = [], pct = (t) => ((t - week) / (7 * DAG)) * 100
  return boekingen
    .map((b) => ({ b, van: ms(b.arrival) + DAG / 2, tot: ms(b.departure) + DAG / 2 }))
    .filter((x) => x.van < week + 7 * DAG && x.tot > week)
    .sort((x, y) => x.van - y.van)
    .map(({ b, van, tot }) => {
      let regel = eind.findIndex((e) => e <= van)
      if (regel < 0) regel = eind.length
      eind[regel] = tot
      const l = Math.max(0, pct(van)), r = Math.min(100, pct(tot))
      return { b, regel, left: l, width: r - l, begin: van >= week, einde: tot <= week + 7 * DAG }
    })
}

// Aantal nachten in de maand waarin er iemand is (gast of jijzelf), elke nacht één keer geteld.
export function bezet(jaar, maand, boekingen) {
  const n = new Date(Date.UTC(jaar, maand + 1, 0)).getUTCDate()
  let tel = 0
  for (let d = 1; d <= n; d++) {
    const t = Date.UTC(jaar, maand, d)
    if (boekingen.some((b) => ms(b.arrival) <= t && ms(b.departure) > t)) tel++
  }
  return [tel, n]
}

export default function Agenda() {
  const { house } = useHuis()
  const nu = iso(new Date())
  const [maand, setMaand] = useState(() => [Number(nu.slice(0, 4)), Number(nu.slice(5, 7)) - 1])
  const [rows, setRows] = useState(null)
  const [units, setUnits] = useState([])
  const [open, setOpen] = useState(null)
  const [error, setError] = useState('')
  const lijst = useMemo(() => weken(...maand), [maand])

  const load = useCallback(async () => {
    setError('')
    const [b, u] = await Promise.all([
      supabase.from('bookings').select('*').eq('house_id', house.id).neq('status', 'geannuleerd')
        .lt('arrival', iso(new Date(lijst[lijst.length - 1] + 7 * DAG))).gte('departure', iso(new Date(lijst[0]))).order('arrival'),
      supabase.from('house_units').select('*').eq('house_id', house.id).order('sort'),
    ])
    if (b.error) setError(b.error.message)
    setRows((b.data || []).filter(geldig)); setUnits(u.data || [])
  }, [house.id, lijst])
  useEffect(() => { setOpen(null); load() }, [load])

  const ga = (d) => setMaand(([j, m]) => { const x = new Date(Date.UTC(j, m + d, 1)); return [x.getUTCFullYear(), x.getUTCMonth()] })
  const titel = new Date(Date.UTC(maand[0], maand[1], 15)).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const [vol, totaal] = bezet(...maand, rows || [])
  const deel = (b) => units.find((u) => u.id === b.unit_id)?.title

  return (
    <div className="stack">
      <div className="agenda-kop">
        <h1>Agenda</h1>
        <Link className="knop" to="/kanalen">Periode blokkeren</Link>
      </div>
      <Card>
        <div className="agenda-kop">
          <h2 className="agenda-maand">{titel}</h2>
          <span className="muted small">{rows ? `${vol} van ${totaal} nachten bezet` : 'Laden…'}</span>
          <div className="row">
            <button type="button" className="secondary" onClick={() => ga(-1)} aria-label="Vorige maand">←</button>
            <button type="button" className="secondary" onClick={() => setMaand([Number(nu.slice(0, 4)), Number(nu.slice(5, 7)) - 1])}>Vandaag</button>
            <button type="button" className="secondary" onClick={() => ga(1)} aria-label="Volgende maand">→</button>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="agenda">
          <div className="agenda-dagen">{DAGEN.map((d) => <span key={d}>{d}</span>)}</div>
          {lijst.map((w) => {
            const bs = balken(w, rows || [])
            const regels = Math.max(1, ...bs.map((x) => x.regel + 1))
            return (
              <div key={w} className="agenda-week" style={{ minHeight: 40 + regels * 38 }}>
                {DAGEN.map((_, i) => {
                  const d = new Date(w + i * DAG)
                  return <span key={i} className={['agenda-dag', d.getUTCMonth() !== maand[1] && 'buiten', iso(d) === nu && 'nu'].filter(Boolean).join(' ')}><b>{d.getUTCDate()}</b></span>
                })}
                {bs.map(({ b, regel, left, width, begin, einde }) => (
                  <button key={b.id} type="button" onClick={() => setOpen(b)} title={`${wie(b)}, ${via(b)}: ${kort(b.arrival)} tot ${kort(b.departure)}`}
                    className={`balk ${soort(b)}${begin ? ' begin' : ''}${einde ? ' einde' : ''}`} style={{ left: `${left}%`, width: `${width}%`, top: 34 + regel * 38 }}>
                    <b>{wie(b)}</b>{b.source !== 'blokkade' && <span> {via(b)}</span>}
                  </button>
                ))}
              </div>
            )
          })}
        </div>
        <p className="legenda small"><span className="eigen">Eigen site of zelf ingevoerd</span><span className="platform">Airbnb, Booking.com, Expedia</span><span className="zelf">Zelf in je huis of dicht</span></p>
        {open && (
          <div className="agenda-detail">
            <div><b>{wie(open)}</b> <span className="muted">{via(open)}{open.hold_until ? ' (nog niet betaald)' : ''}{deel(open) ? ` · ${deel(open)}` : ''}</span></div>
            <div>{kort(open.arrival)} tot {kort(open.departure)} · {Math.round((ms(open.departure) - ms(open.arrival)) / DAG)} nachten{open.adults ? ` · ${open.adults + (open.children || 0)} gasten` : ''}{open.amount ? ` · ${eur(open.amount)}` : ''}</div>
            {open.nummer && <Link to="/betalen">Naar de boeking</Link>}
            <button type="button" className="link" onClick={() => setOpen(null)}>Sluiten</button>
          </div>
        )}
      </Card>
    </div>
  )
}
