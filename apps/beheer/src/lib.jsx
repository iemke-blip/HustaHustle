import { createContext, useContext, useEffect, useState } from 'react'
import { ai, supabase } from './supabase.js'

export const HuisContext = createContext(null)
export const useHuis = () => useContext(HuisContext)

// Werkversie van houses.content (en evt. andere velden) met één Opslaan-knop per scherm.
// Opslaan schrijft alleen de gewijzigde sleutels over de laatste stand uit de database heen,
// zodat twee schermen elkaars werk niet wissen.
export function useConcept(pickFields = []) {
  const { house, setHouse } = useHuis()
  const [c, setC] = useState(() => house.content || {})
  const [velden, setVelden] = useState(() => Object.fromEntries(pickFields.map((k) => [k, house[k]])))
  const [dirty, setDirty] = useState(new Set())
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { setC(house.content || {}); setVelden(Object.fromEntries(pickFields.map((k) => [k, house[k]]))); setDirty(new Set()) }, [house.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => { setC((x) => ({ ...x, [k]: v })); setDirty((d) => new Set(d).add(k)); setStatus('') }
  const setVeld = (k, v) => { setVelden((x) => ({ ...x, [k]: v })); setDirty((d) => new Set(d).add('@' + k)); setStatus('') }

  async function save(extra = {}) {
    setStatus('Opslaan…'); setError('')
    const { data: vers, error: e1 } = await supabase.from('houses').select('content').eq('id', house.id).single()
    if (e1) { setError(e1.message); setStatus(''); return false }
    const content = { ...(vers.content || {}) }
    for (const k of dirty) if (!k.startsWith('@')) content[k] = c[k]
    Object.assign(content, extra)
    const patch = { content, updated_at: new Date().toISOString() }
    for (const k of dirty) if (k.startsWith('@')) patch[k.slice(1)] = velden[k.slice(1)]
    const { data, error } = await supabase.from('houses').update(patch).eq('id', house.id).select('*').single()
    if (error) { setError(error.message); setStatus(''); return false }
    setHouse(data); setC(data.content || {}); setDirty(new Set()); setStatus('Opgeslagen')
    return true
  }
  return { c, set, velden, setVeld, save, dirty: dirty.size > 0, status, error }
}

export function SaveBar({ concept, extra }) {
  return (
    <div className={concept.dirty ? 'savebar dirty' : 'savebar'}>
      {concept.error && <span className="error">{concept.error}</span>}
      <span className="muted">{concept.dirty ? 'Niet opgeslagen wijzigingen' : concept.status || 'Alles is opgeslagen'}</span>
      <button onClick={() => concept.save(extra ? extra() : {})} disabled={!concept.dirty}>Opslaan</button>
    </div>
  )
}

export function Card({ title, intro, children, action }) {
  return (
    <section className="card">
      {(title || action) && <div className="card-head"><h2>{title}</h2>{action}</div>}
      {intro && <p className="muted">{intro}</p>}
      {children}
    </section>
  )
}

// Knop die een AI-voorstel ophaalt en toont; de eigenaar kiest zelf of hij het overneemt.
export function AiKnop({ tool, input, label, onResult, disabled }) {
  const { house } = useHuis()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function go() {
    setBusy(true); setError('')
    try { onResult(await ai(tool, house.id, typeof input === 'function' ? input() : input)) } catch (e) { setError(e.message) }
    setBusy(false)
  }
  return (
    <span className="ai">
      <button type="button" className="ai-btn" onClick={go} disabled={busy || disabled}>{busy ? 'Even denken…' : `✦ ${label}`}</button>
      {error && <span className="error small">{error}</span>}
    </span>
  )
}

// Eenvoudige lijst met rijen van velden, bijv. plekken, webcams of aanbiedingen.
export function Rijen({ rows, onChange, fields, nieuw, leeg }) {
  const upd = (i, k, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  const del = (i) => onChange(rows.filter((_, j) => j !== i))
  const move = (i, d) => { const r = [...rows]; const [x] = r.splice(i, 1); r.splice(i + d, 0, x); onChange(r) }
  return (
    <div className="rijen">
      {rows.length === 0 && <p className="muted small">{leeg || 'Nog niets toegevoegd.'}</p>}
      {rows.map((r, i) => (
        <div key={i} className="rij">
          {fields.map(([k, label, type, opts]) => (
            <label key={k} className={type === 'wide' ? 'wide' : type === 'check' ? 'check' : ''}>
              {type === 'check' ? (<><input type="checkbox" checked={!!r[k]} onChange={(e) => upd(i, k, e.target.checked)} /> {label}</>) : (<>
                {label}
                {type === 'select'
                  ? <select value={r[k] ?? ''} onChange={(e) => upd(i, k, e.target.value)}>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</select>
                  : <input type={type === 'wide' || !type ? 'text' : type} value={r[k] ?? ''} onChange={(e) => upd(i, k, type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)} />}
              </>)}
            </label>
          ))}
          <div className="rij-acties">
            {i > 0 && <button type="button" className="link" onClick={() => move(i, -1)} title="Omhoog">↑</button>}
            <button type="button" className="link danger" onClick={() => del(i)}>Verwijder</button>
          </div>
        </div>
      ))}
      <button type="button" className="secondary" onClick={() => onChange([...rows, { ...nieuw }])}>+ Toevoegen</button>
    </div>
  )
}

export const lines = (s) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean)
export const eur = (n) => (n === '' || n == null || isNaN(n) ? '–' : '€ ' + Math.round(Number(n)).toLocaleString('nl-NL'))
