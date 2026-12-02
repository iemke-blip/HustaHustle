(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, FeaturePill, ReviewScoreBadge, ReviewCard, SearchBar, CalendarMonth, PriceBlock, NearbyPlace, WeatherCard, WebcamCard, NewsletterBlock, ErrorMessage, StickyBookBar } = NS;
const { VHSection: Section, VHSectionHead: SectionHead, VHContainer: Container, VHHeader, VHFooter, vhLabel, vhT: t } = window;

function Hero({ m, n, house, lang, setLang, empty, onNav, unit, setUnit }) {
  const score = empty ? <ReviewScoreBadge variant="onPhoto" count={0} /> : <ReviewScoreBadge variant="onPhoto" score={house.score || 9.4} count={house.count || 128} source="Google" />;
  return <div style={{ position: 'relative' }}>
    <Photo ratio={m ? '390/440' : '1280/620'} radius="0" label="Hoofdfoto van de eigenaar" scrim src={(house.img||{}).hero} alt={house.heroAlt || house.name}>
      <VHHeader m={m} n={n} house={house} lang={lang} setLang={setLang} onNav={onNav} overlay />
      <Container m={m} style={{ position: 'absolute', left: 0, right: 0, bottom: m ? 28 : 120, display: 'flex', flexDirection: 'column', gap: m ? 12 : 16, color: '#fff' }}>
        <span style={{ ...vhLabel, color: '#fff' }}>{house.place} · {house.region} · {house.alt}</span>
        <h1 style={{ fontSize: m ? 40 : 'var(--fs-display)', lineHeight: 'var(--lh-tight)', color: '#fff' }}>{house.name}</h1>
        <div>{score}</div>
      </Container>
    </Photo>
    <Container m={m} style={{ position: 'relative', marginTop: m ? -8 : -48, zIndex: 2 }}>
      <SearchBar layout={m ? 'stacked' : 'bar'} units={house.units} unit={unit} onField={f => f === 'unit' && house.units && setUnit(house.units[(house.units.indexOf(unit) + 1) % house.units.length])} ctaLabel={t(lang, 'price')} onSubmit={() => onNav('boeken')} style={m ? { marginTop: 16 } : null} />
    </Container>
  </div>;
}
function Benefits({ m, house }) {
  const items = house.benefits || [['badge-check', 'Direct bij de eigenaar', 'Zonder platformkosten, met persoonlijk contact voor en tijdens je verblijf.'], ['cable-car', '600 meter van de gondel', 'In de winter ski je via de blauwe piste bijna tot aan de deur.'], ['flame', 'Kachel, sauna en plek voor 8', 'Vier slaapkamers, drie badkamers en een tuin met uitzicht op de Almkogel.']];
  return <Container m={m} style={{ paddingTop: m ? 40 : 72 }}>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: m ? 20 : 40 }}>
      {items.map(([ic, h, p]) => <div key={h} style={{ display: 'flex', gap: 16 }}>
        <span style={{ width: 48, height: 48, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-md)', background: 'var(--accent-soft)', color: 'var(--accent-text)' }}><Icon name={ic} size={22} /></span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 style={{ fontSize: 20 }}>{h}</h3><p style={{ fontSize: 16, color: 'var(--text-2)' }}>{p}</p></div>
      </div>)}
    </div>
  </Container>;
}
function House({ m, house, lang, few }) {
  const n = few ? 8 : house.photos;
  return <Section m={m} id="huis">
    <SectionHead m={m} kicker={t(lang, 'house')} title={house.title || 'Ruim chalet aan de rand van het dorp'} action={!m && <Button variant="secondary" icon="images">{t(lang, 'allPhotos')} ({n})</Button>}>
      {house.intro || 'Vrijstaand houten chalet uit 2014, met open keuken, houtkachel en een sauna onder het dak. ’s Ochtends zon op het terras, ’s avonds uitzicht op de verlichte piste.'}
    </SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr 1fr' : '2fr 1fr 1fr', gridTemplateRows: m ? 'auto' : '220px 220px', gap: m ? 8 : 12 }}>
      <Photo ratio={m ? '4/3' : undefined} label="Woonkamer" src={(house.img||{}).living} alt="Woonkamer" style={{ gridColumn: m ? '1 / -1' : undefined, gridRow: m ? undefined : '1 / 3', height: m ? undefined : '100%', aspectRatio: m ? '4/3' : 'auto' }} />
      {[['Keuken', 'kitchen'], ['Slaapkamer', 'bedroom'], [house.extraLabel || 'Sauna', 'extra'], ['Terras', 'terrace']].map(([l, k]) => <Photo key={k} label={l} alt={l} src={(house.img||{})[k]} style={{ aspectRatio: m ? '1/1' : 'auto', height: m ? undefined : '100%' }} />)}
    </div>
    {m && <div style={{ marginTop: 12 }}><Button variant="secondary" full icon="images">{t(lang, 'allPhotos')} ({n})</Button></div>}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
      {(house.pills || [['users', house.guests + ' gasten'], ['bed-double', '4 slaapkamers'], ['bath', '3 badkamers'], ['flame', 'Houtkachel'], ['heater', 'Sauna'], ['wifi', 'Wifi'], ['car', '2 parkeerplekken']]).map(([ic, l]) => <FeaturePill key={l} icon={ic}>{l}</FeaturePill>)}
    </div>
  </Section>;
}
function Availability({ m, n, house, lang, empty, onNav, unit, setUnit }) {
  const booked = empty ? Array.from({ length: 28 }, (_, i) => i + 1) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  return <Section m={m} alt id="beschikbaarheid">
    <SectionHead m={m} kicker={t(lang, 'avail')} title="Kies je week" />
    {house.units && <div role="radiogroup" aria-label="Appartement" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
      {house.units.map(u => <button key={u} role="radio" aria-checked={u === unit} onClick={() => setUnit(u)} style={{ minHeight: 44, padding: '0 16px', borderRadius: 'var(--radius-btn)', border: '1.5px solid ' + (u === unit ? 'var(--accent)' : 'var(--border)'), background: u === unit ? 'var(--accent)' : 'var(--surface-card)', color: u === unit ? 'var(--on-accent)' : 'var(--text-1)', fontWeight: 600, cursor: 'pointer' }}>{u}</button>)}
    </div>}
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : n ? 'minmax(0,1fr) 340px' : 'minmax(0,1fr) minmax(0,1fr) 360px', gap: m ? 24 : 32, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <CalendarMonth month="Februari 2026" booked={booked} range={empty ? undefined : [14, 21]} />
        {empty && <ErrorMessage variant="info" title="Februari is volgeboekt">De eerstvolgende vrije week begint op zaterdag 7 maart.</ErrorMessage>}
      </div>
      {!m && !n && <CalendarMonth month="Maart 2026" days={31} startOffset={6} booked={[1, 2, 3, 4, 5, 6]} />}
      <PriceBlock from={house.from} note={house.priceNote} cta={t(lang, 'book')} onCta={() => onNav('boeken')} />
    </div>
  </Section>;
}
function Reviews({ m, empty, house }) {
  const R = house.reviews || window.VH_DATA.reviews;
  return <Section m={m} id="reviews">
    <SectionHead m={m} kicker="Reviews" title="Wat gasten zeggen" action={!empty && <ReviewScoreBadge score={house.score || 9.4} count={house.count || 128} source="Google" />} />
    {empty ? <ErrorMessage variant="info" title="Nog geen reviews">Dit huis is nieuw op de site. Na hun verblijf vragen we gasten om een review; die verschijnen hier, met bron.</ErrorMessage>
      : <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16 }}>{R.map(r => <ReviewCard key={r.name} {...r} />)}</div>}
  </Section>;
}
function Area({ m, lang, empty, onNav, house }) {
  const P = (house.places || window.VH_DATA.places).slice(0, 4);
  return <Section m={m} alt id="omgeving">
    <SectionHead m={m} kicker={t(lang, 'area')} title={house.areaTitle || 'Alles op loopafstand'} action={!m && <Button variant="secondary" iconRight="arrow-right" onClick={() => onNav('omgeving')}>{t(lang, 'more')}</Button>} />
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1.2fr 1fr', gap: m ? 24 : 40 }}>
      <div>{P.map((p, i) => <NearbyPlace key={p.name} {...p} style={i === P.length - 1 ? { borderBottom: 0 } : null} />)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <WeatherCard empty={empty} />
        <WebcamCard empty={empty} />
      </div>
    </div>
    {m && <div style={{ marginTop: 20 }}><Button variant="secondary" full iconRight="arrow-right" onClick={() => onNav('omgeving')}>{t(lang, 'more')}</Button></div>}
  </Section>;
}
function Agenda({ m, house }) {
  return <Section m={m}>
    <SectionHead m={m} kicker="Agenda" title={house.agendaTitle || 'Deze winter in Sankt Almen'} />
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16 }}>
      {(house.events || window.VH_DATA.events).map(e => <div key={e.title} style={{ display: 'flex', gap: 16, padding: 20, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)' }}>
        <span style={{ width: 56, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6px 0', borderRadius: 'var(--radius-sm)', background: 'var(--accent)', color: 'var(--on-accent)' }}><strong style={{ fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1 }}>{e.d}</strong><span style={{ fontSize: 14 }}>{e.m}</span></span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><strong style={{ fontSize: 17 }}>{e.title}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{e.where}</span></div>
      </div>)}
    </div>
  </Section>;
}
function Owner({ m, house }) {
  return <Section m={m} alt>
    <div style={{ display: 'flex', gap: m ? 20 : 40, alignItems: m ? 'flex-start' : 'center', flexDirection: m ? 'column' : 'row', maxWidth: 880 }}>
      <Photo ratio="1/1" radius="50%" label="Eigenaar" src={(house.img||{}).owner} alt={house.ownerFirst || 'Eigenaar'} style={{ width: m ? 120 : 180, flex: 'none' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={vhLabel}>{house.img ? 'Over de eigenaar' : 'Over de eigenaar · optioneel blok'}</span>
        <h2 style={{ fontSize: m ? 28 : 32 }}>{house.ownerHi || 'Hoi, wij zijn Anna en Mark'}</h2>
        <p style={{ fontSize: 17, color: 'var(--text-2)' }}>{house.ownerText || 'We kwamen hier twintig jaar lang op vakantie en kochten het chalet in 2019. Je boekt direct bij ons; vragen stel je via WhatsApp en we antwoorden meestal binnen een uur.'}</p>
      </div>
    </div>
  </Section>;
}
function HomeScreen(p) {
  const { m, house } = p;
  return <div style={{ paddingBottom: 0 }}>
    <Hero {...p} />
    <Benefits m={m} house={house} />
    <House {...p} />
    <Availability {...p} />
    <Reviews {...p} />
    <Area {...p} />
    <Agenda m={m} house={house} />
    <Owner m={m} house={house} />
    <Section m={m}><NewsletterBlock /></Section>
    <VHFooter m={m} house={house} />
    {m && <StickyBookBar position="sticky" from={house.from} score={p.empty ? undefined : (house.score || 9.4)} count={house.count || 128} cta={t(p.lang, 'price')} onCta={() => p.onNav('boeken')} />}
  </div>;
}
window.VHHome = HomeScreen;
})();
