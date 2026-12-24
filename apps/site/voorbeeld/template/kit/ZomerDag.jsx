// Zomerdal in de opzet "huis eerst": één dag bij het huis. De lucht verkleurt van ochtend naar nacht terwijl je scrolt, de zon
// trekt over de heuvels en de foto's komen als losse afdrukken op elkaar te liggen. Foto's van eigenaren zijn vaak klein;
// een afdruk wordt daarom nooit groter getoond dan de foto zelf is.
// stappen = [{ t, p, foto: { src, bij }, licht: 0 (dageraad) | 1 (ochtend) | 2 (middag) | 3 (avond) | 4 (nacht), tussenwaarden mogen }]
// VHHeuvel: de prijzen door het seizoen als heuvel, met de zon als schuifknop.
(() => {
const CSS = `
.hd{position:relative;background:var(--he-nacht);--s:0;--l:0}
.hd-podium{position:sticky;top:0;height:100svh;min-height:600px;overflow:hidden;color:var(--text-1);isolation:isolate}
.hd-lucht,.hd-heuvel{position:absolute;inset:0}.hd-lucht{z-index:-3;will-change:opacity}
.hd-lucht.k0{background:linear-gradient(180deg,var(--he-vlak) 30%,#fbe3b0 80%)}
.hd-lucht.k1{background:linear-gradient(180deg,#bfe0ec,#fdeecb 80%);opacity:clamp(0,var(--l),1)}
.hd-lucht.k2{background:linear-gradient(180deg,#7fc3e6,#d9eef2 80%);opacity:clamp(0,calc(var(--l) - 1),1)}
.hd-lucht.k3{background:linear-gradient(180deg,#4a3b78,#9b4f74 42%,#ee9a58 82%);opacity:clamp(0,calc(var(--l) - 2),1)}
.hd-lucht.k4{background:radial-gradient(circle at 12% 18%,#fff 0 1.4px,transparent 2px),radial-gradient(circle at 31% 9%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 44% 26%,#fff 0 1.2px,transparent 1.8px),radial-gradient(circle at 63% 7%,#fff 0 1.4px,transparent 2px),radial-gradient(circle at 78% 15%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 91% 31%,#fff 0 1.3px,transparent 1.9px),radial-gradient(circle at 6% 44%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 24% 38%,#fff 0 .9px,transparent 1.5px),linear-gradient(180deg,var(--he-nacht) 40%,color-mix(in srgb,var(--he-nacht) 72%,#5a6aa8));opacity:clamp(0,calc(var(--l) - 3),1)}
.hd-bol{position:absolute;z-index:-2;left:0;top:0;width:clamp(120px,15vw,230px);aspect-ratio:1;border-radius:50%;will-change:transform}
.hd-zon{--u:calc(var(--l)/3.2);--v:calc(2*var(--u) - 1);background:radial-gradient(circle,#fffbe6 0 45%,#ffe58f 72%,#ffd45c 100%);transform:translate(calc(6vw + var(--u)*74vw),calc(8svh + var(--v)*var(--v)*56svh))}
.hd-maan{width:clamp(64px,7vw,104px);background:#f4efd9;transform:translate(46vw,calc(10svh + (4 - var(--l))*110svh))}
.hd-heuvel{z-index:-1;top:auto;height:34svh}.hd-heuvel svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.hd-heuvel .av{opacity:clamp(0,calc(var(--l) - 2),1)}.hd-heuvel .na{opacity:clamp(0,calc(var(--l) - 3),1)}
.hd .he-nav{opacity:clamp(0,calc(1 - var(--s)*2.6),1)}
.hd-tekst{position:absolute;z-index:3;left:max(clamp(20px,4vw,40px),calc(50vw - 600px));width:min(33vw,450px);top:50%;transform:translateY(calc(-50% + 26px));opacity:0;transition:opacity .3s,transform .6s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.hd-tekst.aan{opacity:1;transform:translateY(-50%);pointer-events:auto}.hd-tekst.licht{color:#fff}
.hd-tekst h1{line-height:.94;letter-spacing:-.025em}.hd-tekst h1 span{display:block;white-space:nowrap}
.hd-tekst h2{font-size:clamp(36px,4.3vw,64px);text-wrap:balance}.hd-tekst p{margin-top:20px;font-size:clamp(18px,1.55vw,23px);line-height:1.45}.hd-tekst.los p{font-size:clamp(20px,1.8vw,27px);margin-top:0}.hd-tekst.lang p{font-size:19px}
.hd-tekst .he-punten{margin-top:26px}
.hd-print{position:absolute;z-index:2;right:max(clamp(20px,4vw,40px),calc(50vw - 620px));top:0;width:min(54vw,726px);height:100%;margin:0;display:grid;place-content:center;justify-items:center;transform:translateY(calc(clamp(0,(var(--i) - var(--s))*2.1,1)*110svh)) rotate(var(--r));will-change:transform;pointer-events:none}
.hd-print div{background:#fff;padding:10px;box-shadow:0 14px 34px rgba(20,20,40,.28)}.hd-print img{display:block;width:auto;height:auto;max-width:100%;max-height:min(66svh,700px)}
.hd-print figcaption{padding:10px 4px 2px!important;font-size:16px;color:#2d2c1d;line-height:1.35}
.hd-hint{position:absolute;z-index:4;left:50%;bottom:20px;transform:translateX(-50%);padding:9px 16px;background:var(--he-nacht);color:#fff;font-size:15px;border-radius:6px;opacity:clamp(0,calc(1 - var(--s)*5),1)}
@media(max-width:820px){.hd-print{left:16px;right:16px;width:auto;height:auto;top:64px;height:44svh;place-content:center}.hd-print div{padding:7px}.hd-print img{max-height:calc(44svh - 58px)}.hd-print figcaption{font-size:15px;padding-top:7px!important}
.hd-tekst{left:20px;right:20px;width:auto;top:calc(64px + 46svh);transform:translateY(18px)}.hd-tekst.aan{transform:none}.hd-tekst h2{font-size:clamp(30px,8.6vw,40px)}.hd-tekst p{font-size:18px;margin-top:10px;line-height:1.4}.hd-tekst.los p{font-size:20px}.hd-tekst.lang p{font-size:16.5px}.hd-tekst .he-punten{margin-top:12px}.hd-tekst .he-kop{margin-top:10px;font-size:19px}.hd-hint{display:none}.hd-heuvel{height:24svh}.hd-zon{transform:translate(calc(4vw + var(--u)*66vw),calc(2svh + var(--v)*var(--v)*102svh))}}
@media(max-width:820px) and (max-height:740px){.hd-podium{min-height:520px}.hd-print{height:38svh}.hd-print img{max-height:calc(38svh - 54px)}.hd-tekst{top:calc(64px + 39svh)}.hd-tekst .he-punten{margin-top:8px;font-size:15px}.hd-tekst .he-punten li{padding:4px 0}.hd-tekst .he-kop{font-size:17px;margin-top:6px}.hd-tekst p{font-size:17px}}
.hd-stil{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:24px clamp(24px,5vw,80px);align-items:center;padding-block:clamp(40px,6vw,80px)}.hd-stil h1{display:block;font-size:clamp(44px,6.4vw,88px)!important;line-height:1}.hd-stil h1 span{display:block}.hd-stil p{margin-top:18px}@media(max-width:820px){.hd-stil{grid-template-columns:minmax(0,1fr)}}

.hh-rij{display:flex;flex-wrap:wrap;gap:8px 48px;align-items:end;justify-content:space-between;margin-top:clamp(24px,3vw,40px)}.hh-nu b{display:block;font:400 clamp(44px,5.2vw,76px)/1.1 var(--font-display);font-variant-numeric:tabular-nums}
.hh{position:relative;margin-top:clamp(20px,3vw,40px)}.hh svg{display:block;width:100%;height:clamp(190px,25vw,330px);overflow:visible}
.hh .zon{position:absolute;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#fffbe6;box-shadow:0 0 0 2px var(--text-1);pointer-events:none}
.hh input{position:absolute;inset:-30px 0 0;width:100%;height:calc(100% + 30px);margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.hh input:focus-visible+.zon{box-shadow:0 0 0 2px var(--text-1),0 0 0 6px #fff,0 0 0 8px var(--text-1)}
.hh-m{position:relative;height:30px;margin-top:8px;font-weight:600;font-size:16px}.hh-m span{position:absolute}
`;
const rustig = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ACHTER = 'M0 190C120 120 210 96 330 128S560 210 700 150 930 40 1090 84s240 92 350 60V400H0Z', VOOR = 'M0 268c150-50 270-44 420 4s300 52 470 2 330-70 550-10V400H0Z', DICHT = 'M0 330c200-40 420-8 640 10s520-26 800-30V400H0Z';
const Heuvels = ({ k, kleur }) => <svg className={k} viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">{[ACHTER, VOOR, DICHT].map((d, i) => <path key={i} d={d} fill={kleur[i]} />)}</svg>;
const SCHEEF = ['1.4deg', '-1.6deg', '1deg', '-.8deg', '1.8deg', '-1.2deg'];
function Dag({ stappen, naam, kop, punten, nav, hint, eigenNacht }) {
  const w = naam.split(/\s+/), langste = Math.max(...w.map(x => x.length), 5), maat = 'min(' + (58 / langste).toFixed(2) + 'vw,' + Math.round(860 / langste) + 'px, 128px)', mob = 'min(' + (158 / Math.max(naam.length, 9)).toFixed(2) + 'vw, 64px)';
  const mobiel = innerWidth <= 820, regels = mobiel || w.length > 3 ? [naam] : w;
  const kopje = <><h1 style={{ fontSize: mobiel ? mob : w.length > 3 ? 'clamp(40px,4.6vw,72px)' : maat }}>{regels.map(x => <span key={x} style={w.length > 3 ? { whiteSpace: 'normal' } : null}>{x}</span>)}</h1><p className="he-kop">{kop}</p>{punten.length > 0 && <ul className="he-punten">{punten.map(x => <li key={x}>{x}</li>)}</ul>}</>;
  if (rustig()) return <header><style>{CSS}</style><div style={{ position: 'relative', height: 78, background: 'var(--he-vlak)' }}>{nav}</div>{stappen.map((s, i) => <div key={i} style={{ background: i ? '#fff' : 'var(--he-vlak)' }}><div className="he-w hd-stil"><div>{i ? <><h2>{s.t}</h2><p>{s.p}</p></> : kopje}</div>{s.foto && <figure><img src={s.foto.src} alt={s.foto.bij} loading={i ? 'lazy' : 'eager'} />{s.foto.bij && <figcaption>{s.foto.bij}</figcaption>}</figure>}</div></div>)}</header>;
  return <header className="hd" data-scene="vast" data-licht={stappen.map(s => s.licht).join(',')} style={{ height: (stappen.length * 95 + 60) + 'svh' }}>
    <style>{CSS}</style>
    <div className="hd-podium">
      {[0, 1, 2, 3, 4].map(k => <span key={k} className={'hd-lucht k' + k} />)}
      <span className="hd-bol hd-zon" /><span className="hd-bol hd-maan" />
      <div className="hd-heuvel"><Heuvels kleur={['#a9b98a', '#7f9560', '#5d7345']} /><Heuvels k="av" kleur={['#94547a', '#6b3d68', '#472c55']} /><Heuvels k="na" kleur={['#3a4470', '#262e54', 'var(--he-nacht)']} /></div>
      {nav}
      {stappen.map((s, i) => <div key={i} data-stap={i} className={'hd-tekst' + (i ? '' : ' aan') + (s.licht >= 2.7 ? ' licht' : '') + (String(s.p || '').length > 230 ? ' lang' : '') + (i && !s.t ? ' los' : '')}>{i ? <>{s.t && <h2>{s.t}</h2>}{s.p && <p>{s.p}</p>}</> : kopje}</div>)}
      {stappen.map((s, i) => s.foto && <figure key={i} className="hd-print" style={{ '--i': i, '--r': SCHEEF[i % SCHEEF.length] }}><div><img src={s.foto.src} alt={s.foto.bij || naam} fetchpriority={i ? undefined : 'high'} loading={i > 1 ? 'lazy' : 'eager'} decoding={i ? 'async' : undefined} />{s.foto.bij && i > 0 && <figcaption>{s.foto.bij}</figcaption>}</div></figure>)}
      <span className="hd-hint" aria-hidden="true">{hint}</span>
    </div>
  </header>;
}
// Bijwerken tijdens het scrollen: --s = welke stap, --l = hoe laat het is. Aangeroepen door useScenes in HuisEerst.jsx.
function dagZet(el, p) {
  const L = el.dataset.licht.split(',').map(Number), n = L.length, s = Math.min(n - 1, p * (n - .65)), i = Math.min(n - 2, Math.floor(s)), f = n < 2 ? 0 : Math.max(0, Math.min(1, (s - i - .45) / .5));
  el.style.setProperty('--s', s.toFixed(3)); el.style.setProperty('--l', (n < 2 ? L[0] : L[i] + (L[i + 1] - L[i]) * f).toFixed(3));
  const nu = Math.min(n - 1, Math.floor(s + (innerWidth <= 820 ? .06 : .3)));
  if (el._stap !== nu) { el._stap = nu; el.querySelectorAll('[data-stap]').forEach(x => x.classList.toggle('aan', Number(x.dataset.stap) === nu)); }
}
const WH = { nl: { schuif: 'Schuif door het seizoen', nacht: 'per nacht', tot: 'tot' }, en: { schuif: 'Slide through the season', nacht: 'per night', tot: 'to' }, de: { schuif: 'Durch die Saison schieben', nacht: 'pro Nacht', tot: 'bis' } };
function Heuvel({ seizoenen, lang }) {
  const X = WH[lang] || WH.nl, loc = lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', dag = (d, o) => new Date(d + 'T12:00').toLocaleDateString(loc, o || { day: 'numeric', month: 'long' });
  const N = seizoenen.length, max = Math.max(...seizoenen.map(s => Number(s.price))), top = seizoenen.findIndex(s => Number(s.price) === max), [i, setI] = React.useState(top), S = seizoenen[i];
  const x = k => (k + .5) / N * 1000, y = k => 300 - Number(seizoenen[k].price) / max * 270; // vanaf nul, zodat de hoogte eerlijk is
  let d = 'M0 ' + y(0) + 'L' + x(0) + ' ' + y(0); for (let k = 1; k < N; k++) { const h = (x(k - 1) + x(k)) / 2; d += 'C' + [h, y(k - 1), h, y(k), x(k), y(k)].map(v => v.toFixed(1)).join(' '); } d += 'L1000 ' + y(N - 1) + 'V300H0Z';
  const M = []; seizoenen.forEach((s, k) => { const m = s.from.slice(0, 7), vorig = M[M.length - 1]; if (!vorig || vorig.m !== m) { if (vorig && k - vorig.k < N * .08) return; M.push({ m, k }); } });
  const mobiel = innerWidth < 700;
  return <><div className="hh-rij"><div className="hh-nu" aria-live="polite">{dag(S.from)} {X.tot} {dag(S.to)}<b>{'€ ' + Math.round(S.price).toLocaleString('nl-NL')}</b>{X.nacht}</div><span style={{ fontWeight: 600 }} id="hh-uitleg">{X.schuif}</span></div>
    <div className="hh"><svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d={d} fill="var(--he-nacht)" /></svg>
      <input type="range" min="0" max={N - 1} value={i} onChange={e => setI(Number(e.target.value))} aria-labelledby="hh-uitleg" aria-valuetext={dag(S.from) + ' ' + X.tot + ' ' + dag(S.to) + ', € ' + Math.round(S.price) + ' ' + X.nacht} />
      <span className="zon" style={{ left: x(i) / 10 + '%', top: y(i) / 3 + '%' }} /></div>
    <div className="hh-m" aria-hidden="true">{M.filter((_, k) => !mobiel || M.length < 6 || k % 2 === 0).map(q => <span key={q.m} style={{ left: q.k / N * 100 + '%' }}>{dag(q.m + '-15', { month: mobiel ? 'short' : 'long' })}</span>)}</div></>;
}
window.VHZomerDag = Dag; window.VHZomerDagZet = dagZet; window.VHHeuvel = Heuvel;
})();
