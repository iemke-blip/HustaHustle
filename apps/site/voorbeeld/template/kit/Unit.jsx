// Detailpagina per appartement: foto's per ruimte, indeling, praktische info, prijs en beschikbaarheid.
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, PriceBlock, CalendarMonth, StickyBookBar, FeaturePill } = NS;
const { VHContainer: Container, VHSection: Section, VHSectionHead: SectionHead, VHHeader, VHFooter, vhLabel } = window;
const I = window.VH_I18N;
const MAIN0 = ['Boven groot', 'Beneden', 'Boven klein'];
const mainUnits = () => window.vhS('unitCards', MAIN0) || MAIN0;
// Foto-pad: Trattenbach gebruikt korte namen uit img/u/, voorbeeldsites geven een volledig pad.
const src = f => f.indexOf('/') >= 0 ? f : 'img/u/' + f + '.jpg';
// Info per eenheid: vaste tekst (Trattenbach) of uit de gegevens van de eenheid zelf (voorbeeldsites).
const info = (k, U) => (window.VH_UNITINFO || {})[k] || { where: U.where || '', intro: U.intro || '', photos: U.photos || [] };

// Vaste woorden op deze pagina.
const W = {
  nl: { alle: 'Alle appartementen', ind: 'Indeling', opp: 'Oppervlakte', volgt: 'volgt', ruim: 'De ruimtes', goed: 'Goed om te weten', rest: 'Keuken, wifi, wasmachine en de rest van de voorzieningen staan in het overzicht op de homepage.', voorz: 'Alle voorzieningen', ander: 'De andere appartementen', boek: 'Boek ', wat: n => 'Dit is er in ' + n, kaart: 'Bekijk op de kaart', vorige: 'Vorige foto', volgende: 'Volgende foto', plan: 'Plattegrond' },
  en: { alle: 'All apartments', ind: 'Layout', opp: 'Size', volgt: 'to follow', ruim: 'The rooms', goed: 'Good to know', rest: 'Kitchen, wifi, washing machine and everything else is listed on the home page.', voorz: 'All amenities', ander: 'The other apartments', boek: 'Book ', wat: n => 'What you get in ' + n, kaart: 'View on the map', vorige: 'Previous photo', volgende: 'Next photo', plan: 'Floor plan' },
  de: { alle: 'Alle Apartments', ind: 'Aufteilung', opp: 'Größe', volgt: 'folgt', ruim: 'Die Räume', goed: 'Gut zu wissen', rest: 'Küche, WLAN, Waschmaschine und alles Weitere finden Sie in der Übersicht auf der Startseite.', voorz: 'Alle Ausstattung', ander: 'Die anderen Apartments', boek: 'Buchen: ', wat: n => 'Das gibt es in ' + n, kaart: 'Auf der Karte ansehen', vorige: 'Vorheriges Foto', volgende: 'Nächstes Foto', plan: 'Grundriss' }
};
function Gallery({ m, photos, w }) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => setI(0), [photos]);
  if (!photos.length) return null;
  const [f, alt] = photos[i] || photos[0];
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{ position: 'relative' }}>
      <Photo src={src(f)} alt={alt} ratio={m ? '4/3' : '16/9'} />
      <span style={{ position: 'absolute', left: 12, bottom: 12, padding: '4px 12px', borderRadius: 'var(--radius-pill)', background: 'rgba(14,14,12,.7)', color: '#fff', fontSize: 15 }}>{alt} · {i + 1}/{photos.length}</span>
      {[['chevron-left', -1, { left: 12 }], ['chevron-right', 1, { right: 12 }]].map(([ic, d, pos]) => <button key={ic} aria-label={d < 0 ? w.vorige : w.volgende} onClick={() => setI((i + d + photos.length) % photos.length)} style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', ...pos, width: 44, height: 44, borderRadius: 22, border: 0, background: 'rgba(255,255,255,.9)', display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#111' }}><Icon name={ic} size={22} /></button>)}
    </div>
    <div style={m && photos.length > 8 ? { display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '22%', gap: 6, overflowX: 'auto', paddingBottom: 6 } : { display: 'grid', gridTemplateColumns: m ? 'repeat(4,1fr)' : 'repeat(8,1fr)', gap: 6 }}>
      {photos.map(([pf, pa], k) => <button key={pf} onClick={() => setI(k)} aria-label={pa} aria-pressed={k === i} style={{ padding: 0, border: k === i ? '3px solid var(--accent)' : '3px solid transparent', borderRadius: 'var(--radius-sm)', overflow: 'hidden', cursor: 'pointer', background: 'none' }}><img src={src(pf).replace(/\.jpg$/, '') + '.jpg'} alt="" loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '1/1', objectFit: 'cover' }} /></button>)}
    </div>
  </div>;
}

function UnitScreen(p) {
  const { m, n, house, lang, setLang, onNav, unit, setUnit } = p;
  const MAIN = mainUnits();
  const k = MAIN.includes(unit) ? unit : MAIN[0];
  const U = window.VH_DATA.units[k], INFO = info(k, U), D = I.unitD(lang, k, U), X = I.T(lang);
  const K = window.VHKal.use();
  const rooms = (window.VH_ROOMS || {})[k] || [];
  const name = window.vhName(k), w = W[lang] || W.nl, M = window.vhMeer && window.vhMeer(lang);
  // Indeling: van dit appartement zelf (vhS('rooms')); Trattenbach heeft zijn eigen lijst.
  const eigen = (window.vhS('rooms', null) || {})[k], indeling = eigen || rooms;
  const plannen = window.vhS('floorplan', null), plan = plannen && typeof plannen === 'object' ? plannen[k] : '', vbPlan = (window.vhS('floorplanExample', null) || {})[k];
  // Voorzieningen die bij dit appartement horen: staat er een lijst namen bij (x[5]), dan moet dit appartement erin staan.
  const voorz = M ? (window.vhS('amen', []) || []).map(([kop, , items]) => [kop, items.filter(x => x[2] === 'ja' && !['bed-double', 'bath'].includes(x[0]) && (!x[5] || x[5].includes(k))).map(x => x[5] ? [x[0], x[1], x[2], '', x[4]] : x)]).filter(g => g[1].length) : [];
  const naar = id => { onNav('home#' + id); };
  const book = () => { if (window.vhTrack) window.vhTrack('cta_book', { unit: k }); setUnit(k); onNav('boeken'); };
  return <div>
    <VHHeader m={m} n={n} house={house} lang={lang} setLang={setLang} onNav={onNav} />
    <Container m={m} style={{ paddingTop: m ? 16 : 28 }}>
      <button onClick={() => onNav('home')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, background: 'none', border: 0, padding: 0, color: 'var(--accent-text)', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}><Icon name="arrow-left" size={18} />{M ? M.alle : w.alle}</button>
      {M && MAIN.length < 7 && <div role="group" aria-label={M.nav} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '8px 0 20px' }}>{MAIN.map(x => <button key={x} aria-pressed={x === k} onClick={() => { setUnit(x); window.scrollTo(0, 0); }} style={{ minHeight: 44, padding: '0 16px', borderRadius: 'var(--radius-btn)', border: '1.5px solid ' + (x === k ? 'var(--accent)' : 'var(--border)'), background: x === k ? 'var(--accent)' : 'var(--surface-card)', color: x === k ? 'var(--on-accent)' : 'var(--text-1)', font: 'inherit', fontWeight: 600, cursor: 'pointer' }}>{window.vhName(x)}</button>)}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '8px 0 20px' }}>
        <span style={vhLabel}>{[INFO.where, U.max ? X.upTo(U.max) : ''].filter(Boolean).join(' · ')}</span>
        <h1 style={{ fontSize: m ? 36 : 52, lineHeight: 1.05 }}>{name}</h1>
        {M && (house.coords || []).some(Boolean) && <p style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-2)' }}>{[house.place, house.region].filter(Boolean).join(', ')}{' '}<a href="#ligging" onClick={e => { e.preventDefault(); naar('ligging'); }} style={{ color: 'inherit', display: 'inline-block', padding: '8px 0' }}>{w.kaart}</a></p>}
        {window.VHShareBar && <window.VHShareBar house={house} label={name + ' in ' + house.name} style={{ marginTop: 8 }} />}
      </div>
      <Gallery m={m} photos={INFO.photos} w={w} />
    </Container>
    <Section m={m} style={{ paddingTop: m ? 32 : 48 }}>
      <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : n ? 'minmax(0,1fr) 320px' : 'minmax(0,1fr) 380px', gap: m ? 32 : 48, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <p style={{ fontSize: m ? 18 : 21, lineHeight: 1.6 }}>{INFO.intro}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {U.max > 0 && <FeaturePill icon="users">{X.upTo(U.max)}</FeaturePill>}{D.beds && <FeaturePill icon="bed-double">{D.beds}</FeaturePill>}{D.bath && <FeaturePill icon="bath">{D.bath}</FeaturePill>}
          </div>
          <div>
            <h2 style={{ fontSize: 26, marginBottom: 8 }}>{w.ind}</h2>
            {indeling.map(([r, v]) => <div key={r} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--border)', fontSize: 17 }}><span style={{ color: 'var(--text-2)' }}>{r}</span><strong style={{ textAlign: 'right' }}>{v}</strong></div>)}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', fontSize: 17 }}><span style={{ color: 'var(--text-2)' }}>{w.opp}</span>{U.size ? <strong>{U.size}</strong> : <span style={{ color: 'var(--text-2)' }}>{w.volgt}</span>}</div>
          </div>
          {window.VHRoomTour ? <window.VHRoomTour m={m} unit={k} /> : <div>
            <h2 style={{ fontSize: 26, marginBottom: 12 }}>{w.ruim}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : 'repeat(3,1fr)', gap: 12 }}>
              {INFO.photos.map(([f, alt]) => <figure key={f} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}><Photo src={src(f)} alt={alt} ratio="4/3" /><figcaption style={{ fontSize: 15, color: 'var(--text-2)' }}>{alt}</figcaption></figure>)}
            </div>
          </div>}
          {(plan || vbPlan) && window.VHFloorPlan && <div><h2 style={{ fontSize: 26, marginBottom: 12 }}>{w.plan}</h2><window.VHFloorPlan src={plan || vbPlan} unit={k} m={m} voorbeeld={!plan} note={plan ? '' : window.vhS('floorplanNote', '')} /></div>}
          {voorz.length > 0 && window.VHAmenLijst && <div id="unit-voorzieningen"><h2 style={{ fontSize: 26, marginBottom: 16 }}>{w.wat(name)}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(2,minmax(0,1fr))', gap: m ? 20 : '28px 32px' }}>{voorz.map(([kop, items]) => <div key={kop} style={{ borderTop: '1px solid var(--border-strong)', paddingTop: 12 }}><h3 style={{ fontFamily: 'var(--font-sub)', fontWeight: 'var(--sub-weight)', fontSize: 21, margin: '0 0 4px' }}>{kop}</h3><window.VHAmenLijst items={items} /></div>)}</div></div>}
          <div>
            <h2 style={{ fontSize: 26, marginBottom: 8 }}>{w.goed}</h2>
            <p style={{ fontSize: 17, color: 'var(--text-2)' }}>{D.extra ? D.extra + '. ' : ''}{voorz.length ? '' : w.rest}</p>
            <div style={{ marginTop: 12 }}><Button variant="secondary" iconRight="arrow-right" onClick={() => { onNav('home'); setTimeout(() => { const el = document.getElementById('praktisch'); if (el) el.scrollIntoView(); }, 100); }}>{w.voorz}</Button></div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: m ? 'static' : 'sticky', top: 'calc(24px + var(--me-smal, 0px))' }}>
          {window.VHPrijsKaart ? <window.VHPrijsKaart U={U} lang={lang} cta={w.boek + name} onCta={book} /> : U.from > 0 ? <PriceBlock from={U.from} unit={X.night} note={X.note(U.max, U.top)} trust={X.trust} cta={w.boek + name} onCta={book} /> : <Button full iconRight="arrow-right" onClick={book}>{w.boek + name}</Button>}
          <CalendarMonth weekdays={X.wd} {...K.maand(0, lang)} />
        </div>
      </div>
    </Section>
    <Section m={m} alt>
      <SectionHead m={m} title={M ? M.ander : w.ander} />
      <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: 16 }}>
        {MAIN.filter(x => x !== k).map(x => { const U2 = window.VH_DATA.units[x]; const I2 = info(x, U2); const p0 = I2.photos[0] ? src(I2.photos[0][0]) : (window.vhS('unitPhotos', {}) || {})[x] || '';
          return <button key={x} onClick={() => { setUnit(x); window.scrollTo(0, 0); }} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16, alignItems: 'center', padding: 12, textAlign: 'left', background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', color: 'var(--text-1)' }}>
            {p0 ? <img src={p0} alt="" loading="lazy" style={{ width: 120, aspectRatio: '4/3', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} /> : <span style={{ width: 120, aspectRatio: '4/3', display: 'grid', placeItems: 'center', background: 'var(--surface-sunken)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-2)' }}>{I.ui('Foto volgt')}</span>}
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><strong style={{ fontSize: 20 }}>{window.vhName(x)}</strong><span style={{ fontSize: 15, color: 'var(--text-2)' }}>{[U2.max ? X.upTo(U2.max) : '', U2.from ? X.fromN(U2.from) : ''].filter(Boolean).join(' · ')}</span></span>
          </button>; })}
      </div>
      {window.vhS('unitMoreText', 'Met meer? Heuboden + Kammerl samen of het hele huis boek je via “Kies je week”, voor maximaal 10 gasten.') && <p style={{ fontSize: 16, color: 'var(--text-2)', marginTop: 16 }}>{window.vhS('unitMoreText', 'Met meer? Heuboden + Kammerl samen of het hele huis boek je via “Kies je week”, voor maximaal 10 gasten.')}</p>}
    </Section>
    <VHFooter m={m} house={house} lang={lang} onNav={onNav} />
    {m && U.from > 0 && <StickyBookBar position="sticky" from={U.from} unit={X.nightS} cta={w.boek + name} onCta={book} />}
  </div>;
}
window.VHUnit = UnitScreen;
})();
