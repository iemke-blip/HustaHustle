import { createClient } from '@supabase/supabase-js'

// Publieke sleutels: bedoeld voor de browser. Wat een eigenaar mag zien en wijzigen,
// regelt Row Level Security in de database (alleen het eigen huis).
const url = import.meta.env.VITE_SUPABASE_URL || 'https://vnkqiorzrawvhysrbkmj.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_G8lA_ooKhC1iCPU9C-BXkA_48HnR1X0'

export const supabase = createClient(url, key, { auth: { storageKey: 'huusta-beheer' } })
export const FUNCTIONS = `${url}/functions/v1`
export const PUBLIC_KEY = key

// Openbare functie zonder login (uitnodigingslink).
export async function account(body) {
  const res = await fetch(`${FUNCTIONS}/eigenaar-account`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: key }, body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Er ging iets mis.')
  return data
}

// AI-hulp: voorstellen, nooit automatisch opgeslagen.
export async function ai(tool, houseId, input) {
  const { data, error } = await supabase.functions.invoke('eigenaar-ai', { body: { tool, house_id: houseId, input } })
  if (error) {
    let msg = 'De AI-hulp gaf een fout.'
    try { msg = (await error.context.json()).error || msg } catch { /* standaardtekst */ }
    throw new Error(msg)
  }
  return data.result
}

export const photoUrl = (houseId, p) =>
  supabase.storage.from('huisfotos').getPublicUrl(`${houseId}/img/${p.key}.jpg`).data.publicUrl + `?v=${p.v || ''}`

// Channex-koppeling (Airbnb, Booking.com): koppel, sync, kanalen, status; inbox, gesprek, stuur, review_antwoord.
export async function channex(actie, houseId, extra = {}) {
  const { data, error } = await supabase.functions.invoke('channex', { body: { ...extra, actie, house_id: houseId } })
  if (error) {
    let msg = 'De koppeling met Airbnb en Booking.com gaf een fout.'
    try { msg = (await error.context.json()).error || msg } catch { /* standaardtekst */ }
    throw new Error(msg)
  }
  return data
}

// iCal-agendakoppeling (Basis): links (exportlinks per eenheid) en ophalen (importagenda's nu ophalen).
export async function ical(actie, houseId) {
  const { data, error } = await supabase.functions.invoke('ical', { body: { actie, house_id: houseId } })
  if (error) {
    let msg = 'De agendakoppeling gaf een fout.'
    try { msg = (await error.context.json()).error || msg } catch { /* standaardtekst */ }
    throw new Error(msg)
  }
  return data
}

// Boekingen via de eigen site: betaalaccount, ontvangen (overboeking binnen), annuleer.
export async function boeken(actie, houseId, extra = {}) {
  const { data, error } = await supabase.functions.invoke('boeken', { body: { ...extra, actie, house_id: houseId } })
  if (error) {
    let msg = 'Dat lukte niet. Probeer het zo nog eens.'
    try { msg = (await error.context.json()).error || msg } catch { /* standaardtekst */ }
    throw new Error(msg)
  }
  return data
}
