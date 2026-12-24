// Zomerdal in de nieuwe opzet (kit/HuisCompleet.jsx): een eigen kop met opkomende zon boven de heuvels. Foto's van eigenaren zijn
// vaak klein, daarom liggen ze hier als afdruk in plaats van schermvullend.
// VHHeuvel: de prijzen door het seizoen als heuvel, met de zon als schuifknop.
(() => {
const CSS = `
/* Kop: de zon komt één keer op boven de heuvels, het huis ligt er als afdruk bij. */
.zk{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(180deg,#9fd3ea,#fdeecb 78%);color:var(--text-1)}
.zk-bol{position:absolute;z-index:-2;left:35%;top:9%;width:clamp(110px,15vw,220px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fffbe6 0 45%,#ffe58f 72%,#ffd45c 100%);animation:zk-op 2.6s .3s cubic-bezier(.2,.6,.2,1) both}@keyframes zk-op{from{transform:translateY(62svh)}}
.zk .heuvel{position:absolute;z-index:-1;inset:auto 0 0;height:38%}.zk .heuvel svg{display:block;width:100%;height:100%}
.zk-in{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,8fr);gap:clamp(24px,3.4vw,52px);align-items:center;min-height:min(calc(100svh - 150px),780px);padding-block:20px;box-sizing:border-box}
.zk .hc-kop{margin:16px 0 0}.zk .hc-feiten{margin-top:26px!important;background:#fffdf4;border-radius:6px;padding:6px 18px!important;font-size:16px;gap:0 22px}.zk .hc-feiten li{border-color:var(--border);padding:10px 0}.zk .hc-feiten li:nth-child(-n+2){border-top:0}
.zk figure{background:#fff;padding:12px;box-shadow:0 14px 34px rgba(20,20,40,.28);transform:rotate(1.2deg);justify-self:end;animation:zk-print 1s .5s cubic-bezier(.2,.8,.2,1) both}.zk figure img{width:auto;max-width:100%;max-height:min(64svh,620px)}.zk figcaption{padding:9px 4px 0!important;color:#2d2c1d}@keyframes zk-print{from{transform:translateY(60px) rotate(5deg)}}
.zk .hc-nav{border-radius:6px}
@media(max-width:1080px) and (min-width:821px){.zk-in{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}}
@media(max-width:820px){.zk-in{grid-template-columns:minmax(0,1fr);min-height:0;padding-block:16px 24px;gap:18px}.zk figure{order:-1;padding:8px;justify-self:stretch}.zk figure img{width:100%}.zk .hc-nav{position:static;justify-self:start;order:-2;width:max-content}.zk .heuvel{height:62%}.zk-bol{left:62%;top:2%}.zk .hc-feiten{margin-top:16px!important;font-size:15.5px}}
@media(prefers-reduced-motion:reduce){.zk-bol,.zk figure{animation:none}}

.hh-rij{display:flex;flex-wrap:wrap;gap:8px 48px;align-items:end;justify-content:space-between;margin-top:clamp(24px,3vw,40px)}.hh-nu b{display:block;font:400 clamp(44px,5.2vw,76px)/1.1 var(--font-display);font-variant-numeric:tabular-nums}
.hh{position:relative;margin-top:clamp(20px,3vw,40px)}.hh svg{display:block;width:100%;height:clamp(190px,25vw,330px);overflow:visible}
.hh .zon{position:absolute;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#fffbe6;box-shadow:0 0 0 2px var(--text-1);pointer-events:none}
.hh input{position:absolute;inset:-30px 0 0;width:100%;height:calc(100% + 30px);margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.hh input:focus-visible+.zon{box-shadow:0 0 0 2px var(--text-1),0 0 0 6px #fff,0 0 0 8px var(--text-1)}
.hh-m{position:relative;height:30px;margin-top:8px;font-weight:600;font-size:16px}.hh-m span{position:absolute}
`;
const ACHTER = 'M0 190C120 120 210 96 330 128S560 210 700 150 930 40 1090 84s240 92 350 60V400H0Z', VOOR = 'M0 268c150-50 270-44 420 4s300 52 470 2 330-70 550-10V400H0Z', DICHT = 'M0 330c200-40 420-8 640 10s520-26 800-30V400H0Z';
const Heuvels = ({ k, kleur }) => <svg className={k} viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">{[ACHTER, VOOR, DICHT].map((d, i) => <path key={i} d={d} fill={kleur[i]} />)}</svg>;
// tekst = naam, kop en feiten; taal = taalkeuze.
const Kop = ({ foto, naam, tekst, taal, kleur }) => <div className="zk"><style>{CSS}</style><span className="zk-bol" aria-hidden="true" /><div className="heuvel"><Heuvels kleur={kleur || ['#a9b98a', '#8aa069', '#74895a']} /></div>
  <div className="he-w zk-in"><div>{tekst}</div><figure><img src={foto.src} alt={foto.bij || naam} fetchpriority="high" />{foto.bij && <figcaption>{foto.bij}</figcaption>}</figure>{taal}</div></div>;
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
window.VHZomerKop = Kop; window.VHHeuvel = Heuvel;
})();
