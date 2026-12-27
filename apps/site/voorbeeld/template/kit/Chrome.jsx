(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon } = NS;
const vhLabel = { fontFamily: 'var(--font-label)', fontSize: 'var(--fs-label)', fontWeight: 'var(--label-weight)', textTransform: 'var(--label-transform)', letterSpacing: 'var(--label-tracking)', color: 'var(--text-2)' };
const I18N = {
  nl: { house: 'Het huis', avail: 'Beschikbaarheid', area: 'Omgeving', reviews: 'Reviews', book: 'Boek direct', price: 'Bekijk prijs', allPhotos: 'Alle foto’s', more: 'Meer over de omgeving', menu: 'Menu', taal: 'Taal' },
  de: { house: 'Das Haus', avail: 'Verfügbarkeit', area: 'Umgebung', reviews: 'Bewertungen', book: 'Direkt buchen', price: 'Preis ansehen', allPhotos: 'Alle Fotos', more: 'Mehr über die Umgebung', menu: 'Menü', taal: 'Sprache' },
  en: { house: 'The house', avail: 'Availability', area: 'Area', reviews: 'Reviews', book: 'Book direct', price: 'See price', allPhotos: 'All photos', more: 'More about the area', menu: 'Menu', taal: 'Language' }
};
const t = (lang, k) => k === 'house' && window.vhMeer && window.vhMeer(lang) ? window.vhMeer(lang).nav : (I18N[lang] || I18N.nl)[k];
// Meer eenheden op één site (vhS('unitSoort'), gezet door apps/voorbeeld/preview.js): woorden voor kop, menu en knoppen. Anders null.
const MEER = {
  nl: { appartement: ['appartement', 'appartementen'], kamer: ['kamer', 'kamers'], huis: ['huis', 'huizen'], verblijf: ['verblijf', 'verblijven'], tel: ['', '', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht'], kies: (n, w) => 'Kies uit ' + n + ' ' + w, alle: w => 'Alle ' + w, ander: 'Ook te huur' },
  en: { appartement: ['apartment', 'apartments'], kamer: ['room', 'rooms'], huis: ['house', 'houses'], verblijf: ['place', 'places to stay'], tel: ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], kies: (n, w) => 'Choose from ' + n + ' ' + w, alle: w => 'All ' + w, ander: 'Also available' },
  de: { appartement: ['Apartment', 'Apartments'], kamer: ['Zimmer', 'Zimmer'], huis: ['Haus', 'Häuser'], verblijf: ['Unterkunft', 'Unterkünfte'], tel: ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'], kies: (n, w) => 'Wählen Sie: ' + n + ' ' + w, alle: w => 'Alle ' + w, ander: 'Auch zu mieten' }
};
window.vhMeer = lang => {
  const s = window.vhS('unitSoort', ''), N = (window.vhS('unitCards', []) || []).length; if (!s || N < 2) return null;
  const T = MEER[lang] || MEER.nl, W = T[s] || T.verblijf;
  return { een: W[0], meer: W[1], nav: W[1].charAt(0).toUpperCase() + W[1].slice(1), kop: T.kies(T.tel[N] || N, W[1]), alle: T.alle(W[1]), ander: T.ander };
};

function Container({ m, children, style }) {
  return <div style={{ maxWidth: 'var(--container)', margin: '0 auto', padding: m ? '0 var(--gutter-mobile)' : '0 var(--gutter)', boxSizing: 'border-box', ...style }}>{children}</div>;
}
function Section({ m, alt, id, children, style }) {
  return <section id={id} style={{ background: alt ? 'var(--surface-alt)' : 'transparent', padding: m ? '48px 0' : '88px 0', ...style }}><Container m={m}>{children}</Container></section>;
}
// Zonder klein kopje boven de titel: elke titel zegt zelf waar het blok over gaat.
function SectionHead({ m, title, action, children }) {
  return <div style={{ display: 'flex', alignItems: m ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: m ? 24 : 40, flexDirection: m ? 'column' : 'row' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 680 }}>
      <h2 style={{ fontSize: m ? 30 : 'var(--fs-h2)' }}>{title}</h2>
      {children && <p style={{ fontSize: m ? 17 : 'var(--fs-lead)', color: 'var(--text-2)' }}>{children}</p>}
    </div>
    {action}
  </div>;
}
const NAV = [['house', 'home#huis'], ['avail', 'home#beschikbaarheid'], ['area', 'omgeving'], ['reviews', 'home#reviews']];
const kaal = { background: 'none', border: 0, padding: 0, color: 'inherit', cursor: 'pointer', textAlign: 'left', font: 'inherit' };
function SiteHeader({ m, n, house, lang, setLang, onNav, overlay }) {
  const fg = overlay ? '#fff' : 'var(--text-1)';
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => { if (!open) return; const k = e => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  const ga = doel => { setOpen(false); onNav(doel); };
  return <header style={{ position: overlay ? 'absolute' : 'relative', top: 0, left: 0, right: 0, zIndex: 10, borderBottom: overlay ? 0 : '1px solid var(--border)', background: overlay ? 'transparent' : 'var(--surface-page)' }}>
    <Container m={m} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: m ? 64 : 80 }}>
      <button onClick={() => ga('home')} style={{ background: 'none', border: 0, padding: 0, color: fg, cursor: 'pointer', minWidth: 0, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-display)', fontWeight: 'var(--display-weight)', letterSpacing: 'var(--display-tracking)', fontSize: m ? 20 : 24, minHeight: 44 }}>{house.name}</button>
      {!m && !n && <nav aria-label={t(lang, 'menu')} style={{ display: 'flex', gap: 28, color: fg, fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap' }}>
        {NAV.map(([k, s]) => <button key={k} onClick={() => ga(k === 'house' && window.vhMeer(lang) ? 'home#verblijven' : s)} style={{ ...kaal, minHeight: 44 }}>{t(lang, k)}</button>)}
      </nav>}
      <div style={{ display: 'flex', alignItems: 'center', flex: 'none', gap: m ? 4 : 12 }}>
        <div role="group" aria-label={t(lang, 'taal')} style={{ display: 'flex', color: fg }}>
          {['nl', 'de', 'en'].map(l => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} style={{ minWidth: 36, minHeight: 44, background: 'none', border: 0, color: 'inherit', cursor: 'pointer', fontSize: 15, fontWeight: lang === l ? 700 : 400, textDecoration: lang === l ? 'underline' : 'none', textUnderlineOffset: 4, textTransform: 'uppercase' }}>{l}</button>)}
        </div>
        {(m || n) && <button aria-label={t(lang, 'menu')} aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'none', border: 0, color: fg, cursor: 'pointer' }}><Icon name={open ? 'x' : 'menu'} size={24} /></button>}
        {!m && <Button variant={overlay ? 'inverse' : 'primary'} onClick={() => ga('boeken')} style={{ whiteSpace: 'nowrap' }}>{t(lang, 'book')}</Button>}
      </div>
    </Container>
    {(m || n) && open && <nav aria-label={t(lang, 'menu')} style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--surface-page)', color: 'var(--text-1)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border-strong)', padding: '8px 0 20px' }}>
      <Container m={m}>
        {NAV.map(([k, s]) => <button key={k} onClick={() => ga(k === 'house' && window.vhMeer(lang) ? 'home#verblijven' : s)} style={{ ...kaal, display: 'block', width: '100%', minHeight: 52, fontSize: 19, fontWeight: 600, borderBottom: '1px solid var(--border)' }}>{t(lang, k)}</button>)}
        <div style={{ marginTop: 16 }}><Button full={m} onClick={() => ga('boeken')}>{t(lang, 'book')}</Button></div>
      </Container>
    </nav>}
  </header>;
}
// Links onderaan: alleen naar blokken die er op deze site ook echt zijn.
function voetLinks(lang) {
  const D = window.VH_DATA, heeft = k => (window.vhS(k, []) || []).length > 0;
  const W = { nl: ['Foto’s', 'Indeling', 'Prijzen', 'Veelgestelde vragen', 'In de buurt', 'Eten en drinken', 'Agenda', 'Reviews', 'Boeken', 'Over de eigenaar', 'Gastenmap'],
    de: ['Fotos', 'Aufteilung', 'Preise', 'Häufige Fragen', 'In der Nähe', 'Essen und Trinken', 'Veranstaltungen', 'Bewertungen', 'Buchen', 'Über die Gastgeber', 'Gästemappe'],
    en: ['Photos', 'Layout', 'Prices', 'Questions and answers', 'Nearby', 'Food and drink', 'Events', 'Reviews', 'Book', 'About the owner', 'Guest guide'] }[lang] || [];
  return [
    [[W[0], 'home#huis'], [W[1], 'home#indeling'], [W[2], 'home#beschikbaarheid'], window.vhVragen && window.vhVragen(lang).length > 2 && [W[3], 'home#vragen']],
    [[W[4], 'omgeving'], heeft('food') && [W[5], 'home#eten'], D.events.length > 0 && [W[6], 'home#agenda']],
    [[W[8], 'boeken'], [W[7], 'home#reviews'], [W[9], 'home#eigenaar'], (window.vhS('wifi', null) || [])[0] && [W[10], 'gastenmap'], window.vhPrivacyTitel && [window.vhPrivacyTitel(lang), 'privacy']]
  ].map(r => r.filter(Boolean));
}
function SiteFooter({ m, house, lang, onNav }) {
  const X = window.VH_I18N.T(lang || 'nl');
  const L = voetLinks(lang || 'nl'), S = (window.VH_DATA.socials || []).filter(x => x.href);
  return <><div aria-hidden="true" style={{ height: 'var(--deco-band-h)', background: 'var(--deco-band)' }}></div><footer style={{ background: 'var(--surface-inverse)', color: 'var(--on-inverse)', padding: m ? '48px 0 120px' : '72px 0 40px' }}>
    <Container m={m} style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '2fr 1fr 1fr 1fr', gap: 32 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--display-weight)', fontSize: 26 }}>{house.name}</span>
        <span style={{ fontSize: 16, opacity: .85 }}>{house.address}</span>
        <span style={{ fontSize: 16, opacity: .85 }}>{X.contact}</span>
        {S.length > 0 && <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>{S.map(x => <a key={x.label} href={x.href} target="_blank" rel="noopener" aria-label={x.label} style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-btn)', border: '1px solid color-mix(in srgb, currentColor 30%, transparent)', color: 'inherit' }}><Icon name={x.icon} size={20} /></a>)}</div>}
      </div>
      {X.foot.map(([h], i) =>
        <div key={h} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}><strong style={{ fontSize: 16, marginBottom: 4 }}>{(i === 0 && window.vhMeer(lang || 'nl') || { nav: h }).nav}</strong>{L[i].map(([l, doel]) => <button key={l} onClick={() => onNav && onNav(doel)} style={{ ...kaal, opacity: .88, fontSize: 16, minHeight: m ? 44 : 34 }}>{l}</button>)}</div>)}
    </Container>
    <Container m={m} style={{ marginTop: 48, paddingTop: 20, borderTop: '1px solid color-mix(in srgb, currentColor 22%, transparent)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', fontSize: 16, opacity: .88 }}>
      <span>© {new Date().getFullYear()} {house.name} · {X.reg}</span><span><a href="https://huusta.com" target="_blank" rel="noopener" style={{ color: "inherit" }}>{X.by}</a> · <a href={window.vhS('adminHref', 'eigenaar.html')} style={{ color: "inherit" }}>{X.admin}</a>{window.vhS('huustaPrivacy', '') && <> · <a href={window.vhS('huustaPrivacy', '')} target="_blank" rel="noopener" style={{ color: "inherit" }}>Privacy Huusta</a></>}</span>
    </Container>
  </footer></>;
}
Object.assign(window, { VHContainer: Container, VHSection: Section, VHSectionHead: SectionHead, VHHeader: SiteHeader, VHFooter: SiteFooter, vhLabel, vhT: t });
})();
