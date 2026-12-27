// Koppen voor vier stijlen in de nieuwe opzet (kit/HuisCompleet.jsx), elk met een eigen beeld (Iemke, 27 dec 2026: "gewoon alle 6 hebben").
// Alpenlicht: bergkammen schuiven voor de foto. Hütte: in de houten wand gaat het licht aan. Spinnaker: de foto staat als een zeil in de
// wind en seinvlaggen spellen de naam van het huis. Longboard: een boog van gekleurde banen om de foto.
// De naam staat nooit op de foto, en alle beweging speelt één keer terwijl naam, feiten en prijs al te lezen zijn.
(() => {
const CSS = `
.hc.alpenlicht,.hc.hutte,.hc.spinnaker,.hc.longboard{background:var(--surface-page)}
.hc:is(.alpenlicht,.hutte,.spinnaker,.longboard) :is(h1,h2,h3,.hc-cijfers b,.he-pr li b,.he-groot,.he-voet .naam,.hc-mee .n,.hc-maand strong,.hc-dagen li:first-child b){font-weight:var(--display-weight)!important;letter-spacing:var(--display-tracking)}
.kk{position:relative;min-height:min(calc(100svh - 150px),780px);box-sizing:border-box;overflow:hidden;isolation:isolate}.kk img{display:block;width:100%;height:100%;object-fit:cover}
.hc .kk h1{font-size:var(--d);margin:10px 0 0;line-height:.98;text-wrap:balance}.kk .hc-kop{margin:18px 0 0}.kk .hc-feiten{margin-top:26px!important}.kk .hc-feiten li{border-color:color-mix(in srgb,currentColor 32%,transparent)}.kk .hc-nav{border-radius:var(--radius-btn)}
.kk .tekst{position:relative;display:flex;flex-direction:column;justify-content:center}

.ka{display:flex;flex-direction:column;background:var(--he-zacht)}.ka .beeld{position:relative;flex:1 1 auto;min-height:clamp(260px,44svh,460px)}.ka .beeld img{position:absolute;inset:0}
.ka .kam{position:absolute;inset:auto 0 -1px;width:100%;height:clamp(80px,15vw,190px)}.ka .kam path{animation:ka-op 1.8s cubic-bezier(.2,.7,.2,1) both}.ka .kam path:nth-child(2){animation-delay:.15s}.ka .kam path:nth-child(3){animation-delay:.3s}@keyframes ka-op{from{transform:translateY(60%)}}
.ka .onder{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:20px clamp(32px,6vw,96px);padding-block:6px 30px;align-items:end}.ka .hc-feiten{margin-top:18px!important}.ka .hc-kop{margin:0}

.hc.alpenlicht .hc-weer,.hc.alpenlicht .he-voet{padding-top:clamp(110px,12vw,170px);clip-path:polygon(0 52px,7% 18px,12% 40px,21% 0,29% 46px,35% 28px,44% 62px,55% 24px,62% 50px,72% 6px,80% 44px,87% 26px,94% 56px,100% 34px,100% 100%,0 100%)}

.kh{display:grid;grid-template-columns:minmax(0,58fr) minmax(0,42fr);gap:clamp(28px,4vw,64px);align-items:center;padding:clamp(24px,3vw,44px) clamp(20px,3vw,48px);color:#fff}
.kh,.hc.hutte .hc-fotos,.hc.hutte .he-voet{background:repeating-linear-gradient(180deg,transparent 0 58px,#00000059 58px 60px,#ffffff0d 60px 61px),var(--he-nacht)}
.kh .raam{position:relative;min-height:min(66svh,560px);align-self:center;border:14px solid color-mix(in srgb,var(--he-nacht) 74%,var(--he-vlak));border-radius:6px;box-sizing:border-box;animation:kh-gloed 2.4s .4s ease-out both;box-shadow:0 0 110px 12px color-mix(in srgb,var(--he-vlak) 46%,transparent)}
.kh .raam img{position:absolute;inset:0;animation:kh-licht 2.4s .4s ease-out both}@keyframes kh-licht{from{filter:brightness(.42) saturate(.7)}}@keyframes kh-gloed{from{box-shadow:0 0 0 0 transparent}}
.kh .tekst{padding-top:44px}.hc.hutte .hc-fotos{padding-block:12px clamp(12px,2vw,28px)}.hc.hutte .hc-fotos button{border-radius:6px}

.ks{display:grid;grid-template-columns:minmax(0,60fr) minmax(0,40fr);background:var(--he-nacht);color:#fff}
.ks .zeil{position:relative;min-height:380px}.ks .zeil>*{position:absolute;inset:0;border-radius:0 24% 24% 0/0 50% 50% 0;overflow:hidden}.ks .baan{background:var(--he-b1);transform:translateX(56px);animation:ks-bol 1.5s .2s cubic-bezier(.2,.8,.2,1) both}.ks .baan+.baan{background:var(--he-b2);transform:translateX(28px);animation-delay:.35s}@keyframes ks-bol{from{transform:none}}
.ks .tekst{padding:64px clamp(20px,3vw,48px) 36px clamp(84px,7vw,120px)}
.vlag{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:20px}.vlag span{display:flex;gap:4px}.vlag svg{width:clamp(20px,2.1vw,30px);height:auto;display:block;transform-origin:0 0;animation:vlag 1.1s cubic-bezier(.3,1.5,.5,1) both}@keyframes vlag{from{transform:rotate(16deg) scaleX(.5)}}
.hc.spinnaker .hc-fotos button,.hc.spinnaker .hc-kamers img,.hc.spinnaker .hc-duo img{border-radius:10px}.hc.spinnaker :is(.he-pr,.he-voet){border-top:9px solid var(--he-b1);box-shadow:inset 0 9px var(--he-b2)}.hc.spinnaker .hc-mee>div{border-bottom:3px solid var(--he-b1)}

.kl{display:grid;grid-template-columns:minmax(0,46fr) minmax(0,54fr);background:var(--he-zacht)}
.kl .tekst{padding:64px clamp(8px,2vw,32px) 40px clamp(20px,3vw,48px)}.kl .boog{align-self:end;height:calc(100% - 28px);min-height:400px;margin-right:clamp(16px,3vw,48px)}
.kl .boog div{height:100%;box-sizing:border-box;padding:clamp(12px,1.7vw,24px) clamp(12px,1.7vw,24px) 0;border-radius:999px 999px 0 0;overflow:hidden;animation:kl-op 1.2s cubic-bezier(.2,.8,.2,1) both}.kl .boog>div{background:var(--he-b1)}.kl .boog>div>div{background:var(--he-b2);animation-delay:.12s}.kl .boog>div>div>div{background:var(--he-b3);animation-delay:.24s}.kl .boog>div>div>div>div{padding:0;animation:none}@keyframes kl-op{from{transform:translateY(38%)}}
.kl .hc-nav{top:12px}.hc.longboard .hc-fotos{gap:14px;padding-inline:clamp(14px,2vw,28px)!important}.hc.longboard .hc-fotos button,.hc.longboard .hc-kamers img,.hc.longboard .hc-duo img,.hc.longboard .hc-doen figure img{border-radius:24px}.hc.longboard .hc-fotos span{border-radius:0 16px 0 0}.hc.longboard .hc-fotos .alle{border-radius:0 0 0 16px}
.hc.longboard .he-voet{padding-top:0}.hc.longboard .he-voet::before{content:"";display:block;height:36px;margin-bottom:clamp(44px,6vw,84px);background:linear-gradient(var(--he-b1) 0 33.3%,var(--he-b2) 33.3% 66.6%,var(--he-b3) 66.6%)}
@media(max-width:1080px){.ks .hc-feiten{grid-template-columns:minmax(0,1fr)}.vlag{gap:6px 12px}.vlag span{gap:3px}.vlag svg{width:18px}}
@media(max-width:820px){.kk{min-height:0}.hc .kk h1{font-size:var(--k)}.ks .hc-feiten{grid-template-columns:1fr 1fr}
.ka .beeld{flex:none;min-height:0;aspect-ratio:1/.82}.ka .onder{grid-template-columns:minmax(0,1fr);gap:14px;padding-block:0 24px}
.kh{grid-template-columns:minmax(0,1fr);gap:20px;padding:64px 16px 24px}.kh .raam{min-height:0;aspect-ratio:1/.72;border-width:9px;box-shadow:0 0 60px 6px color-mix(in srgb,var(--he-vlak) 46%,transparent)}.kh .tekst{padding:0 4px}
.ks{grid-template-columns:minmax(0,1fr)}.ks .zeil{min-height:0;aspect-ratio:1/.8;margin-bottom:26px}.ks .zeil>*{border-radius:0 0 50% 50%/0 0 16% 16%}.ks .baan{transform:translateY(26px)}.ks .baan+.baan{transform:translateY(13px)}.ks .tekst{padding:12px 20px 24px}.vlag svg{width:22px}
.kl{grid-template-columns:minmax(0,1fr)}.kl .boog{order:-1;min-height:0;height:auto;aspect-ratio:1/.8;margin:64px 16px 0}.kl .tekst{padding:20px 20px 24px}.hc.longboard .hc-fotos button{border-radius:16px}
.kk .hc-kop{margin-top:10px}.ka .hc-kop{margin:0}.kk .hc-feiten{margin-top:16px!important}}
@media(prefers-reduced-motion:reduce){.kk *{animation:none!important}}
`;
// Internationale seinvlaggen, A tot en met Z, getekend in een vak van 6 bij 6.
const W = '#fff', R = '#d0342c', B = '#1d4fa3', G = '#f6c21a', Z = '#17181c';
const r = (x, y, b, h, k) => '<path fill="' + k + '" d="M' + x + ' ' + y + 'h' + b + 'v' + h + 'h-' + b + 'z"/>', v = (k, d) => '<path fill="' + k + '" d="' + d + '"/>', al = k => r(0, 0, 6, 6, k), staart = 'M0 0H6L4.2 3L6 6H0z';
const kruis = (a, b) => al(a) + r(2.3, 0, 1.4, 6, b) + r(0, 2.3, 6, 1.4, b), schuin = (a, b) => al(a) + v(b, 'M0 0h1l5 5v1h-1l-5-5z M6 0h-1l-5 5v1h1l5-5z');
const liggend = l => l.map(([y, h, k]) => r(0, y, 6, h, k)).join(''), staand = l => l.map((k, i) => r(i * 6 / l.length, 0, 6 / l.length, 6, k)).join('');
const VLAG = { a: v(W, 'M0 0h3v6h-3z') + v(B, 'M3 0h3l-1.8 3l1.8 3h-3z'), b: v(R, staart), c: liggend([[0, 1.2, B], [1.2, 1.2, W], [2.4, 1.2, R], [3.6, 1.2, W], [4.8, 1.2, B]]), d: liggend([[0, 1.5, G], [1.5, 3, B], [4.5, 1.5, G]]), e: liggend([[0, 3, B], [3, 3, R]]),
  f: al(W) + v(R, 'M3 0l3 3l-3 3l-3-3z'), g: staand([G, B, G, B, G, B]), h: staand([W, R]), i: al(G) + '<circle cx="3" cy="3" r="1.5" fill="' + Z + '"/>', j: liggend([[0, 2, B], [2, 2, W], [4, 2, B]]), k: staand([G, B]), l: al(G) + r(3, 0, 3, 3, Z) + r(0, 3, 3, 3, Z),
  m: schuin(B, W), n: al(W) + [0, 1, 2, 3].flatMap(y => [0, 1, 2, 3].filter(x => (x + y) % 2 === 0).map(x => r(x * 1.5, y * 1.5, 1.5, 1.5, B))).join(''), o: al(G) + v(R, 'M0 0H6V6z'), p: al(B) + r(1.8, 1.8, 2.4, 2.4, W), q: al(G), r: kruis(R, G), s: al(W) + r(1.8, 1.8, 2.4, 2.4, B), t: staand([R, W, B]),
  u: al(W) + r(0, 0, 3, 3, R) + r(3, 3, 3, 3, R), v: schuin(W, R), w: al(B) + r(1.1, 1.1, 3.8, 3.8, W) + r(2.1, 2.1, 1.8, 1.8, R), x: kruis(W, B), y: al(G) + v(R, 'M0 1.2V0h1.2z M0 3.6V2.4L2.4 0H3.6z M0 6V4.8L4.8 0H6z M2.4 6H1.2L6 1.2V2.4z M4.8 6H3.6L6 3.6V4.8z'), z: v(G, 'M0 0H6L3 3z') + v(B, 'M6 0V6L3 3z') + v(R, 'M0 6H6L3 3z') + v(Z, 'M0 0V6L3 3z') };
const SEIN = { nl: ' in seinvlaggen', en: ' in signal flags', de: ' in Signalflaggen' };
function Vlaggen({ naam, lang }) {
  const D = naam.normalize('NFD').toLowerCase().split(/[\s-]+/).map(w => w.replace(/[^a-z]/g, '').split('')).filter(w => w.length); let n = 0;
  if (!D.length) return null;
  return <div className="vlag" role="img" aria-label={naam + (SEIN[lang] || SEIN.nl)} title={naam + (SEIN[lang] || SEIN.nl)}>{D.map((w, i) => <span key={i}>{w.map((l, j) => <svg key={j} viewBox="0 0 6 6" style={{ animationDelay: (.3 + n++ * .06).toFixed(2) + 's' }} dangerouslySetInnerHTML={{ __html: VLAG[l] }} />)}</span>)}</div>;
}
const Foto = ({ f, naam }) => <img src={f.src} alt={f.bij || naam} fetchpriority="high" />;
const Alpenlicht = ({ f, naam, plaats, h1, zin, feiten, taal }) => <div className="kk ka"><div className="beeld"><Foto f={f} naam={naam} />{taal}
    <svg className="kam" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="var(--he-nacht)" d="M0 118L96 74L168 100L300 22L392 88L470 62L590 132L742 78L838 120L980 40L1084 104L1180 70L1300 126L1440 82V200H0z" /><path fill="var(--he-vlak)" d="M0 150L130 112L236 142L372 84L500 146L640 118L784 158L930 104L1040 148L1190 112L1310 150L1440 124V200H0z" /><path fill="var(--he-zacht)" d="M0 176L180 150L330 172L520 138L700 178L880 156L1060 180L1240 150L1440 170V200H0z" /></svg></div>
  <div className="he-w onder" style={{ width: '100%' }}><div>{plaats}{h1}</div><div>{zin}{feiten}</div></div></div>;
const Hutte = ({ f, naam, plaats, h1, zin, feiten, taal }) => <div className="kk kh"><div className="raam"><Foto f={f} naam={naam} /></div><div className="tekst">{plaats}{h1}{zin}{feiten}</div>{taal}</div>;
const Spinnaker = ({ f, naam, lang, plaats, h1, zin, feiten, taal }) => <div className="kk ks"><div className="zeil"><i className="baan"></i><i className="baan"></i><div><Foto f={f} naam={naam} /></div></div><div className="tekst">{plaats}{h1}<Vlaggen naam={naam} lang={lang} />{zin}{feiten}</div>{taal}</div>;
const Longboard = ({ f, naam, plaats, h1, zin, feiten, taal }) => <div className="kk kl"><div className="tekst">{plaats}{h1}{zin}{feiten}</div><div className="boog"><div><div><div><div><Foto f={f} naam={naam} /></div></div></div></div></div>{taal}</div>;
// maat: grootste letter in vw en px, gedeeld door de lengte van het langste woord (smalle letters mogen groter).
window.VHKoppen = { css: CSS, alpenlicht: { Kop: Alpenlicht, vw: 72, px: 104 }, hutte: { Kop: Hutte, vw: 56, px: 96 }, spinnaker: { Kop: Spinnaker, vw: 62, px: 128 }, longboard: { Kop: Longboard, vw: 52, px: 96 } };
})();
