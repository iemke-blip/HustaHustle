import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { supabase } from './supabase.js'
import Login from './pages/Login.jsx'
import Leads from './pages/Leads.jsx'
import NewLead from './pages/NewLead.jsx'
import LeadDetail from './pages/LeadDetail.jsx'
import Tasks from './pages/Tasks.jsx'
import Search from './pages/Search.jsx'
import Agencies from './pages/Agencies.jsx'
import Agents from './pages/Agents.jsx'
import Mails from './pages/Mails.jsx'
import Welkom from './pages/Welkom.jsx'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const location = useLocation()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return setProfile(null)
    supabase
      .from('profiles')
      .select('id, full_name, role')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data ?? false))
  }, [session])

  // Inloglink voor medewerkers werkt ook zonder (of met een andere) sessie
  if (location.pathname.startsWith('/welkom/')) {
    return <Routes><Route path="/welkom/:token" element={<Welkom />} /></Routes>
  }

  if (session === undefined) return <p className="center">Laden…</p>
  if (!session) return <Login />
  if (profile === null) return <p className="center">Laden…</p>

  if (profile === false || profile.role === 'klant') {
    return (
      <div className="center card narrow">
        <h1>Nog geen toegang</h1>
        <p>
          Je bent ingelogd als <b>{session.user.email}</b>, maar je account heeft nog geen rol in het CRM.
          Vraag een beheerder om je toe te voegen.
        </p>
        <button onClick={() => supabase.auth.signOut()}>Uitloggen</button>
      </div>
    )
  }

  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/" className="brand"><img src="/logo-horizontal-reversed.png" alt="Huusta" /> <span>CRM</span></Link>
        <nav>
          <NavLink to="/" end>Leads</NavLink>
          <NavLink to="/zoeken">Zoeken</NavLink>
          <NavLink to="/nieuw">Lead toevoegen</NavLink>
          <NavLink to="/taken">Taken</NavLink>
          <NavLink to="/mails">Mails</NavLink>
          <NavLink to="/verhuurpartijen">Verhuurpartijen</NavLink>
          <NavLink to="/agents">Agents</NavLink>
        </nav>
        <span className="who">
          {profile.full_name} · {profile.role}
          <button className="link" onClick={() => supabase.auth.signOut()}>Uitloggen</button>
        </span>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Leads profile={profile} />} />
          <Route path="/nieuw" element={<NewLead profile={profile} />} />
          <Route path="/lead/:id" element={<LeadDetail profile={profile} />} />
          <Route path="/taken" element={<Tasks profile={profile} />} />
          <Route path="/zoeken" element={<Search profile={profile} />} />
          <Route path="/verhuurpartijen" element={<Agencies profile={profile} />} />
          <Route path="/agents" element={<Agents profile={profile} />} />
          <Route path="/mails" element={<Mails profile={profile} />} />
        </Routes>
      </main>
    </div>
  )
}
