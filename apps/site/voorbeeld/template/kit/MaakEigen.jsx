// "Maak hem van jou" (Iemke, 24 dec 2026): eerst zien wat wij in gedachten hadden, dan kiest de eigenaar zelf sfeer, kleur en
// hoofdfoto. De site erboven verandert meteen mee. Daarna vijf vragen over verhuren, een advies met prijs en de vraag om een offerte.
// Alleen in het Nederlands: dit paneel is voor de eigenaar, niet voor gasten.
// Gegevens en opslaan: window.VH_MAAK (apps/voorbeeld/preview.js, maakEigen). Kleuren: window.VH_PALET (opzet.js).
(() => {
const SFEER = window.VH_KLAAR || ['boutique', 'zomerdal', 'raster'];
// Achtergrond van elke tegel: donker, vol van kleur, licht of wit.
const TEGEL = { boutique: 'nacht', zomerdal: 'vlak', alpenlicht: 'zacht', hutte: 'nacht', spinnaker: 'nacht', longboard: 'vlak' };
const PLATFORMS = 'Airbnb, Booking.com en Expedia';
const T = {
  balk: n => 'Dit hadden wij in gedachten voor ' + n + '.', open: 'Maak hem van jou', dicht: 'Sluiten', vergelijk: 'Vergelijk met jullie huidige site', stap: ['Sfeer', 'Kleur', 'Foto', 'Verhuren', 'Advies'], vraag: ['Welke sfeer past bij jullie huis?', 'Welke kleuren vinden jullie mooi?', 'Welke foto komt bovenaan?'],
  sfeer: { boutique: ['Landgoed', 'Klassiek en rustig'], zomerdal: ['Zonnig', 'Warm en speels'], raster: ['Strak', 'Modern en helder'], alpenlicht: ['Alpen', 'Fris en ruim'], hutte: ['Hut', 'Knus en warm'], spinnaker: ['Zeilen', 'Maritiem en stoer'], longboard: ['Surf', 'Vrolijk en zacht'] }, kleur: { eigen: 'Bij jullie foto’s', olijf: 'Olijf', terracotta: 'Terracotta', zee: 'Zee', lavendel: 'Lavendel', zon: 'Zon' },
  nood: { kop: 'Maak hem van jou', p: n => 'Dit is ons idee voor ' + n + '. Welke sfeer past bij jullie? Tik erop en je ziet het meteen op je eigen site.', ja: 'Kies zelf kleuren en foto', alle: 'Bekijk alle stijlen en kleuren', nee: 'Nu niet, ik kijk verder', door: 'Verder met jullie ontwerp' },
  ons: 'Ons idee', verder: 'Verder', terug: 'Vorige vraag', advies: 'Bekijk ons advies', foto: 'Foto',
};
// Vragen over verhuren; samen bepalen ze het advies. 'als' = alleen vragen als dat past bij een eerder antwoord.
const VRAGEN = [
  { id: 'kanaal', v: 'Waar willen jullie gasten vandaan halen?', o: [['eigen', 'Alleen via onze eigen site'], ['ook', 'Ook via ' + PLATFORMS.replace(' en ', ' of ')]] },
  { id: 'accounts', als: a => a.kanaal === 'ook', v: 'Staan jullie daar nu al op?', o: [['meer', 'Ja, op meer dan één'], ['een', 'Ja, op één'], ['geen', 'Nog niet']] },
  { id: 'weken', v: h => 'Hoeveel weken per jaar ' + (h.stuks > 1 ? 'is een appartement nu ongeveer verhuurd?' : 'is jullie huis nu ongeveer verhuurd?'), o: [['weinig', 'Minder dan 5 weken'], ['tien', '5 tot 10 weken'], ['twintig', '10 tot 20 weken'], ['meer', 'Meer dan 20 weken'], ['weetniet', 'Nog niet, of dat weet ik niet']] },
  { id: 'prijs', als: (a, h) => !h.nacht, v: h => 'Wat vragen jullie ongeveer per nacht' + (h.stuks > 1 ? ' voor één appartement?' : '?'), o: [['p75', '€ 75'], ['p100', '€ 100'], ['p150', '€ 150'], ['p200', '€ 200'], ['p300', '€ 300 of meer'], ['weetniet', 'Dat weet ik nog niet']] },
  { id: 'url', v: 'Hebben jullie al een eigen webadres?', o: [['ja', 'Ja, en dat willen we houden'], ['nee', 'Nee, nog niet'], ['weetniet', 'Dat weet ik niet']] },
  { id: 'inrichten', v: 'Hoe willen jullie de site inrichten?', o: [['zelf', 'Zelf', 'Met een stappenplan en hulp van AI'], ['samen', 'Samen met Huusta', 'In een gesprek zetten we alles goed']] },
  { id: 'wensen', meer: true, v: 'Wat vinden jullie belangrijk? Kies er zoveel je wilt.', o: [['omgeving', 'Weer en tips over de omgeving'], ['reviews', 'Reviews van gasten op de site'], ['map', 'Een digitale welkomstmap'], ['prijzen', 'Prijzen automatisch naar de platforms'], ['inbox', 'Berichten van alle platforms op één plek'], ['dynamisch', 'Prijzen die meebewegen met vakanties'], ['promotie', 'Blogs en social posts over ons huis']] },
];
// Advies: Basis tenzij een antwoord iets vraagt dat alleen in Plus zit. Premium is nog niet te koop en wordt dus alleen genoemd.
// Inhoud van de pakketten: de vergelijkingstabel op huusta.com/#vergelijk.
const advies = a => a.inrichten === 'samen' || a.accounts === 'meer' || (a.wensen || []).some(w => ['omgeving', 'reviews', 'map', 'prijzen', 'inbox'].includes(w)) ? 'plus' : 'basis';
// "Wat krijg ik daar dan voor?" (Iemke, 27 dec 2026): zes punten van het pakket, in de woorden van hun antwoorden. Alleen wat nu werkt
// als ze starten; de rest staat eronder als binnenkort of later. Nieuw onderdeel klaar? Dan hier en op huusta.com/alles bijwerken.
function krijgt(a, pakket) {
  const w = a.wensen || [], P = pakket === 'plus', ook = a.kanaal === 'ook';
  return [
    ['Een eigen site zoals deze', 'In de stijl die jullie net kozen, in het Nederlands, Duits en Engels.'],
    a.url === 'ja' ? ['Jullie eigen webadres blijft', 'Wij koppelen het aan de nieuwe site.'] : ['Een eigen webadres', 'Wij regelen het. Het zit bij de prijs in.'],
    ['Gasten boeken direct bij jullie', 'Zonder commissie. Ze maken de aanbetaling en de rest rechtstreeks naar jullie over.'],
    !ook ? ['Prijzen en agenda in eigen hand', 'Seizoensprijzen, een minimum aantal nachten en jullie eigen weken, ook vanaf je telefoon.']
      : P ? ['Eén agenda voor alle platforms', 'Prijzen en beschikbaarheid gaan live naar ' + PLATFORMS + '. Het aansluiten kan een paar weken duren.']
        : ['Agenda gekoppeld aan de platforms', 'Bezette dagen gaan heen en weer met ' + PLATFORMS + '. Dat kan enkele uren duren.'],
    P ? [w.includes('reviews') ? 'Reviews van jullie gasten' : w.includes('map') ? 'Een digitale welkomstmap' : 'Weer en tips over de omgeving',
        'Ook ' + [!w.includes('reviews') && 'reviews van gasten', !(w.includes('map') && !w.includes('reviews')) && 'een digitale welkomstmap', (w.includes('reviews') || w.includes('map')) && 'weer en tips over de omgeving'].filter(Boolean).join(' en ') + '.']
      : ['Mails aan gasten gaan vanzelf', 'Bevestiging, betaalherinnering en informatie voor de aankomst.'],
    P ? ['Wij richten hem samen met jullie in', a.inrichten === 'samen' ? 'In een gesprek lopen we huis, prijzen en wensen door. Daarna passen jullie alles zelf aan.' : 'Een intakegesprek zit erbij. Daarna passen jullie alles zelf aan.']
      : ['Zelf inrichten, met hulp', 'Een stappenplan en AI voor teksten en vertalingen. Wij helpen per telefoon en mail.'],
  ];
}
function later(a, pakket) {
  const w = a.wensen || [], P = pakket === 'plus', x = [w.includes('dynamisch') && 'prijzen die meebewegen met vakanties', w.includes('promotie') && 'blogs en social posts'].filter(Boolean).join(' en ');
  return [
    a.accounts === 'geen' && 'Een account bij een platform maken jullie zelf aan. Daarna koppelen wij het.',
    P && w.includes('inbox') && 'Binnenkort: berichten van alle platforms op één plek. Dat hoort dan bij Plus.',
    x && 'Binnenkort: ' + x + '. Dat hoort bij Premium. Overstappen kan later.',
    !P && 'Weer, omgevingstips, reviews en de welkomstmap zitten niet in Basis. Die zie je nu wel in het voorbeeld.',
  ].filter(Boolean);
}
const eur = n => '€ ' + Number(n).toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const CSS = `
.me-balk{position:relative;z-index:30;background:#01292f;color:#fff;display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center;justify-content:space-between;min-height:64px;padding:8px clamp(18px,3vw,40px);box-sizing:border-box;font:600 16px/1.4 system-ui,sans-serif}
.me button,.me-balk button{font:inherit;cursor:pointer}.me-knop{background:#01292f;color:#fff;border:0;border-radius:6px;padding:0 22px;min-height:46px;font-weight:600!important;text-decoration:none;display:inline-flex;align-items:center}.me-knop:hover{background:#0b4650}.me-knop.wit{background:#fff;color:#01292f;box-shadow:inset 0 0 0 1.5px #01292f}
.me{position:fixed;z-index:200;inset:auto 0 0;background:#fff;color:#01292f;font:16px/1.4 system-ui,sans-serif;box-shadow:0 -10px 36px rgba(1,41,47,.24);animation:me-op .35s cubic-bezier(.2,.8,.2,1);max-height:62svh;overflow:auto}@keyframes me-op{from{transform:translateY(100%)}}
.me-top{display:flex;align-items:center;gap:4px;padding:0 clamp(10px,3vw,40px);border-bottom:1px solid #01292f2e}.me-top button{background:none;border:0;border-bottom:3px solid transparent;color:inherit;min-height:50px;padding:0 14px}.me-top button[aria-current]{border-color:#01292f;font-weight:700}.me-top .x{margin-left:auto;text-decoration:underline;text-underline-offset:3px}
.me-in{padding:14px clamp(18px,3vw,40px) 18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 28px;align-items:end}.me-in h2{grid-column:1/-1;font:700 19px/1.3 system-ui,sans-serif;margin:0;letter-spacing:0}
.me-rij{display:flex;gap:12px;overflow-x:auto;padding:4px;margin:-4px;scrollbar-width:thin}.me-rij>button{flex:0 0 auto;padding:0;border:0;background:none;color:inherit;text-align:left;font-size:15px}
.me-rij .v{display:block;border-radius:6px;overflow:hidden;margin-bottom:7px;outline:1px solid #01292f33;outline-offset:-1px}.me-rij>button[aria-pressed=true] .v{outline:3px solid #01292f;outline-offset:2px}.me-rij small{font-size:14px;display:block;color:#33545a}
.me-sfeer .v{width:210px;height:92px;display:grid;place-items:center;text-align:center;padding:8px;box-sizing:border-box;font:var(--display-weight) 25px/1.05 var(--font-display)}
.me-kleur .v{width:118px;height:78px;display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}.me-kleur .v i:first-child{grid-row:1/3}
.me-foto .v{width:138px;height:92px}.me-foto img{width:100%;height:100%;object-fit:cover;display:block}
.me textarea{width:100%;box-sizing:border-box;min-height:84px;font:inherit;font-size:16px;padding:10px 12px;border:1.5px solid #01292f;border-radius:6px;resize:vertical;color:inherit;background:#fff}.me-acties{display:flex;gap:10px;flex-wrap:wrap}.me p{margin:0}.me .me-meet{grid-column:1/-1;font-size:14px;color:#33545a}
.me :focus-visible,.me-balk :focus-visible{outline:3px solid #f9b233;outline-offset:2px}
.me-keus{display:flex;flex-wrap:wrap;gap:10px}.me-keus button{background:#fff;color:inherit;border:1.5px solid #01292f;border-radius:6px;min-height:50px;padding:9px 18px;text-align:left}.me-keus button:hover{background:#eef3f3}.me-keus button[aria-pressed=true]{background:#01292f;color:#fff}.me-keus small{display:block;font-size:14px;opacity:.85}
.me-terug{background:none;border:0;color:inherit;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 14px 0 0}
.me.breed{max-height:84svh}.me-advies>h2,.me-advies .som{grid-column:1/-1}.me-advies>h2{margin:0!important}.me-advies .som{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:20px clamp(24px,4vw,56px);background:#fdf0d3;border-radius:8px;padding:20px clamp(18px,2vw,28px)}.me-advies .som .prijs b{font-size:34px}@media(max-width:820px){.me-advies .som .prijs b{font-size:29px;white-space:nowrap}}.me-advies a{color:inherit}
.me-advies{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px clamp(24px,4vw,56px);padding:20px clamp(18px,3vw,40px) 24px}.me-advies h2{font:700 27px/1.2 system-ui,sans-serif;margin:0 0 12px}.me-advies h3{font:700 16px/1.4 system-ui,sans-serif;margin:0 0 6px}.me-advies .prijs{font-size:19px;font-weight:600}.me-advies .prijs b{font-size:40px;line-height:1.1}.me-advies p+p{margin-top:8px}.me-advies .klein{font-size:15px;color:#33545a}
.me-advies .krijg{grid-column:1/-1}.me-advies .krijg h3{font-size:23px;line-height:1.25;margin-bottom:12px}.me-advies .krijg ul{list-style:none;margin:0 0 14px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px clamp(24px,3vw,44px)}.me-advies .krijg li{padding-top:11px;border-top:2px solid #01292f}.me-advies .krijg li b{display:block;font-size:18px;line-height:1.3;margin-bottom:3px}.me-advies .krijg p:last-child{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin-top:16px}.me-advies .vraag h3{font-size:23px;line-height:1.25}.me-advies label{display:block;font-weight:600;margin-bottom:10px}.me-advies input{display:block;width:100%;box-sizing:border-box;min-height:46px;font:inherit;padding:0 12px;border:1.5px solid #01292f;border-radius:6px;margin-top:4px;color:inherit;background:#fff}.me-advies label textarea{display:block;margin-top:4px;min-height:70px}.me-top button:disabled{opacity:.6;cursor:default}
.me-knop.geel{background:#f9b233;color:#01292f}.me-knop.geel:hover{background:#ffc658}
.me-smal{position:fixed;z-index:60;inset:0 0 auto;box-sizing:border-box;height:var(--me-smal);display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 clamp(14px,3vw,40px);background:#01292f;color:#fff;font:600 15px/1.2 system-ui,sans-serif;animation:me-neer .25s cubic-bezier(.2,.8,.2,1)}@keyframes me-neer{from{transform:translateY(-100%)}}
.me-smal span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.me-vast{flex:none;font:inherit;min-height:44px;padding:0 18px;cursor:pointer}
/* De balk houdt boven in beeld zijn eigen strook: sprongen en meelopende onderdelen blijven eronder. */
:root{--me-smal:56px;scroll-padding-top:64px}
.me-sluier{position:fixed;z-index:190;inset:0;display:grid;place-items:center;padding:16px;background:rgba(1,41,47,.38);animation:me-in .3s both}@keyframes me-in{from{opacity:0}}
.me-pop{position:relative;box-sizing:border-box;width:min(760px,100%);max-height:100%;overflow:auto;padding:clamp(24px,4vw,40px);border-radius:10px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);color:#01292f;font:18px/1.45 system-ui,sans-serif;box-shadow:0 18px 60px rgba(1,41,47,.4);animation:me-pop .4s cubic-bezier(.2,.8,.2,1) both}@keyframes me-pop{from{transform:translateY(28px)}}
.me-pop h2{font:700 clamp(28px,4.4vw,38px)/1.1 system-ui,sans-serif;letter-spacing:-.02em;margin:0 48px 10px 0}.me-pop p{margin:0 0 20px;max-width:34em}.me-pop button{font:inherit;cursor:pointer}.me-pop:focus{outline:none}.me-pop :focus-visible,.me-smal :focus-visible{outline:3px solid #fff;outline-offset:2px}
.me-pop .x{position:absolute;top:10px;right:10px;width:48px;height:48px;border:0;background:none;color:inherit;font-size:32px;line-height:1}
.me-pop .drie{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:20px;align-items:start}.me-pop .drie button{padding:0;border:0;background:none;color:inherit;text-align:left;font-size:16px}.me-pop .drie .v{display:grid;place-items:center;text-align:center;box-sizing:border-box;height:104px;padding:8px;margin-bottom:7px;border-radius:6px;overflow:hidden;font:var(--display-weight) 24px/1.05 var(--font-display);outline:1px solid #01292f40;outline-offset:-1px;transition:transform .2s}.me-pop .drie button:hover .v{transform:translateY(-3px)}.me-pop .drie b{display:block}.me-pop .drie small{display:block;font-size:14.5px;line-height:1.3}
.me-pop .doe{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center}.me-pop .doe .me-terug{font-weight:600}
@media(max-width:820px){.me-pop{font-size:17px}.me-pop .drie{gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}.me-pop .drie .v{height:84px}.me-pop .drie button{font-size:15px}.me-pop .drie small{font-size:13.5px}.me-pop .doe .me-knop{width:100%;justify-content:center}.me-pop .doe .me-terug{width:100%;padding:0}.me-advies{grid-template-columns:minmax(0,1fr)}.me-advies .krijg ul{grid-template-columns:minmax(0,1fr);gap:14px}.me-advies .krijg .me-knop{width:100%;justify-content:center;box-sizing:border-box}.me-keus button{flex:1 1 100%}.me-in{grid-template-columns:minmax(0,1fr)}.me-in>.me-knop{justify-content:center}.me-top{gap:0;padding:0 8px}.me-top button{padding:0 7px;font-size:15px}.me-top .x{padding-right:4px}.me-sfeer .v{width:150px;height:78px}.me-foto .v{width:112px;height:78px}.me-kleur .v{width:92px;height:62px}.me-acties .me-knop{flex:1 1 100%;justify-content:center}.me-balk .me-knop{width:100%;justify-content:center}}
.me .huisje,.me-pop .drie .huisje{display:grid;grid-template-rows:minmax(0,1fr) auto;place-items:stretch;padding:0;height:128px;background:var(--surface-page)}.huisje img{display:block;width:100%;height:100%;min-height:0;object-fit:cover;filter:var(--photo-filter)}.huisje i{font-style:normal;font-family:var(--font-display);font-weight:var(--display-weight);letter-spacing:var(--display-tracking);line-height:1.15;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:7px 9px 8px;border-top:4px solid var(--accent)}@media(max-width:820px){.me .huisje,.me-pop .drie .huisje{height:104px}}
@media(prefers-reduced-motion:reduce){.me,.me-smal,.me-sluier,.me-pop{animation:none}}
`;
function Vragen({ M, a, zet, n, setN, klaar }) {
  const L = VRAGEN.filter(q => !q.als || q.als(a, M.huis)), i = Math.min(n, L.length - 1), q = L[i], w = a[q.id], vraag = typeof q.v === 'function' ? q.v(M.huis) : q.v;
  const verder = () => { M.stap(q.id); if (i + 1 < L.length) setN(i + 1); else klaar(); };
  const kies = o => { if (q.meer) { const nu = w || []; zet({ ...a, [q.id]: nu.includes(o) ? nu.filter(x => x !== o) : nu.concat(o) }); } else { const b = { ...a, [q.id]: o }; if (q.id === 'kanaal' && o === 'eigen') delete b.accounts; M.stap(q.id); zet(b); setN(i + 1); } };
  return <div className="me-in"><h2>{vraag}</h2><div className="me-keus" role="group" aria-label={vraag}>{q.o.map(([o, l, sub]) => <button key={o} aria-pressed={q.meer ? (w || []).includes(o) : w === o} onClick={() => kies(o)}>{l}{sub && <small>{sub}</small>}</button>)}</div>
    <div className="me-acties">{i > 0 && <button className="me-terug" onClick={() => setN(i - 1)}>{T.terug}</button>}{q.meer && <button className="me-knop" onClick={verder}>{T.advies}</button>}</div></div>;
}
// Kosten in nachten verhuur en een schatting van de opbrengst (Iemke, 27 dec 2026; experiment E18). Rekenregels: apps/voorbeeld/rekensom.js.
// Dekt de schatting de kosten niet, dan zeggen we dat en noemen we geen bedrag.
const nachten = n => n + (n === 1 ? ' nacht' : ' nachten');
function Rekensom({ S, H }) {
  const een = H.stuks > 1 ? ' van één appartement' : '';
  if (!S.nachten) return <div><h3>Het eerste jaar</h3><p className="prijs"><b>{eur(S.eerste)}</b></p><p>Opzet en twaalf maanden samen, exclusief btw. Daarna {eur(S.later)} per jaar.</p></div>;
  const bron = <p className="klein">{S.weken !== undefined && <>Gerekend met ongeveer {S.weken} {S.weken === 1 ? 'week' : 'weken'} verhuur per jaar{een && ' per appartement'}{S.bekend ? '' : ', ons gemiddelde voor zo’n huis'}, gemiddeld {eur(S.gem)} per nacht over het jaar, {S.meer}% meer boekingen en {S.direct}% van de gasten die direct boekt. Dit is een schatting, geen belofte. </>}<a href="https://huusta.com/opbrengst/" target="_blank" rel="noopener">Zo rekenen we</a></p>;
  return <><div><h3>Zoveel verhuur is dat</h3><p className="prijs"><b>{nachten(S.nachten)}</b></p><p>Dan is het hele eerste jaar betaald, opzet inbegrepen. Met btw zijn het er {S.nachtenBtw}. Daarna {nachten(S.nachtenLater)} per jaar.</p><p className="klein">Bij {eur(S.nacht)} per nacht{een}{H.geschat ? ', een schatting op basis van vergelijkbare huizen' : H.nacht ? ', jullie vanafprijs' : ''}.</p></div>
    <div><h3>Wat het kan opleveren</h3>{S.weken === undefined ? <p>Alles wat jullie daarna extra verhuren, is winst. Op jullie eigen site betalen gasten geen commissie aan een platform.</p>
      : S.dekt ? <><p className="prijs"><b>{eur(S.laag)} tot {eur(S.hoog)}</b></p><p>extra per jaar, denken wij. {S.ruim ? 'Dat is meer dan de site per jaar kost.' : 'Dat ligt rond of boven wat de site per jaar kost.'}</p></>
      : <p>Met zo weinig weken verhuur verdient de site zich niet vanzelf terug. Dat lukt wel als er {nachten(S.nachtenLater)} per jaar extra geboekt {S.nachtenLater === 1 ? 'wordt' : 'worden'}.</p>}{bron}</div></>;
}
function Advies({ M, a }) {
  const raad = advies(a), [pakket, setPakket] = React.useState(raad), [P, setP] = React.useState(null), [mail, setMail] = React.useState(''), [tekst, setTekst] = React.useState(''), [fout, setFout] = React.useState(''), [klaar, setKlaar] = React.useState(''), [bezig, setBezig] = React.useState(false);
  React.useEffect(() => { let on = true; M.pakketten().then(p => on && setP(p)); return () => { on = false; }; }, []);
  const p = P && P.find(x => x.code === pakket), naam = c => c === 'plus' ? 'Plus' : 'Basis', ander = pakket === 'plus' ? 'basis' : 'plus';
  const stuur = async ja => {
    if (!ja && !tekst.trim()) { setFout('Schrijf eerst je vraag of opmerking op.'); return; }
    if (mail.trim() && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail.trim())) { setFout('Dit e-mailadres klopt niet helemaal.'); return; }
    setFout(''); setBezig(true); const ok = await M.stuur({ akkoord: ja, reactie: tekst.trim(), email: mail.trim(), pakket, antwoorden: a }); setBezig(false);
    if (ok) setKlaar(ja ? 'ja' : 'nee'); else setFout('Versturen lukte niet. Probeer het nog eens.');
  };
  if (klaar) return <div className="me-in" role="status"><h2>{klaar === 'ja' ? 'Mooi. We maken de offerte voor jullie.' : 'Dank je wel. We gaan ermee aan de slag.'}</h2><p>{M.intern ? 'Eigen controle: er is niets verstuurd.' : 'We nemen contact met jullie op. Jullie ontwerp is bewaard en staat er weer als je deze link opent.'}</p></div>;
  return <div className="me-advies"><h2>{pakket === raad ? 'Ons advies: ' + naam(pakket) : 'Jullie keuze: ' + naam(pakket)}</h2>
    <div className="som"><div><h3>Wat het kost</h3>
      {p ? <><p className="prijs"><b>{eur(p.monthly)}</b> per maand</p><p>{p.setup_terms > 1 ? 'Opzet ' + eur(p.setup) + ', verdeeld over ' + p.setup_terms + ' maanden.' : 'Opzet ' + eur(p.setup) + ', eenmalig.'}</p><p className="klein">Exclusief btw. Met 21% btw is het {eur(Math.round(p.monthly * 121) / 100)} per maand en {eur(Math.round(p.setup * 121) / 100)} voor de opzet.</p></>
        : <p><a href="https://huusta.com/#pakketten" target="_blank" rel="noopener">Bekijk de prijzen</a></p>}
      <p><button className="me-terug" onClick={() => { M.stap('pakket'); setPakket(ander); }}>{'Bekijk ' + naam(ander)}</button></p></div>{p && <Rekensom S={window.VHOpbrengst.som(M.huis, a, p)} H={M.huis} />}</div>
    <div className="krijg"><h3>Dit krijg je ervoor</h3><ul>{krijgt(a, pakket).map(([k, t]) => <li key={k}><b>{k}</b>{t}</li>)}</ul>
      {later(a, pakket).map(t => <p key={t} className="klein">{t}</p>)}
      <p><a className="me-knop wit" href="https://huusta.com/alles/" target="_blank" rel="noopener" onClick={() => M.stap('lijst')}>Bekijk de hele lijst</a><span className="klein">Opent in een nieuw tabblad. Jullie keuzes blijven hier staan.</span></p></div>
    <div className="vraag"><h3>Zo wil ik hem</h3><p>We maken een offerte voor {naam(pakket)} met jullie ontwerp erin. Je zit nog nergens aan vast.</p></div>
    <div><label>E-mailadres voor de offerte<input type="email" autoComplete="email" value={mail} onChange={e => setMail(e.target.value)} placeholder="Leeg laten mag als we het al hebben" /></label>
      <label>Wat klopt nog niet, of wat mis je?<textarea maxLength={2000} value={tekst} onChange={e => setTekst(e.target.value)} /></label>{fout && <p role="alert" style={{ color: '#a3231b', fontWeight: 600, marginBottom: 10 }}>{fout}</p>}
      <div className="me-acties"><button className="me-knop" disabled={bezig} onClick={() => stuur(true)}>Stuur mij de offerte</button><button className="me-knop wit" disabled={bezig} onClick={() => stuur(false)}>Ik heb eerst een vraag</button></div></div>
  </div>;
}
// Uitnodiging (Iemke, 27 dec 2026): de knop bovenin viel niet op. Wie een flink stuk heeft gescrold en dan stilstaat, krijgt een
// half doorzichtige pop-up. Eén keer per bezoek, en nooit bij wie al begonnen is. Staat er iets open of typt iemand, dan wachten we.
const STIL = 1300;
function useStilstaan(aan, toon) {
  React.useEffect(() => {
    if (!aan) return;
    let weg = 0, vorig = scrollY, klok = null;
    const bezig = () => document.hidden || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) || document.querySelector('[role=dialog],dialog[open]');
    const zet = () => { clearTimeout(klok); if (weg > innerHeight * 1.5) klok = setTimeout(() => bezig() ? zet() : toon(), STIL); };
    const rol = () => { weg += Math.min(Math.abs(scrollY - vorig), innerHeight); vorig = scrollY; zet(); };
    addEventListener('scroll', rol, { passive: true }); ['pointerdown', 'touchmove', 'keydown'].forEach(e => addEventListener(e, zet, { passive: true }));
    return () => { clearTimeout(klok); removeEventListener('scroll', rol); ['pointerdown', 'touchmove', 'keydown'].forEach(e => removeEventListener(e, zet)); };
  }, [aan]);
}
function Uitnodiging({ naam, tegels, knop, ja, nee }) {
  const ref = React.useRef(null);
  React.useEffect(() => { const terug = document.activeElement; ref.current.focus({ preventScroll: true }); const esc = e => e.key === 'Escape' && nee(); addEventListener('keydown', esc); return () => { removeEventListener('keydown', esc); if (terug && terug.focus) terug.focus({ preventScroll: true }); }; }, []);
  return <div className="me-sluier" onClick={e => e.target === e.currentTarget && nee()}><div ref={ref} className="me-pop" role="dialog" aria-modal="true" aria-labelledby="me-pop-kop" tabIndex={-1} lang="nl">
    <button className="x" aria-label={T.dicht} onClick={nee}>×</button><h2 id="me-pop-kop">{T.nood.kop}</h2><p>{T.nood.p(naam)}</p>
    <div className="drie">{tegels}</div><div className="doe"><button className="me-knop geel" onClick={() => ja()}>{knop}</button><button className="me-terug" onClick={nee}>{T.nood.nee}</button></div></div></div>;
}
// oud = de oorspronkelijke indeling (kit/App.jsx): tegels met de eigen foto en de eigen kleuren van elke stijl.
// naarHuis = eerst terug naar de homepage, want daar is de keuze te zien.
function MaakEigen({ naam, fotos, vergelijk, oud, naarHuis = () => {} }) {
  const M = window.VH_MAAK, X = T, k = M.keuze, eigen = window.vhS('hePalet', {});
  const [open, setOpen] = React.useState(false), [stap, setStap] = React.useState(0), [a, setA] = React.useState(M.antwoorden || {}), [n, setN] = React.useState(0), paneel = React.useRef(null);
  const [pop, setPop] = React.useState(false), [vast, setVast] = React.useState(false), balk = React.useRef(null);
  const zet = b => { setA(b); M.onthoud(b); }, compleet = VRAGEN.every(q => q.meer || (q.als && !q.als(a, M.huis)) || a[q.id]);
  const kies = d => { Object.keys(d).forEach(s => d[s] !== k[s] && M.stap(s)); M.kies(d); naarHuis(); if (scrollY > innerHeight * .6) scrollTo({ top: 0, behavior: 'auto' }); };
  const start = bron => { M.stap(bron); setPop(false); setOpen(true); naarHuis(); M.gestart(); scrollTo({ top: 0, behavior: 'auto' }); };
  const naar = i => { if (i && i !== stap) M.stap(['', 'zie_kleur', 'zie_foto', 'zie_vragen', 'advies'][i]); if (i === 3) setN(0); setStap(i); if (paneel.current) paneel.current.scrollTop = 0; };
  useStilstaan(!open && !pop && !M.begonnen && !M.gevraagd, () => { M.vraag(); M.stap('popup'); setPop(true); });
  // Is de balk uit beeld, dan blijft er bovenaan een smalle balk staan, die niets van de site bedekt.
  React.useEffect(() => { const io = new IntersectionObserver(L => setVast(!L[0].isIntersecting)); io.observe(balk.current); return () => io.disconnect(); }, []);
  const Tegel = ({ aan, doe, naam, sub, ons, children }) => <button aria-pressed={aan} onClick={doe}>{children}<b>{naam}</b>{(ons || sub) && <small>{ons ? X.ons : sub}</small>}</button>;
  const pal = id => window.VH_PALET[id] || eigen, nu = pal(k.kleur);
  // Ons idee vooraan; de naam past in de tegel, ook met een lang woord.
  const rij = [M.eerst.sfeer].concat(SFEER.filter(s => s !== M.eerst.sfeer)), maat = Math.min(24, 190 / Math.max(...naam.split(/\s+/).map(w => w.length))) + 'px';
  // Klein voorbeeld van de site: hun hoofdfoto, met de naam in de letter en de kleuren van die stijl.
  const huisje = s => <span className="v huisje" data-template={s} style={window.VH_KLEURSTIJL(k.kleur, s)}><img src={'img/' + k.foto + '.jpg'} alt="" /><i style={{ fontSize: Math.min(19, 230 / naam.length * (s === 'spinnaker' ? 1.3 : 1)) + 'px' }}>{naam}</i></span>;
  return <><style>{CSS}</style><div ref={balk} className="me-balk"><span>{X.balk(naam)}{vergelijk && <> <a href={vergelijk} style={{ color: 'inherit' }}>{X.vergelijk}</a></>}</span>{!open && <button className="me-knop geel" onClick={() => start('balk')}>{X.open}</button>}</div>
    {vast && !open && !pop && <div className="me-smal"><span>{naam}</span><button className="me-knop geel me-vast" onClick={() => start('knop')}>{M.begonnen ? X.nood.door : X.open}</button></div>}
    {pop && <Uitnodiging naam={naam} nee={() => { M.stap('popup_weg'); setPop(false); }} ja={() => { start('popup_open'); naar(oud ? 0 : 1); }} knop={oud ? X.nood.alle : X.nood.ja} tegels={(oud ? rij.slice(0, 4) : rij).map(s => <button key={s} onClick={() => { start('popup_open'); kies({ sfeer: s }); }}>{oud ? huisje(s) : <span className="v" data-template={s} style={{ background: nu[TEGEL[s]] || '#fff', color: TEGEL[s] === 'nacht' ? '#fff' : nu.inkt, fontSize: 'min(' + maat + ', ' + (36 / Math.max(...naam.split(/\s+/).map(w => w.length))).toFixed(1) + 'vw)' }}>{naam}</span>}<b>{X.sfeer[s][0]}</b><small>{M.eerst.sfeer === s ? X.ons : X.sfeer[s][1]}</small></button>)} />}
    {open && <section ref={paneel} lang="nl" className={'me' + (stap === 4 ? ' breed' : '')} aria-label={X.open}>
      <div className="me-top">{X.stap.map((s, i) => <button key={s} aria-current={stap === i ? 'step' : undefined} disabled={i === 4 && !compleet} onClick={() => naar(i)}>{s}</button>)}<button className="x" onClick={() => setOpen(false)}>{X.dicht}</button></div>
      {stap === 3 ? <Vragen M={M} a={a} zet={zet} n={n} setN={setN} klaar={() => naar(4)} /> : stap === 4 ? <Advies M={M} a={a} /> : <div className="me-in"><h2>{X.vraag[stap]}</h2>
        {stap === 0 && <div className="me-rij me-sfeer">{rij.map(s => Tegel({ aan: k.sfeer === s, doe: () => kies({ sfeer: s }), naam: X.sfeer[s][0], sub: X.sfeer[s][1], ons: M.eerst.sfeer === s, children: oud ? huisje(s) : <span className="v" data-template={s} style={{ background: nu[TEGEL[s]] || '#fff', color: TEGEL[s] === 'nacht' ? '#fff' : nu.inkt, fontSize: maat }}>{naam}</span> })).map((e, i) => React.cloneElement(e, { key: rij[i] }))}</div>}
        {stap === 1 && <div className="me-rij me-kleur">{Object.keys(window.VH_PALET).map(id => React.cloneElement(Tegel({ aan: k.kleur === id, doe: () => kies({ kleur: id }), naam: X.kleur[id], ons: id === 'eigen', children: oud && id === 'eigen' ? <span className="v" data-template={k.sfeer}>{['--accent', '--accent-2', '--surface-alt'].map(c => <i key={c} style={{ background: 'var(' + c + ')' }} />)}</span> : <span className="v">{[pal(id).vlak, pal(id).nacht, pal(id).zacht].map(c => <i key={c} style={{ background: c }} />)}</span> }), { key: id }))}</div>}
        {stap === 2 && <div className="me-rij me-foto">{fotos.map((f, i) => React.cloneElement(Tegel({ aan: k.foto === f.key, doe: () => kies({ foto: f.key }), naam: '', ons: M.eerst.foto === f.key, children: <span className="v"><img src={f.src} alt={f.bij || X.foto + ' ' + (i + 1)} loading="lazy" /></span> }), { key: f.key }))}</div>}
        <button className="me-knop" onClick={() => naar(stap + 1)}>{X.verder}</button>
        {stap === 0 && <p className="me-meet">We zien welke stappen je doorloopt, om dit te verbeteren. Je keuzes en antwoorden krijgen we pas als je ze verstuurt. <a href="https://huusta.com/privacy/" target="_blank" rel="noopener">Lees meer</a></p>}
      </div>}
    </section>}</>;
}
window.VHMaakEigen = MaakEigen;
})();
