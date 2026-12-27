// Surf (longboard), opnieuw vanuit de oorspronkelijke versie (Iemke, 27 dec 2026): "Ik heb daar niet het idee van hier zie ik mezelf
// zitten met een glas wijn en ondergaande zon." De foto's van het huis dragen de pagina: over de volle breedte, groot en rustig, van
// de middag aan het zwembad tot de avond. Wat gasten moeten weten staat ertussen. Vormgeving mag een foto nooit kleiner maken.
(() => {
const { VakantiehuisplatformDesignSystem_2f09bb: { Icon }, vhS } = window;
const CSS = `
.sf-balk{display:flex;align-items:center;gap:6px 26px;min-height:68px;padding-inline:clamp(20px,3vw,48px);font-weight:600}.sf-balk .n{font:400 25px/1.1 var(--font-display);margin-right:auto}.sf-balk .hc-nav{position:static;padding:0;background:none}.sf-balk .he-knop{min-height:46px;padding-inline:24px;background:var(--he-vlak);color:var(--text-1)}
.sf-foto{position:relative;margin:0;overflow:hidden;background:var(--he-zacht)}.sf-foto img{display:block;width:100%;height:100%;object-fit:cover}
.sf-kop .sf-foto{height:clamp(420px,calc(100svh - 252px),900px)}.sf-kop .sf-foto img{animation:sf-rust 7s cubic-bezier(.2,.6,.2,1) both}@keyframes sf-rust{from{transform:scale(1.07)}}
.sf-baan{height:42px;background:linear-gradient(var(--he-b1) 0 33.4%,var(--he-b2) 0 66.7%,var(--he-b3) 0)}
.sf-naam{display:grid;justify-items:center;text-align:center;gap:16px;padding:clamp(28px,2.6vw,44px) 20px clamp(32px,3.4vw,48px)}.hc .sf-naam h1{margin:0;font-size:var(--sf);line-height:1;letter-spacing:-.01em}.sf-naam .hc-plek{min-height:0;font-size:19px}.sf-naam .hc-kop{margin:0;font-size:clamp(20px,1.8vw,26px)}
.hc.foto .hc-boek{max-width:1140px;margin:0 auto;width:calc(100% - 40px);box-sizing:border-box;background:#fff;border:1.5px solid var(--text-1);border-radius:20px;overflow:hidden}.hc.foto .hc-boek>button:first-child{padding-left:28px}.hc.foto .hc-boek button:hover{background:var(--he-zacht)}.hc.foto .hc-boek .ga{background:var(--he-vlak);color:var(--text-1)}.hc.foto .hc-boek .ga:hover{background:color-mix(in srgb,var(--he-vlak) 80%,#fff)}
.hc .sf-feiten{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 34px;padding:26px 20px 0;font-size:17px}.sf-feiten li{display:flex;gap:10px;align-items:center}
.sf-groot{height:clamp(520px,92svh,1000px)}.sf-paar{display:grid;grid-template-columns:1fr 1fr}.sf-paar .sf-foto{height:clamp(480px,86svh,920px)}
.sf-foto figcaption{position:absolute;left:0;bottom:0;margin:0;max-width:min(80%,26em);background:var(--surface-page);color:var(--text-1);font:400 clamp(19px,1.7vw,25px)/1.2 var(--font-display);padding:16px 30px 12px clamp(20px,3vw,48px);border-radius:0 18px 0 0}.sf-paar .sf-foto+.sf-foto figcaption{padding-left:30px}
.sf-klein{background:none}.sf-klein.sf-foto{height:auto}.sf-klein img{width:min(100% - 40px,1000px);height:auto;margin-inline:auto}.sf-klein figcaption{position:static;max-width:1000px;width:calc(100% - 40px);margin-inline:auto;padding:14px 0 0;background:none}
.sf-txt{max-width:820px;margin-inline:auto;padding:clamp(64px,8vw,120px) 24px;text-align:center}.sf-txt h2{margin-bottom:22px}.sf-txt p{font-size:clamp(19px,1.55vw,23px);line-height:1.6;text-wrap:pretty}
.sf-mint{background:var(--he-zacht)}.sf-mint .sf-foto figcaption{background:var(--he-zacht)}
.hc.foto .hc-wat{max-width:none;background:var(--he-zacht);padding-inline:max(clamp(20px,4vw,40px),calc((100% - 1152px)/2))}
.hc.foto .hc-kamers{background:none;padding-bottom:0}.hc.foto .hc-kamers .he-w{max-width:none;padding-inline:0}.hc.foto .hc-kamers h2,.hc.foto .hc-kamers dl{margin-inline:max(clamp(20px,4vw,40px),calc((100% - 1152px)/2))!important}.hc.foto .hc-kamers .met{grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:36px 0}.hc.foto .hc-kamers .met img{display:block;width:100%;aspect-ratio:auto;height:clamp(420px,76svh,820px)}.hc.foto .hc-kamers .met h3,.hc.foto .hc-kamers .met p{padding-inline:clamp(20px,3vw,48px)}.hc.foto .hc-kamers .met button{margin-bottom:20px}.hc.foto .hc-kamers .met+dl{padding-bottom:clamp(64px,8vw,110px)}
.sf-alle{text-align:center;padding:28px 20px 0}.sf-wij{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;background:var(--he-zacht)}.sf-wij .sf-foto{height:clamp(460px,78svh,820px)}.sf-wij .sf-txt{text-align:left;padding-inline:clamp(28px,6vw,100px)}
.hc.longboard .hc-mee .he-knop{background:var(--he-vlak);color:var(--text-1)}.hc.foto .hc-mee>div{background:var(--surface-page)}.sf-slot+footer .he-voet,.sf-slot .sf-foto figcaption{background:var(--he-nacht);color:#fff}
.hc.longboard .he-voet{padding-top:0}.hc.longboard .he-voet::before{content:"";display:block;height:36px;margin-bottom:clamp(44px,6vw,84px);background:linear-gradient(var(--he-b1) 0 33.3%,var(--he-b2) 33.3% 66.6%,var(--he-b3) 66.6%)}
@media(max-width:820px){.sf-balk{min-height:58px;gap:4px 14px;padding-inline:20px 14px}.sf-balk .n{font-size:20px}.sf-balk .he-link,.sf-balk .he-knop{display:none}.sf-kop .sf-foto{height:clamp(340px,calc(100svh - 330px),620px)}.sf-baan{height:27px}.sf-naam{justify-items:start;text-align:left;gap:10px;padding:26px 20px 24px}.sf-naam .hc-plek{font-size:17px}
.hc.foto .hc-boek>button:first-child{padding-left:20px}.hc .sf-feiten{display:grid;grid-template-columns:1fr 1fr;justify-content:start;gap:12px 16px;font-size:16px}
.sf-groot{height:clamp(420px,72svh,680px)}.sf-paar{grid-template-columns:minmax(0,1fr)}.sf-paar .sf-foto{height:clamp(380px,60svh,560px)}.sf-paar .sf-foto+.sf-foto figcaption,.sf-foto figcaption{padding:12px 20px 8px;font-size:18px}.sf-txt{text-align:left;padding:48px 20px 56px}.sf-txt p{font-size:18px}
.hc.foto .hc-kamers .met{grid-template-columns:minmax(0,1fr)!important;gap:28px 0!important}.hc.foto .hc-kamers .met img{height:clamp(340px,56svh,520px)}.sf-wij{grid-template-columns:minmax(0,1fr)}.sf-wij .sf-foto{height:clamp(360px,60svh,560px)}.sf-wij .sf-txt{padding-inline:20px}}
@media(prefers-reduced-motion:reduce){.sf-kop .sf-foto img{animation:none}}
`;
// Een kleine foto wordt niet opgeblazen tot de volle breedte; dan staat hij kleiner op de pagina en blijft hij scherp.
const meet = e => { const i = e.currentTarget; i.parentElement.style.flexGrow = Math.min(1.8, Math.max(.7, i.naturalWidth / i.naturalHeight)); if (innerWidth > 820 && i.naturalWidth < i.offsetWidth * .6) i.parentElement.classList.add('sf-klein'); };
const Foto = ({ f, groot, vast }) => <figure className={'sf-foto' + (groot ? ' sf-groot' : '')}><img src={f.src} alt={f.bij || ''} loading="lazy" decoding="async" onLoad={vast ? undefined : meet} />{f.bij && <figcaption>{f.bij}</figcaption>}</figure>;
const Beeld = ({ fotos }) => !fotos.length ? null : fotos.length === 1 ? <Foto f={fotos[0]} groot /> : <div className="sf-paar">{fotos.slice(0, 2).map(f => <Foto key={f.key} f={f} />)}</div>;
const Tekst = ({ t, p }) => t || p ? <div className="sf-txt">{t && <h2>{t}</h2>}{p && <p>{p}</p>}</div> : null;
const Stuk = ({ h, mint }) => h ? <section className={mint ? 'sf-mint' : undefined}><Beeld fotos={h.fotos} /><Tekst {...h} /></section> : null;

function Kop({ f, naam, plaats, zin, taal, boek, links, kies }) {
  const lang1 = Math.max(...naam.split(/\s+/).map(w => w.length), 6);
  return <div className="sf-kop"><div className="sf-balk"><span className="n">{naam}</span>{links}{taal}{kies}</div>
    <figure className="sf-foto"><img src={f.src} alt={f.bij || naam} fetchpriority="high" /></figure><div className="sf-baan" aria-hidden="true"></div>
    <div className="sf-naam"><h1 style={{ '--sf': 'clamp(30px, ' + (naam.length > 12 ? 106 / Math.max(naam.length * .62, lang1) : 96 / lang1).toFixed(2) + 'vw, 128px)' }}>{naam}</h1>{plaats}{zin}</div>
    {boek}<ul className="sf-feiten">{(vhS('facts', []) || []).slice(0, 6).map(([ic, t]) => <li key={t}><Icon name={ic} size={21} />{t}</li>)}</ul></div>;
}
const AVOND = /zonsonder|avond|nacht|sunset|evening|night|schemer|dämmer|abend|nachts/i;
// Welke foto komt waar. Met een geschreven opzet volgen we de hoofdstukken; anders verdelen we de foto's zelf: eerst buiten, de
// avond als laatste. Staat dezelfde ruimte twee keer in de foto's (zelfde begin van het bijschrift), dan tonen we hem één keer.
function verdeel(HE, kop) {
  const H = HE.hoofdstukken.filter(h => h.vorm !== 'plan');
  if (HE.geschreven) { const L = H.filter(h => h.vorm !== 'nacht'), los = L.findIndex(h => !h.t && !h.p); return { stukken: L.filter((h, i) => i !== los), los: los < 0 ? [] : L[los].fotos, slot: H.find(h => h.vorm === 'nacht') }; }
  const F = (HE.fotos || []).filter((f, i, L) => f.key !== kop && !L.some((g, j) => j !== i && g.key !== kop && f.bij && g.bij.startsWith(f.bij) && (g.bij !== f.bij || j < i)));
  const avond = F.filter(f => AVOND.test(f.bij)), buiten = F.filter(f => !avond.includes(f) && !['living', 'kitchen', 'bedroom', 'detail'].includes(f.key)), T = H.filter(h => h.t || h.p);
  const groepen = [[], buiten.slice(0, 2), buiten.slice(2, 3), avond.length ? [avond[0]] : buiten.slice(3, 4)];
  const n = Math.max(T.length, groepen.length);
  return { stukken: Array.from({ length: n }, (_, i) => ({ t: (T[i] || {}).t, p: (T[i] || {}).p, fotos: groepen[i] || [] })), slot: avond[1] ? { fotos: [avond[1]] } : null };
}
// Alpen, Hut en Zeilen (kit/Sferen.jsx) gebruiken dezelfde volgorde met hun eigen vorm voor een stuk en een los beeld.
function Main({ HE, T, B, kop, alle, wat, sfeer }) {
  const S1 = sfeer.Stuk || Stuk, B1 = sfeer.Beeld || Beeld;
  const { stukken: S, los = [], slot } = verdeel(HE, kop), op = S.concat({ fotos: los }).flatMap(h => h.fotos.map(f => f.src));
  const eig = (T.eigenaar || HE.eigenaarFoto) && <section className={HE.eigenaarFoto ? 'sf-wij' : 'sf-mint'}>{HE.eigenaarFoto && <Foto f={{ ...HE.eigenaarFoto, bij: '' }} />}<Tekst t={HE.naam} p={T.eigenaar} /></section>;
  return <main><S1 h={S[0]} i={0} /><div id="fotos"><S1 h={S[1]} i={1} /></div>{B.wat}<S1 h={S[2]} i={2} />{los.length > 0 && <div className="sf-los"><B1 fotos={los} /></div>}{B.huis(op)}<p className="sf-alle"><button className="he-link he-lijn" onClick={alle}>{wat}</button></p>
    <div className="sf-ruim" style={{ height: 'clamp(56px,7vw,100px)' }}></div><S1 h={S[3]} i={3} />{B.boeken}{S.slice(4).map((h, i) => <S1 key={i} h={h} i={i} mint={i % 2 > 0} />)}{B.reviews}{eig}{B.rond}
    {slot && <div className="sf-slot"><B1 fotos={slot.fotos} /></div>}</main>;
}
window.VHSurf = { css: CSS, Kop, Main, Foto, Beeld, Tekst };
})();
