(() => {
const { VHHome, VHBooking, VHOmgeving, VHGastenmap, VHGastomgeving } = window;
const TEMPLATES = [['alpenlicht', 'Alpenlicht'], ['hutte', 'Hütte'], ['raster', 'Raster'], ['zomerdal', 'Zomerdal'], ['boutique', 'Boutique'], ['spinnaker', 'Spinnaker'], ['longboard', 'Longboard']];
const SCREENS = [['home', 'Home'], ['boeken', 'Boeken'], ['omgeving', 'Omgeving'], ['gastenmap', 'Gastenmap'], ['gastomgeving', 'Gastomgeving']];
const LIGHT_SCREENS = ['boeken', 'gastenmap', 'gastomgeving'];
const KEY = 'vh-gastenwebsite-kit';

function Seg({ label, opts, v, set }) {
  return <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ opacity: .6 }}>{label}</span>
    <select value={v} onChange={e => set(e.target.value)} style={{ height: 30, background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: 6, font: '500 13px system-ui', padding: '0 6px' }}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
}
function App() {
  const fixed = window.VH_DEFAULT_TEMPLATE;
  const saved = fixed ? {} : JSON.parse(localStorage.getItem(KEY) || '{}');
  const [s, setS] = React.useState({ tpl: fixed || 'alpenlicht', screen: 'home', device: 'desktop', accent: '0', data: 'normaal', house: 'almenruh', season: 'zomer', lang: 'nl', ...saved, ...(fixed ? { tpl: fixed } : {}) });
  const set = k => v => setS(o => ({ ...o, [k]: v }));
  React.useEffect(() => { if (!fixed) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  const house = window.VH_DATA.houses[s.house];
  const [unit, setUnit] = React.useState(null);
  const u = house.units ? (unit && house.units.includes(unit) ? unit : house.units[0]) : null;
  let theme = s.tpl;
  if (theme === 'hutte' && LIGHT_SCREENS.includes(s.screen)) theme = 'hutte-licht';
  if (theme === 'zomerdal' && s.season === 'winter') theme = 'zomerdal-winter';
  const accentStyle = s.accent === '0' ? {} : { '--accent': 'var(--accent-alt-' + s.accent + ')', '--on-accent': 'var(--on-accent-alt)', '--accent-text': theme === 'hutte' ? 'var(--accent-alt-' + s.accent + ')' : (theme === 'hutte-licht' || theme === 'longboard' ? 'var(--text-1)' : 'var(--accent-alt-' + s.accent + ')'), '--accent-soft': 'color-mix(in oklab, var(--accent-alt-' + s.accent + ') 16%, var(--surface-card))' };
  const m = s.device === 'mobile';
  const [vw, setVw] = React.useState(window.innerWidth);
  React.useEffect(() => { const f = () => setVw(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const n = !m && vw < 1100;
  const scroller = React.useRef(null);
  const onNav = sc => { set('screen')(sc); if (scroller.current) scroller.current.scrollTop = 0; window.scrollTo(0, 0); };
  const props = { m, n, house, lang: s.lang, setLang: set('lang'), onNav, empty: s.data === 'leeg', few: s.data === 'leeg', unit: u, setUnit };
  const Screen = { home: VHHome, boeken: VHBooking, omgeving: VHOmgeving, gastenmap: VHGastenmap, gastomgeving: VHGastomgeving }[s.screen];
  const page = <div data-template={theme} style={{ ...accentStyle, minHeight: '100%' }}><Screen {...props} /></div>;
  return <div style={{ minHeight: '100vh', background: m ? '#d9d9d6' : 'transparent' }}>
    <div style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', padding: '8px 14px', background: '#161616', color: '#fff', font: '500 13px system-ui' }}>
      <strong style={{ marginRight: 4 }}>Gastenwebsite</strong>
      <Seg label="Template" opts={TEMPLATES} v={s.tpl} set={set('tpl')} />
      <Seg label="Scherm" opts={SCREENS} v={s.screen} set={onNav} />
      <Seg label="Apparaat" opts={[['desktop', 'Desktop 1280'], ['mobile', 'Mobiel 390']]} v={s.device} set={set('device')} />
      <Seg label="Accent" opts={[['0', 'Standaard'], ['1', 'Alt 1'], ['2', 'Alt 2'], ['3', 'Alt 3'], ['4', 'Alt 4']]} v={s.accent} set={set('accent')} />
      <Seg label="Huis" opts={[['almenruh', 'Chalet Almenruh'], ['trattenbach', 'Trattenbach 21 (3 app.)']]} v={s.house} set={set('house')} />
      <Seg label="Data" opts={[['normaal', 'Normaal'], ['leeg', 'Lege staten']]} v={s.data} set={set('data')} />
      {s.tpl === 'zomerdal' && <Seg label="Seizoen" opts={[['zomer', 'Zomer'], ['winter', 'Winter']]} v={s.season} set={set('season')} />}
    </div>
    {m ? <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0 40px' }}>
      <div ref={scroller} style={{ width: 390, height: 844, overflow: 'auto', borderRadius: 36, boxShadow: '0 0 0 10px #111, 0 30px 60px rgba(0,0,0,.3)', background: '#fff' }}>{page}</div>
    </div> : page}
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
})();
