import { useCallback, useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { supabase } from './supabase.js'
import { HuisContext } from './lib.jsx'
import Login from './pages/Login.jsx'
import Welkom from './pages/Welkom.jsx'
import Overzicht from './pages/Overzicht.jsx'
import Agenda from './pages/Agenda.jsx'
import Teksten from './pages/Teksten.jsx'
import Fotos from './pages/Fotos.jsx'
import Faciliteiten from './pages/Faciliteiten.jsx'
import Omgeving from './pages/Omgeving.jsx'
import Prijzen from './pages/Prijzen.jsx'
import Promotie from './pages/Promotie.jsx'
import Kanalen from './pages/Kanalen.jsx'
import Platforms from './pages/Platforms.jsx'
import Reviews from './pages/Reviews.jsx'
import Betalen from './pages/Betalen.jsx'
import Inbox from './pages/Inbox.jsx'

const NAV = [
  ['/', 'Overzicht'], ['/agenda', 'Agenda'], ['/inbox', 'Inbox gasten'], ['/teksten', 'Teksten'], ['/fotos', 'Foto’s'], ['/faciliteiten', 'Faciliteiten'],
  ['/omgeving', 'Omgeving, weer en webcam'], ['/reviews', 'Reviews'], ['/prijzen', 'Prijzen'], ['/betalen', 'Boeken en betalen'], ['/kanalen', 'Kanalen en boekingen'], ['/platforms', 'Op Booking en Airbnb'], ['/promotie', 'Promotie'],
]

export default function App() {
  const loc = useLocation()
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (loc.pathname.startsWith('/welkom/')) return <Routes><Route path="/welkom/:token" element={<Welkom />} /></Routes>
  if (session === undefined) return <p className="center">Laden…</p>
  if (!session) return <Login />
  return <Beheer session={session} />
}

function Beheer({ session }) {
  const [owner, setOwner] = useState(undefined)
  const [houses, setHouses] = useState([])
  const [houseId, setHouseId] = useState(() => localStorage.getItem('huusta-huis') || '')
  const [menu, setMenu] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  const loc = useLocation()

  const load = useCallback(async () => {
    // RLS: een eigenaar ziet alleen het eigen record; een medewerker ziet alles, dus filter op de eigen login.
    let { data: o } = await supabase.from('owners').select('id, name, email, status').eq('customer_user_id', session.user.id).maybeSingle()
    // Medewerkers van Huusta kunnen meekijken bij een eigenaar (support en testen): #/?eigenaar=<id>
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
    const staff = prof && prof.role !== 'klant'
    setIsStaff(!!staff)
    const meekijk = new URLSearchParams(loc.search).get('eigenaar') || sessionStorage.getItem('huusta-meekijk')
    if (!o && staff && meekijk) {
      ({ data: o } = await supabase.from('owners').select('id, name, email, status').eq('id', meekijk).maybeSingle())
      if (o) sessionStorage.setItem('huusta-meekijk', o.id)
    }
    setOwner(o ?? null)
    if (!o) return
    const { data: h } = await supabase.from('houses').select('*').eq('owner_id', o.id).order('created_at')
    setHouses(h || [])
  }, [session.user.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [load])
  useEffect(() => { setMenu(false) }, [loc.pathname])

  if (owner === undefined) return <p className="center">Laden…</p>
  if (!owner || !houses.length) {
    return (
      <div className="center card narrow">
        <img src="/logo-horizontal.png" alt="Huusta" className="logo" />
        <h1>Nog geen huis gekoppeld</h1>
        <p>Je bent ingelogd als <b>{session.user.email}</b>, maar er hangt nog geen huis aan je account. Neem contact op met Huusta via <a href="mailto:hallo@huusta.com">hallo@huusta.com</a>.</p>
        {isStaff && <p className="muted small">Je bent medewerker. Meekijken bij een eigenaar kan via de knop "Beheeromgeving bekijken" in het CRM.</p>}
        <button className="secondary" onClick={() => supabase.auth.signOut()}>Uitloggen</button>
      </div>
    )
  }

  const house = houses.find((h) => h.id === houseId) || houses[0]
  const setHouse = (h) => setHouses((all) => all.map((x) => (x.id === h.id ? h : x)))

  return (
    <HuisContext.Provider value={{ owner, house, setHouse, reload: load }}>
      <div className="shell">
        <aside className={menu ? 'side open' : 'side'}>
          <div className="side-top">
            <img src="/logo-horizontal-reversed.png" alt="Huusta" className="logo" />
            <button className="menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu}>{menu ? 'Sluiten' : 'Menu'}</button>
          </div>
          {houses.length > 1 && (
            <select className="house-pick" value={house.id} onChange={(e) => { setHouseId(e.target.value); localStorage.setItem('huusta-huis', e.target.value) }}>
              {houses.map((h) => <option key={h.id} value={h.id}>{h.name || 'Naamloos huis'}</option>)}
            </select>
          )}
          <nav>{NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}</nav>
          <div className="side-foot">
            <span>{owner.name || session.user.email}</span>
            <button className="link" onClick={() => { sessionStorage.removeItem('huusta-meekijk'); supabase.auth.signOut() }}>Uitloggen</button>
          </div>
        </aside>
        <main>
          {isStaff && <p className="staffbar">Je kijkt mee als medewerker van Huusta bij {owner.name || owner.email}. Wijzigingen worden echt opgeslagen.</p>}
          <Routes>
            <Route path="/" element={<Overzicht />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/teksten" element={<Teksten />} />
            <Route path="/fotos" element={<Fotos />} />
            <Route path="/faciliteiten" element={<Faciliteiten />} />
            <Route path="/omgeving" element={<Omgeving />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/prijzen" element={<Prijzen />} />
            <Route path="/betalen" element={<Betalen />} />
            <Route path="/kanalen" element={<Kanalen />} />
            <Route path="/platforms" element={<Platforms />} />
            <Route path="/promotie" element={<Promotie />} />
            <Route path="*" element={<Overzicht />} />
          </Routes>
        </main>
      </div>
    </HuisContext.Provider>
  )
}
