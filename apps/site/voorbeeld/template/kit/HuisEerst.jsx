// Onderdelen van de nieuwe opzet (Iemke, 24 dec 2026); de pagina zelf staat in kit/HuisCompleet.jsx.
// Gegevens: vhS('he') uit apps/voorbeeld/opzet.js. Uitleg over Huusta staat alleen in de balk voor de eigenaar.
// Beweging: één scrollhandler zet per scène --p (0 tot 1), de rest is CSS met transform en opacity. Wie minder beweging
// heeft ingesteld, krijgt dezelfde pagina stil.
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { CalendarMonth, StickyBookBar } = NS;
const { vhS } = window;
const I = window.VH_I18N;
const W = {
  nl: { huis: 'Het huis', prijs: 'Prijzen', ligging: 'Ligging', kies: 'Kies je data', kijk: 'Scroll en loop mee', is: 'Wat er is', kamers: 'Alle foto’s per kamer', vanaf: 'Vanaf', nacht: 'per nacht', prijsT: 'Prijzen', wanneer: 'Wanneer kom je?', buurt: 'In de buurt', meer: 'Meer over de omgeving', eig: 'Je huurt rechtstreeks van de eigenaar.', eigN: n => 'Je huurt rechtstreeks van ' + n + '.', menu: 'Op deze pagina', schets: 'Voorbeeldtekening. De kamers en maten komen van de eigenaar, de plaats van de muren is een schets.', vrij: 'Voorbeeldtekening. De kamers komen van de eigenaar, de indeling en de maten zijn een schets.', bekijk: 'Bekijken', beheer: 'Voor de eigenaar', door: 'Gemaakt door Huusta',
    balk: n => 'Voorbeeld voor ' + n + '.', balk2: 'Je gasten zien deze balk niet, en de site is nog niet openbaar.', mis: 'Wat missen we nog?', vgl: 'Vergelijk met je huidige site', kaart: 'Tik op een kamer' },
  en: { huis: 'The house', prijs: 'Prices', ligging: 'Location', kies: 'Pick your dates', kijk: 'Scroll and walk along', is: 'What’s here', kamers: 'All photos by room', vanaf: 'From', nacht: 'per night', prijsT: 'Prices', wanneer: 'When are you coming?', buurt: 'Nearby', meer: 'More about the area', eig: 'You rent directly from the owner.', eigN: n => 'You rent directly from ' + n + '.', menu: 'On this page', schets: 'Example drawing. Rooms and sizes come from the owner, the position of the walls is a sketch.', vrij: 'Example drawing. The rooms come from the owner, the layout and sizes are a sketch.', bekijk: 'View', beheer: 'For the owner', door: 'Made by Huusta',
    balk: n => 'Preview for ' + n + '.', balk2: 'Your guests don’t see this bar, and the site isn’t public yet.', mis: 'What’s still missing?', vgl: 'Compare with your current site', kaart: 'Tap a room' },
  de: { huis: 'Das Haus', prijs: 'Preise', ligging: 'Lage', kies: 'Daten wählen', kijk: 'Scrollen und mitgehen', is: 'Was es gibt', kamers: 'Alle Fotos nach Raum', vanaf: 'Ab', nacht: 'pro Nacht', prijsT: 'Preise', wanneer: 'Wann kommen Sie?', buurt: 'In der Nähe', meer: 'Mehr über die Umgebung', eig: 'Sie mieten direkt beim Eigentümer.', eigN: n => 'Sie mieten direkt bei ' + n + '.', menu: 'Auf dieser Seite', schets: 'Beispielzeichnung. Räume und Maße stammen vom Eigentümer, die Lage der Wände ist eine Skizze.', vrij: 'Beispielzeichnung. Die Räume stammen vom Eigentümer, Aufteilung und Maße sind eine Skizze.', bekijk: 'Ansehen', beheer: 'Für den Eigentümer', door: 'Erstellt von Huusta',
    balk: n => 'Vorschau für ' + n + '.', balk2: 'Ihre Gäste sehen diese Leiste nicht, und die Website ist noch nicht öffentlich.', mis: 'Was fehlt noch?', vgl: 'Mit Ihrer jetzigen Website vergleichen', kaart: 'Raum antippen' }
};
const CSS = `
.he{font-size:18px;line-height:1.6;color:var(--text-1);overflow-x:clip}
.he figure{margin:0}.he img{display:block;width:100%;height:auto}.he ul,.he dl,.he dd{margin:0;padding:0;list-style:none}
.he h1,.he h2{font-weight:400;line-height:1.02;letter-spacing:-.015em}.he h2{font-size:clamp(38px,5.2vw,76px)}
.he-w{max-width:1280px;margin:0 auto;padding-inline:clamp(20px,4vw,40px);box-sizing:border-box}
.he-knop{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 26px;border:0;background:var(--accent);color:#fff;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;border-radius:var(--radius-btn);transition:background .2s}
.he-knop:hover{background:color-mix(in srgb,var(--accent) 86%,#fff)}.he-knop.wit{background:#fff;color:var(--accent)}.he-knop.wit:hover{background:var(--he-zacht)}
.he-link{background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:inherit;cursor:pointer;text-align:left}.he-link:hover,.he-lijn{text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}
.he figcaption{padding-top:10px;font-size:16px;line-height:1.4}
.he-eig{position:relative;z-index:30;font:15px/1.45 system-ui,sans-serif;background:#fff;color:#01292f}
.he-eig summary{list-style:none;cursor:pointer;display:flex;gap:4px 20px;flex-wrap:wrap;align-items:center;justify-content:space-between;min-height:48px;padding:8px clamp(18px,3vw,40px)}
.he-eig summary::-webkit-details-marker{display:none}.he-eig summary b:last-child{text-decoration:underline;text-underline-offset:3px}
.he-eig>div{padding:8px clamp(18px,3vw,40px) 32px}.he-eig>div>p{max-width:46em;margin-bottom:20px}.he-eig .r{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:24px 48px}
.he-eig a{color:inherit;font-weight:700;text-underline-offset:3px;display:inline-block;padding:10px 0}.he-eig strong{display:block;font-size:17px;margin-bottom:8px}.he-eig li{padding:7px 0;border-top:1px solid #01292f33}

.he-taal{display:flex}.he-taal button{min-width:44px;min-height:44px;background:none;border:0;color:inherit;font:inherit;font-size:15px;text-transform:uppercase;cursor:pointer}.he-taal button[aria-pressed=true]{font-weight:700;text-decoration:underline;text-underline-offset:4px}
.he-naam{font-family:var(--font-display);line-height:.98;letter-spacing:-.02em;white-space:nowrap;display:block}



.he-duo{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(28px,6vw,100px);align-items:center;padding-block:clamp(72px,10vw,150px)}.he-duo.om{grid-template-columns:minmax(0,1fr) minmax(0,1.55fr)}
.he-duo p,.he-txt p{margin-top:24px;max-width:34em}.he-txt h2+p{margin-top:24px}
.he-rij{display:grid;gap:clamp(12px,1.6vw,24px);padding-bottom:clamp(72px,10vw,150px)}.he-rij img{height:clamp(260px,36vw,540px);object-fit:cover}
.he-lijst{position:relative;overflow:hidden}.he-lijst img{transform:scale(1.12) translateY(calc((var(--p,.5) - .5)*7%));will-change:transform}
.he-kom{opacity:0;transform:translateY(34px);transition:opacity .9s,transform 1s cubic-bezier(.2,.7,.2,1)}.he-kom.in{opacity:1;transform:none}

/* Het huis in 3D */
.he-3d{background:var(--he-zacht);padding-block:clamp(72px,9vw,130px)}.he-3d .g{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(24px,5vw,80px);align-items:center}
.he-kamer{display:grid;gap:18px}.he-kamer .he-txt{margin-bottom:clamp(8px,1.6vw,24px)}.he-kamer h2{font-size:clamp(34px,3.7vw,54px)}.he-kamer .he-txt p{margin-top:14px;min-height:0}.he-kamer .f{position:relative;aspect-ratio:8/5;overflow:hidden;background:color-mix(in srgb,var(--accent) 10%,var(--he-zacht))}.he-kamer .f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:he-in .6s both}.he-kamer .f.leeg{aspect-ratio:auto}
.he-kamer h3{font-family:var(--font-display);font-weight:400;font-size:clamp(28px,2.8vw,40px);line-height:1.1}.he-kamer p{min-height:3.2em}
.he-keus{display:flex;flex-wrap:wrap;gap:0 22px;border-top:1px solid var(--border-strong);padding-top:10px}.he-keus button{min-height:44px;padding:0;background:none;border:0;border-bottom:2px solid transparent;font:inherit;font-size:16px;color:inherit;cursor:pointer}.he-keus button[aria-pressed=true]{border-color:currentColor;font-weight:700}
.he-klein{font-size:15px;line-height:1.5;color:var(--text-2);margin-top:22px;max-width:46em}.he-klik:focus-visible{outline:none;box-shadow:none;stroke:var(--accent);stroke-width:.08}
@keyframes he-in{from{opacity:0;transform:scale(1.05)}}

.he-3d.nacht{background:var(--he-nacht);color:#fff;--border-strong:#fff;--text-2:#d9dbe6;--accent:#fff}
.he-geel{background:var(--he-vlak)}

/* Ondergaande zon */
.he-zon{position:relative;overflow:hidden;color:#fff;background:linear-gradient(180deg,#2f3f7c 0%,#6a62a0 34%,#c9808f 66%,#f6b071 100%);padding-block:clamp(80px,10vw,150px) 0}
.he-zon .bol{position:absolute;left:62%;top:0;width:clamp(150px,21vw,330px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff6d6 0 42%,#ffd98c 70%,#ffc56e 100%);transform:translateY(calc(var(--p,.5)*min(92vw,1150px) - 60px));will-change:transform}
.he-zon .he-txt{position:relative;max-width:620px}
.he-zon figure{position:relative;margin-top:clamp(180px,24vw,380px)}.he-zon figure .he-lijst{height:clamp(380px,74vw,960px)}.he-zon figure img{height:100%;object-fit:cover;object-position:50% 45%}
.he-zon figcaption{position:absolute;left:0;bottom:0;background:#fff;color:var(--text-1);padding:12px clamp(20px,3vw,40px);font-size:17px}

.he-pr{background:var(--he-vlak);padding-block:clamp(64px,8vw,120px)}.he-pr ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:24px 44px;margin:clamp(28px,4vw,52px) 0 28px}.he-pr li{border-top:2px solid;padding-top:14px}.he-pr li b{display:block;font:400 clamp(44px,5.2vw,76px)/1.1 var(--font-display)}.he-pr p{max-width:44em}
.he-groot{font:400 clamp(44px,5.2vw,76px)/1.1 var(--font-display)!important;margin-bottom:18px!important}
.he-kal{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 360px;gap:32px;align-items:start;margin-top:clamp(24px,3vw,44px)}
.he-voet{background:var(--he-nacht);color:#fff;padding:clamp(56px,7vw,100px) 0 36px}.he-voet .naam{font:400 clamp(44px,9vw,150px)/1 var(--font-display);letter-spacing:-.02em;text-wrap:balance}.he-voet .o{display:flex;flex-wrap:wrap;gap:4px 32px;margin-top:28px;align-items:center}.he-voet a{color:inherit;display:inline-flex;align-items:center;min-height:44px}
.he-een{display:grid;gap:20px}.he-een>button{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:clamp(18px,4vw,60px);align-items:center;text-align:left;background:none;border:0;border-top:1px solid var(--border-strong);padding:20px 0 0;font:inherit;color:inherit;cursor:pointer}.he-een img{aspect-ratio:3/2;object-fit:cover}.he-een h3{font-family:var(--font-display);font-weight:400;font-size:clamp(28px,3.2vw,46px);line-height:1.1;margin-bottom:10px}
@media(max-width:1100px){.he-kal{grid-template-columns:minmax(0,1fr) 340px}.he-kal>.twee{display:none}}
@media(max-width:820px){.he{font-size:17px}.he-kal,.he-duo,.he-duo.om,.he-3d .g,.he-een>button{grid-template-columns:minmax(0,1fr)}.he-duo.om>figure{order:0}.he-eig .extra{display:none}.he-kamer .f{order:-1}.he-kamer p{min-height:4.8em}
.he-zon .bol{left:54%;top:62vw;transform:translateY(calc(var(--p,.5)*70vw - 30px))}.he-voet{padding-bottom:110px}.he-zon figure{margin-top:52vw}.he-zon figure .he-lijst{height:120vw}}
@media(prefers-reduced-motion:reduce){.he-kom{opacity:1;transform:none;transition:none}.he-kamer .f img{animation:none}.he-lijst img{transform:none}}
`;
const rustig = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// Eén handler voor alle scènes: --p loopt van 0 (scène begint) tot 1 (scène klaar). Alleen scènes in beeld worden bijgewerkt.
function useScenes(ref, sleutel) {
  React.useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    el.querySelectorAll('.he-kom').forEach(x => io.observe(x));
    if (rustig()) return () => io.disconnect();
    const S = [...el.querySelectorAll('[data-scene]')], zicht = new Set();
    const zet = x => {
      const r = x.getBoundingClientRect(), vh = innerHeight;
      let p = (vh - r.top) / (vh + r.height);
      p = Math.max(0, Math.min(1, p));
      x.style.setProperty('--p', p.toFixed(4));
    };
    let bezig = false;
    const loop = () => { bezig = false; zicht.forEach(zet); }, vraag = () => { if (!bezig) { bezig = true; requestAnimationFrame(loop); } };
    const io2 = new IntersectionObserver(L => { L.forEach(e => { if (e.isIntersecting) zicht.add(e.target); else { zicht.delete(e.target); zet(e.target); } }); vraag(); });
    S.forEach(x => { zet(x); io2.observe(x); });
    addEventListener('scroll', vraag, { passive: true }); addEventListener('resize', vraag);
    return () => { io.disconnect(); io2.disconnect(); removeEventListener('scroll', vraag); removeEventListener('resize', vraag); };
  }, [sleutel]);
}
const Tekst = ({ t, p }) => <div className="he-txt he-kom">{t && <h2>{t}</h2>}{p && <p>{p}</p>}</div>;
// De naam in twee helften, zo gelijk mogelijk; wat tussen haakjes staat hoort niet in de kop.
function helften(naam) {
  const w = naam.replace(/\s*\([^)]*\)/g, '').trim().split(/\s+/); let best = [w.join(' '), ''], v = Infinity;
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.max(a.length, b.length); if (d < v) { v = d; best = [a, b]; } }
  return best;
}
function Plan({ plan, h, X, lang }) {
  const K = plan.lagen.flatMap(l => l.kamers.concat(l.buiten || [])).filter(k => k.n), [id, setId] = React.useState(plan.start || K[0].id), k = K.find(x => x.id === id) || K[0], w = o => (o && (o[lang] || o.nl)) || '';
  return <section className={'he-3d' + (plan.nacht ? ' nacht' : '')} id="huis"><div className="he-w">
    <div className="g"><window.VHHuis3D plan={plan} taal={lang} actief={k.id} kies={setId} />
      <div className="he-kamer"><Tekst {...h} />
        {k.foto && <div className="f"><img key={k.foto} src={'img/' + k.foto + '.jpg'} alt={w(k.n)} /></div>}
        <div aria-live="polite"><h3>{w(k.n)}</h3><p>{w(k.s)}</p></div>
        <div className="he-keus" role="group" aria-label={X.kaart}>{K.map(x => <button key={x.id} aria-pressed={x.id === k.id} onClick={() => setId(x.id)}>{w(x.n)}</button>)}</div>
      </div></div>
    {plan.schets && <p className="he-klein">{plan.schets === 'vrij' ? X.vrij : X.schets}</p>}
  </div></section>;
}
const datum = (d, lang) => new Date(d + 'T12:00').toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', { day: 'numeric', month: 'long' });
const euro = n => '€ ' + Math.round(n).toLocaleString('nl-NL');
function Prijs({ HE, T, X, lang, house }) {
  const P = T.prijs || {}, S = HE.seizoenen, kol = P.kolommen || (S.length > 1 && S.length < 7 ? S.map(s => [datum(s.from, lang) + ' – ' + datum(s.to, lang), euro(s.price), X.nacht]) : null);
  const heuvel = !P.kolommen && S.length > 6;
  // Ook zonder nachtprijs: heeft de eigenaar een prijstekst (per week, of op aanvraag), dan staat die er.
  if (!HE.eigenPrijs && !(HE.geschreven && P.p)) return null;
  if (!kol && !heuvel && !P.p && !(house.from > 0)) return null;
  return <section className="he-pr" id="prijs"><div className="he-w"><h2>{P.t || X.prijsT}</h2>
    {heuvel ? <window.VHHeuvel seizoenen={S} lang={lang} /> : kol ? <ul>{kol.map(([w, p, e]) => <li key={w} className="he-kom">{w}<b>{p}</b>{e}</li>)}</ul> : HE.eigenPrijs && house.from > 0 && <p className="he-groot" style={{ marginTop: 28 }}>{X.vanaf} {euro(house.from)} {X.nacht}</p>}
    {P.p && <p style={heuvel ? { marginTop: 24 } : null}>{P.p}</p>}</div></section>;
}
function Kalender({ m, X, lang, onNav, unit, setUnit, house }) {
  const K = window.VHKal.use(), D = window.VH_DATA.units, U = D[unit] || D[Object.keys(D)[0]], wd = I.T(lang).wd;
  return <section className="he-w" id="beschikbaarheid" style={{ paddingBlock: 'clamp(72px,9vw,130px)' }}><h2>{X.wanneer}</h2>
    {(house.units || []).length > 1 && <div className="he-keus" role="group" style={{ marginTop: 24 }}>{house.units.map(u => <button key={u} aria-pressed={u === unit} onClick={() => setUnit(u)}>{I.unit(lang, u)}</button>)}</div>}
    <div className="he-kal"><CalendarMonth weekdays={wd} {...K.maand(0, lang)} /><div className="twee">{!m && <CalendarMonth weekdays={wd} {...K.maand(1, lang)} />}</div>
      <window.VHPrijsKaart U={U} lang={lang} cta={window.vhT(lang, 'book')} onCta={() => onNav('boeken')} /></div></section>;
}
function Eenheden({ house, lang, setUnit, onNav, X }) {
  const D = window.VH_DATA.units, F = vhS('unitPhotos', {}) || {}, T = I.T(lang);
  return <section className="he-w he-een" id="huis" style={{ paddingBlock: 'clamp(56px,7vw,100px)' }}>{house.units.map(k => { const u = D[k]; return <button key={k} className="he-kom" onClick={() => { setUnit(k); onNav('appartement'); }}><img src={F[k]} alt="" loading="lazy" /><span><h3>{I.unit(lang, k)}</h3>{[u.max > 0 && T.upTo(u.max), u.beds, u.bath, u.extra, u.from > 0 && T.fromN(u.from)].filter(Boolean).map((x, i) => <span key={i} style={{ display: 'block' }}>{x}</span>)}<span className="he-lijn" style={{ display: 'inline-block', marginTop: 12, fontWeight: 600 }}>{X.bekijk}</span></span></button>; })}</section>;
}
function Balk({ B, X }) {
  return <details className="he-eig"><summary><span><b>{X.balk(B.voor)}</b> <span className="extra">{X.balk2}</span></span><b>{X.mis}</b></summary><div>{B.uitleg && <p>{B.uitleg}</p>}{B.vergelijk && <p><a href={B.vergelijk}>{X.vgl}</a></p>}<div className="r">{B.lijsten.map(([k, L]) => <section key={k}><strong>{k}</strong><ul>{L.map(x => <li key={x}>{x}</li>)}</ul></section>)}</div></div></details>;
}
window.VHHE = { W, CSS, useScenes, helften, Plan, Prijs, Kalender, Eenheden, Balk };
})();
