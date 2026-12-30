(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Stepper, CalendarMonth, PriceBlock, FormField, ErrorMessage } = NS;
const { VHContainer: Container, vhLabel } = window;
const u = k => window.VH_I18N.ui(k);
const eur = n => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

function Counter({ label, sub, value, set, min = 0 }) {
  const b = { width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-btn)', border: '1.5px solid var(--border)', background: 'var(--surface-card)', color: 'var(--text-1)', cursor: 'pointer' };
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
    <div style={{ display: 'flex', flexDirection: 'column' }}><strong style={{ fontSize: 17 }}>{label}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{sub}</span></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button aria-label={label + ' minder'} style={{ ...b, opacity: value <= min ? .4 : 1 }} onClick={() => set(Math.max(min, value - 1))}><Icon name="minus" /></button>
      <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700, fontSize: 18 }}>{value}</span>
      <button aria-label={label + ' meer'} style={b} onClick={() => set(value + 1)}><Icon name="plus" /></button>
    </div>
  </div>;
}
function Card({ children, style }) {
  return <div style={{ padding: 24, background: 'var(--surface-card)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)', display: 'flex', flexDirection: 'column', gap: 16, ...style }}>{children}</div>;
}
function PayMethod({ id, label, sub, sel, set }) {
  const on = sel === id;
  return <button role="radio" aria-checked={on} onClick={() => set(id)} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 64, padding: '0 16px', textAlign: 'left', borderRadius: 'var(--radius-md)', border: (on ? '2px solid var(--accent)' : '1.5px solid var(--border)'), background: on ? 'var(--accent-soft)' : 'var(--surface-card)', color: 'var(--text-1)', cursor: 'pointer' }}>
    <span style={{ width: 22, height: 22, borderRadius: 11, border: '2px solid ' + (on ? 'var(--accent)' : 'var(--border-strong)'), display: 'grid', placeItems: 'center' }}>{on && <span style={{ width: 10, height: 10, borderRadius: 5, background: 'var(--accent)' }}></span>}</span>
    <span style={{ display: 'flex', flexDirection: 'column' }}><strong style={{ fontSize: 17 }}>{label}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{sub}</span></span>
  </button>;
}
// Zolang aankomst en vertrek niet allebei gekozen zijn, is er nog geen totaalprijs.
const DT = {
  nl: { kies: 'Kies je aankomst en vertrek in de kalender.', vertrek: 'Kies nu je vertrekdatum.', vanaf: 'Vanaf', nacht: 'per nacht', fout: 'Nog geen data gekozen' },
  en: { kies: 'Pick your arrival and departure in the calendar.', vertrek: 'Now pick your departure date.', vanaf: 'From', nacht: 'per night', fout: 'No dates chosen yet' },
  de: { kies: 'Wählen Sie An- und Abreise im Kalender.', vertrek: 'Wählen Sie jetzt Ihr Abreisedatum.', vanaf: 'Ab', nacht: 'pro Nacht', fout: 'Noch keine Daten gewählt' },
};
const CT = {
  nl: { veld: 'Kortingscode', opt: 'optioneel', toep: 'Toepassen', code: 'Kortingscode', ok: p => 'Je krijgt ' + p + '% korting op het verblijf.', fout: 'Deze code werkt niet', foutP: 'Controleer de code. Sommige codes gelden alleen in een bepaalde periode of vanaf een aantal nachten.' },
  en: { veld: 'Discount code', opt: 'optional', toep: 'Apply', code: 'Discount code', ok: p => 'You get ' + p + '% off your stay.', fout: 'This code does not work', foutP: 'Please check the code. Some codes only apply in certain periods or from a minimum number of nights.' },
  de: { veld: 'Rabattcode', opt: 'optional', toep: 'Anwenden', code: 'Rabattcode', ok: p => 'Sie erhalten ' + p + ' % Rabatt auf den Aufenthalt.', fout: 'Dieser Code funktioniert nicht', foutP: 'Bitte prüfen Sie den Code. Manche Codes gelten nur in bestimmten Zeiträumen oder ab einer Mindestzahl von Nächten.' },
};
function BookingScreen({ m, n, house, onNav, unit }) {
  const U = window.VH_DATA.units[unit] || window.VH_DATA.units[Object.keys(window.VH_DATA.units)[0]];
  const vhS = window.vhS;
  const [step, setStep] = React.useState(0);
  const K = window.VHKal.use();
  // Begin nooit boven het maximum van het huis: max. 6 volwassenen, aangevuld met hooguit 2 kinderen.
  const [adults, setAdults] = React.useState(Math.max(1, Math.min(6, (U.max || 8) - 2)));
  const [kids, setKids] = React.useState(Math.max(0, Math.min(2, (U.max || 8) - Math.max(1, Math.min(6, (U.max || 8) - 2)))));
  const [pay, setPay] = React.useState('ideal');
  const [err, setErr] = React.useState(false);
  const [code, setCode] = React.useState('');
  const [codeIn, setCodeIn] = React.useState('');
  const [codeFout, setCodeFout] = React.useState(false);
  const nights = K.nachten;
  const guests = adults + kids;
  // Prijs volgens de prijsregels (Home.jsx vhVerblijf); zonder prijsregels de oude schatting met de hoogste prijs.
  const R = window.vhVerblijf ? window.vhVerblijf(U, K) : null, ok = R && !R.geen;
  const KL = { week: { nl: 'Weekkorting', en: 'Weekly discount', de: 'Wochenrabatt' }, maand: { nl: 'Maandkorting', en: 'Monthly discount', de: 'Monatsrabatt' } };
  const lines = [ok ? { label: nights + ' ' + u('nachten') + (vhS('prijsSchatting', false) ? ' (' + u('schatting') + ')' : ''), amount: R.sub }
    : { label: nights + ' ' + u('nachten') + ' × ' + eur(U.top) + ' ' + vhS('peakLabel', '(krokus)'), amount: nights * U.top }];
  if (ok && R.korting) lines.push({ label: (KL[R.korting.soort][document.documentElement.lang] || KL[R.korting.soort].nl) + ' ' + R.korting.pct + '%', amount: -R.korting.bedrag });
  // Kortingscode (aanbiedingen met code en terugkeercode voor oud-gasten, preview.js zet vhS('codes')), over de verblijfsprijs.
  const lgC = document.documentElement.lang;
  const KC = code && window.VHPrijs && window.VHPrijs.kortingscode ? window.VHPrijs.kortingscode(code, vhS('codes', []), K.iso(K.start), nights) : null;
  if (KC) { const basis = ok ? R.totaal : nights * U.top; lines.push({ label: (CT[lgC] || CT.nl).code + ' ' + KC.code + ' (' + KC.pct + '%)', amount: -Math.round(basis * KC.pct / 100) }); }
  if (!ok || U.clean > 0) lines.push({ label: u('Eindschoonmaak'), amount: U.clean });
  lines.push({ label: u('Toeristenbelasting') + ' (' + adults + ' × ' + nights + ' × € 3,50, ' + u('schatting') + ')', amount: Math.round(adults * nights * 3.5) });
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const next = () => setStep(s => Math.min(4, s + 1));
  const L = window.VH_I18N.T(document.documentElement.lang), lg = document.documentElement.lang;
  const TD = DT[lg] || DT.nl, wachtTekst = K.wacht ? TD.vertrek : TD.kies;
  const stayLine = (K.klaar ? K.tekst(lg) + ' · ' : '') + guests + ' ' + u('gasten') + (unit && house.units && house.units.length > 1 ? ' · ' + window.vhName(unit) : '');
  let body;
  if (step === 0) body = <><Card><h2 style={{ fontSize: 26 }}>{u('Wanneer kom je?')}</h2><CalendarMonth weekdays={L.wd} {...K.maand(0, lg)} /><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{(window.vhS('pricing', null) && window.vhRegel ? window.vhRegel(lg, K.iso(K.start)) : '') || window.vhS('changeNote', u('Wisseldag is zaterdag. Minimaal 7 nachten in het hoogseizoen.'))}</span></Card>
    <Card><h2 style={{ fontSize: 26 }}>{u('Met hoeveel ben je?')}</h2><div><Counter label={u('Volwassenen')} sub={u('18 jaar en ouder')} value={adults} set={v => setAdults(Math.min(v, U.max - kids))} min={1} /><Counter label={u('Kinderen')} sub={u('0 – 17 jaar')} value={kids} set={v => setKids(Math.min(v, U.max - adults))} /></div><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{window.vhMeer && window.vhMeer(lg) && U.max > 0 ? window.vhName(unit) + ': ' + L.upTo(U.max).toLowerCase() + '.' : vhS('maxNote', window.vhName(unit) + ': maximaal ' + U.max + ' gasten, kinderen meegeteld. In het hele huis zijn nooit meer dan 10 gasten tegelijk.')}</span></Card></>;
  if (step === 1) body = <Card><h2 style={{ fontSize: 26 }}>{u('Klopt dit?')}</h2>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 17 }}>
      <span style={{ display: 'flex', gap: 10 }}><Icon name="calendar" />{stayLine}</span>
      <span style={{ display: 'flex', gap: 10 }}><Icon name="key-round" />{u('Aankomst vanaf 16:00, vertrek voor 10:00')}</span>
      <span style={{ display: 'flex', gap: 10 }}><Icon name="shield-check" />{u('Gratis annuleren tot 30 dagen voor aankomst')}</span>
    </div>
    {vhS('codes', []).length > 0 && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <FormField label={(CT[lgC] || CT.nl).veld} optionalLabel={(CT[lgC] || CT.nl).opt} value={codeIn} onChange={e => { setCodeIn(e.target.value); setCodeFout(false); }} style={{ flex: '1 1 200px' }} />
        <Button variant="secondary" onClick={() => { const ok2 = window.VHPrijs && window.VHPrijs.kortingscode && window.VHPrijs.kortingscode(codeIn, vhS('codes', []), K.iso(K.start), nights); setCode(ok2 ? codeIn : ''); setCodeFout(!ok2); }}>{(CT[lgC] || CT.nl).toep}</Button>
      </div>
      {KC && <span style={{ fontSize: 16, color: 'var(--text-2)' }}>{(CT[lgC] || CT.nl).ok(KC.pct)}</span>}
      {codeFout && <ErrorMessage title={(CT[lgC] || CT.nl).fout}>{(CT[lgC] || CT.nl).foutP}</ErrorMessage>}
    </div>}
    <ErrorMessage variant="info" title={u('Geen extra kosten later')}>{u('Het totaal rechts is het totaal. Borg € 300 wordt niet afgeschreven, alleen gereserveerd.')}</ErrorMessage></Card>;
  if (step === 2) body = <Card><h2 style={{ fontSize: 26 }}>{u('Jouw gegevens')}</h2>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: 16 }}>
      <FormField label={u('Voornaam')} required autoComplete="given-name" defaultValue="Marieke" /><FormField label={u('Achternaam')} required autoComplete="family-name" defaultValue="van Dijk" />
      <FormField label={u('E-mailadres')} type="email" required hint={u('Hier sturen we je bevestiging naartoe.')} defaultValue="marieke@voorbeeld.nl" /><FormField label={u('Telefoon')} type="tel" required error={err ? u('Vul een telefoonnummer in, bijv. +31 6 12345678') : undefined} />
      <FormField label={u('Land')} as="select" required options={['Nederland', 'België', 'Duitsland', 'Oostenrijk', 'Anders']} /><FormField label={u('Verwachte aankomsttijd')} as="select" options={['16:00 – 18:00', '18:00 – 20:00', 'Na 20:00']} />
      <FormField label={u('Bericht aan de eigenaar')} as="textarea" style={{ gridColumn: '1 / -1' }} placeholder={u('Bijvoorbeeld: we nemen een kinderbedje mee')} />
    </div>{window.VHPrivacyKort && <window.VHPrivacyKort lang={lgC} />}</Card>;
  if (step === 3) body = <Card><h2 style={{ fontSize: 26 }}>{u('Betalen')}</h2>
    <div role="radiogroup" aria-label="Betaalmethode" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <PayMethod id="ideal" label="iDEAL" sub={u('Direct via je eigen bank')} sel={pay} set={setPay} />
      <PayMethod id="bancontact" label="Bancontact" sub={u('Voor Belgische rekeningen')} sel={pay} set={setPay} />
      <PayMethod id="card" label="Creditcard" sub="Visa, Mastercard, American Express" sel={pay} set={setPay} />
    </div>
    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, color: 'var(--text-2)' }}><Icon name="lock" size={18} />{u('Veilig online betalen. Je betaalt nu 30% aanbetaling:')} {eur(Math.round(total * .3))}.</span></Card>;
  if (step === 4) body = <Card><ErrorMessage variant="success" title={u('Je boeking is bevestigd')}>{u('Boekingsnummer')} {vhS('bookingNo', 'TRB-2027-0213')}. {u('Je ontvangt binnen 5 minuten een e-mail.')}</ErrorMessage>
    <span style={{ fontSize: 17 }}>{stayLine}</span>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Button icon="book-open" onClick={() => onNav('gastenmap')}>{u('Naar je gastenmap')}</Button><Button variant="secondary" onClick={() => onNav('gastomgeving')}>{u('Mijn boeking')}</Button></div>
    {window.VHTripShare && <window.VHTripShare house={house} dates={K.tekst(lg)} photo="img/hero.jpg" />}</Card>;
  const cta = [u('Verder naar overzicht'), u('Verder naar gegevens'), u('Verder naar betalen'), u('Betaal') + ' ' + eur(Math.round(total * .3)), null][step];
  const onCta = () => { if (!K.klaar) { setErr(true); return; } if (step === 2 && !err) { setErr(true); return; } setErr(false); next(); };
  return <div style={{ minHeight: '100%', background: 'var(--surface-page)', paddingBottom: m ? 140 : 80 }}>
    <div style={{ borderBottom: '1px solid var(--border)' }}><Container m={m} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 64 }}>
      <button onClick={() => step ? setStep(step - 1) : onNav('home')} style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, background: 'none', border: 0, color: 'var(--text-1)', cursor: 'pointer', fontSize: 16, fontWeight: 600 }}><Icon name="chevron-left" />{step ? u('Terug') : house.name}</button>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, color: 'var(--text-2)' }}><Icon name="lock" size={16} />{u('Veilig boeken')}</span>
    </Container></div>
    <Container m={m} style={{ paddingTop: m ? 20 : 40 }}>
      <div style={{ marginBottom: m ? 20 : 40 }}><Stepper steps={u('steps')} current={step} compact={m} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : n ? 'minmax(0,1fr) 320px' : 'minmax(0,1fr) 380px', gap: 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>{body}
          {!m && cta && <div><Button size="lg" onClick={onCta} iconRight={step < 3 ? 'arrow-right' : 'lock'}>{cta}</Button></div>}
          {err && step === 0 && !K.klaar && <ErrorMessage title={TD.fout}>{wachtTekst}</ErrorMessage>}
          {err && step === 2 && <ErrorMessage title={u('Nog 1 veld')}>{u('Vul je telefoonnummer in, dan kan de eigenaar je bereiken bij aankomst. Klik daarna opnieuw op verder.')}</ErrorMessage>}
        </div>
        {!m && <div style={{ position: 'sticky', top: 'calc(24px + var(--me-smal, 0px))', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={vhLabel}>{house.name}</span><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{stayLine}</span>
          {K.klaar ? <PriceBlock lines={lines} cta={null} totalLabel={u('Totaal')} /> : <Card style={{ gap: 6 }}>{U.from > 0 && <strong style={{ fontSize: 22 }}>{TD.vanaf} {eur(U.from)} <span style={{ fontSize: 16, fontWeight: 400 }}>{TD.nacht}</span></strong>}<span style={{ fontSize: 16, color: 'var(--text-2)' }}>{wachtTekst}</span></Card>}
          {window.VHDirectKort && <window.VHDirectKort lang={lg} />}
        </div>}
      </div>
    </Container>
    {m && step < 4 && <div style={{ position: 'sticky', bottom: 0, marginTop: 24, background: 'var(--surface-card)', borderTop: '1px solid var(--border)', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>{K.klaar ? <><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{u('Totaal incl. alles')}</span><strong style={{ fontSize: 20 }}>{eur(total)}</strong></> : <span style={{ fontSize: 16, color: 'var(--text-2)' }}>{wachtTekst}</span>}</span>
      <Button onClick={onCta}>{step === 3 ? u('Betaal') : u('Verder')}</Button>
    </div>}
  </div>;
}
// Live sites boeken echt (BoekLive.jsx); dit scherm is alleen voor voorbeeldsites.
window.VHBooking = p => window.VH_MODE === 'live' ? <window.VHBoekLive {...p} /> : <BookingScreen {...p} />;
window.VHBoekDelen = { Counter, Card };
})();
