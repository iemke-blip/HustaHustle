(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, NearbyPlace, WeatherCard, WebcamCard, ErrorMessage, StickyBookBar } = NS;
const { VHSection: Section, VHSectionHead: SectionHead, VHContainer: Container, VHHeader, VHFooter, vhLabel } = window;

function Chip({ on, children, onClick }) {
  return <button aria-pressed={on} onClick={onClick} style={{ minHeight: 44, padding: '0 16px', borderRadius: 'var(--radius-pill)', border: '1.5px solid ' + (on ? 'var(--text-1)' : 'var(--border)'), background: on ? 'var(--text-1)' : 'var(--surface-card)', color: on ? 'var(--surface-page)' : 'var(--text-1)', fontSize: 16, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>{children}</button>;
}
function OmgevingScreen({ m, n, house, lang, setLang, onNav, empty }) {
  const [cat, setCat] = React.useState('Alles');
  const ALL = house.places || window.VH_DATA.places;
  const CATS = ['Alles', ...Array.from(new Set(ALL.map(p => p.cat)))];
  const P = ALL.filter(p => cat === 'Alles' || p.cat === cat);
  return <div>
    <VHHeader m={m} n={n} house={house} lang={lang} setLang={setLang} onNav={onNav} />
    <Section m={m} style={{ paddingBottom: 0 }}>
      <SectionHead m={m} kicker="Omgeving, agenda en weer" title={'Rond ' + house.name}>Afstanden gemeten vanaf de voordeur. Tips van {house.ownerFirst || 'Anna en Mark'} staan erbij.</SectionHead>
    </Section>
    <Container m={m}>
      <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'minmax(0,1.3fr) minmax(0,1fr)', gap: m ? 24 : 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Photo ratio={m ? '4/3' : '16/10'} label="Kaart (statisch beeld, tik voor interactieve kaart)" />
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>{CATS.map(c => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
          <div>{P.map((p, i) => <NearbyPlace key={p.name} {...p} style={i === P.length - 1 ? { borderBottom: 0 } : null} />)}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <WeatherCard empty={empty} />
          <WebcamCard empty={empty} />
          {empty && <ErrorMessage variant="info" title="Live data tijdelijk niet beschikbaar">Weer en webcam komen van externe bronnen. De rest van de pagina werkt gewoon.</ErrorMessage>}
        </div>
      </div>
    </Container>
    <Section m={m}>
      <SectionHead m={m} kicker="Agenda" title="Wat is er te doen" />
      {empty ? <ErrorMessage variant="info" title="Geen evenementen deze maand">De eigenaar heeft nog niets toegevoegd. Kijk ook op de site van het toeristenbureau.</ErrorMessage>
        : <div style={{ display: 'flex', flexDirection: 'column' }}>{(house.events || window.VH_DATA.events).map(e => <div key={e.title} style={{ display: 'flex', gap: 20, alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
          <span style={{ ...vhLabel, width: 72, flex: 'none', color: 'var(--accent-text)', fontSize: 16 }}>{e.d} {e.m}</span>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}><strong style={{ fontSize: 17 }}>{e.title}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{e.where}</span></div>
          {!m && <Icon name="chevron-right" />}
        </div>)}</div>}
    </Section>
    <Section m={m} alt>
      <SectionHead m={m} kicker="Tips van de eigenaar" title="Wat wij zelf doen" />
      <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)', gap: 16 }}>
        {[['Ochtend op de Almkogel', 'Neem de eerste gondel om 8:30. Tot 10 uur heb je de rode piste bijna voor jezelf.'], ['Brood bestellen', 'Bakkerei Huber bezorgt om 7:00 aan de deur. Bestellen kan tot 18:00 via WhatsApp.'], ['Regendag', 'Het Tauern Spa in Kaprun is 25 minuten rijden. Kinderen tot 6 jaar gratis.']].map(([h, p]) =>
          <div key={h} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 24, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)' }}><h3 style={{ fontSize: 20 }}>{h}</h3><p style={{ fontSize: 16, color: 'var(--text-2)' }}>{p}</p></div>)}
      </div>
    </Section>
    <VHFooter m={m} house={house} />
    {m && <StickyBookBar position="sticky" from={house.from} score={empty ? undefined : (house.score || 9.4)} count={house.count || 128} onCta={() => onNav('boeken')} />}
  </div>;
}
window.VHOmgeving = OmgevingScreen;
})();
