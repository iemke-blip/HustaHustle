(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Photo, FormField, ErrorMessage, PriceBlock } = NS;
const { VHContainer: Container, vhLabel } = window;

function Block({ icon, title, children }) {
  return <section style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 20, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)' }}>
    <h2 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22 }}><span style={{ color: 'var(--accent-text)', display: 'inline-flex' }}><Icon name={icon} size={22} /></span>{title}</h2>
    {children}
  </section>;
}
const Row = ({ k, v, mono }) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 17, padding: '6px 0' }}><span style={{ color: 'var(--text-2)' }}>{k}</span><strong style={{ fontFamily: mono ? "'IBM Plex Mono',monospace" : undefined, textAlign: 'right' }}>{v}</strong></div>;

function GastenmapScreen({ m, house, onNav }) {
  const [copied, setCopied] = React.useState(false);
  return <div style={{ minHeight: '100%', background: 'var(--surface-page)', paddingBottom: 48 }}>
    <div style={{ background: 'var(--surface-inverse)', color: 'var(--on-inverse)' }}><Container m={m} style={{ maxWidth: 720, padding: m ? '24px 20px' : '40px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 16, opacity: .9 }}><Icon name="cloud-download" size={18} />Offline beschikbaar · opgeslagen op dit toestel</span>
      <h1 style={{ fontSize: m ? 32 : 44, color: 'inherit' }}>Gastenmap</h1>
      <span style={{ fontSize: 17, opacity: .9 }}>{house.name} · za 14 – za 21 februari</span>
    </Container></div>
    <Container m={m} style={{ maxWidth: 720, paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Block icon="map-pin" title="Aankomst">
        <Row k="Adres" v={'Almweg 12, ' + house.place} /><Row k="Inchecken" v="vanaf 16:00" /><Row k="Sleutelkluis" v="links naast de deur" /><Row k="Code" v="4 7 1 9" mono />
        <Button variant="secondary" icon="navigation" full={m}>Route openen</Button>
      </Block>
      <Block icon="wifi" title="Wifi">
        <Row k="Netwerk" v="Almenruh-Gast" mono /><Row k="Wachtwoord" v="kachel-2026" mono />
        <Button variant="secondary" icon={copied ? 'check' : 'copy'} onClick={() => setCopied(true)} full={m}>{copied ? 'Gekopieerd' : 'Kopieer wachtwoord'}</Button>
      </Block>
      <Block icon="list-checks" title="Huisregels">
        <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 17 }}>
          <li>Skischoenen in de skikelder, niet in huis</li><li>Kachel nooit onbeheerd laten branden</li><li>Rustig na 22:00, de buren wonen er het hele jaar</li><li>Afval scheiden: container bij de garage</li><li>Vertrek voor 10:00, sleutel terug in de kluis</li>
        </ul>
      </Block>
      <Block icon="lightbulb" title="Tips">
        <p style={{ fontSize: 17, color: 'var(--text-2)' }}>Brood bestellen bij Bakkerei Huber kan tot 18:00 via WhatsApp. De eerste gondel gaat om 8:30.</p>
        <Button variant="ghost" iconRight="arrow-right" onClick={() => onNav('omgeving')}>Alle tips en afstanden</Button>
      </Block>
      <Block icon="phone" title="Hulp nodig">
        <Row k="Anna (eigenaar)" v="+43 664 123 45 67" /><Row k="Noodnummer" v="112" /><Row k="Bergredding" v="140" />
      </Block>
    </Container>
  </div>;
}

function Tabs({ tabs, cur, set }) {
  return <div role="tablist" style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
    {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={cur === k} onClick={() => set(k)} style={{ minHeight: 48, padding: '0 16px', background: 'none', border: 0, borderBottom: '3px solid ' + (cur === k ? 'var(--accent)' : 'transparent'), color: cur === k ? 'var(--text-1)' : 'var(--text-2)', fontWeight: cur === k ? 700 : 500, fontSize: 16, cursor: 'pointer', whiteSpace: 'nowrap' }}>{l}</button>)}
  </div>;
}
function Stars({ v, set }) {
  return <div role="radiogroup" aria-label="Cijfer" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n =>
    <button key={n} role="radio" aria-checked={v === n} onClick={() => set(n)} style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', border: '1.5px solid ' + (n <= v ? 'var(--accent)' : 'var(--border)'), background: n <= v ? 'var(--accent)' : 'var(--surface-card)', color: n <= v ? 'var(--on-accent)' : 'var(--text-1)', fontWeight: 700, cursor: 'pointer' }}>{n}</button>)}</div>;
}
function GastomgevingScreen({ m, house, onNav, unit }) {
  const [tab, setTab] = React.useState('boeking');
  const [msgs, setMsgs] = React.useState([{ me: false, t: 'Welkom! De kachel staat klaar en er ligt hout in de schuur. Laat gerust weten hoe laat jullie aankomen.', at: 'Anna · 12 feb 09:14' }, { me: true, t: 'Dank je! We verwachten rond 17:00 aan te komen.', at: 'Jij · 12 feb 10:02' }]);
  const [draft, setDraft] = React.useState('');
  const [score, setScore] = React.useState(9);
  const [sent, setSent] = React.useState(false);
  const card = { padding: 24, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)', display: 'flex', flexDirection: 'column', gap: 12 };
  return <div style={{ minHeight: '100%', background: 'var(--surface-page)', paddingBottom: 48 }}>
    <div style={{ borderBottom: '1px solid var(--border)' }}><Container m={m} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 64 }}>
      <button onClick={() => onNav('home')} style={{ background: 'none', border: 0, padding: 0, minHeight: 44, fontFamily: 'var(--font-display)', fontWeight: 'var(--display-weight)', fontSize: 20, color: 'var(--text-1)', cursor: 'pointer' }}>{house.name}</button>
      <span style={{ fontSize: 16, color: 'var(--text-2)' }}>Marieke van Dijk</span>
    </Container></div>
    <Container m={m} style={{ maxWidth: 880, paddingTop: m ? 24 : 40, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h1 style={{ fontSize: m ? 30 : 40 }}>Mijn boeking</h1>
      <Tabs tabs={[['boeking', 'Boeking'], ['berichten', 'Berichten (2)'], ['review', 'Review']]} cur={tab} set={setTab} />
      {tab === 'boeking' && <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: 16 }}>
        <div style={card}><span style={vhLabel}>Verblijf</span><Row k="Boekingsnummer" v="ALM-2026-0214" mono /><Row k="Aankomst" v="za 14 feb, 16:00" /><Row k="Vertrek" v="za 21 feb, 10:00" /><Row k="Gasten" v="2 volw., 2 kind." />{house.units && <Row k="Appartement" v={unit} />}
          <Button variant="secondary" icon="book-open" onClick={() => onNav('gastenmap')}>Gastenmap</Button></div>
        <div style={card}><span style={vhLabel}>Betaalstatus</span>
          <Row k="Aanbetaling (30%)" v={<span style={{ color: 'var(--success)', display: 'inline-flex', gap: 6, alignItems: 'center' }}><Icon name="circle-check" size={18} />€ 396 betaald</span>} />
          <Row k="Restbedrag" v="€ 924" /><Row k="Uiterlijk" v="15 januari 2026" />
          <div style={{ height: 8, borderRadius: 4, background: 'var(--surface-sunken)', overflow: 'hidden' }}><div style={{ width: '30%', height: '100%', background: 'var(--accent)' }}></div></div>
          <Button icon="credit-card">Restbedrag betalen</Button></div>
      </div>}
      {tab === 'berichten' && <div style={card}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{msgs.map((x, i) => <div key={i} style={{ alignSelf: x.me ? 'flex-end' : 'flex-start', maxWidth: '80%', display: 'flex', flexDirection: 'column', gap: 4, alignItems: x.me ? 'flex-end' : 'flex-start' }}>
          <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: x.me ? 'var(--accent)' : 'var(--surface-sunken)', color: x.me ? 'var(--on-accent)' : 'var(--text-1)', fontSize: 17 }}>{x.t}</div><span style={{ fontSize: 14, color: 'var(--text-2)' }}>{x.at}</span></div>)}</div>
        <form onSubmit={e => { e.preventDefault(); if (!draft.trim()) return; setMsgs([...msgs, { me: true, t: draft, at: 'Jij · nu' }]); setDraft(''); }} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <FormField label="Bericht" optionalLabel={null} value={draft} onChange={e => setDraft(e.target.value)} style={{ flex: 1 }} placeholder="Typ je bericht aan Anna" />
          <Button type="submit" icon="send">Stuur</Button>
        </form>
      </div>}
      {tab === 'review' && <div style={card}>
        {sent ? <ErrorMessage variant="success" title="Bedankt voor je review">Hij verschijnt binnen een dag op de site, met jouw voornaam en woonplaats.</ErrorMessage> : <>
          <h2 style={{ fontSize: 24 }}>Hoe was je verblijf?</h2>
          <span style={{ fontSize: 16, color: 'var(--text-2)' }}>Beschikbaar na vertrek. Je review komt op deze site met bron “Eigen gasten”.</span>
          <Stars v={score} set={setScore} />
          <FormField label="Je review" as="textarea" required placeholder="Wat moeten volgende gasten weten?" />
          <div><Button onClick={() => setSent(true)}>Review plaatsen</Button></div></>}
      </div>}
    </Container>
  </div>;
}
Object.assign(window, { VHGastenmap: GastenmapScreen, VHGastomgeving: GastomgevingScreen });
})();
