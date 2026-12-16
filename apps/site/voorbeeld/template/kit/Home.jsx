(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, FeaturePill, ReviewScoreBadge, ReviewCard, SearchBar, CalendarMonth, PriceBlock, NearbyPlace, WeatherCard, WebcamCard, NewsletterBlock, ErrorMessage, StickyBookBar } = NS;
const { VHSection: Section, VHSectionHead: SectionHead, VHContainer: Container, VHHeader, VHFooter, vhLabel, vhT: t } = window;
const I = window.VH_I18N;
const vhS = window.vhS;
const multi = house => !!(house.units && house.units.length > 1);

function Hero({ m, n, house, lang, setLang, empty, onNav, unit, setUnit }) {
  const X = I.T(lang);
  const score = <ReviewScoreBadge variant="onPhoto" count={vhS('reviewCount', 0)} score={vhS('score', undefined)} source={vhS('scoreSource', undefined)} emptyLabel={X.badge} />;
  return <div style={{ position: 'relative' }}>
    <Photo src={vhS('hero', 'img/hero.jpg')} ratio={m ? '390/440' : '1280/620'} radius="0" scrim alt={house.name + ': ' + X.heroAlt}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,12,10,.62) 0%, rgba(10,12,10,.35) 45%, rgba(10,12,10,0) 75%), linear-gradient(180deg, rgba(10,12,10,.35) 0%, rgba(10,12,10,0) 22%)' }}></div>
      <VHHeader m={m} n={n} house={house} lang={lang} setLang={setLang} onNav={onNav} overlay />
      <Container m={m} style={{ position: 'absolute', left: 0, right: 0, bottom: m ? 28 : 120, display: 'flex', flexDirection: 'column', gap: m ? 12 : 16, color: '#fff' }}>
        <span style={{ ...vhLabel, color: '#fff' }}>{house.place} · {house.region} · {house.alt}</span>
        <h1 style={{ fontSize: m ? 40 : 'var(--fs-display)', lineHeight: 'var(--lh-tight)', color: '#fff' }}>{house.name}</h1>
        {!m && <p style={{ fontSize: 22, color: '#fff', maxWidth: 620 }}>{X.intro}</p>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>{score}{window.VHShareBar && <window.VHShareBar house={house} onDark />}</div>
      </Container>
    </Photo>
    <Container m={m} style={{ position: 'relative', marginTop: m ? -8 : -48, zIndex: 2 }}>
      <SearchBar layout={m ? 'stacked' : 'bar'} checkIn={X.cin} checkOut={X.cout} guests={X.guests} units={multi(house) ? house.units.map(u => I.unit(lang, u)) : undefined} unit={multi(house) ? I.unit(lang, unit) : undefined} onField={f => f === 'unit' && house.units && setUnit(house.units[(house.units.indexOf(unit) + 1) % house.units.length])} ctaLabel={t(lang, 'price')} onSubmit={() => onNav('boeken')} style={m ? { marginTop: 16 } : null} />
    </Container>
  </div>;
}
function Benefits({ m, lang }) {
  const ben = I.T(lang).ben || [];
  const items = vhS('benIcons', ['badge-check', 'mountain-snow', 'flame']).map((ic, i) => ben[i] && [ic, ...ben[i]]).filter(Boolean);
  if (!items.length) return null;
  return <Container m={m} style={{ paddingTop: m ? 40 : 72 }}>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: m ? 20 : 40 }}>
      {items.map(([ic, h, p]) => <div key={h} style={{ display: 'flex', gap: 16 }}>
        <span style={{ width: 48, height: 48, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-md)', background: 'var(--accent-soft)', color: 'var(--accent-text)' }}><Icon name={ic} size={22} /></span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 style={{ fontSize: 20 }}>{h}</h3><p style={{ fontSize: 16, color: 'var(--text-2)' }}>{p}</p></div>
      </div>)}
    </div>
  </Container>;
}
function House({ m, house, lang, few, setUnit, onNav }) {
  const n = few ? 8 : house.photos;
  const X = I.T(lang);
  const G = vhS('grid', [['woonkamer-vide', 'Woonkamer met vide en open dakconstructie, boven groot'], ['sauna', 'Eigen sauna, boven groot'], ['eettafel', 'Lange eettafel, boven groot'], ['woonkamer-beneden', 'Woonkamer beneden'], ['balkon', 'Balkon met uitzicht op het dal']]);
  const CARDS = vhS('unitCards', ['Boven groot', 'Beneden', 'Boven klein']);
  const [all, setAll] = React.useState(false);
  const PO = window.VHPhotoOverlay;
  return <Section m={m} id="huis">
    <SectionHead m={m} kicker={t(lang, 'house')} title={X.houseT} action={!m && <Button variant="secondary" icon="images" onClick={() => setAll(true)}>{t(lang, 'allPhotos')}</Button>}>
      {X.houseP}
    </SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : '2fr 1fr 1fr', gridTemplateRows: m ? 'auto' : '220px 220px', gap: m ? 8 : 12 }}>
      <Photo src={'img/' + G[0][0] + '.jpg'} alt={G[0][1]} ratio={m ? '4/3' : undefined} style={{ gridColumn: m ? '1 / -1' : undefined, gridRow: m ? undefined : '1 / 3', height: m ? undefined : '100%', aspectRatio: m ? '4/3' : 'auto' }} />
      {G.slice(1, 5).map(([f, l]) => <Photo key={f} src={'img/' + f + '.jpg'} alt={l} style={{ aspectRatio: m ? '1/1' : 'auto', height: m ? undefined : '100%' }} />)}
    </div>
    {all && PO && <PO m={m} house={house} onClose={() => setAll(false)} />}
    {m && <div style={{ marginTop: 12 }}><Button variant="secondary" full icon="images" onClick={() => setAll(true)}>{t(lang, 'allPhotos')}</Button></div>}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
      {vhS('pillIcons', ['users', 'bed-double', 'bath', 'flame', 'heater', 'snowflake', 'car']).map((ic, i) => X.pills[i] && <FeaturePill key={ic + i} icon={ic}>{X.pills[i]}</FeaturePill>)}
    </div>
    {CARDS.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16, marginTop: 32 }}>
      {CARDS.map(k => { const u = I.unitD(lang, k, window.VH_DATA.units[k]); const u0 = window.VH_DATA.units[k]; const go = () => { setUnit(k); onNav('appartement'); }; return <div key={k} role="link" tabIndex={0} onClick={go} onKeyDown={e => { if (e.key === 'Enter') go(); }} aria-label={I.unit(lang, k)} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 24, paddingTop: 0, overflow: 'hidden', background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)', cursor: 'pointer' }}><Photo src={(vhS('unitPhotos', {}) || {})[k] || 'img/unit-' + ({ 'Boven groot': 'groot', 'Beneden': 'beneden', 'Boven klein': 'klein' })[k] + '.jpg'} alt={I.unit(lang, k)} ratio="3/2" radius="0" style={{ margin: '0 -24px 8px' }} />{u0.max > 0 && <span style={vhLabel}>{X.upTo(u0.max)}</span>}<h3 style={{ fontSize: 22 }}>{I.unit(lang, k)}</h3><p style={{ fontSize: 16, color: 'var(--text-2)' }}>{[u.beds, u.bath, u.extra].filter(Boolean).map((x, i) => <React.Fragment key={i}>{i > 0 && <br />}{x}</React.Fragment>)}</p>{u0.from > 0 && <strong style={{ fontSize: 17 }}>{X.fromN(u0.from)}</strong>}<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4, color: 'var(--accent-text)', fontWeight: 700, fontSize: 16 }}>{({ nl: 'Bekijk foto’s en indeling', de: 'Fotos und Aufteilung ansehen', en: 'See photos and layout' })[lang] || 'Bekijk foto’s en indeling'}<Icon name="arrow-right" size={18} /></span></div>; })}
    </div>}
  </Section>;
}
function Availability({ m, n, house, lang, empty, onNav, unit, setUnit }) {
  const K = window.VHKal.use();
  const U = window.VH_DATA.units[unit] || window.VH_DATA.units[Object.keys(window.VH_DATA.units)[0]];
  const X = I.T(lang);
  return <Section m={m} alt id="beschikbaarheid">
    <SectionHead m={m} kicker={t(lang, 'avail')} title={X.week} />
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
function Reviews({ m, empty, lang }) {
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
  return <Section m={m} id="reviews">
    <SectionHead m={m} kicker={t(lang, 'reviews')} title={X.revT} />
    {S.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>{S.map(s => {
      const badge = <ReviewScoreBadge score={s.score} scale={s.scale || 10} count={s.count} source={s.source} />;
      return s.url ? <a key={s.source} href={s.url} target="_blank" rel="noopener nofollow" title={more[3] + s.source} style={{ textDecoration: 'none', color: 'inherit' }}>{badge}</a> : <span key={s.source}>{badge}</span>;
    })}</div>}
    {!R.length ? (!S.length && <ErrorMessage variant="info" title={X.revNone}>{X.revNoneP}</ErrorMessage>)
      : <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16, alignItems: 'start' }}>{shown.map(card)}</div>}
    {R.length > 6 && !all && <div style={{ marginTop: 20 }}><Button variant="secondary" onClick={() => setAll(true)}>{more[0] + R.length + more[1]}</Button></div>}
    {note && (R.length > 0 || S.length > 0) && <p style={{ marginTop: 20, fontSize: 15, color: 'var(--text-2)', maxWidth: 760 }}>{note}</p>}
  </Section>;
}
function Area({ m, lang, empty, onNav }) {
  const X = I.T(lang), D = I.data(lang);
  const P = window.VH_DATA.places.slice(0, 4).map((p, i) => D && D.places && D.places[i] ? { ...p, category: D.places[i][0], distance: D.places[i][1], time: D.places[i][2], tip: D.places[i][3] } : p);
  return <Section m={m} alt id="omgeving">
    <SectionHead m={m} kicker={t(lang, 'area')} title={X.areaT} action={!m && <Button variant="secondary" iconRight="arrow-right" onClick={() => onNav('omgeving')}>{t(lang, 'more')}</Button>} />
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1.2fr 1fr', gap: m ? 24 : 40 }}>
      <div>{P.map((p, i) => <NearbyPlace key={p.name} {...p} style={i === P.length - 1 ? { borderBottom: 0 } : null} />)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <window.VHLiveWeather empty={empty} lang={lang} />
        {(window.VH_SITE.webcam && window.VH_SITE.webcam.src ? <WebcamCard src={window.VH_SITE.webcam.src} href={window.VH_SITE.webcam.href || window.VH_SITE.webcam.src} title={window.VH_SITE.webcam.title || X.cam} updated={window.VH_SITE.webcam.updated || 'live'} /> : <WebcamCard empty title={X.cam} />)}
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
  return <Section m={m}>
    <SectionHead m={m} kicker={lang === 'en' ? 'Events' : lang === 'de' ? 'Veranstaltungen' : 'Agenda'} title={I.T(lang).agendaT} />
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16 }}>
      {E.map(e => <div key={e.title} style={{ display: 'flex', gap: 16, padding: 20, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)' }}>
        <span style={{ width: 56, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6px 0', borderRadius: 'var(--radius-sm)', background: 'var(--accent)', color: 'var(--on-accent)' }}><strong style={{ fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1 }}>{e.d}</strong><span style={{ fontSize: 14 }}>{e.m}</span></span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><strong style={{ fontSize: 17 }}>{e.title}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{e.where}</span></div>
      </div>)}
    </div>
  </Section>;
}
function Owner({ m, house, lang }) {
  const D = I.data(lang), X = I.T(lang);
  const O = D ? { ...window.VH_DATA.owner, ...D.owner } : window.VH_DATA.owner;
  const S = window.VH_DATA.socials;
  const card = { display: 'flex', flexDirection: 'column', gap: 6, padding: 20, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)' };
  return <Section m={m} alt id="eigenaar">
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '220px minmax(0,1fr)', gap: m ? 20 : 48, alignItems: 'start' }}>
      <Photo src={O.photo || undefined} alt={O.photo ? O.name : undefined} ratio="1/1" radius="50%" label={X.ownerPh} style={{ width: m ? 140 : 220 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <span style={vhLabel}>{X.ownerK}</span>
        <h2 style={{ fontSize: m ? 28 : 34 }}>{O.title}</h2>
        <p style={{ fontSize: 17, color: 'var(--text-2)', maxWidth: 680 }}>{O.intro}</p>
        <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(2,minmax(0,1fr))', gap: 12 }}>
          {O.cv.map(([k, v]) => <div key={k} style={card}><span style={vhLabel}>{k}</span><span style={{ fontSize: 16 }}>{v}</span></div>)}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {S.map(x => <Button key={x.label} variant="secondary" icon={x.icon} onClick={() => { if (x.href) window.open(x.href, '_blank', 'noopener'); }}>{x.label}</Button>)}
        </div>
      </div>
    </div>
  </Section>;
}
function HomeScreen(p) {
  const { m, house } = p;
  return <div style={{ paddingBottom: 0 }}>
    <Hero {...p} />
    <Benefits m={m} lang={p.lang} />
    <House {...p} />
    <window.VHSfeer m={m} />
    <Availability {...p} />
    {window.VHDirect && <window.VHDirect m={m} lang={p.lang} onNav={p.onNav} />}
    <window.VHPractical m={m} />
    <Reviews {...p} />
    <Area {...p} />
    <window.VHFood m={m} compact onNav={p.onNav} />
    {window.VH_DATA.events.length > 0 && <Agenda m={m} lang={p.lang} />}
    {window.VHBlog && <window.VHBlog m={m} />}
    <Owner m={m} house={house} lang={p.lang} />
    <Section m={m}><NewsletterBlock {...(I.data(p.lang) ? I.data(p.lang).news : {})} /></Section>
    <VHFooter m={m} house={house} lang={p.lang} />
    {m && house.from > 0 && <StickyBookBar position="sticky" from={house.from} unit={I.T(p.lang).nightS} cta={t(p.lang, 'price')} onCta={() => p.onNav('boeken')} />}
  </div>;
}
window.VHHome = HomeScreen;
})();
