// Nieuwe opzet "huis eerst" (Iemke, 24 dec 2026): het huis vertelt zichzelf terwijl je scrolt.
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
    balk: n => 'Voorbeeld voor ' + n + '.', balk2: 'Je gasten zien deze balk niet, en de site is nog niet openbaar.', mis: 'Wat missen we nog?', kaart: 'Tik op een kamer' },
  en: { huis: 'The house', prijs: 'Prices', ligging: 'Location', kies: 'Pick your dates', kijk: 'Scroll and walk along', is: 'What’s here', kamers: 'All photos by room', vanaf: 'From', nacht: 'per night', prijsT: 'Prices', wanneer: 'When are you coming?', buurt: 'Nearby', meer: 'More about the area', eig: 'You rent directly from the owner.', eigN: n => 'You rent directly from ' + n + '.', menu: 'On this page', schets: 'Example drawing. Rooms and sizes come from the owner, the position of the walls is a sketch.', vrij: 'Example drawing. The rooms come from the owner, the layout and sizes are a sketch.', bekijk: 'View', beheer: 'For the owner', door: 'Made by Huusta',
    balk: n => 'Preview for ' + n + '.', balk2: 'Your guests don’t see this bar, and the site isn’t public yet.', mis: 'What’s still missing?', kaart: 'Tap a room' },
  de: { huis: 'Das Haus', prijs: 'Preise', ligging: 'Lage', kies: 'Daten wählen', kijk: 'Scrollen und mitgehen', is: 'Was es gibt', kamers: 'Alle Fotos nach Raum', vanaf: 'Ab', nacht: 'pro Nacht', prijsT: 'Preise', wanneer: 'Wann kommen Sie?', buurt: 'In der Nähe', meer: 'Mehr über die Umgebung', eig: 'Sie mieten direkt beim Eigentümer.', eigN: n => 'Sie mieten direkt bei ' + n + '.', menu: 'Auf dieser Seite', schets: 'Beispielzeichnung. Räume und Maße stammen vom Eigentümer, die Lage der Wände ist eine Skizze.', vrij: 'Beispielzeichnung. Die Räume stammen vom Eigentümer, Aufteilung und Maße sind eine Skizze.', bekijk: 'Ansehen', beheer: 'Für den Eigentümer', door: 'Erstellt von Huusta',
    balk: n => 'Vorschau für ' + n + '.', balk2: 'Ihre Gäste sehen diese Leiste nicht, und die Website ist noch nicht öffentlich.', mis: 'Was fehlt noch?', kaart: 'Raum antippen' }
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
.he-eig strong{display:block;font-size:17px;margin-bottom:8px}.he-eig li{padding:7px 0;border-top:1px solid #01292f33}

/* Kop: de naam op de deuren (of op de muur naast de boog). Scrollen opent ze. */
.he-op{position:relative;height:250svh;background:var(--he-nacht)}
.he-podium{position:sticky;top:0;height:100svh;min-height:560px;overflow:hidden;color:#fff;background:var(--he-nacht)}
.he-podium>.beeld,.he-podium>.binnen{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;will-change:transform}
.he-podium>.beeld{transform:scale(calc(1 + var(--p,0)*2.6))}
.he-podium>.binnen{opacity:clamp(0,calc((var(--p,0) - .28)*3.4),1);transform:scale(calc(1.28 - var(--p,0)*.28))}
.he-podium.deuren::before{content:'';position:absolute;z-index:2;inset:0;opacity:clamp(0,calc(1 - var(--p,0)*3),1);background:linear-gradient(180deg,color-mix(in srgb,var(--he-nacht) 60%,transparent),transparent 16%),linear-gradient(90deg,color-mix(in srgb,var(--he-nacht) 60%,transparent) 14%,transparent 25%,transparent 71%,color-mix(in srgb,var(--he-nacht) 88%,transparent) 81%)}
.he-op.boog .beeld{transform:scale(calc(1.22 - var(--p,0)*.22));clip-path:inset(calc(15%*(1 - var(--q,0))) calc(36%*(1 - var(--q,0))) 0 calc(36%*(1 - var(--q,0))) round calc(50vw*(1 - var(--q,0))) calc(50vw*(1 - var(--q,0))) 0 0)}
.he-op.boog .he-podium{background:var(--he-vlak);color:var(--text-1)}
.he-nav{position:absolute;z-index:5;top:0;left:0;right:0;display:flex;align-items:center;gap:8px 28px;padding:14px clamp(20px,3vw,40px);font-size:16px;opacity:clamp(0,calc(1 - var(--p,0)*4),1)}
.he-nav>span{margin-right:auto;font-weight:600}.he-taal{display:flex}.he-taal button{min-width:44px;min-height:44px;background:none;border:0;color:inherit;font:inherit;font-size:15px;text-transform:uppercase;cursor:pointer}.he-taal button[aria-pressed=true]{font-weight:700;text-decoration:underline;text-underline-offset:4px}
.he-deur{position:absolute;z-index:3;top:0;bottom:0;width:23vw;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:clamp(18px,3.4vh,38px);opacity:clamp(0,calc(1 - var(--p,0)*3),1);will-change:transform}
.he-deur.l{left:0;padding-left:clamp(20px,3vw,48px);transform:translateX(calc(var(--p,0)*-70vw))}.he-deur.r{right:0;padding-right:clamp(20px,3vw,48px);transform:translateX(calc(var(--p,0)*70vw))}
.he-naam{font-family:var(--font-display);line-height:.98;letter-spacing:-.02em;white-space:nowrap;display:block}
.he h1{display:contents}
.he-kop{font-family:var(--font-body);letter-spacing:0;font-size:clamp(19px,1.65vw,25px);line-height:1.35;text-wrap:balance}
.he-punten{display:grid;gap:0;font-size:clamp(16px,1.2vw,18px);line-height:1.35}.he-punten li{padding:11px 0;border-top:1px solid color-mix(in srgb,currentColor 45%,transparent)}
.he-hint{position:absolute;z-index:4;left:50%;bottom:22px;transform:translateX(-50%);padding:9px 16px;background:var(--he-nacht);color:#fff;font-size:15px;white-space:nowrap;opacity:clamp(0,calc(1 - var(--p,0)*6),1)}
.he-op .bijs{position:absolute;z-index:4;left:0;bottom:0;margin:0;padding:12px clamp(20px,3vw,40px);background:#fff;color:var(--text-1);font-size:17px;opacity:clamp(0,calc((var(--p,0) - .72)*6),1)}

.he-zeg{padding-block:clamp(80px,13vw,190px);text-align:center}.he-zeg p{font-family:var(--font-display);font-size:clamp(28px,4.1vw,62px);line-height:1.18;letter-spacing:-.012em;max-width:19em;margin:0 auto}
.he-zeg .n{font:600 18px/1.4 var(--font-body);letter-spacing:0;margin-top:28px}.he-zeg.lang p:first-of-type{font-size:clamp(23px,2.5vw,36px);line-height:1.34;max-width:26em}
.he-zeg i{font-style:normal;opacity:calc(.16 + .84*clamp(0,calc(var(--p,0)*var(--n) - var(--i)),1))}

/* Lopen door de foto */
.he-laan{position:relative;height:220svh}.he-laan .he-podium>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:var(--punt);transform:scale(calc(1 + var(--p,0)*.9));will-change:transform}
.he-bord{position:absolute;z-index:3;left:0;bottom:0;background:var(--he-nacht);color:#fff;padding:clamp(22px,3vw,44px) clamp(24px,4vw,64px) clamp(26px,3vw,48px) clamp(20px,3vw,40px);width:max-content;max-width:94vw;box-sizing:border-box}
.he-bord b{display:block;font:400 clamp(46px,8vw,124px)/1 var(--font-display);letter-spacing:-.02em;white-space:nowrap;font-variant-numeric:tabular-nums}.he-bord p{margin-top:14px;max-width:24em;font-size:clamp(17px,1.4vw,21px);line-height:1.45}

.he-duo{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(28px,6vw,100px);align-items:center;padding-block:clamp(72px,10vw,150px)}.he-duo.om>figure{order:2}.he-duo.om{grid-template-columns:minmax(0,1fr) minmax(0,1.55fr)}
.he-duo p,.he-txt p{margin-top:24px;max-width:34em}.he-txt h2+p{margin-top:24px}
.he-rij{display:grid;gap:clamp(12px,1.6vw,24px);padding-bottom:clamp(72px,10vw,150px)}.he-rij img{height:clamp(260px,36vw,540px);object-fit:cover}
.he-lijst{position:relative;overflow:hidden}.he-lijst img{transform:scale(1.12) translateY(calc((var(--p,.5) - .5)*7%));will-change:transform}
.he-kom{opacity:0;transform:translateY(34px);transition:opacity .9s,transform 1s cubic-bezier(.2,.7,.2,1)}.he-kom.in{opacity:1;transform:none}
.he-gordijn .he-lijst{clip-path:inset(0 0 100% 0);transition:clip-path 1.25s cubic-bezier(.7,0,.15,1)}.he-gordijn.in .he-lijst{clip-path:inset(0)}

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

.he-is{padding-block:clamp(72px,10vw,150px)}.he-is dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:36px 64px;margin-block:clamp(30px,4vw,56px) 36px}.he-is dt{font-weight:700;margin-bottom:4px}
.he-pr{background:var(--he-vlak);padding-block:clamp(64px,8vw,120px)}.he-pr ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:24px 44px;margin:clamp(28px,4vw,52px) 0 28px}.he-pr li{border-top:2px solid;padding-top:14px}.he-pr li b{display:block;font:400 clamp(44px,5.2vw,76px)/1.1 var(--font-display)}.he-pr p{max-width:44em}
.he-groot{font:400 clamp(44px,5.2vw,76px)/1.1 var(--font-display)!important;margin-bottom:18px!important}
.he-kal{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 360px;gap:32px;align-items:start;margin-top:clamp(24px,3vw,44px)}
.he-buurt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:24px clamp(28px,6vw,100px);padding-block:clamp(72px,9vw,130px) 0}.he-buurt li{display:grid;grid-template-columns:minmax(110px,190px) 1fr;gap:20px;padding:17px 0;border-top:1px solid var(--border-strong);align-items:baseline}.he-buurt li b{font:400 clamp(28px,3vw,42px)/1 var(--font-display);white-space:nowrap}
.he-voet{background:var(--he-nacht);color:#fff;padding:clamp(56px,7vw,100px) 0 36px}.he-voet .naam{font:400 clamp(44px,9vw,150px)/1 var(--font-display);letter-spacing:-.02em;text-wrap:balance}.he-voet .o{display:flex;flex-wrap:wrap;gap:4px 32px;margin-top:28px;align-items:center}.he-voet a{color:inherit;display:inline-flex;align-items:center;min-height:44px}
.he-een{display:grid;gap:20px}.he-een>button{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:clamp(18px,4vw,60px);align-items:center;text-align:left;background:none;border:0;border-top:1px solid var(--border-strong);padding:20px 0 0;font:inherit;color:inherit;cursor:pointer}.he-een img{aspect-ratio:3/2;object-fit:cover}.he-een h3{font-family:var(--font-display);font-weight:400;font-size:clamp(28px,3.2vw,46px);line-height:1.1;margin-bottom:10px}
@media(max-width:1100px){.he-kal{grid-template-columns:minmax(0,1fr) 340px}.he-kal>.twee{display:none}.he-nav .naar{display:none}}
@media(max-width:820px){
.he{font-size:17px}.he-kal,.he-duo,.he-duo.om,.he-3d .g,.he-buurt,.he-een>button{grid-template-columns:minmax(0,1fr)}.he-duo.om>figure{order:0}.he-rij{grid-template-columns:1fr 1fr!important}.he-rij.n3 figure:first-child,.he-rij.n1 figure{grid-column:1/-1}.he-rij img{height:58vw}
.he-podium{min-height:600px}.he-nav{padding:8px 20px}.he-nav .he-knop{display:none}
.he-eig .extra{display:none}.he-bord,.he-op .bijs{bottom:74px}.he-podium.deuren::before{background:none}.he-podium>.beeld{top:16%;left:-30%;width:160%;max-width:none;height:114vw;-webkit-mask:linear-gradient(transparent,#000 16%,#000 88%,transparent);mask:linear-gradient(transparent,#000 16%,#000 88%,transparent)}
.he-op.boog .beeld{top:auto;bottom:0;left:0;width:100%;height:100%;-webkit-mask:none;mask:none;clip-path:inset(calc(30%*(1 - var(--q,0))) calc(14%*(1 - var(--q,0))) calc(26%*(1 - var(--q,0))) calc(14%*(1 - var(--q,0))) round calc(50vw*(1 - var(--q,0))) calc(50vw*(1 - var(--q,0))) 0 0)}
.he-deur{width:100%;padding-inline:20px!important;gap:12px;justify-content:flex-start;bottom:auto}.he-deur.l{top:64px;transform:translateY(calc(var(--p,0)*-60vh))}.he-deur.r{top:calc(16% + 106vw);transform:translateY(calc(var(--p,0)*60vh))}
.he-deur .he-naam.twee{display:none}.he-hint{display:none}.he-punten li{padding:7px 0}.he-kamer .f{order:-1}.he-kamer p{min-height:4.8em}
.he-zon .bol{left:54%;top:62vw;transform:translateY(calc(var(--p,.5)*70vw - 30px))}.he-buurt li{grid-template-columns:100px 1fr}.he-voet{padding-bottom:110px}.he-zon figure{margin-top:52vw}.he-zon figure .he-lijst{height:120vw}}
@media(min-width:821px){.he-deur .he-naam.een-m{display:none}}
@media(prefers-reduced-motion:reduce){.he-op,.he-laan{height:auto}.he-podium{position:relative}.he-podium>.binnen,.he-op .bijs,.he-hint{display:none}.he-zeg i{opacity:1}.he-kom{opacity:1;transform:none;transition:none}.he-gordijn .he-lijst{clip-path:none;transition:none}.he-kamer .f img{animation:none}.he-lijst img{transform:none}}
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
      const r = x.getBoundingClientRect(), vh = innerHeight, vast = x.dataset.scene === 'vast';
      let p = vast ? -r.top / Math.max(1, r.height - vh) : x.dataset.scene === 'lees' ? (vh * .88 - r.top) / (r.height + vh * .3) : (vh - r.top) / (vh + r.height);
      p = Math.max(0, Math.min(1, p));
      if (x.dataset.licht) return window.VHZomerDagZet(x, p);
      x.style.setProperty('--p', p.toFixed(4));
      if (x.classList.contains('boog')) x.style.setProperty('--q', Math.min(1, p * 1.35).toFixed(4));
      const t = x.querySelector('[data-tel]'); if (t) { const q = Math.min(1, p * 1.12), n = Math.round(Number(t.dataset.tel) * (1 - q)); t.textContent = n > 0 ? t.dataset.voor + n + t.dataset.na : t.dataset.klaar; }
    };
    let bezig = false;
    const loop = () => { bezig = false; zicht.forEach(zet); }, vraag = () => { if (!bezig) { bezig = true; requestAnimationFrame(loop); } };
    const io2 = new IntersectionObserver(L => { L.forEach(e => { if (e.isIntersecting) zicht.add(e.target); else { zicht.delete(e.target); zet(e.target); } }); vraag(); });
    S.forEach(x => { zet(x); io2.observe(x); });
    addEventListener('scroll', vraag, { passive: true }); addEventListener('resize', vraag);
    return () => { io.disconnect(); io2.disconnect(); removeEventListener('scroll', vraag); removeEventListener('resize', vraag); };
  }, [sleutel]);
}
const Beeld = ({ f, vast, stil }) => <figure className={'he-kom he-gordijn' + (vast ? ' vast' : '')}><div className="he-lijst" data-scene={stil ? undefined : 'door'}><img src={f.src} alt={f.bij} loading="lazy" decoding="async" style={{ aspectRatio: 'auto 4/3' }} /></div>{f.bij && <figcaption>{f.bij}</figcaption>}</figure>;
const Tekst = ({ t, p }) => <div className="he-txt he-kom">{t && <h2>{t}</h2>}{p && <p>{p}</p>}</div>;
// De naam in twee helften, zo gelijk mogelijk; wat tussen haakjes staat hoort niet in de kop.
function helften(naam) {
  const w = naam.replace(/\s*\([^)]*\)/g, '').trim().split(/\s+/); let best = [w.join(' '), ''], v = Infinity;
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.max(a.length, b.length); if (d < v) { v = d; best = [a, b]; } }
  return best;
}
const Nav = ({ X, house, lang, setLang, naar }) => <nav className="he-nav" aria-label={X.menu}><span>{[house.place, house.region].filter((x, i, l) => x && l.indexOf(x) === i).join(', ')}</span>
        {[['huis', X.huis], ['prijs', X.prijs], ['ligging', X.ligging]].map(([k, l]) => <button key={k} className="he-link naar" onClick={() => naar('home#' + k)}>{l}</button>)}
        <div className="he-taal" role="group" aria-label="Taal / Language">{['nl', 'de', 'en'].map(l => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l}</button>)}</div>
        <button className="he-knop wit" onClick={() => naar('home#beschikbaarheid')}>{X.kies}</button></nav>;
function Op({ HE, T, X, house, lang, setLang, naar }) {
  if (HE.dag) return <window.VHZomerDag stappen={HE.dag} naam={house.name.replace(/\s*\([^)]*\)/g, '').trim()} kop={T.kop} punten={T.punten || []} hint={X.kijk} nav={<Nav X={X} house={house} lang={lang} setLang={setLang} naar={naar} />} />;
  const [a, b] = helften(house.name), lang1 = Math.max(a.length, b.length, 5), heel = a + (b ? ' ' + b : '');
  const maat = 'min(' + (32 / lang1).toFixed(2) + 'vw, 120px)', mob = 'min(' + (172 / Math.max(heel.length, 9)).toFixed(2) + 'vw, 76px)';
  return <header className={'he-op' + (HE.deur ? '' : ' boog')} data-scene="vast">
    <div className={'he-podium' + (HE.deur ? ' deuren' : '')}>
      <img className="beeld" src={HE.top.src} alt={HE.top.bij || heel} fetchpriority="high" style={HE.deur ? { transformOrigin: HE.deur.punt[0] + '% ' + HE.deur.punt[1] + '%' } : null} />
      {HE.deur && <img className="binnen" src={HE.deur.binnen.src} alt={HE.deur.binnen.bij} decoding="async" />}
      <Nav X={X} house={house} lang={lang} setLang={setLang} naar={naar} />
      <h1 aria-label={heel}>
        <span className="he-deur l"><span className="he-naam een-m" style={{ fontSize: mob }}>{heel}</span><span className="he-naam twee" style={{ fontSize: maat }}>{a}</span><span className="he-kop">{T.kop}</span></span>
      </h1>
      <div className="he-deur r"><span aria-hidden="true" className="he-naam twee" style={{ fontSize: maat }}>{b}</span>{(T.punten || []).length > 0 && <ul className="he-punten">{T.punten.map(x => <li key={x}>{x}</li>)}</ul>}</div>
      <span className="he-hint" aria-hidden="true">{X.kijk}</span>
      {HE.deur && HE.deur.binnen.bij && <p className="bijs">{HE.deur.binnen.bij}</p>}
    </div>
  </header>;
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
function Hoofdstuk({ h, i, HE, X, lang }) {
  if (h.vorm === 'plan') return <Plan plan={HE.plan} h={h} X={X} lang={lang} />;
  const [f, ...rest] = h.fotos, rij = L => L.length > 0 && <div className={'he-w he-rij n' + L.length} style={{ gridTemplateColumns: 'repeat(' + Math.min(L.length, 3) + ',minmax(0,1fr))' }}>{L.map(x => <Beeld key={x.key} f={x} />)}</div>;
  if (h.vorm === 'laan' && f) return <><section className="he-laan" data-scene="vast" style={{ '--punt': h.punt }}><div className="he-podium"><img src={f.src} alt={f.bij} loading="lazy" decoding="async" />
    <div className="he-bord">{h.tel ? <b data-tel={h.tel[0]} data-voor={h.tel[1]} data-na={h.tel[2]} data-klaar={h.tel[3]}>{h.tel[1] + h.tel[0] + h.tel[2]}</b> : h.t && <h2>{h.t}</h2>}{h.p && <p>{h.p}</p>}</div></div></section>{rij(rest)}</>;
  if (h.vorm === 'zon' && f) return <><section className="he-zon" data-scene="door"><span className="bol" aria-hidden="true"></span><div className="he-w"><Tekst t={h.t} p={h.p} /></div>
    <figure><div className="he-lijst" data-scene="door"><img src={f.src} alt={f.bij} loading="lazy" decoding="async" /></div>{f.bij && <figcaption>{f.bij}</figcaption>}</figure></section>{rest.length > 0 && <div style={{ paddingTop: 'clamp(20px,4vw,60px)' }}>{rij(rest)}</div>}</>;
  if (!f) return <section className="he-w he-zeg lang"><Tekst t={h.t} p={h.p} /></section>;
  if (!h.t && !h.p) return rij(h.fotos);
  return <section><div className={'he-w he-duo' + (i % 2 ? ' om' : '')}><Beeld f={f} /><Tekst t={h.t} p={h.p} /></div>{rij(rest)}</section>;
}
const datum = (d, lang) => new Date(d + 'T12:00').toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', { day: 'numeric', month: 'long' });
const euro = n => '€ ' + Math.round(n).toLocaleString('nl-NL');
function Prijs({ HE, T, X, lang, house }) {
  const P = T.prijs || {}, S = HE.seizoenen, kol = P.kolommen || (S.length > 1 && S.length < 7 ? S.map(s => [datum(s.from, lang) + ' – ' + datum(s.to, lang), euro(s.price), X.nacht]) : null);
  const heuvel = !P.kolommen && S.length > 6;
  if (!HE.eigenPrijs || (!kol && !heuvel && !P.p && !(house.from > 0))) return null;
  return <section className="he-pr" id="prijs"><div className="he-w"><h2>{P.t || X.prijsT}</h2>
    {heuvel ? <window.VHHeuvel seizoenen={S} lang={lang} /> : kol ? <ul>{kol.map(([w, p, e]) => <li key={w} className="he-kom">{w}<b>{p}</b>{e}</li>)}</ul> : <p className="he-groot" style={{ marginTop: 28 }}>{X.vanaf} {euro(house.from)} {X.nacht}</p>}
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
  return <details className="he-eig"><summary><span><b>{X.balk(B.voor)}</b> <span className="extra">{X.balk2}</span></span><b>{X.mis}</b></summary><div>{B.uitleg && <p>{B.uitleg}</p>}<div className="r">{B.lijsten.map(([k, L]) => <section key={k}><strong>{k}</strong><ul>{L.map(x => <li key={x}>{x}</li>)}</ul></section>)}</div></div></details>;
}
function HuisEerst(p) {
  const { m, house, lang, onNav } = p, HE = vhS('he', null), T = HE.tekst, X = W[lang] || W.nl, ref = React.useRef(null);
  const [alle, setAlle] = React.useState(false), PO = window.VHPhotoOverlay, D = vhS('direct', null), zin = String(T.eigenaar || T.zin || ''), woorden = zin.split(/ +/).filter(Boolean);
  useScenes(ref, lang);
  const multi = (house.units || []).length > 1, eerste = HE.hoofdstukken.findIndex(h => h.vorm !== 'laan');
  const zeg = woorden.length > 0 && <div className={HE.dag ? 'he-geel' : undefined}><section className={'he-w he-zeg' + (zin.length > 190 ? ' lang' : '')} data-scene="lees"><p aria-label={zin}>{woorden.map((w, i) => <i key={i} aria-hidden="true" style={{ '--i': i, '--n': woorden.length + 1 }}>{w} </i>)}</p>{T.eigenaar && HE.naam && <p className="n">{HE.naam}</p>}
        {HE.eigenaarFoto && <div className="he-kom" style={{ maxWidth: 640, margin: '40px auto 0' }}><img src={HE.eigenaarFoto.src} alt={HE.eigenaarFoto.bij || HE.naam} loading="lazy" /></div>}</section></div>;
  return <div ref={ref} className="he">
    <style>{CSS}</style>
    {HE.balk && <Balk B={HE.balk} X={X} />}
    <Op HE={HE} T={T} X={X} house={house} lang={lang} setLang={p.setLang} naar={onNav} />
    <main>
      {!HE.dag && zeg}
      {HE.hoofdstukken.map((h, i) => <div key={i} id={i === eerste && !HE.plan && !multi ? 'huis' : undefined}><Hoofdstuk h={h} i={i} HE={HE} X={X} lang={lang} /></div>)}
      {HE.dag && zeg}
      {multi && <Eenheden {...p} X={X} />}
      {(T.wat || []).length > 0 && <section className="he-w he-is" id="indeling"><h2>{X.is}</h2><dl>{T.wat.map(([a, b]) => <div key={a} className="he-kom"><dt>{a}</dt><dd>{b}</dd></div>)}</dl><button className="he-link he-lijn" onClick={() => setAlle(true)}>{X.kamers}</button></section>}
      {HE.reviews && <window.VHReviews {...p} />}
      <Prijs HE={HE} T={T} X={X} lang={lang} house={house} />
      <Kalender {...p} X={X} />
      {D && !D.voorbeeld && window.VHDirect && <window.VHDirect m={m} lang={lang} onNav={onNav} />}
      {HE.ligging && HE.ligging.punten.length > 0 && <section className="he-w he-buurt" id="omgeving"><div><h2>{HE.ligging.t || X.buurt}</h2><button className="he-link he-lijn" style={{ marginTop: 18 }} onClick={() => onNav('omgeving')}>{X.meer}</button></div><ul>{HE.ligging.punten.map(([a, b]) => <li key={b} className="he-kom"><b>{a}</b><span>{b}</span></li>)}</ul></section>}
      <window.VHLigging m={m} house={house} lang={lang} />
      {HE.agenda && <window.VHAgenda m={m} lang={lang} />}
      {HE.blog && <window.VHBlog m={m} />}
    </main>
    <footer className="he-voet"><div className="he-w"><p className="naam">{helften(house.name).join(' ')}</p><p style={{ marginTop: 20 }}>{house.address}. {HE.naam && !/^de /i.test(HE.naam) ? X.eigN(HE.naam) : X.eig}</p>{HE.contact && <p>{HE.contact}</p>}
      <div className="o"><button className="he-knop wit" onClick={() => onNav('home#beschikbaarheid')}>{X.kies}</button><button className="he-link" onClick={() => onNav('omgeving')}>{X.meer}</button><button className="he-link" onClick={() => onNav('privacy')}>{window.vhPrivacyTitel ? window.vhPrivacyTitel(lang) : 'Privacy'}</button><a href="https://huusta.com" target="_blank" rel="noopener">{X.door}</a><a href={vhS('adminHref', '#')}>{X.beheer}</a></div>
      {!HE.balk && I.T(lang).reg && <p style={{ marginTop: 20, fontSize: 15 }}>{I.T(lang).reg}</p>}</div></footer>
    {m && house.from > 0 && <StickyBookBar position="sticky" from={house.from} unit={I.T(lang).nightS} cta={window.vhT(lang, 'price')} onCta={() => onNav('home#beschikbaarheid')} />}
    {alle && PO && <PO m={m} house={house} onClose={() => setAlle(false)} />}
  </div>;
}
// Boutique krijgt de complete opzet (kit/HuisCompleet.jsx); Zomerdal houdt voorlopig de dag bij het huis.
window.VHHuisEerst = p => vhS('he', null).dag ? <HuisEerst {...p} /> : <window.VHHuisCompleet {...p} />;
window.VHHE = { W, CSS, useScenes, helften, Plan, Prijs, Kalender, Eenheden, Balk, Beeld, Tekst };
})();
