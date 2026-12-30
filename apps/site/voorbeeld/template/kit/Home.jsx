(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, FeaturePill, ReviewScoreBadge, ReviewCard, SearchBar, CalendarMonth, PriceBlock, NearbyPlace, WeatherCard, NewsletterBlock, ErrorMessage, StickyBookBar } = NS;
const { VHSection: Section, VHSectionHead: SectionHead, VHContainer: Container, VHHeader, VHFooter, vhLabel, vhT: t } = window;
const I = window.VH_I18N;
const vhS = window.vhS;
const multi = house => !!(house.units && house.units.length > 1);

// Bovenkant per template (Iemke 23 dec 2026: templates minder eenvormig). De naam staat naast of onder de foto, nooit in een
// donker verloop erop: zo blijft hij leesbaar bij elke foto van een eigenaar en heeft elke template een eigen gezicht.
// HK: [soort indeling, grootste letter op desktop, breedte van een letter ten opzichte van de lettergrootte].
const HK = { alpenlicht: ['breed', 84, .68], hutte: ['links', 88, .66], raster: ['groot', 104, .6], zomerdal: ['kaart', 76, .66], boutique: ['midden', 104, .56], spinnaker: ['paneel', 104, .44], longboard: ['strepen', 116, .74] };
function Hero({ m, n, house, lang, setLang, empty, onNav, unit, setUnit, tpl }) {
  const X = I.T(lang), [soort, max, k] = HK[tpl] || HK.alpenlicht;
  const lang1 = Math.max(...house.name.split(/\s+/).map(w => w.length), 4);
  // Ruimte voor de naam: het langste woord moet altijd op één regel passen.
  const vol = m ? 340 : n ? 660 : 1130, half = m ? 340 : n ? 330 : 500;
  const maat = breed => Math.max(22, Math.min(m ? Math.min(max, 60) : n ? max * .8 : max, Math.floor(breed / (lang1 * k))));
  // Raster: de naam staat boven de foto, dus liefst op één regel; anders zakt de foto uit beeld. Een heel lange naam mag twee regels.
  const opEenRegel = Math.max(m ? 40 : 60, Math.floor(vol / (house.name.length * .57)));
  const midden = soort === 'midden' || (soort === 'strepen' && !m);
  const kaart = (house.coords || []).some(Boolean) || vhS('adres', ''); // blok met kaart, route, vliegvelden en station (kit/Live.jsx)
  const plek = <p style={{ fontSize: m ? 16 : 18, fontWeight: 600, color: 'var(--text-2)' }}>{[house.place, house.region, house.alt].filter(Boolean).join(', ')}{kaart && <>{' '}<a href="#ligging" onClick={e => { e.preventDefault(); onNav('home#ligging'); }} style={{ color: 'inherit', whiteSpace: 'nowrap', display: 'inline-block', padding: '8px 0' }}>{{ nl: 'Bekijk op de kaart', de: 'Auf der Karte ansehen', en: 'View on the map' }[lang] || 'Bekijk op de kaart'}</a></>}</p>;
  const naam = (breed, hoogstens = 999) => <h1 style={{ fontSize: Math.min(maat(breed), hoogstens), lineHeight: 1.04, color: 'var(--text-1)', overflowWrap: 'anywhere' }}>{house.name}</h1>;
  const intro = <p style={{ fontSize: m ? 18 : 21, lineHeight: 1.5, color: 'var(--text-1)', maxWidth: 600 }}>{X.intro}</p>;
  const score = <ReviewScoreBadge variant="inline" count={vhS('reviewCount', 0)} score={vhS('score', undefined)} source={vhS('scoreSource', undefined)} emptyLabel={X.badge} />;
  // Twee of drie appartementen: de gast kiest al in de kop. Alles met foto staat meteen daaronder (Verblijven).
  const C = window.vhMeer(lang) ? vhS('unitCards', []) : [];
  const keuze = C.length > 1 && C.length < 4 && <div className="vh-keuze" role="group" aria-label={window.vhMeer(lang).kop} style={{ display: 'grid', gridTemplateColumns: 'repeat(' + (soort === 'groot' && !m || m && C.length === 3 ? 1 : C.length) + ',minmax(0,1fr))', gap: 10, width: '100%', maxWidth: 560, textAlign: 'left' }}>{C.map(x => <button key={x} onClick={() => { setUnit(x); onNav('appartement'); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 60, padding: '10px 16px', border: '1.5px solid var(--text-1)', borderRadius: 'min(var(--radius-btn), 18px)', background: 'transparent', color: 'var(--text-1)', font: 'inherit', textAlign: 'left', cursor: 'pointer' }}><span style={{ display: 'grid', gap: 2, minWidth: 0 }}><strong style={{ fontSize: 18, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{I.unit(lang, x)}</strong>{window.VH_DATA.units[x].max > 0 && <span style={{ fontSize: 15 }}>{X.upTo(window.VH_DATA.units[x].max)}</span>}</span><Icon name="arrow-right" size={18} /></button>)}</div>;
  const acties0 = <div style={{ display: 'flex', gap: m ? 14 : 24, flexWrap: 'wrap', alignItems: 'center', justifyContent: midden ? 'center' : 'flex-start', textAlign: 'left' }}>{score}{window.VHShareBar && <window.VHShareBar house={house} />}</div>;
  const acties = keuze ? <>{keuze}{acties0}</> : acties0;
  const foto = (ratio, st) => <Photo eager src={vhS('hero', 'img/hero.jpg')} ratio={ratio} radius="0" alt={house.name + ': ' + X.heroAlt} style={st} />;
  const kop = <VHHeader m={m} n={n} house={house} lang={lang} setLang={setLang} onNav={onNav} />;
  const KIES = { nl: 'Kies datum', de: 'Datum wählen', en: 'Pick a date' };
  // Zelfde data als in de kalender verderop: wie daar kiest, ziet het hier terug.
  const K = window.VHKal.use();
  const dag = d => d.toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  const zoek = <Container m={m} style={{ marginTop: m ? 24 : 36 }}>
    <SearchBar layout={m ? 'stacked' : 'bar'} checkIn={K.leeg ? KIES[lang] || KIES.nl : dag(K.start)} checkOut={K.klaar ? dag(K.end) : KIES[lang] || KIES.nl} guests={multi(house) && window.vhMeer(lang) && window.VH_DATA.units[unit] && window.VH_DATA.units[unit].max > 0 ? X.upTo(window.VH_DATA.units[unit].max) : X.guests} units={multi(house) ? house.units.map(u => I.unit(lang, u)) : undefined} unit={multi(house) ? I.unit(lang, unit) : undefined} onField={f => { if (f === 'unit') { if (house.units) setUnit(house.units[(house.units.indexOf(unit) + 1) % house.units.length]); } else onNav(f === 'guests' ? 'boeken' : 'home#beschikbaarheid'); }} ctaLabel={t(lang, 'price')} onSubmit={() => onNav('boeken')} style={{ boxShadow: 'none', border: '1px solid var(--border-strong)' }} />
  </Container>;
  const kolom = { display: 'flex', flexDirection: 'column', gap: m ? 14 : 20 };
  const vulFoto = { height: '100%', aspectRatio: 'auto' };
  let blok;
  if (soort === 'links' && !m) blok = <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.15fr)', minHeight: n ? 480 : 600 }}>
    <div style={{ ...kolom, justifyContent: 'center', padding: '56px 48px 56px max(24px, calc((100vw - 1200px) / 2 + 24px))' }}>{plek}{naam(half - 40)}{intro}{acties}</div>
    {foto(undefined, vulFoto)}
  </div>;
  else if (soort === 'paneel') blok = <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'minmax(0,1.35fr) 14px minmax(0,1fr)', minHeight: m ? 0 : n ? 480 : 600 }}>
    {foto(m ? '4/3' : undefined, m ? null : vulFoto)}
    <div aria-hidden="true" style={{ height: m ? 12 : 'auto', background: m ? 'var(--deco-band)' : 'repeating-linear-gradient(180deg,var(--surface-inverse) 0 14px,#fff 14px 28px)' }}></div>
    <div style={{ ...kolom, justifyContent: 'center', boxSizing: 'border-box', padding: m ? '32px 20px' : '56px max(24px, calc((100vw - 1200px) / 2 + 24px)) 56px 48px', background: 'var(--surface-inverse)', color: 'var(--on-inverse)', '--text-1': 'var(--on-inverse)', '--text-2': 'color-mix(in srgb, var(--on-inverse) 82%, transparent)', '--surface-card': 'transparent', '--menu-bg': '#fff', '--menu-fg': '#16181c', '--border': 'color-mix(in srgb, var(--on-inverse) 45%, transparent)' }}>{plek}{naam(m ? 340 : n ? 260 : 400)}{intro}{acties}</div>
  </div>;
  else if (soort === 'groot') blok = <Container m={m} style={{ paddingTop: m ? 24 : 32 }}>
    {naam(vol, opEenRegel)}
    <div style={{ display: 'grid', gridTemplateColumns: m || n ? '1fr' : 'minmax(0,2.2fr) minmax(0,1fr)', marginTop: m ? 16 : 24, border: '1px solid var(--border-strong)' }}>
      {foto(m ? '4/3' : n ? '16/9' : undefined, m || n ? null : { ...vulFoto, minHeight: 480 })}
      <div style={{ ...kolom, justifyContent: 'space-between', padding: m ? 20 : 28, background: 'var(--accent)', color: 'var(--on-accent)', '--text-1': 'var(--on-accent)', '--text-2': 'var(--on-accent)', '--surface-card': 'transparent', '--menu-bg': '#fff', '--menu-fg': '#16181c', '--border': 'var(--on-accent)' }}>{plek}{intro}<div style={{ '--accent': '#fff', '--on-accent': '#000' }}>{acties}</div></div>
    </div>
  </Container>;
  else if (soort === 'midden') blok = <Container m={m} style={{ paddingTop: m ? 32 : 64 }}>
    <div style={{ ...kolom, alignItems: 'center', textAlign: 'center' }}>{naam(vol)}{plek}</div>
    <div style={{ margin: m ? '24px -20px 0' : '44px 0 0' }}>{foto(m ? '4/5' : '1200/600')}</div>
    <div style={{ ...kolom, alignItems: 'center', textAlign: 'center', marginTop: m ? 24 : 36 }}>{intro}{acties}</div>
  </Container>;
  else if (soort === 'kaart') blok = <Container m={m} style={{ paddingTop: m ? 0 : 8 }}>
    <div style={{ margin: m ? '0 -20px' : 0 }}><Photo eager src={vhS('hero', 'img/hero.jpg')} ratio={m ? '1/1' : '1200/600'} radius={m ? '0' : 'var(--radius-photo)'} alt={house.name + ': ' + X.heroAlt} /></div>
    <div style={{ ...kolom, position: 'relative', boxSizing: 'border-box', width: m ? 'auto' : n ? '78%' : '62%', marginTop: m ? -56 : -150, padding: m ? '28px 24px 0 20px' : '40px 56px 0 24px', background: 'var(--surface-page)', borderRadius: '0 var(--radius-lg) 0 0', marginLeft: m ? -20 : -24 }}>{plek}{naam(m ? 320 : n ? 480 : 620)}{intro}{acties}</div>
  </Container>;
  else if (soort === 'strepen') blok = <>
    {foto(m ? '1/1' : '1280/540')}
    <div aria-hidden="true" style={{ height: m ? 30 : 48, background: 'var(--deco-band)' }}></div>
    <Container m={m} style={{ ...kolom, paddingTop: m ? 28 : 48, alignItems: m ? 'flex-start' : 'center', textAlign: m ? 'left' : 'center' }}>{naam(vol)}{plek}{intro}{acties}</Container>
  </>;
  else blok = <>
    {foto(m ? '4/3' : '1280/560')}
    <Container m={m} style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'minmax(0,1.2fr) minmax(0,1fr)', gap: m ? 14 : 56, paddingTop: m ? 24 : 40, alignItems: 'start' }}>
      <div style={kolom}>{naam(half + 80)}{plek}</div>
      <div style={kolom}>{intro}{acties}</div>
    </Container>
  </>;
  return <>{kop}{blok}{zoek}</>;
}
// Drie voordelen als gewone tekst: naast elkaar met een lijn erboven, of als regels onder elkaar.
function Benefits({ m, lang, tpl }) {
  const ben = (I.T(lang).ben || []).filter(Boolean).slice(0, vhS('benIcons', [1, 2, 3]).length);
  if (!ben.length) return null;
  const regels = !m && ['hutte', 'boutique', 'longboard'].includes(tpl);
  return <Container m={m} style={{ paddingTop: m ? 40 : 72 }}>
    <div style={{ display: 'grid', gridTemplateColumns: m || regels ? '1fr' : 'repeat(' + ben.length + ',minmax(0,1fr))', gap: m || regels ? 0 : 40 }}>
      {ben.map(([h, p]) => <div key={h} style={{ display: regels ? 'grid' : 'flex', gridTemplateColumns: regels ? 'minmax(0,1fr) minmax(0,1.6fr)' : undefined, alignItems: regels ? 'baseline' : undefined, flexDirection: 'column', gap: regels ? 40 : 6, padding: m ? '16px 0' : regels ? '20px 0' : '18px 0 0', borderTop: '1px solid var(--border-strong)' }}>
        <h2 style={{ fontSize: m ? 21 : regels ? 26 : 23, fontFamily: 'var(--font-sub)', fontWeight: 'var(--sub-weight)' }}>{h}</h2><p style={{ fontSize: 17, color: 'var(--text-2)' }}>{p}</p>
      </div>)}
    </div>
  </Container>;
}
// Fotoblok per template: [kolommen, rijen, plek per foto].
const FOTOS = {
  basis: ['2fr 1fr 1fr', '220px 220px', ['1/1/3/2', '', '', '', '']],
  spiegel: ['1fr 1fr 2fr', '230px 230px', ['1/3/3/4', '1/1', '1/2', '2/1', '2/2']],
  strook: ['repeat(4,1fr)', '460px 210px', ['1/1/2/5', '', '', '', '']],
  schuin: ['repeat(12,1fr)', '300px 240px', ['1/1/2/8', '1/8/2/13', '2/1/3/5', '2/5/3/9', '2/9/3/13']]
};
const FOTOBLOK = { hutte: 'spiegel', boutique: 'strook', raster: 'schuin', longboard: 'schuin', zomerdal: 'spiegel', spinnaker: 'strook' };
// Meer appartementen, huizen of kamers op één site (Iemke, 27 dec 2026): meteen onder de kop kiest de gast, elk met een eigen pagina.
function Verblijven({ m, n, lang, setUnit, onNav }) {
  const M = window.vhMeer(lang), X = I.T(lang), C = vhS('unitCards', []), F = vhS('unitPhotos', {}) || {};
  if (!M) return null;
  const kol = m ? 1 : n ? 2 : C.length % 3 === 0 || C.length > 4 ? 3 : 2;
  const lees = { nl: 'Bekijk ', de: 'Ansehen: ', en: 'View ' }[lang] || 'Bekijk ';
  return <Container m={m} style={{ paddingTop: m ? 48 : 80 }}><section id="verblijven" style={{ scrollMarginTop: 24 }}>
    <SectionHead m={m} title={M.kop}>{vhS('unitMoreText', '')}</SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + kol + ',minmax(0,1fr))', gap: m ? 20 : 28 }}>
      {C.map(k => { const u = window.VH_DATA.units[k], d = I.unitD(lang, k, u), naam = I.unit(lang, k), eerste = (/^.{20,170}?[.!?](?=\s|$)/.exec(u.intro || '') || [''])[0];
        const go = e => { e.preventDefault(); setUnit(k); onNav('appartement'); };
        return <a key={k} className="vh-verblijf" href={'#' + naam} onClick={go} aria-label={lees + naam} style={{ display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'var(--text-1)', overflow: 'hidden', background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)' }}>
          <Photo src={F[k] || undefined} alt={naam} label={I.ui('Foto volgt')} ratio={kol === 3 ? '4/3' : '3/2'} radius="0" />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: m ? 20 : 28, flex: 1 }}>
            {u.max > 0 && <span style={vhLabel}>{X.upTo(u.max)}</span>}
            <h3 style={{ fontSize: m ? 28 : kol === 3 ? 28 : 36, lineHeight: 1.1 }}>{naam}</h3>
            <span style={{ fontSize: 17, lineHeight: 1.5, fontWeight: 600 }}>{[d.beds, d.bath, u.size, d.extra].filter(Boolean).join(' · ')}</span>
            {eerste && <span style={{ fontSize: 17, lineHeight: 1.5, color: 'var(--text-2)' }}>{eerste}</span>}
            {u.from > 0 && <strong style={{ fontSize: 18 }}>{X.fromN(u.from)}</strong>}
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, alignSelf: m ? 'stretch' : 'flex-start', marginTop: 'auto', minHeight: 48, padding: '0 22px', borderRadius: 'var(--radius-btn)', background: 'var(--accent)', color: 'var(--on-accent)', fontWeight: 700, fontSize: 17 }}>{lees + naam}<Icon name="arrow-right" size={18} /></span>
          </span></a>; })}
    </div>
  </section></Container>;
}
function House({ m, house, lang, few, setUnit, onNav, tpl }) {
  const n = few ? 8 : house.photos;
  const X = I.T(lang);
  const G = vhS('grid', [['woonkamer-vide', 'Woonkamer met vide en open dakconstructie, boven groot'], ['sauna', 'Eigen sauna, boven groot'], ['eettafel', 'Lange eettafel, boven groot'], ['woonkamer-beneden', 'Woonkamer beneden'], ['balkon', 'Balkon met uitzicht op het dal']]);
  const CARDS = vhS('unitCards', ['Boven groot', 'Beneden', 'Boven klein']);
  const [all, setAll] = React.useState(false);
  const PO = window.VHPhotoOverlay;
  // Minder dan vijf foto's: altijd het gewone blok, anders vallen er gaten.
  const [kol, rij, plekken] = FOTOS[(G.length >= 5 && FOTOBLOK[tpl]) || 'basis'];
  return <Section m={m} id="huis">
    <SectionHead m={m} title={X.houseT} action={!m && <Button variant="secondary" icon="images" onClick={() => setAll(true)}>{t(lang, 'allPhotos')}</Button>}>
      {X.houseP}
    </SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : kol, gridTemplateRows: m ? 'auto' : rij, gap: m ? 8 : 12 }}>
      <Photo src={'img/' + G[0][0] + '.jpg'} alt={G[0][1]} ratio={m ? '4/3' : undefined} style={{ ...(m ? { gridColumn: '1 / -1' } : { gridArea: plekken[0] }), height: m ? undefined : '100%', aspectRatio: m ? '4/3' : 'auto' }} />
      {G.slice(1, 5).map(([f, l], i) => <Photo key={f} src={'img/' + f + '.jpg'} alt={l} style={{ gridArea: m ? undefined : plekken[i + 1] || undefined, aspectRatio: m ? '1/1' : 'auto', height: m ? undefined : '100%' }} />)}
    </div>
    {all && PO && <PO m={m} house={house} onClose={() => setAll(false)} />}
    {m && <div style={{ marginTop: 12 }}><Button variant="secondary" full icon="images" onClick={() => setAll(true)}>{t(lang, 'allPhotos')}</Button></div>}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: m ? '4px 20px' : '8px 32px', marginTop: 24 }}>
      {vhS('pillIcons', ['users', 'bed-double', 'bath', 'flame', 'heater', 'snowflake', 'car']).map((ic, i) => X.pills[i] && <FeaturePill key={ic + i} icon={ic}>{X.pills[i]}</FeaturePill>)}
    </div>
    {!vhS('unitSoort', '') && CARDS.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16, marginTop: 32 }}>
      {CARDS.map(k => { const u = I.unitD(lang, k, window.VH_DATA.units[k]); const u0 = window.VH_DATA.units[k]; const go = () => { setUnit(k); onNav('appartement'); }; return <div key={k} role="link" tabIndex={0} onClick={go} onKeyDown={e => { if (e.key === 'Enter') go(); }} aria-label={I.unit(lang, k)} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 24, paddingTop: 0, overflow: 'hidden', background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)', cursor: 'pointer' }}><Photo src={(vhS('unitPhotos', {}) || {})[k] || 'img/unit-' + ({ 'Boven groot': 'groot', 'Beneden': 'beneden', 'Boven klein': 'klein' })[k] + '.jpg'} alt={I.unit(lang, k)} ratio="3/2" radius="0" style={{ margin: '0 -24px 8px' }} />{u0.max > 0 && <span style={vhLabel}>{X.upTo(u0.max)}</span>}<h3 style={{ fontSize: 22 }}>{I.unit(lang, k)}</h3><p style={{ fontSize: 16, color: 'var(--text-2)' }}>{[u.beds, u.bath, u.extra].filter(Boolean).map((x, i) => <React.Fragment key={i}>{i > 0 && <br />}{x}</React.Fragment>)}</p>{u0.from > 0 && <strong style={{ fontSize: 17 }}>{X.fromN(u0.from)}</strong>}<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4, color: 'var(--accent-text)', fontWeight: 700, fontSize: 16 }}>{({ nl: 'Bekijk foto’s en indeling', de: 'Fotos und Aufteilung ansehen', en: 'See photos and layout' })[lang] || 'Bekijk foto’s en indeling'}<Icon name="arrow-right" size={18} /></span></div>; })}
    </div>}
  </Section>;
}
function Availability({ m, n, house, lang, empty, onNav, unit, setUnit }) {
  const K = window.VHKal.use();
  const U = window.VH_DATA.units[unit] || window.VH_DATA.units[Object.keys(window.VH_DATA.units)[0]];
  const X = I.T(lang);
  return <Section m={m} alt id="beschikbaarheid">
    <SectionHead m={m} title={X.week} />
    {multi(house) && <div role="radiogroup" aria-label="Appartement" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
      {house.units.map(u => <button key={u} role="radio" aria-checked={u === unit} onClick={() => setUnit(u)} style={{ minHeight: 44, padding: '0 16px', borderRadius: 'var(--radius-btn)', border: '1.5px solid ' + (u === unit ? 'var(--accent)' : 'var(--border)'), background: u === unit ? 'var(--accent)' : 'var(--surface-card)', color: u === unit ? 'var(--on-accent)' : 'var(--text-1)', fontWeight: 600, cursor: 'pointer' }}>{I.unit(lang, u)}</button>)}
    </div>}
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : n ? 'minmax(0,1fr) 340px' : 'minmax(0,1fr) minmax(0,1fr) 360px', gap: m ? 24 : 32, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <CalendarMonth weekdays={X.wd} {...K.maand(0, lang, empty)} range={empty ? undefined : K.maand(0, lang).range} />
        {empty && <ErrorMessage variant="info" title="Februari is volgeboekt">De eerstvolgende vrije week begint op zaterdag 6 maart.</ErrorMessage>}
      </div>
      {!m && !n && <CalendarMonth weekdays={X.wd} {...K.maand(1, lang)} />}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <PrijsKaart U={U} lang={lang} cta={t(lang, 'book')} onCta={() => onNav('boeken')} />
      </div>
    </div>
  </Section>;
}
// Prijsblok (Iemke 13 dec): standaard één "vanaf"-prijs; heeft de gast zelf aankomst en vertrek gekozen, dan de
// prijs voor precies die periode, met week- of maandkorting en eindschoonmaak. Rekent met de prijsregels van de
// eigenaar (content.pricing) of, op voorbeeldsites zonder eigen prijs, met de schatting (content.prijsindicatie),
// via window.VHPrijs (= apps/beheer/src/prijs.js). preview.js zet vhS('pricing'), vhS('prijsSchatting'), vhS('prijsUitleg').
const PK = {
  nl: { n: n => n === 1 ? '1 nacht' : n + ' nachten', avg: 'gem.', week: 'Weekkorting', month: 'Maandkorting', clean: 'Eindschoonmaak', total: 'Totaal', ind: 'Indicatie', estT: 'Totaal (indicatie)',
    kies: 'Kies je vertrekdatum in de kalender.', min: n => 'In deze periode minimaal ' + n + ' nachten.', minS: n => 'Minimaal ' + n + ' nachten.', wis: d => 'Aankomst en vertrek op ' + d + '.', geen: 'Voor deze periode is nog geen prijs bekend. Vraag het de eigenaar.', hint: 'Kies je data voor de prijs van jouw verblijf.',
    est: 'Schatting op basis van vergelijkbare huizen in de buurt.', how: 'Hoe komt deze prijs tot stand?', less: 'Minder', vgl: 'Vergeleken met onder andere' },
  en: { n: n => n === 1 ? '1 night' : n + ' nights', avg: 'avg.', week: 'Weekly discount', month: 'Monthly discount', clean: 'Final cleaning', total: 'Total', ind: 'Price estimate', estT: 'Total (estimate)',
    kies: 'Pick your departure date in the calendar.', min: n => 'Minimum ' + n + ' nights in this period.', minS: n => 'Minimum ' + n + ' nights.', wis: d => 'Arrival and departure on ' + d + '.', geen: 'There is no price for this period yet. Please ask the owner.', hint: 'Pick your dates to see the price of your stay.',
    est: 'Based on comparable homes nearby.', how: 'How is this price worked out?', less: 'Less', vgl: 'Compared with, among others' },
  de: { n: n => n === 1 ? '1 Nacht' : n + ' Nächte', avg: 'Ø', week: 'Wochenrabatt', month: 'Monatsrabatt', clean: 'Endreinigung', total: 'Gesamt', ind: 'Preisindikation', estT: 'Gesamt (Schätzung)',
    kies: 'Wählen Sie Ihr Abreisedatum im Kalender.', min: n => 'In diesem Zeitraum mindestens ' + n + ' Nächte.', minS: n => 'Mindestens ' + n + ' Nächte.', wis: d => 'An- und Abreise am ' + d + '.', geen: 'Für diesen Zeitraum gibt es noch keinen Preis. Fragen Sie den Eigentümer.', hint: 'Wählen Sie Ihre Daten für den Preis Ihres Aufenthalts.',
    est: 'Auf Basis vergleichbarer Häuser in der Nähe.', how: 'Wie kommt dieser Preis zustande?', less: 'Weniger', vgl: 'Verglichen u. a. mit' }
};
const eurK = n => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
// Prijs van het gekozen verblijf voor eenheid U (of null). Ook gebruikt door het boekscherm.
function vhVerblijf(U, K) {
  const P = vhS('pricing', null), V = window.VHPrijs;
  if (!P || !V || !K || (U && U.pf === null)) return null; // pf null: eenheid zonder eigen prijs
  const r = V.verblijf(K.iso(K.start), K.nachten, P);
  if (!r) return { geen: true };
  const f = Number(U && U.pf) || 1, sub = Math.round(r.sub * f), kort = r.korting ? Math.round(r.korting.bedrag * f) : 0;
  return { nachten: r.nachten, sub, korting: r.korting ? { soort: r.korting.soort, pct: r.korting.pct, bedrag: kort } : null, totaal: sub - kort, gemiddeld: Math.round((sub - kort) / r.nachten), min: r.min };
}
window.vhVerblijf = vhVerblijf;
// Minimum verblijf en wisseldag in woorden, volgens de prijsregels op de (gekozen) aankomstdatum. Ook voor het boekscherm.
function vhRegel(lang, iso) {
  const P = vhS('pricing', null), VP = window.VHPrijs, T = PK[lang] || PK.nl;
  if (!P || !VP || !VP.wisseldag) return '';
  const mn = VP.minNachten(iso, P), wd = VP.wisseldag(iso, P);
  const dagNaam = wd == null ? '' : new Date(2027, 0, 3 + wd).toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL', { weekday: 'long' });
  return [mn > 1 ? T.minS(mn) : '', wd != null ? T.wis(dagNaam) : ''].filter(Boolean).join(' ');
}
window.vhRegel = vhRegel;
function PrijsKaart({ U, lang, cta, onCta }) {
  const K = window.VHKal.use();
  const T = PK[lang] || PK.nl, X = I.T(lang);
  const est = !!vhS('prijsSchatting', false);
  const [open, setOpen] = React.useState(false);
  // Alleen met aankomst én vertrek; na een nieuwe aankomstklik (wacht) nog niet (Iemke 13 dec: anders "geen prijs").
  const r = K.gekozen && !K.wacht && K.nachten > 0 ? vhVerblijf(U, K) : null;
  const trust = X.trust;
  let card;
  if (r && !r.geen && K.nachten >= r.min) {
    const lines = [{ label: K.tekst(lang) + ' · ' + T.n(r.nachten) + ' (' + T.avg + ' ' + eurK(r.gemiddeld) + ')', amount: r.sub }];
    if (r.korting) lines.push({ label: (r.korting.soort === 'maand' ? T.month : T.week) + ' ' + r.korting.pct + '%', amount: -r.korting.bedrag });
    if (U.clean > 0) lines.push({ label: T.clean, amount: Number(U.clean) });
    card = <PriceBlock lines={lines} totalLabel={est ? T.estT : T.total} cta={cta} onCta={onCta} trust={trust} />;
  } else if (U.from > 0) {
    // Minimum aantal nachten (bijv. alleen per week te huur) altijd zichtbaar bovenaan de toelichting.
    const P = vhS('pricing', null), VP = window.VHPrijs, heeft = P && VP && U.pf !== null;
    const regel = heeft ? vhRegel(lang, K.iso(K.start)) : '';
    const note0 = r && r.geen ? T.geen : r ? T.min(r.min) : K.wacht ? T.kies : est ? <><b>{T.ind}.</b> {T.est}</> : (X.note(U.max, U.top) || (vhS('pricing', null) ? T.hint : ''));
    const note = regel && !r ? <><b>{regel}</b> {note0}</> : note0;
    // "Vanaf" beweegt mee: na een aankomstdag de prijs van die nacht, anders de laagste in de zichtbare maanden.
    let van = U.from;
    if (heeft) { const v = K.wacht ? VP.prijsVoor(K.iso(K.start), P) : K.vanafZicht(2); if (v) van = Math.round(v * (U.pf || 1)); }
    card = <PriceBlock from={van} unit={X.night} note={note} trust={trust} cta={cta} onCta={onCta} />;
  } else card = <Button full iconRight="arrow-right" onClick={onCta}>{cta}</Button>;
  const B = est ? (vhS('prijsBasis', []) || []).filter(b => b && b.url) : [];
  const uitleg = est ? vhS('prijsUitleg', '') : '';
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {card}
    {(uitleg || B.length > 0) && <div style={{ fontSize: 15, lineHeight: 1.5, color: 'var(--text-2)' }}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'var(--accent-text)', textDecoration: 'underline', cursor: 'pointer' }}>{open ? T.less : T.how}</button>
      {open && <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {uitleg && <p style={{ margin: 0 }}>{uitleg}</p>}
        {B.length > 0 && <div><span style={vhLabel}>{T.vgl}</span>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{B.map(b => <li key={b.url}><a href={b.url} target="_blank" rel="noopener nofollow" style={{ color: 'var(--accent-text)' }}>{b.name}</a>{[b.place, b.price].filter(Boolean).length ? ' (' + [b.place, b.price].filter(Boolean).join(', ') + ')' : ''}</li>)}</ul></div>}
      </div>}
    </div>}
  </div>;
}
window.VHPrijsKaart = PrijsKaart;
// Reviews per template: kaarten (basis), citaat (één groot, de rest als regels), regels (tabel) of kleur (gekleurde vlakken).
const REVIEWS = { hutte: 'citaat', boutique: 'citaat', raster: 'regels', spinnaker: 'regels', longboard: 'kleur' };
function Reviews({ m, empty, lang, tpl }) {
  const vorm = REVIEWS[tpl] || 'kaarten';
  const R = (window.VH_DATA.reviews || []).filter(r => r && r.text);
  const S = (vhS('reviewScores', []) || []).filter(s => s && s.score && s.count);
  const note = vhS('reviewNote', '');
  const X = I.T(lang);
  const [all, setAll] = React.useState(false);
  const [open, setOpen] = React.useState({});
  const shown = all ? R : R.slice(0, 6);
  const more = { nl: ['Toon alle ', ' reviews', 'Lees meer', 'Bekijk op '], de: ['Alle ', ' Bewertungen zeigen', 'Weiterlesen', 'Ansehen auf '], en: ['Show all ', ' reviews', 'Read more', 'View on '] }[lang] || ['Toon alle ', ' reviews', 'Lees meer', 'Bekijk op '];
  const card = (r, i) => {
    const long = r.text.length > 380 && !open[i];
    const text = long ? <>{r.text.slice(0, 360).replace(/\s+\S*$/, '').replace(/[\s.,;:!?]+$/, '')}… <a onClick={() => setOpen({ ...open, [i]: true })} style={{ cursor: 'pointer', color: 'var(--accent-text)', fontWeight: 600 }}>{more[2]}</a></> : r.text;
    if (typeof r.score === 'number') return <ReviewCard key={i} name={r.name} origin={r.origin} date={r.date} score={r.score} scale={r.scale || 10} source={r.source} stay={r.stay} text={text} />;
    return <article key={i} style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 24, background: 'var(--surface-card)', color: 'var(--text-1)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)' }}>
      <span style={{ ...vhLabel }}>{r.source}</span>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55, textWrap: 'pretty' }}>{text}</p>
      <footer style={{ marginTop: 'auto', lineHeight: 1.3 }}><b style={{ fontSize: 16 }}>{r.name || ''}{r.origin ? ', ' + r.origin : ''}</b><br /><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{r.stay ? r.stay + ' · ' : ''}{r.date || ''}</span></footer>
    </article>;
  };
  const cijfer = r => typeof r.score === 'number' ? String(r.score).replace('.', lang === 'en' ? '.' : ',') + (r.scale && r.scale !== 10 ? '/' + r.scale : '') : '';
  const wie = r => <span style={{ fontSize: 16, lineHeight: 1.4 }}><b>{r.name || ''}{r.origin ? ', ' + r.origin : ''}</b><br /><span style={{ color: 'var(--text-2)' }}>{[r.stay, r.date, r.source && I.ui(r.source)].filter(Boolean).join(' · ')}</span></span>;
  const tekst = (r, i, max) => r.text.length > max && !open[i] ? <>{r.text.slice(0, max - 20).replace(/\s+\S*$/, '').replace(/[\s.,;:!?]+$/, '')}… <button onClick={() => setOpen({ ...open, [i]: true })} style={{ background: 'none', border: 0, padding: 0, font: 'inherit', cursor: 'pointer', color: 'var(--accent-text)', textDecoration: 'underline' }}>{more[2]}</button></> : r.text;
  const regel = (r, i) => <article key={i} style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '64px minmax(0,1.7fr) minmax(0,1fr)', gap: m ? 10 : 32, padding: m ? '20px 0' : '26px 0', borderTop: '1px solid var(--border-strong)' }}>
    <strong style={{ fontFamily: 'var(--font-num)', fontSize: 28, lineHeight: 1.15, color: 'var(--accent-text)' }}>{cijfer(r)}</strong><p style={{ fontSize: 18, lineHeight: 1.55 }}>{tekst(r, i, 380)}</p>{wie(r)}
  </article>;
  const lijst = () => vorm === 'regels' ? <div>{shown.map(regel)}</div>
    : vorm === 'citaat' ? <><figure style={{ margin: 0, padding: m ? '0 0 28px' : '0 0 48px', maxWidth: 920 }}>
      <blockquote style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 'var(--display-weight)', fontSize: m ? 25 : 38, lineHeight: 1.3, textWrap: 'pretty' }}>“{tekst(shown[0], 0, 300)}”</blockquote>
      <figcaption style={{ marginTop: 18 }}>{wie(shown[0])}</figcaption></figure>
      {shown.slice(1).map((r, i) => regel(r, i + 1))}</>
    : vorm === 'kleur' ? <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(' + Math.min(3, shown.length) + ',minmax(0,1fr))', gap: m ? 16 : 20, alignItems: 'start' }}>{shown.map((r, i) => <article key={i} style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 26, marginTop: m ? 0 : (i % 3) * 28, borderRadius: 'var(--radius-lg)', background: ['var(--accent-soft)', 'var(--accent-2)', 'var(--surface-sunken)'][i % 3] }}><p style={{ fontSize: 18, lineHeight: 1.55 }}>{tekst(r, i, 380)}</p>{wie(r)}{cijfer(r) && <strong style={{ fontSize: 22 }}>{cijfer(r)}</strong>}</article>)}</div>
    : <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16, alignItems: 'start' }}>{shown.map(card)}</div>;
  return <Section m={m} id="reviews">
    <SectionHead m={m} title={X.revT} />
    {S.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>{S.map(s => {
      const badge = <ReviewScoreBadge score={s.score} scale={s.scale || 10} count={s.count} source={s.source} />;
      return s.url ? <a key={s.source} href={s.url} target="_blank" rel="noopener nofollow" title={more[3] + s.source} style={{ textDecoration: 'none', color: 'inherit' }}>{badge}</a> : <span key={s.source}>{badge}</span>;
    })}</div>}
    {!R.length ? (!S.length && <ErrorMessage variant="info" title={X.revNone}>{X.revNoneP}</ErrorMessage>)
      : lijst()}
    {R.length > 6 && !all && <div style={{ marginTop: 20 }}><Button variant="secondary" onClick={() => setAll(true)}>{more[0] + R.length + more[1]}</Button></div>}
    {note && (R.length > 0 || S.length > 0) && <p style={{ marginTop: 20, fontSize: 15, color: 'var(--text-2)', maxWidth: 760 }}>{note}</p>}
  </Section>;
}
function Area({ m, lang, empty, onNav }) {
  const X = I.T(lang), D = I.data(lang);
  const P = window.VH_DATA.places.slice(0, 4).map((p, i) => D && D.places && D.places[i] ? { ...p, category: D.places[i][0], distance: D.places[i][1], time: D.places[i][2], tip: D.places[i][3] } : p);
  const cam = window.vhWebcam(lang);
  // Geen weer (dienst onbereikbaar) en geen webcam: de plekken krijgen de hele breedte.
  const [geenWeer, setGeenWeer] = React.useState(false), kaal = geenWeer && !cam;
  return <Section m={m} alt id="omgeving">
    <SectionHead m={m} title={X.areaT} action={!m && <Button variant="secondary" iconRight="arrow-right" onClick={() => onNav('omgeving')}>{t(lang, 'more')}</Button>} />
    <div style={{ display: 'grid', gridTemplateColumns: m || kaal ? '1fr' : '1.2fr 1fr', gap: m ? 24 : 40 }}>
      <div style={kaal && !m ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 40px' } : null}>{P.map((p, i) => <NearbyPlace key={p.name} {...p} style={i === P.length - 1 ? { borderBottom: 0 } : null} />)}</div>
      <div style={{ display: kaal ? 'none' : 'flex', flexDirection: 'column', gap: 20 }}>
        <window.VHLiveWeather lang={lang} onFail={() => setGeenWeer(true)} />
        <window.VHWebcam lang={lang} />
      </div>
    </div>
    <window.VHClimate m={m} lang={lang} style={{ marginTop: m ? 24 : 40 }} />
    <div style={{ marginTop: m ? 24 : 40 }}><window.VHAreaPhotos m={m} /></div>
    {m && <div style={{ marginTop: 20 }}><Button variant="secondary" full iconRight="arrow-right" onClick={() => onNav('omgeving')}>{t(lang, 'more')}</Button></div>}
  </Section>;
}
function Agenda({ m, lang }) {
  const D = I.data(lang);
  const E = window.VH_DATA.events.map((e, i) => D && D.events && D.events[i] ? { ...e, m: D.events[i][0], title: D.events[i][1], where: D.events[i][2] } : e);
  return <Section m={m} id="agenda">
    <SectionHead m={m} title={I.T(lang).agendaT} />
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: m ? 0 : 32 }}>
      {E.map(e => <div key={e.title} style={{ display: 'flex', gap: 16, padding: '18px 0', borderTop: '1px solid var(--border-strong)' }}>
        <span style={{ width: 56, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-text)' }}><strong style={{ fontFamily: 'var(--font-num)', fontSize: 34, lineHeight: 1 }}>{e.d}</strong><span style={{ fontSize: 14 }}>{e.m}</span></span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><strong style={{ fontSize: 17 }}>{e.title}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{e.where}</span></div>
      </div>)}
    </div>
  </Section>;
}
// De eigenaar per template: foto rond en links (basis), groot en rechthoekig, rechts, of gecentreerd.
const EIGENAAR = { hutte: 'rechts', raster: 'blok', zomerdal: 'groot', boutique: 'midden', spinnaker: 'blok', longboard: 'groot' };
function Owner({ m, house, lang, tpl }) {
  const D = I.data(lang), X = I.T(lang), vorm = m ? 'basis' : EIGENAAR[tpl] || 'basis';
  const O = D ? { ...window.VH_DATA.owner, ...D.owner } : window.VH_DATA.owner;
  const S = (window.VH_DATA.socials || []).filter(x => x.href);
  const midden = vorm === 'midden', groot = vorm === 'groot' || vorm === 'blok';
  const maat = m ? 140 : groot ? '100%' : vorm === 'rechts' ? 300 : 220;
  const foto = <Photo src={O.photo || undefined} alt={O.photo ? O.name : undefined} ratio={groot ? '4/5' : '1/1'} radius={groot || vorm === 'rechts' ? 'var(--radius-photo)' : '50%'} label={X.ownerPh} style={{ width: maat }} />;
  const kol = { basis: '220px minmax(0,1fr)', rechts: 'minmax(0,1fr) 300px', groot: 'minmax(0,1fr) minmax(0,1.5fr)', blok: 'minmax(0,1fr) minmax(0,2fr)', midden: 'minmax(0,760px)' }[vorm];
  return <Section m={m} alt id="eigenaar">
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : kol, gap: m ? 20 : midden ? 28 : groot ? 72 : 48, alignItems: groot ? 'center' : 'start', justifyContent: midden ? 'center' : undefined, justifyItems: midden ? 'center' : undefined, textAlign: midden ? 'center' : undefined }}>
      {vorm !== 'rechts' && foto}
      <div style={{ display: 'flex', flexDirection: 'column', gap: groot ? 22 : 16, alignItems: midden ? 'center' : undefined }}>
        <h2 style={{ fontSize: m ? 28 : groot ? 44 : midden ? 42 : 34 }}>{O.title}</h2>
        <p style={{ fontSize: groot || midden ? 20 : 17, lineHeight: 1.55, color: 'var(--text-2)', maxWidth: 680 }}>{O.intro}</p>
        <div style={{ display: 'grid', width: '100%', gridTemplateColumns: m ? '1fr' : 'repeat(2,minmax(0,1fr))', gap: m ? 0 : '0 32px', textAlign: 'left' }}>
          {O.cv.map(([k, v]) => <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '14px 0', borderTop: '1px solid var(--border)' }}><span style={vhLabel}>{k}</span><span style={{ fontSize: 16 }}>{v}</span></div>)}
        </div>
        {S.length > 0 && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {S.map(x => <Button key={x.label} variant="secondary" icon={x.icon} onClick={() => window.open(x.href, '_blank', 'noopener')}>{x.label}</Button>)}
        </div>}
      </div>
      {vorm === 'rechts' && foto}
    </div>
  </Section>;
}
function HomeScreen(p) {
  const { m, house } = p;
  return <div style={{ paddingBottom: 0 }}>
    <Hero {...p} />
    <main>
    {vhS('unitSoort', '') && <Verblijven {...p} />}
    <Benefits m={m} lang={p.lang} tpl={p.tpl} />
    <House {...p} />
    <window.VHSfeer m={m} />
    <Availability {...p} />
    {window.VHDirect && <window.VHDirect m={m} lang={p.lang} onNav={p.onNav} />}
    <window.VHPractical m={m} n={p.n} />
    <Reviews {...p} />
    <Area {...p} />
    <window.VHLigging m={m} house={house} lang={p.lang} />
    <window.VHFood m={m} compact onNav={p.onNav} />
    {window.VH_DATA.events.length > 0 && <Agenda m={m} lang={p.lang} />}
    {window.VHBlog && <window.VHBlog m={m} />}
    <window.VHVragen m={m} lang={p.lang} />
    <Owner m={m} house={house} lang={p.lang} tpl={p.tpl} />
    <Section m={m}><NewsletterBlock {...(I.data(p.lang) ? I.data(p.lang).news : {})} /></Section>
    </main>
    <VHFooter m={m} house={house} lang={p.lang} onNav={p.onNav} />
    {m && house.from > 0 && <StickyBookBar position="sticky" from={house.from} unit={I.T(p.lang).nightS} cta={t(p.lang, 'price')} onCta={() => p.onNav('boeken')} />}
  </div>;
}
Object.assign(window, { VHHome: HomeScreen, VHReviews: Reviews, VHAgenda: Agenda });
})();
