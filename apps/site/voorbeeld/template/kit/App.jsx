(() => {
const { VHHome, VHBooking, VHBoekstatus, VHOmgeving, VHGastenmap, VHGastomgeving, VHUnit, VHPrivacy } = window;
const TEMPLATES = [['alpenlicht', 'Alpenlicht'], ['hutte', 'Hütte'], ['raster', 'Raster'], ['zomerdal', 'Zomerdal'], ['boutique', 'Boutique'], ['spinnaker', 'Spinnaker'], ['longboard', 'Longboard']];
const SCREENS = [['home', 'Home'], ['appartement', 'Appartement'], ['boeken', 'Boeken'], ['omgeving', 'Omgeving'], ['gastenmap', 'Gastenmap'], ['gastomgeving', 'Gastomgeving']];
const LIGHT_SCREENS = ['boeken', 'gastenmap', 'gastomgeving', 'boekstatus'];
const KEY = window.vhS('storageKey', 'vh-trattenbach-demo');
const BAR = window.vhS('bar', true);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
// Rechtstreekse link naar de privacypagina: <site>/privacy of #privacy.
const NAAR_PRIVACY = location.hash === '#privacy' || /\/privacy\/?$/.test(location.pathname);
// Link uit de mail of terug van de betaalpagina: <site>/#boeking=<geheime code>.
const boekToken = () => (/^#boeking=([0-9a-f]{40})$/.exec(location.hash) || [])[1] || '';
function Seg({ label, opts, v, set }) {
  return <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ opacity: .7 }}>{label}</span>
    <select value={v} onChange={e => set(e.target.value)} style={{ height: 30, background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: 6, font: '500 13px system-ui', padding: '0 6px' }}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
}
function App() {
  const [s, setS] = React.useState({ tpl: 'alpenlicht', screen: 'home', device: window.innerWidth < 700 ? 'mobile' : 'desktop', season: 'winter', ...load(), ...(NAAR_PRIVACY ? { screen: 'privacy' } : boekToken() ? { screen: 'boekstatus' } : {}) });
  if (s.screen === 'boekstatus' && !boekToken()) s.screen = 'home'; // onthouden scherm zonder code
  React.useEffect(() => { const f = () => { if (boekToken()) { set('screen')('boekstatus'); window.scrollTo(0, 0); } }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const vastTpl = window.vhS('tpl', null); // kan wisselen als de eigenaar een andere sfeer kiest (kit/MaakEigen.jsx)
  if (vastTpl) s.tpl = vastTpl;
  if (window.vhS('season', null)) s.season = window.vhS('season', null);
  if (!BAR) s.device = window.innerWidth < 700 ? 'mobile' : 'desktop';
  if (!s.lang) s.lang = window.VH_I18N.pickLang();
  window.VH_I18N.setLang(s.lang);
  window.VH_TPL = s.tpl; // blokken zonder props kijken hier welke template het is
  const set = k => v => setS(o => ({ ...o, [k]: v }));
  React.useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }, [s]);
  const [, opnieuw] = React.useState(0);
  React.useEffect(() => { const f = () => opnieuw(n => n + 1); window.addEventListener('vh-keuze', f); return () => window.removeEventListener('vh-keuze', f); }, []);
  const house = window.vhHouse();
  const [unit, setUnit] = React.useState(window.vhS('unit', 'Boven groot'));
  window.VH_UNIT = unit; // de kalender toont de bezette dagen van deze eenheid
  let theme = s.tpl;
  if (theme === 'hutte' && LIGHT_SCREENS.includes(s.screen)) theme = 'hutte-licht';
  if (theme === 'zomerdal' && s.season === 'winter') theme = 'zomerdal-winter';
  const m = s.device === 'mobile';
  const [vw, setVw] = React.useState(window.innerWidth);
  React.useEffect(() => { const f = () => setVw(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const n = !m && vw < 1100;
  const scroller = React.useRef(null);
  // 'home#reviews' = scherm home, blok reviews. Zonder # naar de bovenkant.
  const onNav = doel => {
    const [sc, id] = doel.split('#');
    if (boekToken()) history.replaceState(null, '', location.pathname + location.search);
    set('screen')(sc);
    if (!id) { if (scroller.current) scroller.current.scrollTop = 0; window.scrollTo(0, 0); return; }
    const rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ga = keer => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: rustig || sc !== s.screen ? 'auto' : 'smooth', block: 'start' }); else if (keer < 20) setTimeout(() => ga(keer + 1), 50); };
    setTimeout(() => ga(0), 0);
  };
  const props = { m, n, house, lang: s.lang, setLang: set('lang'), onNav, empty: false, few: false, unit, setUnit, tpl: s.tpl };
  const Locked = () => <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--surface-page)' }}><div style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 16, padding: 32, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)', color: 'var(--text-1)' }}><h2 style={{ fontSize: 28 }}>Dit is een voorbeeld</h2><p style={{ fontSize: 17, color: 'var(--text-2)' }}>Op deze demo kun je nog niet boeken. De echte site gaat pas open als de vergunning en het registratienummer rond zijn.</p><div><button onClick={() => onNav('home')} style={{ minHeight: 44, padding: '0 20px', borderRadius: 'var(--radius-btn)', border: 0, background: 'var(--accent)', color: 'var(--on-accent)', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>Terug naar het huis</button></div></div></div>;
  const he = window.vhS('he', null); // nieuwe opzet "huis eerst" (kit/HuisCompleet.jsx)
  const Screen = { home: he ? window.VHHuisCompleet : VHHome, appartement: VHUnit, boeken: VHBooking, omgeving: VHOmgeving, gastenmap: VHGastenmap, gastomgeving: VHGastomgeving, privacy: VHPrivacy, boekstatus: VHBoekstatus }[s.screen] || VHHome;
  const MK = window.VH_MAAK; // "Maak hem van jou": in "huis eerst" zet kit/HuisCompleet.jsx het paneel zelf neer
  const page = <div data-template={theme} style={{ minHeight: '100%', ...(he ? window.vhS('heStijl', {}) : MK ? window.VH_KLEURSTIJL(MK.keuze.kleur, theme) : null) }}><Screen {...props} /></div>;
  const narrowPhone = vw < 430 || !BAR;
  return <div style={{ minHeight: '100vh', background: m && !narrowPhone ? '#d9d9d6' : 'transparent' }}>
    {BAR && <div style={{ position: 'sticky', top: 0, zIndex: 100, background: '#161616', color: '#fff', font: '500 13px system-ui' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', padding: '8px 14px' }}>
        <strong style={{ marginRight: 4 }}>Trattenbach 21</strong>
        <Seg label="Template" opts={TEMPLATES} v={s.tpl} set={set('tpl')} />
        <Seg label="Scherm" opts={SCREENS} v={s.screen} set={onNav} />
        {!narrowPhone && <Seg label="Apparaat" opts={[['desktop', 'Desktop'], ['mobile', 'Mobiel 390']]} v={s.device} set={set('device')} />}
        {s.tpl === 'zomerdal' && <Seg label="Seizoen" opts={[['zomer', 'Zomer'], ['winter', 'Winter']]} v={s.season} set={set('season')} />}
      </div>
    </div>}
    {MK && !he && <window.VHMaakEigen naam={house.name.replace(/\s*\([^)]*\)/g, '').trim()} fotos={MK.fotos} vergelijk={MK.vergelijk} oud hoog={m && house.from > 0 && s.screen === 'home'} naarHuis={() => s.screen !== 'home' && set('screen')('home')} />}
    {m && !narrowPhone ? <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0 40px' }}>
      <div ref={scroller} style={{ width: 390, height: 844, overflow: 'auto', borderRadius: 36, boxShadow: '0 0 0 10px #111, 0 30px 60px rgba(0,0,0,.3)', background: '#fff' }}>{page}</div>
    </div> : page}
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
})();
