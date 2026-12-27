// Alle stijlen, sfeer én informatie (Iemke, 24 dec 2026): vier soorten bezoekers moeten met de pagina uit de voeten kunnen.
// Rood wil snel prijs, datum en boeken: alles staat in het eerste scherm en in de balk die meeloopt. Blauw wil weten hoe het zit:
// cijfers, voorzieningen, plattegrond, prijzen, klimaat. Geel wil beleven: de deuren, de foto's, de zon, wat er te doen is.
// Groen wil vertrouwen: het verhaal van het huis, wie verhuurt, afspraken en vragen. Beweging houdt niemand op: de deuren gaan
// vanzelf open terwijl naam, prijs en datum al te lezen zijn.
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Icon, StickyBookBar } = NS;
const { vhS } = window;
const I = window.VH_I18N;
const { W, CSS, useScenes, helften, Plan, Prijs, Kalender, Eenheden, Balk } = window.VHHE;
const X2 = {
  nl: { aan: 'Aankomst', weg: 'Vertrek', gasten: 'Gasten', dag: 'Kies een datum', prijs: 'Bekijk je prijs', alle: 'Alle foto’s', wie: 'Wie komt er mee?', weer: p => 'Het weer in ' + p, nu: 'Komende dagen', jaar: 'Door het jaar', dagT: 'overdag', nacht: '’s nachts', zon: 'zonnige dagen', regen: 'kans op regen', kies: 'Tik op een maand. Elke gele stip is een zonnige dag.', bron: (a, b) => 'Gemiddelden ' + a + ' tot en met ' + b + '. Bron: Open-Meteo.', doen: p => 'Eropuit vanuit ' + p, foto: 'Foto', wat: 'Wat er is', weerK: 'Weer', omg: 'Omgeving', kamers: 'Kamers', fotos: 'Foto’s' },
  en: { aan: 'Arrival', weg: 'Departure', gasten: 'Guests', dag: 'Pick a date', prijs: 'See your price', alle: 'All photos', wie: 'Who’s coming?', weer: p => 'The weather in ' + p, nu: 'The next few days', jaar: 'Through the year', dagT: 'by day', nacht: 'at night', zon: 'sunny days', regen: 'chance of rain', kies: 'Tap a month. Each yellow dot is a sunny day.', bron: (a, b) => 'Averages from ' + a + ' to ' + b + '. Source: Open-Meteo.', doen: p => 'Days out from ' + p, foto: 'Photo', wat: 'What’s here', weerK: 'Weather', omg: 'Area', kamers: 'Rooms', fotos: 'Photos' },
  de: { aan: 'Anreise', weg: 'Abreise', gasten: 'Gäste', dag: 'Datum wählen', prijs: 'Preis ansehen', alle: 'Alle Fotos', wie: 'Wer kommt mit?', weer: p => 'Das Wetter in ' + p, nu: 'Die nächsten Tage', jaar: 'Im Jahresverlauf', dagT: 'tagsüber', nacht: 'nachts', zon: 'sonnige Tage', regen: 'Regenwahrscheinlichkeit', kies: 'Tippen Sie auf einen Monat. Jeder gelbe Punkt ist ein sonniger Tag.', bron: (a, b) => 'Durchschnitt ' + a + ' bis ' + b + '. Quelle: Open-Meteo.', doen: p => 'Ausflüge ab ' + p, foto: 'Foto', wat: 'Was es gibt', weerK: 'Wetter', omg: 'Umgebung', kamers: 'Räume', fotos: 'Fotos' }
};
const STIJL = `
.hc h2{font-size:clamp(36px,4.6vw,68px)}.hc section{scroll-margin-top:72px}.hc .he-w{max-width:1232px}
.hc-op{position:relative;display:grid;grid-template-columns:minmax(0,41fr) minmax(0,59fr);background:var(--he-nacht);color:#fff}
.hc-links{display:flex;flex-direction:column;min-height:min(calc(100svh - 150px),780px);padding:16px clamp(20px,3vw,48px) 40px;box-sizing:border-box}
.hc-plek{font-weight:600;min-height:44px;display:flex;align-items:center}
.hc h1{display:block;font-family:var(--font-display);line-height:.95;letter-spacing:-.02em;margin:auto 0 0;text-wrap:balance}
.hc-kop{font-size:clamp(20px,1.75vw,27px);line-height:1.35;margin:22px 0 auto;max-width:21em;text-wrap:balance}
.hc-feiten{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;margin-top:32px!important;font-size:17px}.hc-feiten li{display:flex;gap:12px;align-items:center;padding:11px 0;border-top:1px solid #ffffff59}
.hc-beeld{position:relative;overflow:hidden;min-height:340px}.hc-beeld img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hc-beeld .poort{animation:hc-door 2.6s .7s cubic-bezier(.6,0,.2,1) both;pointer-events:none}
@keyframes hc-door{0%{transform:scale(1);opacity:1}55%{opacity:1}100%{transform:scale(3.4);opacity:0;visibility:hidden}}
.hc-beeld .gevel.na{animation:hc-gevel 3s .7s cubic-bezier(.3,0,.2,1) both}@keyframes hc-gevel{from{transform:scale(1.16)}to{transform:none}}
.hc-nav{position:absolute;z-index:5;top:12px;right:clamp(16px,2vw,28px);display:flex;background:#fff;color:var(--text-1);padding:0 6px}
.hc-boek{position:relative;z-index:6;display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) auto;background:var(--he-vlak);color:var(--text-1)}
.hc-boek button{font:inherit;color:inherit;text-align:left;cursor:pointer;border:0;border-right:1px solid color-mix(in srgb,var(--text-1) 35%,transparent);background:none;padding:18px clamp(16px,2vw,32px);min-height:84px}.hc-boek>button:first-child{padding-left:clamp(20px,3vw,48px)}.hc-boek button:hover{background:#ffffff40}
.hc-boek span{display:block;font-size:15px}.hc-boek b{font-size:20px;font-weight:600;white-space:nowrap}
.hc-boek .ga{background:var(--he-knop,var(--he-nacht));color:#fff;font-weight:600;font-size:18px;padding-inline:clamp(28px,4vw,64px);border:0;text-align:center}.hc-boek .ga:hover{background:color-mix(in srgb,var(--he-knop,var(--he-nacht)) 82%,#fff)}
.hc-mee{position:sticky;z-index:40;top:0;height:0}.hc-mee>div{display:flex;align-items:center;gap:4px 26px;height:60px;padding-inline:clamp(20px,3vw,48px);background:#fff;border-bottom:1px solid var(--border-strong);font-size:16px;transform:translateY(-101%);visibility:hidden;transition:transform .3s,visibility .3s}.hc-mee.op>div{transform:none;visibility:visible}
.hc-mee .n{font:400 24px/1 var(--font-display);margin-right:auto;white-space:nowrap}.hc-mee .he-knop{min-height:44px;padding-inline:20px}.hc-mee b{white-space:nowrap}
.hc .hc-cijfers{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:28px 32px;padding-block:clamp(44px,5vw,76px)}.hc-cijfers b{display:block;font:400 clamp(42px,4.5vw,66px)/1 var(--font-display);letter-spacing:-.02em;white-space:nowrap;font-variant-numeric:lining-nums}.hc-cijfers span{display:block;margin-top:10px;line-height:1.35}
.hc-fotos{display:grid;grid-template-columns:repeat(12,1fr);grid-auto-rows:clamp(110px,14vw,212px);gap:clamp(6px,.8vw,12px)}
.hc-fotos button{position:relative;overflow:hidden;border:0;padding:0;background:var(--he-zacht);cursor:pointer;font:inherit;text-align:left}.hc-fotos img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1)}.hc-fotos button:hover img{transform:scale(1.04)}
.hc-fotos span{position:absolute;left:0;bottom:0;background:#fff;color:var(--text-1);padding:7px 14px 5px 12px;font-size:16px;line-height:1.35}.hc-fotos .alle{left:auto;right:0;background:var(--he-nacht);color:#fff;font-weight:600;padding:12px 20px}
.hc-fotos>:nth-child(1){grid-column:span 6;grid-row:span 3}.hc-fotos>:nth-child(2){grid-column:span 3;grid-row:span 3}.hc-fotos>:nth-child(3){grid-column:span 3}.hc-fotos>:nth-child(4){grid-column:span 3}.hc-fotos>:nth-child(5){grid-column:span 3}
.hc-fotos.n4>:nth-child(1){grid-row:span 2}.hc-fotos.n4>:nth-child(2){grid-row:span 2}.hc-fotos.n3>*{grid-column:span 4!important;grid-row:span 2!important}.hc-fotos.n2>*{grid-column:span 6!important;grid-row:span 2!important}.hc-fotos.n1>*{grid-column:1/-1!important}
.hc-kopje{display:flex;flex-wrap:wrap;gap:16px 48px;align-items:end;justify-content:space-between;margin-bottom:clamp(24px,3vw,44px)}
.hc-wat{padding-block:clamp(64px,8vw,120px)}.hc-groepen{columns:4 230px;column-gap:clamp(28px,3.4vw,52px)}.hc-groepen section{break-inside:avoid;padding-bottom:36px}.hc h3{font:400 27px/1.15 var(--font-display);margin-bottom:12px}
.hc-groepen li{display:grid;grid-template-columns:24px 1fr;gap:14px;padding:11px 0;border-top:1px solid var(--border);line-height:1.35;transition:background .2s,box-shadow .2s}.hc-groepen li small{display:block;font-size:15.5px;color:var(--text-2)}.hc-groepen li.licht{background:#ffe28a;box-shadow:-10px 0 #ffe28a,10px 0 #ffe28a}
.hc-wie{display:flex;flex-wrap:wrap;gap:0 24px;align-items:center;font-size:16px}.hc-wie button{min-height:44px;padding:0;background:none;border:0;border-bottom:3px solid transparent;font:inherit;font-weight:600;color:inherit;cursor:pointer}.hc-wie button[aria-pressed=true]{border-color:#e9b93a}
.hc .hc-afspraak{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px 52px;border-top:1px solid var(--border-strong);padding-top:22px}.hc-afspraak dt{font-weight:700}
.hc-kamers{background:var(--he-zacht);padding-block:clamp(64px,8vw,120px)}.hc-kamers h2{margin-bottom:clamp(24px,3vw,44px)}.hc-kamers .met{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:36px 24px}.hc-kamers button{display:block;width:100%;border:0;padding:0;background:none;cursor:pointer;margin-bottom:14px}.hc-kamers img{aspect-ratio:4/3;object-fit:cover}.hc .hc-kamers h3{margin-bottom:4px}.hc-kamers .met+dl{margin-top:44px!important}
.hc-duo{padding-block:clamp(64px,8vw,120px)}.hc-duo img{aspect-ratio:3/2;object-fit:cover}
.hc .he-zon{padding-top:clamp(64px,7vw,110px)}.hc .he-zon figure{margin-top:clamp(110px,14vw,220px)}.hc .he-zon figure .he-lijst{height:clamp(320px,46vw,620px)}
.hc-weer{background:var(--he-nacht);color:#fff;padding-block:clamp(64px,8vw,120px)}.hc-weer .r{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:40px clamp(36px,6vw,100px)}
.hc-weer h3{font:600 18px/1.4 var(--font-body);margin-bottom:14px}.hc-dagen li{display:grid;grid-template-columns:86px 30px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-top:1px solid #ffffff40;font-variant-numeric:tabular-nums}.hc-dagen li:first-child b{font-size:30px;font-weight:400;font-family:var(--font-display)}
.hc-mnd{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px}.hc-mnd button{position:relative;height:clamp(300px,30vw,390px);padding:0;border:0;border-radius:0;background:none;color:#fff;font:inherit;font-size:15px;cursor:pointer;font-variant-numeric:tabular-nums}.hc-mnd button[aria-pressed=true]{background:#ffffff1f}.hc-mnd button:hover{background:#ffffff14}
.hc-mnd .st{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:grid;grid-template-columns:repeat(4,7px);gap:3px}.hc-mnd .st i{width:7px;height:7px;border-radius:50%;background:#ffd76a}
.hc-mnd .bk{position:absolute;left:50%;width:min(22px,46%);transform:translateX(-50%)}.hc-mnd .gr,.hc-mnd .mn{position:absolute;left:0;right:0;text-align:center}.hc-mnd .mn{bottom:10px}.hc-mnd button[aria-pressed=true] .mn{font-weight:700}
.hc .hc-maand{display:flex;flex-wrap:wrap;gap:10px 34px;align-items:baseline;margin:22px 0 14px!important;border-top:1px solid #ffffff66;padding-top:18px}.hc-maand strong{font:400 clamp(30px,3vw,44px)/1 var(--font-display);min-width:4.6em}.hc-maand li b{font-size:24px;font-weight:600;margin-right:6px}
.hc-doen{padding-block:clamp(64px,8vw,120px) 0}.hc-doen figure{margin-bottom:clamp(28px,3.4vw,52px)}.hc-doen figure img{height:clamp(240px,34vw,470px);object-fit:cover}
.hc-lijsten{columns:3 280px;column-gap:clamp(28px,4vw,64px)}.hc-lijsten section{break-inside:avoid;padding-bottom:36px}.hc-lijsten li{padding:10px 0;border-top:1px solid var(--border);line-height:1.35}.hc-lijsten li b{font-weight:600}.hc-lijsten li span{display:block;font-size:15.5px;color:var(--text-2)}
/* Boutique: Bodoni op een kleinere optische maat, dan zijn de dunne lijnen steviger. */
.hc.boutique{font-variation-settings:'opsz' 11}.hc.boutique h1,.hc.boutique h2,.hc.boutique h3,.hc.boutique .hc-cijfers b,.hc.boutique .he-pr li b,.hc.boutique .he-groot,.hc.boutique .he-voet .naam,.hc.boutique .hc-mee .n,.hc.boutique .hc-maand strong,.hc.boutique .hc-dagen li:first-child b{font-weight:500;font-variation-settings:'opsz' 11}
.hc-nacht{color:#fff;background:radial-gradient(circle at 12% 18%,#fff 0 1.4px,transparent 2px),radial-gradient(circle at 31% 9%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 44% 14%,#fff 0 1.2px,transparent 1.8px),radial-gradient(circle at 63% 7%,#fff 0 1.4px,transparent 2px),radial-gradient(circle at 78% 15%,#fff 0 1px,transparent 1.6px),radial-gradient(circle at 91% 31%,#fff 0 1.3px,transparent 1.9px),var(--he-nacht);padding-block:clamp(64px,8vw,120px) 0}.hc-nacht .he-duo{padding-block:0}
.zomerdal .hc-fotos{max-width:1232px;margin-inline:auto;padding-inline:clamp(20px,4vw,40px)!important;gap:16px;padding-top:clamp(40px,5vw,72px)}.zomerdal .hc-fotos button{border:8px solid #fff;box-shadow:0 6px 20px rgba(20,20,40,.22);transition:transform .3s}.zomerdal .hc-fotos button:nth-child(odd){transform:rotate(-.7deg)}.zomerdal .hc-fotos button:nth-child(even){transform:rotate(.8deg)}.zomerdal .hc-fotos button:hover{transform:none}
@media(min-width:821px){.hc.zomerdal .hc-cijfers{display:flex;flex-wrap:wrap;justify-content:space-between;padding-bottom:0}.zomerdal .hc-cijfers li{max-width:200px}.zomerdal .hc-cijfers b{font-size:clamp(34px,3.7vw,52px)}}
/* Raster ("Strak"): naam over de hele breedte, foto en feiten in een vast raster eronder. */
.hc.raster h1,.hc.raster h2,.hc.raster h3{font-weight:800;letter-spacing:-.035em}.hc.raster .hc-cijfers b,.hc.raster .he-pr li b,.hc.raster .he-voet .naam{font-weight:800;letter-spacing:-.04em}
.hc-strak{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0 24px;padding:12px clamp(20px,3vw,48px) 0;min-height:min(calc(100svh - 150px),780px);grid-template-rows:auto auto minmax(300px,1fr);box-sizing:border-box}
.hc-strak .rij{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center}.hc-strak .hc-nav{position:static;padding:0;margin-right:-12px}
.hc .hc-strak h1{grid-column:1/-1;margin:6px 0 24px;font-size:min(var(--t),25svh);line-height:.86;letter-spacing:-.05em;white-space:nowrap}
.hc-strak .beeld{grid-column:1/9;position:relative;margin-left:calc(-1*clamp(20px,3vw,48px))}.hc-strak .beeld img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hc-strak .zij{grid-column:9/-1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:28px}.hc-strak .hc-kop{margin:0;font-weight:600}.hc-strak .hc-feiten{grid-template-columns:1fr}.hc-strak .hc-feiten li{border-color:var(--text-1)}
@media(max-width:1180px){.hc-mee .knopjes{display:none}}
@media(max-width:820px){
.hc-op{grid-template-columns:minmax(0,1fr)}.hc-beeld{order:-1;min-height:0;aspect-ratio:1/.84}.hc-links{min-height:0;padding:20px 20px 24px}.hc-plek{min-height:0;font-size:16px}.hc h1{margin-top:8px}.hc-kop{margin:12px 0 0;font-size:19px}.hc-feiten{margin-top:18px!important;font-size:16px;gap:0 18px}.hc-feiten li{padding:8px 0;gap:9px}
.hc-strak{display:block;min-height:0;padding:6px 20px 24px}.hc .hc-strak h1{white-space:normal;font-size:min(var(--k),62px);line-height:.92;margin:4px 0 18px}.hc-strak .beeld{margin-inline:-20px;aspect-ratio:1/.8}.hc-strak .hc-kop{margin-top:18px}.hc-strak .hc-feiten{grid-template-columns:1fr 1fr}
.hc-boek{grid-template-columns:1fr 1fr}.hc-boek button{min-height:64px;padding:11px 20px;border-bottom:1px solid color-mix(in srgb,var(--text-1) 35%,transparent)}.hc-boek>button:first-child{padding-left:20px}.hc-boek .ga{grid-column:1/-1;border:0}.hc-boek b{font-size:18px}
.hc-boek.van>:nth-child(n+3){display:none}.hc-mee{display:none}.hc .hc-cijfers{grid-template-columns:1fr 1fr}.hc-groepen,.hc-lijsten{columns:2;column-gap:20px;font-size:16px}.hc-groepen li{grid-template-columns:20px 1fr;gap:10px}.hc h3{font-size:22px;hyphens:auto}.hc-fotos{grid-auto-rows:27vw}.hc-fotos>:nth-child(n){grid-column:span 6!important;grid-row:span 2!important}.hc-fotos>:nth-child(1){grid-column:1/-1!important;grid-row:span 3!important}.hc-fotos.n4>:nth-child(4),.hc-fotos.n2>:nth-child(2){grid-column:1/-1!important;grid-row:span 2!important}
.hc-kamers .met{grid-template-columns:1fr 1fr!important;gap:24px 14px!important;font-size:16px}.hc-weer .r{grid-template-columns:minmax(0,1fr)}.hc-mnd{gap:0}.hc-mnd button{height:340px;font-size:13px}.hc-mnd .st{grid-template-columns:repeat(2,6px)}.hc-mnd .st i{width:6px;height:6px}.hc-maand strong{width:100%}.hc .hc-maand{gap:10px 28px}}
@media(prefers-reduced-motion:reduce){.hc-beeld .poort{display:none}.hc-beeld .gevel.na,.hc-fotos img{animation:none;transition:none}.hc-mee>div{transition:none}}
`;
const uniek = l => l.filter((x, i) => x && l.indexOf(x) === i);
const schoon = n => n.replace(/\s*\([^)]*\)/g, '').trim();
const WHO = [['kids', 'Kleine kinderen'], ['tieners', 'Tieners'], ['ouderen', 'Opa en oma'], ['sport', 'Sporters'], ['werk', 'Thuiswerkers']];

function Kop({ HE, T, X, Y, house, lang, setLang, naar }) {
  const naam = schoon(house.name), lang1 = Math.max(...naam.split(/\s+/).map(w => w.length), 7), K = window.VHKal.use();
  const dag = d => d.toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', { weekday: 'short', day: 'numeric', month: 'short' });
  const G = HE.gevel || HE.top, kies = () => naar('home#beschikbaarheid'), van = HE.eigenPrijs && house.from > 0;
  const zomer = window.VH_TPL === 'zomerdal', plaats = <span className="hc-plek">{uniek([house.place, house.region, house.alt]).join(', ')}</span>, zin = <p className="hc-kop">{T.kop}</p>;
  const feiten = <ul className="hc-feiten">{(vhS('facts', []) || []).slice(0, 6).map(([ic, t]) => <li key={t}><Icon name={ic} size={21} />{t}</li>)}</ul>;
  const taal = <div className="hc-nav he-taal" role="group" aria-label="Taal / Language">{['nl', 'de', 'en'].map(l => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l}</button>)}</div>;
  const MK = window.VH_MAAK, KK = (window.VHKoppen || {})[window.VH_TPL];
  const boek = <div className={'hc-boek' + (house.from > 0 ? ' van' : '')}><button onClick={kies}><span>{Y.aan}</span><b>{K.leeg ? Y.dag : dag(K.start)}</b></button><button onClick={kies}><span>{Y.weg}</span><b>{K.klaar ? dag(K.end) : Y.dag}</b></button>
    <button onClick={() => naar('boeken')}><span>{Y.gasten}</span><b>{house.guests}</b></button>{van ? <button onClick={() => naar('home#prijs')}><span>{X.vanaf}</span><b>€ {house.from} {X.nacht}</b></button> : <button onClick={kies}><span>{X.prijs}</span><b>{X.kies}</b></button>}
    <button className="ga" onClick={kies}>{Y.prijs}</button></div>;
  if (window.VH_TPL === 'longboard') return <header><window.VHSurf.Kop f={window.VH_MAAK || !HE.gevel ? G : HE.top} naam={naam} plaats={plaats} zin={zin} taal={taal} boek={boek} kies={<button className="he-knop" onClick={kies}>{X.kies}</button>}
    links={[['fotos', Y.fotos], ['voorzieningen', Y.wat], ['prijs', X.prijs], ['omgeving', Y.omg]].map(([k, l]) => <button key={k} className="he-link" onClick={() => naar('home#' + k)}>{l}</button>)} /></header>;
  return <header>{KK ? <KK.Kop f={G} naam={naam} lang={lang} plaats={plaats} taal={taal} zin={zin} feiten={feiten} h1={<h1 style={{ '--d': 'clamp(26px, min(' + (KK.vw / Math.max(lang1, naam.length > 16 ? 10 : 7)).toFixed(2) + 'vw, 14svh), ' + KK.px + 'px)', '--k': 'min(48px, ' + (150 / lang1).toFixed(1) + 'vw)' }}>{naam}</h1>} /> : window.VH_TPL === 'raster' ? <div className="hc-strak"><div className="rij">{plaats}{taal}</div><h1 style={{ '--t': (172 / Math.max(naam.length, 11)).toFixed(2) + 'vw', '--k': (136 / lang1).toFixed(1) + 'vw' }}>{naam}</h1>
    <div className="beeld"><img src={G.src} alt={G.bij || naam} fetchpriority="high" /></div><div className="zij">{zin}{feiten}</div></div> : zomer ? <window.VHZomerKop kleur={MK && MK.keuze.kleur !== 'eigen' ? [92, 80, 66].map(n => 'color-mix(in srgb, var(--he-vlak) ' + n + '%, var(--he-nacht))') : null} foto={G} naam={naam} taal={taal} tekst={<>{plaats}<h1 style={{ fontSize: 'clamp(min(50px, ' + (150 / lang1).toFixed(1) + 'vw), min(' + ((naam.length > 18 ? 36 : 47) / lang1).toFixed(2) + 'vw, 13svh), 124px)' }}>{naam}</h1>{zin}{feiten}</>} /> : <div className="hc-op">
    <div className="hc-links">{plaats}
      <h1 style={{ fontSize: 'clamp(46px, min(' + (63 / lang1).toFixed(2) + 'vw, 11.5svh), 116px)' }}>{naam}</h1>{zin}
      {feiten}</div>
    <div className="hc-beeld"><img className={'gevel' + (HE.gevel && HE.deur ? ' na' : '')} src={G.src} alt={G.bij || naam} fetchpriority="high" />
      {HE.gevel && HE.deur && <img className="poort" src={HE.top.src} alt="" style={{ transformOrigin: HE.deur.punt[0] + '% ' + HE.deur.punt[1] + '%' }} />}
      {taal}</div>
  </div>}
  {boek}</header>;
}
// Balk die meeloopt zodra het eerste scherm weg is: naar elk onderdeel en naar boeken in één klik.
function Mee({ X, Y, house, naar, van, weer }) {
  const ref = React.useRef(null), [op, setOp] = React.useState(false);
  React.useEffect(() => { const k = ref.current && ref.current.parentElement.querySelector('header'); if (!k) return; const io = new IntersectionObserver(L => setOp(!L[0].isIntersecting && L[0].boundingClientRect.top < 0)); io.observe(k); return () => io.disconnect(); }, []);
  return <nav ref={ref} className={'hc-mee' + (op ? ' op' : '')} aria-label={X.menu}><div><span className="n">{schoon(house.name)}</span>
    {[['fotos', Y.fotos], ['voorzieningen', Y.wat], ['huis', Y.kamers], ['prijs', X.prijs], weer && ['weer', Y.weerK], ['omgeving', Y.omg]].filter(Boolean).map(([k, l]) => <button key={k} className="he-link knopjes" onClick={() => naar('home#' + k)}>{l}</button>)}
    {van && <b>€ {house.from} {X.nacht}</b>}<button className="he-knop" onClick={() => naar('home#beschikbaarheid')}>{X.kies}</button></div></nav>;
}
function Fotos({ F, Y, open }) {
  const L = F.length > 5 ? F.slice(0, 5) : F; if (!L.length) return null;
  return <section id="fotos" className={'hc-fotos n' + L.length} style={{ paddingInline: 'clamp(6px,.8vw,12px)' }}>{L.map((f, i) => <button key={f.key} onClick={open} aria-label={Y.alle + (f.bij ? ': ' + f.bij : '')}><img src={f.src} alt={f.bij} loading="lazy" decoding="async" />{f.bij && <span>{f.bij}</span>}{i === L.length - 1 && <span className="alle" style={{ bottom: 'auto', top: 0 }}>{Y.alle}</span>}</button>)}</section>;
}
function Wat({ T, X, Y }) {
  const [wie, setWie] = React.useState(null), G = (vhS('amen', []) || []).map(([k, , it]) => [k, it.filter(x => x[2] === 'ja')]).filter(g => g[1].length), tag = x => String(x[4] || '').split(',');
  const kan = WHO.filter(([k]) => G.some(g => g[1].some(x => tag(x).includes(k)))), rest = (T.afspraken || []).length ? T.afspraken : (vhS('rulesVoorbeeld', false) ? [] : (vhS('rules', []) || []).slice(0, 4).map(r => ['', r]));
  if (!G.length) return null;
  return <section className="he-w hc-wat" id="voorzieningen"><div className="hc-kopje"><h2>{X.is}</h2>{kan.length > 1 && <div className="hc-wie" role="group" aria-label={Y.wie}><span>{Y.wie}</span>{kan.map(([k, l]) => <button key={k} aria-pressed={wie === k} onClick={() => setWie(wie === k ? null : k)}>{I.ui(l)}</button>)}</div>}</div>
    <div className="hc-groepen">{G.map(([k, it]) => <section key={k}><h3>{k}</h3><ul>{it.map(x => <li key={x[1]} className={wie && tag(x).includes(wie) ? 'licht' : undefined}><Icon name={x[0]} size={22} /><span>{x[1]}{x[3] && <small>{x[3]}</small>}</span></li>)}</ul></section>)}</div>
    {rest.length > 0 && <dl className="hc-afspraak">{rest.map(([a, b]) => <div key={a + b}>{a && <dt>{a}</dt>}<dd>{b}</dd></div>)}</dl>}</section>;
}
// Kleur van een temperatuur: van koel blauw via licht geel naar warm oranje.
const kleur = t => { const S = [[0, 127, 170, 214], [13, 226, 220, 178], [22, 246, 190, 92], [32, 232, 106, 58]], i = Math.max(1, S.findIndex(s => t <= s[0])), b = t > 32 ? S[3] : S[i], a = t > 32 ? S[3] : S[i - 1], f = b === a ? 0 : Math.max(0, (t - a[0]) / (b[0] - a[0])); return 'rgb(' + [1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * f)).join(',') + ')'; };
function Weer({ weer, klimaat, Y, lang, plek, m }) {
  const M = klimaat && klimaat.maanden, best = M ? M.reduce((b, x, i) => x.zonnigeDagen > M[b].zonnigeDagen ? i : b, 0) : 0, [mnd, setMnd] = React.useState(null), i = mnd == null ? best : mnd;
  if (!weer && !M) return null;
  const D = weer ? weer(I.T(lang)) : null, KT = window.vhKlimaatTekst[lang] || window.vhKlimaatTekst.nl, lo = M && Math.min(...M.map(x => x.tmin)), hi = M && Math.max(...M.map(x => x.tmax)), y = t => 45 + (hi - t) / Math.max(1, hi - lo) * 37;
  const naam = n => { const s = new Date(2026, n, 15).toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', { month: 'long' }); return s.charAt(0).toUpperCase() + s.slice(1); };
  return <section className="hc-weer" id="weer"><div className="he-w"><h2 style={{ marginBottom: 'clamp(28px,3.4vw,52px)' }}>{Y.weer(plek)}</h2><div className="r" style={D && M ? null : { gridTemplateColumns: 'minmax(0,1fr)' }}>
    {D && <div><h3>{Y.nu}</h3><ul className="hc-dagen">{D.days.map((d, n) => <li key={n}><span>{d.day}</span><Icon name={d.icon} size={26} /><b>{d.max}°</b><span>{d.min}°</span></li>)}</ul>{D.snow && <p style={{ marginTop: 14 }}>{I.ui('Berg')} {D.snow.mountain}, {I.ui('Dal')} {D.snow.valley}</p>}</div>}
    {M && <div><h3>{Y.jaar}</h3><div className="hc-mnd" role="group" aria-label={Y.jaar}>{M.map((x, n) => <button key={n} aria-pressed={n === i} aria-label={naam(n)} onClick={() => setMnd(n)} onMouseEnter={m ? undefined : () => setMnd(n)}>
        <span className="st" aria-hidden="true">{Array.from({ length: Math.round(x.zonnigeDagen) }, (_, j) => <i key={j}></i>)}</span>
        <span className="gr" style={{ top: 'calc(' + y(x.tmax) + '% - 24px)' }}>{Math.round(x.tmax)}°</span><span className="bk" style={{ top: y(x.tmax) + '%', height: y(x.tmin) - y(x.tmax) + '%', background: 'linear-gradient(' + kleur(x.tmax) + ',' + kleur(x.tmin) + ')' }}></span><span className="mn">{KT.mo[n]}</span></button>)}</div>
      <ul className="hc-maand" aria-live="polite"><li><strong style={{ display: 'block' }}>{naam(i)}</strong></li><li><b>{Math.round(M[i].tmax)}°</b>{Y.dagT}</li><li><b>{Math.round(M[i].tmin)}°</b>{Y.nacht}</li><li><b>{Math.round(M[i].zonnigeDagen)}</b>{Y.zon}</li><li><b>{Math.round(M[i].kansNeerslag)}%</b>{Y.regen}</li></ul>
      <p style={{ fontSize: 15 }}>{Y.kies} {Y.bron(klimaat.van, klimaat.tot)}</p></div>}
  </div></div></section>;
}
function Doen({ HE, X, Y, lang, plek, foto, m, onNav }) {
  const D = I.data(lang), G = {};
  (window.VH_DATA.places || []).forEach((p, i) => { const t = D && D.places && D.places[i]; if (/^(zwembad|swimming pool|schwimmbad|restaurant|caf|supermar|bakker|bakery|bäcker|slager|butcher|metzger)/i.test(p.category) || (t && /^(swimming pool|schwimmbad|supermar|baker|bäcker|butcher|metzger)/i.test(t[0])) || !p.name) return; (G[p.cat] = G[p.cat] || []).push([p.name, t ? t[0] : p.category, t ? t[1] : p.distance, t ? t[3] : p.tip]); });
  const L = Object.entries(G).map(([k, l]) => [I.ui(k), l.slice(0, 3).map(([n, c, a, tip]) => [n, [c, a].filter(Boolean).join(', ') + (tip ? '. ' + tip : '')])]).concat((vhS('food', []) || []).map(([k, , l]) => [k, l.slice(0, 4).map(([n, d, w]) => [n, uniek([d, w]).join(', ')])]));
  const eigen = (HE.ligging || {}).punten || [], pics = (vhS('areaPics', []) || []).length > 0;
  if (!L.length && !eigen.length) return null;
  return <section className="hc-doen" id="omgeving"><div className="he-w"><div className="hc-kopje"><h2>{Y.doen(plek)}</h2>{eigen.length > 0 && <p style={{ maxWidth: '26em' }}>{eigen.map(([a, b]) => <span key={b} style={{ display: 'block' }}><b>{a}</b> {b}</span>)}</p>}</div>
    {foto && <figure><img src={foto.src} alt={foto.bij} loading="lazy" decoding="async" />{foto.bij && <figcaption>{foto.bij}</figcaption>}</figure>}
    <div className="hc-lijsten">{L.map(([k, l]) => <section key={k}><h3>{k}</h3><ul>{l.map(([n, t], i) => <li key={n + i}><b>{n}</b>{t && <span>{t}</span>}</li>)}</ul></section>)}</div>
    {pics && <window.VHAreaPhotos m={m} />}
    <button className="he-link he-lijn" onClick={() => onNav('omgeving')}>{X.meer}</button></div></section>;
}
// Zonder plattegrond: elke ruimte met foto als kaart, de rest als regels eronder.
function Kamers({ X, Y, open, al = [] }) {
  const L = window.vhRoomList(vhS('unit', 'main')).map(r => ({ ...r, photos: r.photos.filter(f => !al.includes(f)) })).filter(r => r.photos.length || r.note), met = L.filter(r => r.photos.length), los = L.filter(r => !r.photos.length);
  if (!L.length) return null;
  return <section className="hc-kamers" id="huis"><div className="he-w"><h2>{Y.kamers}</h2>
    {met.length > 0 && <ul className="met">{met.map(r => <li key={r.room}><button onClick={open} aria-label={X.kamers + ': ' + I.ui(r.room)}><img src={r.photos[0]} alt="" loading="lazy" decoding="async" /></button><h3>{I.ui(r.room)}</h3>{r.note && <p>{r.note}</p>}</li>)}</ul>}
    {los.length > 0 && <dl className="hc-afspraak">{los.map(r => <div key={r.room}><dt>{I.ui(r.room)}</dt><dd>{r.note}</dd></div>)}</dl>}</div></section>;
}
function Verhaal({ h, i }) {
  const f = h.fotos[0];
  if (h.vorm === 'zon' && f) return <section className="he-zon" data-scene="door"><span className="bol" aria-hidden="true"></span><div className="he-w"><div className="he-txt">{h.t && <h2>{h.t}</h2>}{h.p && <p>{h.p}</p>}</div></div><figure><div className="he-lijst" data-scene="door"><img src={f.src} alt={f.bij} loading="lazy" decoding="async" /></div>{f.bij && <figcaption>{f.bij}</figcaption>}</figure></section>;
  if (h.vorm === 'nacht' && f) return <section className="hc-nacht"><div className="he-w he-duo"><figure><img src={f.src} alt={f.bij} loading="lazy" decoding="async" />{f.bij && <figcaption>{f.bij}</figcaption>}</figure><div className="he-txt">{h.t && <h2>{h.t}</h2>}{h.p && <p>{h.p}</p>}</div></div></section>;
  if (!h.t && !h.p) return null;
  return <section className="hc-duo"><div className={f ? 'he-w he-duo' + (i % 2 ? ' om' : '') : 'he-w'} style={{ paddingBlock: 0 }}>{f && <figure><img src={f.src} alt={f.bij} loading="lazy" decoding="async" />{f.bij && <figcaption>{f.bij}</figcaption>}</figure>}<div className="he-txt">{h.t && <h2>{h.t}</h2>}{h.p && <p>{h.p}</p>}</div></div></section>;
}
function HuisCompleet(p) {
  const { m, house, lang, onNav } = p, HE = vhS('he', null), T = HE.tekst, X = W[lang] || W.nl, Y = X2[lang] || X2.nl, ref = React.useRef(null), PO = window.VHPhotoOverlay, D = vhS('direct', null);
  const [alle, setAlle] = React.useState(false), [weer, setWeer] = React.useState(null), [klimaat, setKlimaat] = React.useState(null);
  useScenes(ref, lang + window.VH_TPL);
  React.useEffect(() => { let on = true; window.vhWeer().then(f => on && setWeer(() => f)).catch(() => {}); window.vhKlimaat().then(k => on && setKlimaat(k)).catch(() => {}); return () => { on = false; }; }, []);
  // Eerst de foto's van het huis bij elkaar; een foto die bij een verhaal hoort of al bovenaan staat, komt daar.
  const H = HE.hoofdstukken.filter(h => h.vorm !== 'plan'), vast = HE.geschreven ? H.filter(h => h.t || h.p).flatMap(h => h.fotos.slice(0, 1).map(f => f.key)).concat(T.eropuit || []) : [], kop = (HE.gevel || HE.top).key;
  const F = (HE.fotos || []).filter(f => f.key !== kop && !vast.includes(f.key) && !(HE.gevel && f.key === HE.top.key)), in5 = F.slice(0, 5).map(f => f.key);
  const V = H.map(h => ({ ...h, fotos: h.fotos.filter(f => vast.includes(f.key) || !in5.includes(f.key)) })).reduce((l, h) => { const v = l[l.length - 1]; if (v && !h.t && !h.fotos.length && v.vorm !== 'zon') v.p = [v.p, h.p].filter(Boolean).join(' '); else l.push(h); return l; }, []), voor = V.filter(h => !['zon', 'nacht'].includes(h.vorm)), zon = V.filter(h => ['zon', 'nacht'].includes(h.vorm));
  const plan = HE.plan && (HE.hoofdstukken.find(h => h.vorm === 'plan') || { t: X.huis, p: '' }), multi = (house.units || []).length > 1, plek = house.place || house.region || schoon(house.name), van = HE.eigenPrijs && house.from > 0;
  const cijfers = T.cijfers || [], af = (HE.fotos || []).find(f => (T.eropuit || []).includes(f.key));
  // Dezelfde onderdelen in elke stijl; Surf zet ze tussen de grote foto's (kit/Surf.jsx).
  const surf = window.VH_TPL === 'longboard', vragen = <window.VHVragen m={m} lang={lang} />, rond = <>
      <Weer weer={weer} klimaat={klimaat} Y={Y} lang={lang} plek={plek} m={m} />
      <Doen HE={HE} X={X} Y={Y} lang={lang} plek={plek} foto={af} m={m} onNav={onNav} />
      <window.VHLigging m={m} house={house} lang={lang} />
      {HE.agenda && <window.VHAgenda m={m} lang={lang} />}{HE.blog && <window.VHBlog m={m} />}
      {D && !D.voorbeeld && window.VHDirect && <window.VHDirect m={m} lang={lang} onNav={onNav} />}
  </>, B = { wat: <Wat T={T} X={X} Y={Y} />, vragen, rond: surf ? <>{rond}{vragen}</> : rond, reviews: HE.reviews && <window.VHReviews {...p} />,
    huis: al => <>{plan && <Plan plan={HE.plan} h={plan} X={X} lang={lang} />}{!plan && !multi && <Kamers X={X} Y={Y} al={al} open={() => setAlle(true)} />}{multi && <Eenheden {...p} X={X} />}</>,
    boeken: <><Kalender {...p} X={X} /><Prijs HE={HE} T={T} X={X} lang={lang} house={house} /></> };
  return <div ref={ref} className={'he hc ' + window.VH_TPL}><style>{CSS + STIJL + window.VHKoppen.css + window.VHSurf.css}</style>
    {window.VH_MAAK && window.VHMaakEigen && <window.VHMaakEigen naam={schoon(house.name)} fotos={HE.fotos} vergelijk={(HE.balk || {}).vergelijk} />}
    {HE.balk && !window.VH_MAAK && <Balk B={HE.balk} X={X} />}
    <Kop HE={HE} T={T} X={X} Y={Y} house={house} lang={lang} setLang={p.setLang} naar={onNav} />
    <Mee X={X} Y={Y} house={house} naar={onNav} van={van} weer={!!(weer || klimaat)} />
    {surf ? <window.VHSurf.Main HE={HE} T={T} B={B} kop={kop} alle={() => setAlle(true)} wat={Y.alle} /> : <main>
      {cijfers.length > 0 && <section className="he-w"><ul className="hc-cijfers">{cijfers.map(([n, t]) => <li key={t}><b>{n}</b><span>{t}</span></li>)}</ul></section>}
      <Fotos F={F} Y={Y} open={() => setAlle(true)} />
      {B.wat}{B.huis()}{B.boeken}{B.reviews}
      {voor.map((h, i) => <Verhaal key={i} h={h} i={i} />)}{zon.map((h, i) => <Verhaal key={'z' + i} h={h} i={i} />)}
      {B.rond}
      {(T.eigenaar || HE.eigenaarFoto) && <Verhaal h={{ t: HE.naam, p: T.eigenaar, fotos: HE.eigenaarFoto ? [HE.eigenaarFoto] : [] }} i={1} />}
      {B.vragen}
    </main>}
    <footer className="he-voet"><div className="he-w"><p className="naam">{helften(house.name).join(' ')}</p><p style={{ marginTop: 20 }}>{house.address}. {HE.naam && !/^de /i.test(HE.naam) ? X.eigN(HE.naam) : X.eig}</p>{HE.contact && <p>{HE.contact}</p>}
      <div className="o"><button className="he-knop wit" onClick={() => onNav('home#beschikbaarheid')}>{X.kies}</button><button className="he-link" onClick={() => onNav('omgeving')}>{X.meer}</button><button className="he-link" onClick={() => onNav('privacy')}>{window.vhPrivacyTitel ? window.vhPrivacyTitel(lang) : 'Privacy'}</button><a href="https://huusta.com" target="_blank" rel="noopener">{X.door}</a><a href={vhS('adminHref', '#')}>{X.beheer}</a>{vhS('huustaPrivacy', '') && <a href={vhS('huustaPrivacy', '')} target="_blank" rel="noopener">Privacy Huusta</a>}</div>
      {!HE.balk && I.T(lang).reg && <p style={{ marginTop: 20, fontSize: 15 }}>{I.T(lang).reg}</p>}</div></footer>
    {m && house.from > 0 && <StickyBookBar position="sticky" from={house.from} unit={I.T(lang).nightS} cta={window.vhT(lang, 'price')} onCta={() => onNav('home#beschikbaarheid')} />}
    {alle && PO && <PO m={m} house={house} onClose={() => setAlle(false)} />}
  </div>;
}
window.VHHuisCompleet = HuisCompleet;
})();
