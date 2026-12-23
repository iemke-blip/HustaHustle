// Extra blokken: sfeerverhalen, alles-wat-je-nodig-hebt, eten/drinken/winkels.
// Status van voorzieningen: 'ja' = bevestigd, '?' = eigenaar vult in via de intake.
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, ErrorMessage } = NS;
const { VHSection: Section, VHSectionHead: SectionHead, vhLabel, vhS } = window;
const u = k => window.VH_I18N.ui(k);

/* ---------- Sfeer ---------- */
const STORIES = [
  ['sfeer-ski.jpg', 'Ski’s tegen de gevel', 'Een dag in de sneeuw', 'Ontbijt bij het raam, ski’s uit het rek bij de voordeur en in een kwartier sta je bij de lift in Königsleiten. Wie wil, sleet ’s middags de 14 kilometer lange rodelbaan van de Wildkogel af.'],
  ['sfeer-vacht.jpg', 'Wijn en een vacht op het balkon', 'Na de laatste afdaling', 'Eerst de sauna, dan een glas op het balkon terwijl de zon achter de bergen zakt. Binnen knapt de houtkachel en staat de lange tafel klaar voor iedereen.'],
  ['sfeer-terras.jpg', 'Houten bank op het terras', 'Zomer in het dal', 'Buiten ontbijten op het terras, de Krimmler Watervallen op tien minuten, en ’s avonds is het zo stil dat je alleen de beek hoort.']
];
const img = f => /^(https?:)?\/\//.test(f) || f.startsWith('img/') ? f : 'img/' + f;
function Sfeer({ m }) {
  const ST = vhS('stories', STORIES) || [];
  if (!ST.length) return null;
  // Raster onder de verhalen: geen foto's die al bij een verhaal staan, en alleen een vol raster (2 of 4; op mobiel 2 per rij).
  const used = ST.map(x => img(x[0]));
  let SG = (vhS('sfeerGrid', [['sfeer-wijn.jpg', 'Wijn op het balkon met bergzicht'], ['sfeer-hartje.jpg', 'Luik met hartje'], ['balkon.jpg', 'Balkon met uitzicht op het dal'], ['buiten-2.jpg', 'Het huis van buiten']]) || []).filter(([f]) => !used.includes(img(f)));
  SG = SG.slice(0, SG.length >= 4 ? 4 : SG.length >= 2 ? 2 : 0);
  // Naast elkaar (Hütte, Raster, Spinnaker), trapsgewijs (Boutique, Longboard) of om en om (overige).
  const trap = ['boutique', 'longboard'].includes(window.VH_TPL), rij = !m && ST.length > 1 && ST.length < 5 && (trap || ['hutte', 'raster', 'spinnaker'].includes(window.VH_TPL));
  return <Section m={m} id="sfeer">
    <SectionHead m={m} title={vhS('sfeerTitle', 'Zo voelt een week in Trattenbach')}>{vhS('sfeerIntro', 'Oud hout, bergzicht en ruimte om samen te zijn. Een paar momenten uit een week hier.')}</SectionHead>
    <div style={{ display: 'flex', flexDirection: 'column', gap: m ? 32 : 56 }}>
      {rij && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + ST.length + ',minmax(0,1fr))', gap: 28 }}>
        {ST.map(([pic, alt, h, p], i) => <div key={h} style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: trap ? i * 64 : 0 }}><Photo src={img(pic)} alt={alt} ratio="4/5" /><h3 style={{ fontSize: 24, marginTop: 6 }}>{h}</h3><p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--text-2)' }}>{p}</p></div>)}
      </div>}
      {!rij && ST.map(([pic, alt, h, p], i) => <div key={h} style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1.2fr 1fr', gap: m ? 16 : 48, alignItems: 'center' }}>
        <div style={{ order: m || i % 2 === 0 ? 0 : 1 }}><Photo src={img(pic)} alt={alt} ratio="3/2" /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}><h3 style={{ fontSize: m ? 24 : 30 }}>{h}</h3><p style={{ fontSize: m ? 17 : 19, lineHeight: 1.6, color: 'var(--text-2)' }}>{p}</p></div>
      </div>)}
      {SG.length >= 2 && <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : 'repeat(' + SG.length + ',1fr)', gap: 8 }}>
        {SG.map(([f, a]) => <Photo key={f} src={img(f)} alt={a} ratio="1/1" />)}
      </div>}
    </div>
  </Section>;
}

/* ---------- Alles wat je nodig hebt ---------- */
// [icoon, naam, status, detail, doelgroepen]
const AMEN = [
  ['Slapen', ['u/groot-slaap1', 'u/ben-stapel'], [['bed-double', 'Bedden', 'ja', '22 vaste bedden + 1 slaapbank', ''], ['bed', 'Beddengoed en handdoeken', '?', 'Inbegrepen of meenemen', ''], ['baby', 'Babybedje en kinderstoel', '?', '', 'kids'], ['shirt', 'Kastruimte per kamer', '?', '', '']]],
  ['Badkamers', ['u/groot-bad', 'u/klein-douche'], [['bath', 'Badkamers', 'ja', '6 in totaal, waarvan 1 met inloopdouche', 'ouderen'], ['droplets', 'Aparte wc’s', 'ja', '2 extra in de Heuboden', ''], ['wind', 'Föhn', '?', '', '']]],
  ['Keuken', ['u/groot-keuken', 'u/ben-keuken', 'u/klein-keuken'], [['utensils', 'Borden, bestek en pannen', '?', 'Voor hoeveel personen', ''], ['refrigerator', 'Vaatwasser', '?', '', ''], ['coffee', 'Koffiezetapparaat', '?', 'Filter, pads of bonen', ''], ['microwave', 'Oven en magnetron', '?', '', ''], ['users', 'Eettafel', 'ja', 'Voor 10 tot 12 personen in de Heuboden', '']]],
  ['Wassen', [], [['washing-machine', 'Wasmachine', '?', '', ''], ['wind', 'Droger', '?', '', ''], ['shirt', 'Strijkijzer en -plank', '?', '', '']]],
  ['Warmte en comfort', ['u/groot-sauna', 'u/klein-woon'], [['flame', 'Houtkachels', 'ja', 'In de Heuboden en het Kammerl', ''], ['heater', 'Eigen sauna', 'ja', 'In de Heuboden', 'sport'], ['thermometer', 'Vloerverwarming', '?', '', 'ouderen'], ['snowflake', 'Airco', '?', '', '']]],
  ['Wifi en media', ['u/groot-lounge'], [['wifi', 'Wifi-snelheid', '?', 'Gemeten in Mbit/s, per verdieping', 'tieners,werk'], ['tv', 'TV en zenders', '?', 'NL-zenders, Netflix?', 'tieners'], ['speaker', 'Muziekinstallatie', '?', '', 'tieners'], ['laptop', 'Werkplek', '?', '', 'werk']]],
  ['Buiten en vervoer', ['sfeer-terras', 'sfeer-ski'], [['car', 'Parkeren', 'ja', 'Eigen parkeerplaats', ''], ['plug-zap', 'Laadpunt elektrische auto', '?', '', ''], ['snowflake', 'Ski- en schoenenruimte', 'ja', 'In de Stube', 'sport'], ['sun', 'Terras en balkons', 'ja', 'Rondom het huis', ''], ['footprints', 'Trappen', '?', 'Welke appartementen zijn zonder trap bereikbaar', 'ouderen']]],
  ['Veiligheid', [], [['bell-ring', 'Rookmelders', '?', 'In elke slaapkamer en op de gang', 'kids'], ['fire-extinguisher', 'Brandblusser', '?', 'Waar hij hangt staat in de gastenmap', ''], ['alarm-smoke', 'CO-melder', '?', 'Bij houtkachels en sauna', ''], ['cross', 'EHBO-doos', '?', '', 'kids'], ['door-open', 'Vluchtroute en noodnummers', '?', 'Ook in de digitale gastenmap', ''], ['shield-check', 'Traphekje en stopcontactbeveiliging', '?', '', 'kids']]]
];
const WHO = [['kids', 'Kleine kinderen', 'baby'], ['tieners', 'Tieners', 'headphones'], ['ouderen', 'Opa en oma', 'armchair'], ['sport', 'Sporters', 'mountain-snow'], ['werk', 'Thuiswerkers', 'laptop']];
const ROOMS = {
  'Boven groot': [['Slaapkamer 1', '2-persoonsbed + stapelbed'], ['Slaapkamer 2', '2-persoonsbed + stapelbed'], ['Slaapkamer 3', '2-persoonsbed'], ['Badkamers', '2, plus 2 aparte wc’s'], ['Extra', 'Sauna, vide met open dak, houtkachel']],
  'Beneden': [['Slaapkamer 1', '2-persoonsbed'], ['Slaapkamer 2', '2-persoonsbed'], ['Slaapkamer 3', '2 stapelbedden'], ['Badkamers', '3'], ['Extra', 'Terras, ski- en schoenenruimte']],
  'Boven klein': [['Slaapkamer', '2-persoonsbed + stapelbed'], ['Woonkamer', '2-persoons slaapbank'], ['Badkamer', '1, met inloopdouche'], ['Extra', 'Houtkachel, tussendeur naar de Heuboden']]
};
function Practical({ m }) {
  const [who, setWho] = React.useState(null);
  const RM = vhS('rooms', ROOMS), AM = vhS('amen', AMEN);
  const [unit, setUnit] = React.useState(Object.keys(RM)[0]);
  const [open, setOpen] = React.useState(m ? 'Slapen' : null);
  const [tour, setTour] = React.useState(false);
  const facts = vhS('facts', [['users', 'Max. 10 gasten'], ['bed-double', '22 bedden'], ['bath', '6 badkamers'], ['heater', 'Sauna'], ['mountain-snow', '15 min naar de piste'], ['wifi', 'Wifi: snelheid volgt']]);
  // Voorzieningen als drie kolommen, of als rustige tabel per onderdeel.
  const tabel = ['hutte', 'raster', 'boutique', 'spinnaker'].includes(window.VH_TPL);
  const FP = vhS('floorplan', null), fp = FP && (typeof FP === 'string' ? FP : FP[unit]);
  const plan = fp ? <FloorPlan src={fp} unit={unit} m={m} /> : Object.keys(RM).length > 1 ? <Photo ratio="4/3" label={u('Plattegrond volgt')} /> : vhS('floorplanExample', null) ? <FloorPlanExample m={m} /> : null;
  const keus = { minHeight: 44, padding: '0 14px', borderRadius: 'var(--radius-btn)', fontWeight: 600, cursor: 'pointer' };
  // Indeling met de plattegrond op volle breedte: in een smalle kolom was de tekening niet te lezen.
  const indeling = <div id="indeling" style={{ display: 'grid', gridTemplateColumns: m || !plan ? '1fr' : 'minmax(0,1fr) minmax(0,1.5fr)', gap: m ? 20 : 56, alignItems: 'start', margin: m ? '8px 0 32px' : '16px 0 56px', scrollMarginTop: 24 }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h3 style={{ fontSize: m ? 24 : 28 }}>{vhS('roomsTitle', 'Indeling per appartement')}</h3>
      {Object.keys(RM).length > 1 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{Object.keys(RM).map(u => <button key={u} onClick={() => setUnit(u)} aria-pressed={unit === u} style={{ ...keus, border: '1.5px solid ' + (u === unit ? 'var(--accent)' : 'var(--border)'), background: u === unit ? 'var(--accent)' : 'var(--surface-card)', color: u === unit ? 'var(--on-accent)' : 'var(--text-1)' }}>{window.vhName(u)}</button>)}</div>}
      <div>{RM[unit].concat([[u('Oppervlakte'), vhS('size', '') || u('volgt')]]).map(([k, v]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 16 }}><span style={{ color: 'var(--text-2)' }}>{k}</span><span style={{ fontWeight: 600, textAlign: 'right' }}>{v}</span></div>)}</div>
      {roomList(unit).length > 0 && <div><Button variant="secondary" full={m} icon="images" onClick={() => setTour(true)}>{u('Kamer voor kamer')}</Button></div>}
    </div>
    {plan}
  </div>;
  return <Section m={m} alt id="praktisch">
    <SectionHead m={m} title={u('Alles wat je wilt weten')}>{u('Van bedden en badkamers tot wifi en wasmachine. Zo weet je vooraf precies wat je meeneemt.')}</SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : 'repeat(6,1fr)', gap: 8, marginBottom: 24 }}>
      {facts.map(([ic, t]) => <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', fontSize: 16, fontWeight: 600 }}><Icon name={ic} size={20} />{t}</div>)}
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
      <span style={{ fontSize: 17, fontWeight: 600 }}>{u('Wie komt er mee?')}</span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{WHO.map(([k, n, ic]) => <button key={k} onClick={() => setWho(who === k ? null : k)} aria-pressed={who === k} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 14px', borderRadius: 'var(--radius-pill)', border: who === k ? '2px solid var(--accent)' : '1.5px solid var(--border)', background: who === k ? 'var(--accent-soft)' : 'var(--surface-card)', color: 'var(--text-1)', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}><Icon name={ic} size={18} />{u(n)}</button>)}</div>
      {who && <span style={{ fontSize: 16, color: 'var(--text-2)' }}>{u('Wat voor jullie belangrijk is, staat gemarkeerd.')}</span>}
    </div>
    {indeling}
    <div style={m || tabel ? { display: 'grid', gap: 0 } : { columnCount: 3, columnGap: 40 }}>
      {AM.map(([cat, pics, items]) => { const isOpen = !m || open === cat; return <div key={cat} style={{ breakInside: 'avoid', borderTop: (tabel && !m ? 1 : 2) + 'px solid var(--border-strong)', padding: m ? '4px 0' : tabel ? '22px 0' : '14px 0 32px', display: tabel && !m ? 'grid' : 'block', gridTemplateColumns: '220px minmax(0,1fr)', gap: 40 }}>
        {m ? <button onClick={() => setOpen(isOpen ? null : cat)} aria-expanded={isOpen} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 52, background: 'none', border: 0, padding: 0, color: 'var(--text-1)', fontSize: 18, fontWeight: 700, cursor: 'pointer' }}>{cat}<Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} /></button>
          : <h3 style={{ fontSize: 21, marginBottom: tabel ? 0 : 8 }}>{cat}</h3>}
        {isOpen && !tabel && pics.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + pics.length + ',1fr)', gap: 6, margin: m ? '0 0 8px' : '0 0 10px' }}>{pics.map(f => <Photo key={f} src={'img/' + f + '.jpg'} alt="" ratio={pics.length === 1 ? '16/9' : '4/3'} radius="var(--radius-sm)" />)}</div>}
        {isOpen && <div style={tabel && !m ? { display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '6px 32px' } : { paddingBottom: m ? 12 : 0 }}>{items.map(([ic, n, s, d, tags]) => { const hi = who && tags.split(',').includes(who);
          return <div key={n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '9px 8px', margin: '0 -8px', borderRadius: 'var(--radius-sm)', background: hi ? 'var(--accent-soft)' : 'transparent' }}>
            <Icon name={ic} size={20} style={{ marginTop: 3, flex: 'none' }} />
            <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 16, fontWeight: 600 }}>{n}</div>{d && <div style={{ fontSize: 15, color: 'var(--text-2)' }}>{d}</div>}</div>
            {s !== 'ja' && <span style={{ fontSize: 14, color: 'var(--text-2)', flex: 'none' }}>{u('Volgt')}</span>}
          </div>; })}</div>}
      </div>; })}
    </div>
    {tour && <PhotoOverlay m={m} onClose={() => setTour(false)} />}
    {AM.some(c => c[2].some(x => x[2] !== 'ja')) && <p style={{ fontSize: 15, color: 'var(--text-2)', marginTop: 16 }}>{u('“Volgt” betekent: de eigenaar vult dit nog in. Vraag gerust na als iets voor jullie belangrijk is.')}</p>}
  </Section>;
}

// Nog geen plattegrond van dit huis: een gemarkeerde voorbeeldplattegrond met uitleg hoe we hem maken (vhS('floorplanExample'), vhS('floorplanNote')).
function FloorPlanExample({ m }) {
  const ex = vhS('floorplanExample', null);
  if (!ex) return null;
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ position: 'relative', borderRadius: 'var(--radius-sm)', border: '1.5px dashed var(--border)', background: '#fff', overflow: 'hidden' }}>
      <img src={ex} alt={u('Voorbeeld van een plattegrond')} loading="lazy" style={{ display: 'block', width: '100%', opacity: .7 }} />
      <span style={{ position: 'absolute', top: 10, right: 10, padding: '4px 10px', borderRadius: 'var(--radius-pill)', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: 14, fontWeight: 700 }}>{u('Voorbeeld')}</span>
    </div>
    <p style={{ fontSize: 15, lineHeight: 1.5, color: 'var(--text-2)' }}>{vhS('floorplanNote', '')}</p>
  </div>;
}

/* ---------- Eten, drinken en winkels ---------- */
// Namen uit het overzicht van de Zillertal Arena (zillertalarena.com, 1 dec 2026). Supermarkt en bakker vult de eigenaar aan.
const FOOD0 = [
  ['Restaurants', 'utensils', [['Kirchstub’n', 'Restaurant in het dorp', 'Wald'], ['Weinzeit', 'Restaurant en vinotheek', 'Wald-Königsleiten'], ['Berghotel Ronach', 'Hotel met restaurant', 'Hinterwaldberg']]],
  ['Op de berg', 'mountain-snow', [['Gipfeltreffen', 'Bergrestaurant met wine lounge en groot terras', 'Bergstation Dorfbahn'], ['Panoramaalm', 'Zelfbediening met panoramazicht', 'Op de piste'], ['Larmachalm', 'Zelfbediening met groot zonneterras', 'Op de piste']]],
  ['Après-ski en bars', 'beer', [['Hannes’ Alm & Bergliebe Club', 'Après-ski met DJ, direct vanaf de piste', 'Königsleiten'], ['Kings – the bar', 'Après-ski en feest tot laat', 'Königsleiten'], ['Castello Schirmbar', 'Muziekcafé bij het dalstation', 'Sonnwendkopf'], ['SKY-Sports Bar', 'Sportbar in het Alpenwelt Resort', 'Königsleiten']]],
  ['Winkels en verhuur', 'shopping-bag', [['Rent a Ski 1600', 'Ski- en fietsverhuur', 'Königsleiten'], ['Biohof Lahngut', 'Biologische boerderij', 'Wald'], ['Supermarkt en bakker', 'Eigenaar vult aan met favoriete adressen', 'Wald / Neukirchen']]]
];
function FoodDrink({ m, compact }) {
  const [cat, setCat] = React.useState('Alles');
  const FOOD = vhS('food', FOOD0);
  const groups = cat === 'Alles' || !FOOD.some(g => g[0] === cat) ? FOOD : FOOD.filter(g => g[0] === cat);
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {!compact && <div role="group" aria-label="Categorie" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{['Alles', ...FOOD.map(g => g[0])].map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} style={{ minHeight: 44, padding: '0 14px', borderRadius: 'var(--radius-pill)', border: cat === c ? '2px solid var(--accent)' : '1.5px solid var(--border)', background: cat === c ? 'var(--accent-soft)' : 'var(--surface-card)', color: 'var(--text-1)', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>{u(c)}</button>)}</div>}
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(2,minmax(0,1fr))', gap: m ? 24 : '32px 48px' }}>
      {(compact ? FOOD.slice(0, 4) : groups).map(([g, ic, list]) => <div key={g} style={{ borderTop: '2px solid var(--border-strong)', paddingTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}><h3 style={{ fontSize: 19 }}>{g}</h3></div>
        {(compact ? list.slice(0, 2) : list).map(([n, d, w]) => <div key={n} style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><strong style={{ fontSize: 16 }}>{n}</strong><span style={{ fontSize: 14, color: 'var(--text-2)', textAlign: 'right' }}>{w}</span></div><span style={{ fontSize: 15, color: 'var(--text-2)' }}>{d}</span></div>)}
      </div>)}
    </div>
    {!compact && <p style={{ fontSize: 15, color: 'var(--text-2)' }}>{vhS('foodSource', 'Bron: Zillertal Arena. De eigenaar zet er eigen favorieten en tips bij.')}</p>}
  </div>;
}
function FoodSection({ m, compact, onNav }) {
  if (!(vhS('food', FOOD0) || []).length) return null;
  return <Section m={m} id="eten">
    <SectionHead m={m} title={compact ? vhS('foodTitle', 'Uit eten en après-ski') : u('Waar eet en drink je?')} action={compact && !m && onNav && <Button variant="secondary" iconRight="arrow-right" onClick={() => onNav('omgeving')}>{u('Alle adressen')}</Button>} />
    <FoodDrink m={m} compact={compact} />
  </Section>;
}

/* ---------- Blog: verhalen en tips over de plek (vhS('blog', [{t, kicker, intro, img, alt, body: [alinea], list: [[naam, tekst]]}])) ---------- */
// Veelgestelde vragen: alleen antwoorden die uit de gegevens van het huis volgen. Wat niet bekend is, staat er niet.
function vragen(lang) {
  const t = (nl, en, de) => lang === 'en' ? en : lang === 'de' ? de : nl;
  const H = window.vhHouse(), Q = [];
  const items = [].concat(...(vhS('amen', AMEN) || []).map(c => c[2])).filter(x => x[2] === 'ja');
  const vind = ic => items.find(x => x[0] === ic);
  const vaag = d => !d || /volgt|follow|folgt|\b(of|or|oder) /i.test(d);
  const zin = d => vaag(d) ? '' : ' ' + d.charAt(0).toUpperCase() + d.slice(1).replace(/\.$/, '') + '.';
  const ja = t('Ja.', 'Yes.', 'Ja.');
  const max = vhS('maxNote', '');
  if (max && H.guests) Q.push([t('Met hoeveel mensen kunnen we komen?', 'How many of us can stay?', 'Mit wie vielen Personen können wir kommen?'), max]);
  const U = (window.VH_DATA.units || {})[vhS('unit', 'main')];
  if (H.from > 0 && !vhS('prijsSchatting', false)) Q.push([t('Wat kost een nacht?', 'What does a night cost?', 'Was kostet eine Nacht?'),
    t('Vanaf € ', 'From € ', 'Ab € ') + H.from + (U && U.top > H.from ? t(', in drukke weken rond € ', ', around € ', ', in gefragten Wochen rund € ') + U.top + t('', ' in busy weeks', '') : '') + '.' + (U && U.clean > 0 ? t(' De eindschoonmaak is € ', ' Final cleaning is € ', ' Die Endreinigung kostet € ') + U.clean + '.' : '')]);
  Q.push([t('Hoe boek ik?', 'How do I book?', 'Wie buche ich?'), t('Kies je aankomst en vertrek in de kalender en klik op Boek direct. Je boekt bij de eigenaar zelf, zonder platformkosten.', 'Pick your arrival and departure in the calendar and click Book direct. You book with the owner, without platform fees.', 'Wählen Sie An- und Abreise im Kalender und klicken Sie auf Direkt buchen. Sie buchen beim Eigentümer selbst, ohne Plattformgebühren.')]);
  const vraag = (ic, q) => { const x = vind(ic); if (x) Q.push([q, ja + zin(x[3])]); };
  vraag('dog', t('Mag de hond mee?', 'Can we bring the dog?', 'Darf der Hund mit?'));
  const bed = vind('bed'); if (bed && !vaag(bed[3])) Q.push([t('Zijn beddengoed en handdoeken inbegrepen?', 'Are bed linen and towels included?', 'Sind Bettwäsche und Handtücher inklusive?'), zin(bed[3]).trim()]);
  vraag('baby', t('Is er een babybedje en een kinderstoel?', 'Is there a cot and a high chair?', 'Gibt es Babybett und Hochstuhl?'));
  vraag('car', t('Kunnen we de auto kwijt?', 'Is there parking?', 'Gibt es einen Parkplatz?'));
  vraag('wifi', t('Is er wifi?', 'Is there wifi?', 'Gibt es WLAN?'));
  const regels = window.VH_SITE && window.VH_SITE.rulesVoorbeeld ? [] : vhS('rules', []) || [];
  if (regels.length) Q.push([t('Wat zijn de huisregels?', 'What are the house rules?', 'Wie lauten die Hausregeln?'), regels.map(r => r.replace(/\.$/, '') + '.').join(' ')]);
  return Q;
}
function Vragen({ m, lang }) {
  const Q = vragen(lang);
  if (Q.length < 3) return null;
  return <Section m={m} id="vragen">
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'minmax(0,1fr) minmax(0,2fr)', gap: m ? 20 : 56, alignItems: 'start' }}>
      <h2 style={{ fontSize: m ? 30 : 'var(--fs-h2)' }}>{lang === 'en' ? 'Good to know before you book' : lang === 'de' ? 'Gut zu wissen vor der Buchung' : 'Goed om te weten voor je boekt'}</h2>
      <div style={{ borderBottom: '1px solid var(--border-strong)' }}>{Q.map(([q, a], i) => <details key={q} open={i === 0} style={{ borderTop: '1px solid var(--border-strong)' }}>
        <summary style={{ cursor: 'pointer', padding: '16px 0', fontSize: 18, fontWeight: 600 }}>{q}</summary>
        <p style={{ padding: '0 0 20px', fontSize: 17, color: 'var(--text-2)', maxWidth: 640 }}>{a}</p>
      </details>)}</div>
    </div>
  </Section>;
}
function Blog({ m }) {
  const B = vhS('blog', []) || [];
  const [open, setOpen] = React.useState(null);
  React.useEffect(() => { if (open === null) return; const k = e => { if (e.key === 'Escape') setOpen(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  if (!B.length) return null;
  const A = open !== null && B[open];
  return <Section m={m} alt id="blog">
    <SectionHead m={m} title={vhS('blogTitle', u('Verhalen en tips'))}>{vhS('blogIntro', '')}</SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(' + Math.min(3, B.length) + ',minmax(0,1fr))', gap: 20 }}>
      {B.map((b, i) => <article key={b.t} style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <Photo src={b.img ? img(b.img) : undefined} alt={b.alt || b.t} ratio="3/2" radius="0" label={u('Foto volgt')} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 20, flex: 1 }}>
          {b.kicker && <span style={vhLabel}>{b.kicker}</span>}
          <h3 style={{ fontSize: 22 }}>{b.t}</h3>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: 'var(--text-2)' }}>{b.intro}</p>
          <div style={{ marginTop: 'auto' }}><Button variant="ghost" iconRight="arrow-right" onClick={() => { setOpen(i); if (window.vhTrack) window.vhTrack('blog_open', { t: b.t }); }}>{u('Lees verder')}</Button></div>
        </div>
      </article>)}
    </div>
    {A && <div role="dialog" aria-modal="true" aria-label={A.t} onClick={e => { if (e.target === e.currentTarget) setOpen(null); }} style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(14,14,12,.6)', display: 'flex', alignItems: m ? 'flex-end' : 'center', justifyContent: 'center', padding: m ? 0 : 24 }}>
      <article style={{ boxSizing: 'border-box', width: m ? '100%' : 'min(760px, 100%)', maxHeight: m ? '90vh' : '88vh', overflowY: 'auto', background: 'var(--surface-card)', borderRadius: m ? '16px 16px 0 0' : 'var(--radius-lg)' }}>
        {A.img && <Photo src={img(A.img)} alt={A.alt || A.t} ratio="16/9" radius="0" />}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: m ? 20 : 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{A.kicker && <span style={vhLabel}>{A.kicker}</span>}<h2 style={{ fontSize: m ? 26 : 32 }}>{A.t}</h2></div>
            <button onClick={() => setOpen(null)} aria-label={u('Sluiten')} style={{ flex: 'none', width: 44, height: 44, borderRadius: 22, border: '1px solid var(--border)', background: 'var(--surface-card)', display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--text-1)' }}><Icon name="x" size={20} /></button>
          </div>
          <p style={{ fontSize: 18, lineHeight: 1.6, fontWeight: 600 }}>{A.intro}</p>
          {(A.body || []).map((p, j) => <p key={j} style={{ fontSize: 17, lineHeight: 1.65, color: 'var(--text-2)' }}>{p}</p>)}
          {(A.list || []).length > 0 && <div>{A.list.map(([n, t]) => <div key={n} style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}><strong style={{ fontSize: 16 }}>{n}</strong><div style={{ fontSize: 15, color: 'var(--text-2)' }}>{t}</div></div>)}</div>}
          {A.bron && <p style={{ fontSize: 14, color: 'var(--text-2)' }}>{A.bron}</p>}
        </div>
      </article>
    </div>}
  </Section>;
}

/* ---------- Omgeving in beeld (vrije foto's, Wikimedia Commons) ---------- */
const AREA_PICS = [
  ['omg-koenigsleiten', 'Königsleiten in de winter', 'Miebner', 'CC0', 'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsleiten.jpg'],
  ['omg-plaike', 'Uitzicht over het dal bij Königsleiten', 'Wald1siedel', 'CC BY-SA 3.0 AT', 'https://commons.wikimedia.org/wiki/File:Plaike_bei_Almdorf_K%C3%B6nigsleiten.jpg'],
  ['omg-siebenmoeser', 'Hoogveen Sieben Möser bij de Gerlosplatte', 'Wald1siedel', 'CC BY-SA 3.0 AT', 'https://commons.wikimedia.org/wiki/File:Natur-_und_Europaschutzgebiet_Sieben_M%C3%B6ser_%E2%80%93_Gerlosplatte_11.JPG'],
  ['omg-gerlospass', 'Zomer langs de Gerlospas', 'Zairon', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Gerlospass_23.JPG']
];
function AreaPhotos({ m }) {
  if (!(vhS('areaPics', AREA_PICS) || []).length) return null;
  return <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : 'repeat(4,1fr)', gap: 10 }}>
    {vhS('areaPics', AREA_PICS).map(([f, cap, by, lic, url]) => <figure key={f} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Photo src={/^(https?:)?\/\//.test(f) ? f : 'img/omg/' + f + '.jpg'} alt={cap} ratio="4/3" />
      <figcaption style={{ fontSize: 14, lineHeight: 1.35 }}><span style={{ display: 'block', fontWeight: 600 }}>{cap}</span>{url ? <a href={url} target="_blank" rel="noopener" style={{ color: 'var(--text-2)', fontSize: 12 }}>{u('Foto')}: {by} · {lic}</a> : <span style={{ color: 'var(--text-2)', fontSize: 12 }}>{by}</span>}</figcaption>
    </figure>)}
  </div>;
}
// Klikbare plattegrond: een SVG met <g data-room="Slaapkamer 1"> per ruimte wordt inline gezet; klik toont de foto's van die ruimte.
// Eerst de naam in de huidige taal (data-room), dan de NL-sleutel (data-room-nl).
const findRoom = (L, n, nl) => L.find(r => r.room === n || r.room === u(n)) || (nl ? L.find(r => r.room === nl || r.room === u(nl)) : null);
function FloorPlan({ src, unit, m }) {
  const [svg, setSvg] = React.useState(null);
  const [room, setRoom] = React.useState(null);
  const ref = React.useRef(null);
  React.useEffect(() => { setSvg(null); if (!/\.svg(\?|$)/i.test(src)) return; let ok = true;
    fetch(src).then(r => r.ok ? r.text() : '').then(t => { if (ok && /data-room=/.test(t) && /<svg[\s>]/i.test(t)) setSvg(t.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, '')); }).catch(() => {});
    return () => { ok = false; }; }, [src]);
  React.useEffect(() => { const el = ref.current; if (!el || !svg) return;
    const s = el.querySelector('svg'); if (s) { s.removeAttribute('height'); s.style.width = '100%'; s.style.height = 'auto'; s.style.display = 'block'; }
    const L = roomList(unit), cnt = (n, nl) => (findRoom(L, n, nl) || { photos: [] }).photos.length;
    const hs = [];
    el.querySelectorAll('[data-room]').forEach(g => { const n = g.getAttribute('data-room'), nl = g.getAttribute('data-room-nl'); const c = cnt(n, nl);
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', u(n) + (c ? ' · ' + c + ' ' + u('foto’s') : ' · ' + u('Foto volgt')));
      g.style.cursor = 'pointer';
      const go = () => { setRoom([n, nl]); if (window.vhTrack) window.vhTrack('plan_room', { room: nl || n }); };
      const k = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      g.addEventListener('click', go); g.addEventListener('keydown', k); hs.push(() => { g.removeEventListener('click', go); g.removeEventListener('keydown', k); }); });
    return () => hs.forEach(f => f()); }, [svg, unit]);
  React.useEffect(() => { if (!room) return; const k = e => { if (e.key === 'Escape') setRoom(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [room]);
  if (!svg) return <a href={src} target="_blank" rel="noopener" aria-label={u('Plattegrond')} style={{ display: 'block' }}><img src={src} alt={u('Plattegrond')} loading="lazy" style={{ display: 'block', width: '100%', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: '#fff' }} /></a>;
  const R = room && (findRoom(roomList(unit), room[0], room[1]) || { room: room[0], photos: [], note: '' });
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <style>{'.vh-fp [data-room]{transition:opacity .15s}.vh-fp [data-room]:hover .vl,.vh-fp [data-room]:focus .vl{fill:#f7d98c!important}.vh-fp [data-room]:hover .lb,.vh-fp [data-room]:focus .lb{fill:#fff!important;fill-opacity:1!important}.vh-fp [data-room]:focus{outline:none}'}</style>
    <div ref={ref} className="vh-fp" style={{ borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: '#fff', overflow: 'hidden' }} dangerouslySetInnerHTML={{ __html: svg }} />
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--text-2)' }}><Icon name="mouse-pointer-click" size={16} />{u('Klik op een ruimte voor de foto’s')}</span>
    {R && <div role="dialog" aria-modal="true" aria-label={u(R.room)} onClick={e => { if (e.target === e.currentTarget) setRoom(null); }} style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(14,14,12,.6)', display: 'grid', placeItems: m ? 'end stretch' : 'center', padding: m ? 0 : 24 }}>
      <div style={{ boxSizing: 'border-box', width: m ? '100%' : 'min(860px, 100%)', maxHeight: m ? '88vh' : '86vh', overflowY: 'auto', background: 'var(--surface-card)', borderRadius: m ? '16px 16px 0 0' : 'var(--radius-lg)', padding: m ? 16 : 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div><h3 style={{ fontSize: 22 }}>{u(R.room)}</h3>{R.note && <span style={{ fontSize: 15, color: 'var(--text-2)' }}>{R.note}</span>}</div>
          <button onClick={() => setRoom(null)} aria-label={u('Sluiten')} style={{ flex: 'none', width: 44, height: 44, borderRadius: 22, border: '1px solid var(--border)', background: 'var(--surface-card)', display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--text-1)' }}><Icon name="x" size={20} /></button>
        </div>
        {R.photos.length ? <div style={{ display: 'grid', gridTemplateColumns: R.photos.length === 1 || m ? '1fr' : '1fr 1fr', gap: 8 }}>{R.photos.map(s => <img key={s} src={s} alt={u(R.room)} style={{ display: 'block', width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />)}</div>
          : <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 16px', borderRadius: 'var(--radius-md)', border: '1.5px dashed var(--border)', color: 'var(--text-2)', fontSize: 15 }}><Icon name="camera" size={20} />{u('Foto volgt')}. {u('Vraag gerust na als je iets wilt zien.')}</div>}
      </div>
    </div>}
  </div>;
}
// Foto's per ruimte: elke slaapkamer, badkamer en woonruimte in beeld. Config: vhS('roomPhotos', {unit: [[ruimte, [src...], tekst?]]}); 'main' = huis zonder appartementen of het huis als geheel.
const P = 'img/u/';
const ROOM_PHOTOS = {
  'main': [['Buiten', ['img/hero.jpg', 'img/buiten-2.jpg', 'img/balkon.jpg']]],
  'Boven groot': [['Woonkamer', [P + 'groot-vide.jpg', P + 'groot-lounge.jpg']], ['Eettafel en keuken', [P + 'groot-eettafel.jpg', P + 'groot-keuken.jpg']], ['Slaapkamer 1', [P + 'groot-slaap1.jpg']], ['Slaapkamer 2', [P + 'groot-slaap2.jpg']], ['Slaapkamer 3', []], ['Badkamers', [P + 'groot-bad.jpg']], ['Sauna', [P + 'groot-sauna.jpg']]],
  'Beneden': [['Woonkamer', [P + 'ben-woon.jpg']], ['Eettafel en keuken', [P + 'ben-eet.jpg', P + 'ben-keuken.jpg']], ['Slaapkamer 1', [P + 'ben-slaap1.jpg']], ['Slaapkamer 2', []], ['Slaapkamer 3', [P + 'ben-stapel.jpg']], ['Badkamers', [P + 'ben-bad.jpg']], ['Terras', [P + 'ben-terrasdeur.jpg']], ['Entree en skiruimte', [P + 'ben-kapstok.jpg']]],
  'Boven klein': [['Woonkamer', [P + 'klein-woon.jpg', P + 'klein-kachel.jpg']], ['Keuken', [P + 'klein-keuken.jpg']], ['Slaapkamer', [P + 'klein-slaap.jpg', P + 'klein-slaap2.jpg']], ['Badkamer', [P + 'klein-douche.jpg', P + 'klein-wastafel.jpg']]]
};
// Lijst per unit: eerst roomPhotos in volgorde, dan ruimtes uit 'rooms' die nog geen foto-regel hebben (tellen als ontbrekend).
function roomList(unit) {
  const RP = (vhS('roomPhotos', ROOM_PHOTOS) || {})[unit] || [];
  const RM = (vhS('rooms', ROOMS) || {})[unit] || [];
  const note = Object.fromEntries(RM);
  const out = RP.map(([r, ph, t]) => ({ room: r, photos: ph || [], note: t || note[r] || '' }));
  RM.forEach(([r, v]) => { if (r !== 'Extra' && r !== u('Extra') && !out.some(o => o.room === r)) out.push({ room: r, photos: [], note: v }); });
  return out;
}
function roomUnits() {
  const RP = vhS('roomPhotos', ROOM_PHOTOS) || {}, RM = vhS('rooms', ROOMS) || {};
  const ks = Array.from(new Set([...Object.keys(RP), ...Object.keys(RM)]));
  return ks.sort((a, b) => (a === 'main' ? -1 : b === 'main' ? 1 : 0));
}
function RoomTour({ m, unit, head = true }) {
  const L = roomList(unit);
  const [big, setBig] = React.useState(null);
  if (!L.length) return null;
  const done = L.filter(r => r.photos.length).length;
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    {head && <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
      <h2 style={{ fontSize: 26 }}>{u('Kamer voor kamer')}</h2>
      <span style={{ fontSize: 15, color: 'var(--text-2)' }}>{done} {u('van')} {L.length} {u('ruimtes in beeld')}</span></div>}
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{L.map(r => <a key={r.room} href={'#ruimte-' + unit + '-' + r.room} onClick={e => { e.preventDefault(); const el = document.getElementById('ruimte-' + unit + '-' + r.room); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 36, padding: '0 12px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)', color: 'var(--text-1)', fontSize: 14, fontWeight: 600, textDecoration: 'none', background: 'var(--surface-card)' }}>{u(r.room)}<span style={{ color: 'var(--text-2)', fontWeight: 400 }}>{r.photos.length || '–'}</span></a>)}</div>
    {L.map(r => <section key={r.room} id={'ruimte-' + unit + '-' + r.room} style={{ display: 'flex', flexDirection: 'column', gap: 8, scrollMarginTop: 80 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><h3 style={{ fontSize: 20 }}>{u(r.room)}</h3>{r.note && <span style={{ fontSize: 15, color: 'var(--text-2)' }}>{r.note}</span>}</div>
      {r.photos.length ? <div style={{ display: 'grid', gridTemplateColumns: r.photos.length === 1 ? (m ? '1fr' : 'minmax(0,2fr) minmax(0,1fr)') : m ? '1fr 1fr' : 'repeat(3,minmax(0,1fr))', gap: 8 }}>
        {r.photos.map((src, i) => <button key={src} onClick={() => setBig(src)} aria-label={u(r.room) + ' ' + (i + 1)} style={{ padding: 0, border: 0, background: 'none', cursor: 'zoom-in', borderRadius: 'var(--radius-md)', overflow: 'hidden', gridColumn: m && r.photos.length === 3 && i === 0 ? '1 / -1' : undefined }}><img src={src} alt={u(r.room)} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} /></button>)}
      </div> : <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 16px', borderRadius: 'var(--radius-md)', border: '1.5px dashed var(--border)', color: 'var(--text-2)', fontSize: 15 }}><Icon name="camera" size={20} />{u('Foto volgt')}. {u('Vraag gerust na als je iets wilt zien.')}</div>}
    </section>)}
    {big && <div role="dialog" aria-modal="true" onClick={() => setBig(null)} style={{ position: 'fixed', inset: 0, zIndex: 2100, background: 'rgba(14,14,12,.92)', display: 'grid', placeItems: 'center', padding: 16, cursor: 'zoom-out' }}><img src={big} alt="" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: 'var(--radius-md)' }} /></div>}
  </div>;
}
function PhotoOverlay({ m, onClose, house }) {
  const units = roomUnits();
  React.useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; addEventListener('keydown', k); const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; if (window.vhTrack) window.vhTrack('photos_all'); return () => { removeEventListener('keydown', k); document.body.style.overflow = o; }; }, []);
  const all = units.flatMap(roomList), done = all.filter(r => r.photos.length).length;
  return <div role="dialog" aria-modal="true" aria-label={u('Alle foto’s')} style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'var(--surface-page, #fff)', overflowY: 'auto' }}>
    <div style={{ position: 'sticky', top: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: m ? '10px 16px' : '14px 32px', background: 'var(--surface-card)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}><strong style={{ fontSize: 18 }}>{u('Alle foto’s')}</strong><span style={{ fontSize: 14, color: 'var(--text-2)' }}>{done} {u('van')} {all.length} {u('ruimtes in beeld')}</span></div>
      <Button variant="secondary" icon="x" onClick={onClose}>{u('Sluiten')}</Button>
    </div>
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: m ? '20px 16px 48px' : '32px 32px 64px', display: 'flex', flexDirection: 'column', gap: 40 }}>
      {units.map(k => <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {(units.length > 1 || k !== 'main') && <h2 style={{ fontSize: m ? 26 : 32 }}>{k === 'main' ? u('Het huis') : window.vhName ? window.vhName(k) : k}</h2>}
        <RoomTour m={m} unit={k} head={false} />
      </div>)}
    </div>
  </div>;
}
Object.assign(window, { VHVragen: Vragen, vhVragen: vragen, VHBlog: Blog, VHAreaPhotos: AreaPhotos, VHSfeer: Sfeer, VHPractical: Practical, VHFood: FoodSection, VH_ROOMS: ROOMS, VHRoomTour: RoomTour, VHFloorPlan: FloorPlan, VHPhotoOverlay: PhotoOverlay, vhRoomList: roomList, vhRoomUnits: roomUnits, VH_ROOM_PHOTOS: ROOM_PHOTOS, VH_AMEN: AMEN });
})();
// Voordelen van direct boeken (Iemke 16 dec). De eigenaar zet extra's aan op mijn.huusta.com (Promotie); preview.js
// zet vhS('direct') = { items: [{ key, tekst }], eigen: [{ titel, tekst }], terugkeer: { pct } | null, voorbeeld? }.
// Zonder vhS('direct') (voorbeeldhuizen) een voorbeeldset; null (live site zonder keuze) = geen blok.
// Eigen tekst van de eigenaar vervangt de standaarduitleg (blijft in zijn eigen taal, zoals zijn andere teksten).
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, ErrorMessage } = NS;
const { VHSection: Section, VHSectionHead: SectionHead, vhLabel, vhS } = window;
const DIRECT = {
  geenkosten: ['badge-percent', { nl: ['Geen boekingskosten', 'Je betaalt alleen de prijs van het huis, zonder boekingskosten van een platform.'], en: ['No booking fees', 'You only pay the price of the house, without booking fees from a platform.'], de: ['Keine Buchungsgebühren', 'Sie zahlen nur den Preis des Hauses, ohne Buchungsgebühren einer Plattform.'] }],
  besteprijs: ['tag', { nl: ['Altijd de beste prijs', 'Hier betaal je nooit meer dan op andere sites.'], en: ['Always the best price', 'You never pay more here than on other sites.'], de: ['Immer der beste Preis', 'Hier zahlen Sie nie mehr als auf anderen Seiten.'] }],
  welkom: ['gift', { nl: ['Welkomstpakket', 'Bij aankomst staat er iets lekkers voor je klaar.'], en: ['Welcome pack', 'Something tasty is waiting for you when you arrive.'], de: ['Willkommenspaket', 'Bei Ankunft wartet eine kleine Überraschung auf Sie.'] }],
  vroeglaat: ['clock', { nl: ['Eerder in, later uit', 'Als het past, mag je eerder inchecken of later vertrekken.'], en: ['Early check-in, late check-out', 'When possible, you can check in earlier or leave later.'], de: ['Früher an, später ab', 'Wenn es passt, dürfen Sie früher einchecken oder später abreisen.'] }],
  beddengoed: ['bed-double', { nl: ['Bedden opgemaakt', 'Beddengoed en handdoeken zijn inbegrepen.'], en: ['Beds made up', 'Bed linen and towels are included.'], de: ['Betten bezogen', 'Bettwäsche und Handtücher sind inklusive.'] }],
  sauna: ['flame', { nl: ['Sauna inbegrepen', 'Gebruik van de sauna zonder extra kosten.'], en: ['Sauna included', 'Use of the sauna at no extra cost.'], de: ['Sauna inklusive', 'Nutzung der Sauna ohne Aufpreis.'] }],
  parkeren: ['car', { nl: ['Gratis parkeren', 'Parkeren bij het huis zonder extra kosten.'], en: ['Free parking', 'Parking at the house at no extra cost.'], de: ['Kostenlos parken', 'Parken am Haus ohne Aufpreis.'] }],
  annuleren: ['shield-check', { nl: ['Soepeler annuleren', 'Ruimere annuleringsvoorwaarden dan via de boekingsplatforms.'], en: ['More flexible cancellation', 'More generous cancellation terms than on the booking platforms.'], de: ['Flexiblere Stornierung', 'Großzügigere Stornobedingungen als über die Buchungsplattformen.'] }],
  partner: ['ticket', { nl: ['Korting in de buurt', 'Korting bij een van onze favoriete adressen in de buurt.'], en: ['Discount nearby', 'A discount at one of our favourite places nearby.'], de: ['Rabatt in der Nähe', 'Rabatt bei einer unserer Lieblingsadressen in der Nähe.'] }],
  contact: ['message-circle', { nl: ['Direct contact met de eigenaar', 'Je vragen gaan rechtstreeks naar ons, zonder tussenpersoon.'], en: ['Talk to the owner directly', 'Your questions come straight to us, no middleman.'], de: ['Direkter Kontakt zum Eigentümer', 'Ihre Fragen gehen direkt an uns, ohne Vermittler.'] }],
};
const DT = {
  nl: { k: 'Direct boeken', t: 'Waarom direct bij ons boeken?', p: 'Boek je via deze site, dan krijg je er dit bij.', terug: ['Korting als je terugkomt', p => p + '% korting op je volgende verblijf als je weer direct boekt.'], cta: 'Bekijk beschikbaarheid',
    vb: 'Zo werkt het', vbP: 'Dit is een voorbeeld. Welke voordelen jouw gasten krijgen als ze direct boeken, zet je zelf aan in je beheeromgeving: een welkomstpakket, eerder inchecken, korting voor terugkerende gasten of iets eigens. Zo kiezen gasten eerder voor je eigen site dan voor Booking of Airbnb, en hou jij de commissie zelf.', kort: 'Inbegrepen als je direct boekt' },
  en: { k: 'Book direct', t: 'Why book directly with us?', p: 'Book through this site and you get the following.', terug: ['Discount when you return', p => p + '% off your next stay when you book directly again.'], cta: 'See availability',
    vb: 'How it works', vbP: 'This is an example. You choose which perks your guests get for booking directly in your owner dashboard: a welcome pack, early check-in, a discount for returning guests or something of your own.', kort: 'Included when you book direct' },
  de: { k: 'Direkt buchen', t: 'Warum direkt bei uns buchen?', p: 'Wenn Sie über diese Seite buchen, bekommen Sie Folgendes dazu.', terug: ['Rabatt, wenn Sie wiederkommen', p => p + ' % Rabatt auf Ihren nächsten Aufenthalt, wenn Sie wieder direkt buchen.'], cta: 'Verfügbarkeit ansehen',
    vb: 'So funktioniert es', vbP: 'Dies ist ein Beispiel. Welche Vorteile Ihre Gäste bei einer Direktbuchung bekommen, legen Sie selbst in Ihrer Verwaltung fest: ein Willkommenspaket, früher Check-in, Rabatt für Stammgäste oder etwas Eigenes.', kort: 'Inklusive bei Direktbuchung' },
};
const VOORBEELD = { voorbeeld: true, items: ['geenkosten', 'welkom', 'vroeglaat', 'beddengoed', 'annuleren', 'contact'].map(key => ({ key, tekst: '' })), eigen: [], terugkeer: { pct: 10 } };
// Lijst van [icoon, titel, tekst] in de gekozen taal.
function directLijst(lang) {
  const D = vhS('direct', VOORBEELD);
  if (!D) return null;
  const T = DT[lang] || DT.nl;
  const rows = (D.items || []).filter(x => DIRECT[x.key]).map(x => { const [ic, tx] = DIRECT[x.key]; const [h, p] = tx[lang] || tx.nl; return [ic, h, x.tekst || p]; });
  if (D.terugkeer && D.terugkeer.pct > 0) rows.push(['repeat', T.terug[0], T.terug[1](D.terugkeer.pct)]);
  (D.eigen || []).forEach(e => rows.push(['sparkles', e.titel, e.tekst]));
  return rows.length ? { rows, voorbeeld: !!D.voorbeeld } : null;
}
function Direct({ m, lang, onNav }) {
  const L = directLijst(lang);
  if (!L) return null;
  const T = DT[lang] || DT.nl;
  return <Section m={m} id="direct-boeken">
    <SectionHead m={m} title={T.t}>{T.p}</SectionHead>
    {L.voorbeeld && <div style={{ marginBottom: 24 }}><ErrorMessage variant="info" title={T.vb}>{T.vbP}</ErrorMessage></div>}
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,minmax(0,1fr))', gap: m ? 16 : 24 }}>
      {L.rows.map(([, h, p], i) => <div key={i} style={{ paddingTop: 16, borderTop: '1px solid var(--border-strong)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 style={{ fontSize: 19 }}>{h}</h3>{p && <p style={{ fontSize: 16, color: 'var(--text-2)', margin: 0 }}>{p}</p>}</div>
      </div>)}
    </div>
    {onNav && <div style={{ marginTop: 24 }}><Button iconRight="arrow-right" full={m} onClick={() => onNav('boeken')}>{T.cta}</Button></div>}
  </Section>;
}
// Korte versie voor het boekscherm.
function DirectKort({ lang }) {
  const L = directLijst(lang);
  if (!L || L.voorbeeld) return null;
  const T = DT[lang] || DT.nl;
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <span style={vhLabel}>{T.kort}</span>
    {L.rows.map(([ic, h], i) => <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 16 }}><span style={{ color: 'var(--accent-text)', display: 'inline-flex' }}><Icon name={ic} size={18} /></span>{h}</span>)}
  </div>;
}
Object.assign(window, { VHDirect: Direct, VHDirectKort: DirectKort });
})();
