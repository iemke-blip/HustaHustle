(() => {
// Echt boeken op live klantsites: datums, gegevens, betalen (edge function `boeken`), en de pagina van een boeking.
// De prijs komt altijd van de server; de regels hier zijn alleen om te tonen.
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon, Stepper, CalendarMonth, FormField, ErrorMessage } = NS;
const { VHContainer: Container, vhLabel } = window;
const { Counter, Card } = window.VHBoekDelen;
const LOC = { nl: 'nl-NL', en: 'en-GB', de: 'de-DE' };
const lang = () => LOC[document.documentElement.lang] ? document.documentElement.lang : 'nl';
const eur = n => new Intl.NumberFormat(LOC[lang()], { style: 'currency', currency: 'EUR' }).format(n);
const dag = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString(LOC[lang()], { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
async function vraag(body) {
  const r = await fetch(window.VH_FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: window.VH_KEY }, body: JSON.stringify(body) }).catch(() => null);
  const d = r ? await r.json().catch(() => ({})) : {};
  if (!r || !r.ok) throw Object.assign(new Error(d.error || 'storing'), { d });
  return d;
}
const TX = {
  nl: {
    steps: ['Datum en gasten', 'Je gegevens', 'Controleren en betalen'], terug: 'Terug', veilig: 'Veilig boeken', test: 'Testsite: er wordt niets echt betaald of geboekt.',
    wanneer: 'Wanneer kom je?', hoeveel: 'Met hoeveel ben je?', vol: 'Volwassenen', volS: '18 jaar en ouder', kin: 'Kinderen', kinS: '0 – 17 jaar', min: 'minder', meer: 'meer', max: n => 'Maximaal ' + n + ' gasten, kinderen meegeteld.',
    wat: 'Wat wil je boeken?', kiesD: 'Kies je aankomst en vertrek in de kalender.', kiesV: 'Kies nu je vertrekdatum.', gasten: 'gasten', nachten: 'nachten', reken: 'Prijs berekenen…', totaal: 'Totaal',
    geg: 'Jouw gegevens', vn: 'Voornaam', an: 'Achternaam', em: 'E-mailadres', emH: 'Hier sturen we je bevestiging naartoe.', tel: 'Telefoon', telH: 'Alleen voor vragen over je verblijf.', land: 'Land', landen: ['Nederland', 'België', 'Duitsland', 'Oostenrijk', 'Anders'], tijd: 'Verwachte aankomsttijd', tijden: ['Weet ik nog niet', 'Tot 18:00', '18:00 – 20:00', 'Na 20:00'], ber: 'Bericht aan de eigenaar', opt: 'optioneel',
    foutV: { voornaam: 'Vul je voornaam in', achternaam: 'Vul je achternaam in', email: 'Vul een geldig e-mailadres in', telefoon: 'Vul een telefoonnummer in, bijv. +31 6 12345678' },
    klopt: 'Klopt dit?', aankomst: (a, b) => 'Aankomst vanaf ' + a + ', vertrek voor ' + b, annul: n => 'Gratis annuleren tot ' + n + ' dagen voor aankomst', geenAnnul: 'Na het boeken kun je niet gratis annuleren', borg: b => 'Borg van ' + b + ', niet in het totaal. De eigenaar spreekt met je af hoe je die betaalt en terugkrijgt.',
    nu: 'Nu betalen', later: d => 'Uiterlijk ' + d, kc: 'Kortingscode', toep: 'Toepassen', naarG: 'Verder naar gegevens', naarC: 'Verder naar overzicht', betaal: b => 'Boeken en ' + b + ' betalen', boekO: 'Boeken met betalingsverplichting', bezig: 'Even geduld…',
    hoeS: m => 'Je betaalt op een beveiligde betaalpagina, met ' + m + '. Het geld gaat rechtstreeks naar de eigenaar.', hoeO: 'Je krijgt na het boeken meteen de rekeninggegevens. Maak het bedrag binnen 3 dagen over.',
    dicht: 'Online boeken kan hier nog niet', dichtP: 'De eigenaar heeft online boeken nog niet aangezet.', naarHuis: 'Terug naar het huis',
    fout: { bezet: 'Deze periode is net geboekt. Kies een andere periode.', prijs: 'Voor deze periode is geen prijs bekend. Kies een andere periode.', nachten: d => 'Hier geldt een minimum van ' + d.min + ' nachten.', wisseldag: 'Aankomst en vertrek kunnen alleen op de vaste wisseldag.', gasten: 'Dit aantal gasten past niet in deze accommodatie.', datum: 'Deze datums kunnen niet geboekt worden.', code: 'Deze kortingscode geldt niet voor je verblijf.', prijs_gewijzigd: 'De prijs is intussen aangepast. Controleer het nieuwe totaal en klik nog een keer.', te_vaak: 'Er zijn te veel pogingen gedaan. Probeer het over een uur opnieuw.', dicht: 'Online boeken staat nu uit. Probeer het later opnieuw.', betaaldienst: 'De betaalpagina is nu niet bereikbaar. Er is niets geboekt of betaald. Probeer het zo nog eens.', storing: 'Er ging iets mis. Er is niets betaald. Probeer het zo nog eens.' },
    r: { verblijf: 'nachten', week: 'Weekkorting', maand: 'Maandkorting', code: 'Kortingscode', schoonmaak: 'Eindschoonmaak', toeristenbelasting: 'Toeristenbelasting' }, met: { ideal: 'iDEAL', card: 'creditcard', bancontact: 'Bancontact' }, of: ' of ',
    st: { laad: 'Je boeking ophalen…', weg: 'Deze boeking bestaat niet', wegP: 'Controleer of je de hele link uit de mail hebt gebruikt.', bevestigd: 'Je boeking is bevestigd', gereserveerd: 'Je reservering staat vast', wacht: 'Je boeking is nog niet betaald', bezig: 'Je betaling wordt verwerkt', verlopen: 'De tijd om te betalen is voorbij', geannuleerd: 'Deze boeking is geannuleerd', conflict: 'Deze periode was net bezet',
      bevestigdP: 'Je krijgt een e-mail met alle gegevens.', gereserveerdP: 'Maak het bedrag hieronder binnen 3 dagen over. Daarna krijg je de bevestiging.', wachtP: 'We houden de periode kort voor je vast. Rond de betaling af om je boeking te bevestigen.', bezigP: 'Dit duurt meestal minder dan een minuut.', verlopenP: 'De periode is weer vrijgegeven. Is hij nog vrij, dan kun je alsnog betalen.', geannuleerdP: 'Vragen? Neem contact op met de eigenaar.', conflictP: 'Je betaling kwam binnen nadat de periode was vrijgegeven. De eigenaar neemt contact met je op over een andere periode of terugbetaling.' },
    nr: 'Boekingsnummer', aan: 'Aankomst', ver: 'Vertrek', betaald: 'Betaald', open: 'Nog te betalen', rek: 'Rekening', tnv: 'Op naam van', ovv: 'Onder vermelding van', bedrag: 'Bedrag', betaalNu: b => b + ' betalen', aInfo: 'Voor je aankomst', aStraks: 'Kort voor je aankomst vind je hier het adres en de informatie over de sleutel. We sturen het je ook per mail.', contact: 'Contact met de eigenaar',
  },
  en: {
    steps: ['Dates and guests', 'Your details', 'Check and pay'], terug: 'Back', veilig: 'Secure booking', test: 'Test site: nothing is really paid or booked.',
    wanneer: 'When are you coming?', hoeveel: 'How many guests?', vol: 'Adults', volS: '18 and over', kin: 'Children', kinS: '0 – 17 years', min: 'fewer', meer: 'more', max: n => 'Maximum ' + n + ' guests, including children.',
    wat: 'What would you like to book?', kiesD: 'Pick your arrival and departure in the calendar.', kiesV: 'Now pick your departure date.', gasten: 'guests', nachten: 'nights', reken: 'Calculating price…', totaal: 'Total',
    geg: 'Your details', vn: 'First name', an: 'Last name', em: 'Email address', emH: 'We will send your confirmation here.', tel: 'Phone', telH: 'Only for questions about your stay.', land: 'Country', landen: ['Netherlands', 'Belgium', 'Germany', 'Austria', 'United Kingdom', 'Other'], tijd: 'Expected arrival time', tijden: ['Not sure yet', 'Before 18:00', '18:00 – 20:00', 'After 20:00'], ber: 'Message to the owner', opt: 'optional',
    foutV: { voornaam: 'Enter your first name', achternaam: 'Enter your last name', email: 'Enter a valid email address', telefoon: 'Enter a phone number, e.g. +44 7700 900123' },
    klopt: 'Is this correct?', aankomst: (a, b) => 'Arrival from ' + a + ', departure before ' + b, annul: n => 'Free cancellation until ' + n + ' days before arrival', geenAnnul: 'No free cancellation after booking', borg: b => 'Deposit of ' + b + ', not included in the total. The owner will arrange payment and refund with you.',
    nu: 'Pay now', later: d => 'By ' + d, kc: 'Discount code', toep: 'Apply', naarG: 'Continue to details', naarC: 'Continue to overview', betaal: b => 'Book and pay ' + b, boekO: 'Book with obligation to pay', bezig: 'One moment…',
    hoeS: m => 'You pay on a secure payment page, by ' + m + '. The money goes straight to the owner.', hoeO: 'You will get the bank details right after booking. Please transfer the amount within 3 days.',
    dicht: 'Online booking is not available yet', dichtP: 'The owner has not switched on online booking yet.', naarHuis: 'Back to the house',
    fout: { bezet: 'These dates have just been booked. Please pick other dates.', prijs: 'There is no price for these dates. Please pick other dates.', nachten: d => 'A minimum of ' + d.min + ' nights applies.', wisseldag: 'Arrival and departure are only possible on the fixed changeover day.', gasten: 'This number of guests does not fit.', datum: 'These dates cannot be booked.', code: 'This discount code is not valid for your stay.', prijs_gewijzigd: 'The price has changed in the meantime. Please check the new total and click again.', te_vaak: 'Too many attempts. Please try again in an hour.', dicht: 'Online booking is switched off right now. Please try again later.', betaaldienst: 'The payment page is not available right now. Nothing has been booked or paid. Please try again shortly.', storing: 'Something went wrong. Nothing has been paid. Please try again shortly.' },
    r: { verblijf: 'nights', week: 'Weekly discount', maand: 'Monthly discount', code: 'Discount code', schoonmaak: 'Final cleaning', toeristenbelasting: 'Tourist tax' }, met: { ideal: 'iDEAL', card: 'credit card', bancontact: 'Bancontact' }, of: ' or ',
    st: { laad: 'Loading your booking…', weg: 'This booking does not exist', wegP: 'Please check that you used the full link from the email.', bevestigd: 'Your booking is confirmed', gereserveerd: 'Your dates are reserved', wacht: 'Your booking has not been paid yet', bezig: 'Your payment is being processed', verlopen: 'The time to pay has passed', geannuleerd: 'This booking has been cancelled', conflict: 'These dates had just been taken',
      bevestigdP: 'You will receive an email with all the details.', gereserveerdP: 'Please transfer the amount below within 3 days. You will then receive your confirmation.', wachtP: 'We are holding the dates for a short time. Complete the payment to confirm your booking.', bezigP: 'This usually takes less than a minute.', verlopenP: 'The dates have been released. If they are still free, you can still pay.', geannuleerdP: 'Any questions? Please contact the owner.', conflictP: 'Your payment arrived after the dates were released. The owner will contact you about other dates or a refund.' },
    nr: 'Booking number', aan: 'Arrival', ver: 'Departure', betaald: 'Paid', open: 'Still to pay', rek: 'IBAN', tnv: 'Account holder', ovv: 'Reference', bedrag: 'Amount', betaalNu: b => 'Pay ' + b, aInfo: 'For your arrival', aStraks: 'Shortly before your arrival you will find the address and key information here. We will also email it to you.', contact: 'Contact the owner',
  },
  de: {
    steps: ['Datum und Gäste', 'Ihre Daten', 'Prüfen und bezahlen'], terug: 'Zurück', veilig: 'Sicher buchen', test: 'Testseite: Es wird nichts wirklich bezahlt oder gebucht.',
    wanneer: 'Wann kommen Sie?', hoeveel: 'Wie viele Gäste?', vol: 'Erwachsene', volS: 'ab 18 Jahren', kin: 'Kinder', kinS: '0 – 17 Jahre', min: 'weniger', meer: 'mehr', max: n => 'Höchstens ' + n + ' Gäste, Kinder mitgezählt.',
    wat: 'Was möchten Sie buchen?', kiesD: 'Wählen Sie An- und Abreise im Kalender.', kiesV: 'Wählen Sie jetzt Ihr Abreisedatum.', gasten: 'Gäste', nachten: 'Nächte', reken: 'Preis wird berechnet…', totaal: 'Gesamt',
    geg: 'Ihre Daten', vn: 'Vorname', an: 'Nachname', em: 'E-Mail-Adresse', emH: 'Hierhin senden wir Ihre Bestätigung.', tel: 'Telefon', telH: 'Nur für Fragen zu Ihrem Aufenthalt.', land: 'Land', landen: ['Deutschland', 'Österreich', 'Schweiz', 'Niederlande', 'Belgien', 'Andere'], tijd: 'Voraussichtliche Ankunft', tijden: ['Weiß ich noch nicht', 'Bis 18:00', '18:00 – 20:00', 'Nach 20:00'], ber: 'Nachricht an den Eigentümer', opt: 'optional',
    foutV: { voornaam: 'Bitte Vornamen eingeben', achternaam: 'Bitte Nachnamen eingeben', email: 'Bitte gültige E-Mail-Adresse eingeben', telefoon: 'Bitte Telefonnummer eingeben, z. B. +49 151 23456789' },
    klopt: 'Stimmt alles?', aankomst: (a, b) => 'Anreise ab ' + a + ', Abreise vor ' + b, annul: n => 'Kostenlose Stornierung bis ' + n + ' Tage vor der Anreise', geenAnnul: 'Nach der Buchung keine kostenlose Stornierung', borg: b => 'Kaution von ' + b + ', nicht im Gesamtpreis. Der Eigentümer bespricht Zahlung und Rückzahlung mit Ihnen.',
    nu: 'Jetzt zahlen', later: d => 'Bis ' + d, kc: 'Rabattcode', toep: 'Anwenden', naarG: 'Weiter zu Ihren Daten', naarC: 'Weiter zur Übersicht', betaal: b => 'Zahlungspflichtig buchen, ' + b, boekO: 'Zahlungspflichtig buchen', bezig: 'Einen Moment…',
    hoeS: m => 'Sie zahlen auf einer gesicherten Zahlungsseite, per ' + m + '. Das Geld geht direkt an den Eigentümer.', hoeO: 'Die Bankverbindung erhalten Sie direkt nach der Buchung. Bitte überweisen Sie innerhalb von 3 Tagen.',
    dicht: 'Online-Buchung ist noch nicht möglich', dichtP: 'Der Eigentümer hat die Online-Buchung noch nicht aktiviert.', naarHuis: 'Zurück zum Haus',
    fout: { bezet: 'Dieser Zeitraum wurde gerade gebucht. Bitte wählen Sie einen anderen.', prijs: 'Für diesen Zeitraum gibt es keinen Preis. Bitte wählen Sie einen anderen.', nachten: d => 'Hier gilt ein Mindestaufenthalt von ' + d.min + ' Nächten.', wisseldag: 'An- und Abreise sind nur am festen Wechseltag möglich.', gasten: 'Diese Gästezahl passt nicht in diese Unterkunft.', datum: 'Diese Daten sind nicht buchbar.', code: 'Dieser Rabattcode gilt nicht für Ihren Aufenthalt.', prijs_gewijzigd: 'Der Preis hat sich inzwischen geändert. Bitte prüfen Sie den neuen Gesamtpreis und klicken Sie noch einmal.', te_vaak: 'Zu viele Versuche. Bitte versuchen Sie es in einer Stunde erneut.', dicht: 'Die Online-Buchung ist gerade ausgeschaltet. Bitte versuchen Sie es später erneut.', betaaldienst: 'Die Zahlungsseite ist gerade nicht erreichbar. Es wurde nichts gebucht oder bezahlt. Bitte versuchen Sie es gleich noch einmal.', storing: 'Etwas ist schiefgegangen. Es wurde nichts bezahlt. Bitte versuchen Sie es gleich noch einmal.' },
    r: { verblijf: 'Nächte', week: 'Wochenrabatt', maand: 'Monatsrabatt', code: 'Rabattcode', schoonmaak: 'Endreinigung', toeristenbelasting: 'Kurtaxe' }, met: { ideal: 'iDEAL', card: 'Kreditkarte', bancontact: 'Bancontact' }, of: ' oder ',
    st: { laad: 'Ihre Buchung wird geladen…', weg: 'Diese Buchung gibt es nicht', wegP: 'Bitte prüfen Sie, ob Sie den vollständigen Link aus der E-Mail verwendet haben.', bevestigd: 'Ihre Buchung ist bestätigt', gereserveerd: 'Ihr Zeitraum ist reserviert', wacht: 'Ihre Buchung ist noch nicht bezahlt', bezig: 'Ihre Zahlung wird verarbeitet', verlopen: 'Die Zahlungsfrist ist abgelaufen', geannuleerd: 'Diese Buchung wurde storniert', conflict: 'Dieser Zeitraum war gerade belegt',
      bevestigdP: 'Sie erhalten eine E-Mail mit allen Angaben.', gereserveerdP: 'Bitte überweisen Sie den Betrag unten innerhalb von 3 Tagen. Danach erhalten Sie die Bestätigung.', wachtP: 'Wir halten den Zeitraum kurz für Sie frei. Schließen Sie die Zahlung ab, um die Buchung zu bestätigen.', bezigP: 'Das dauert meist weniger als eine Minute.', verlopenP: 'Der Zeitraum wurde wieder freigegeben. Ist er noch frei, können Sie weiterhin bezahlen.', geannuleerdP: 'Fragen? Wenden Sie sich an den Eigentümer.', conflictP: 'Ihre Zahlung kam an, nachdem der Zeitraum freigegeben war. Der Eigentümer meldet sich wegen eines anderen Zeitraums oder der Rückzahlung.' },
    nr: 'Buchungsnummer', aan: 'Anreise', ver: 'Abreise', betaald: 'Bezahlt', open: 'Noch zu zahlen', rek: 'IBAN', tnv: 'Kontoinhaber', ovv: 'Verwendungszweck', bedrag: 'Betrag', betaalNu: b => b + ' bezahlen', aInfo: 'Für Ihre Anreise', aStraks: 'Kurz vor der Anreise finden Sie hier die Adresse und alle Informationen zum Schlüssel. Wir senden sie Ihnen auch per E-Mail.', contact: 'Kontakt zum Eigentümer',
  },
};
const foutTekst = (T, e) => { const f = T.fout[e.message] || T.fout.storing; return typeof f === 'function' ? f(e.d || {}) : f; };
const klein = { fontSize: 16, color: 'var(--text-2)' };
const Rij = ({ l, v, sterk }) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: sterk ? 19 : 17, fontWeight: sterk ? 700 : 400 }}><span style={{ color: sterk ? 'var(--text-1)' : 'var(--text-2)' }}>{l}</span><span style={{ textAlign: 'right', overflowWrap: 'anywhere' }}>{v}</span></div>;
const Punt = ({ icon, children }) => <span style={{ display: 'flex', gap: 10, fontSize: 17 }}><Icon name={icon} />{children}</span>;
function Regels({ T, regels, totaal }) {
  return <>{regels.map((r, i) => <Rij key={i} l={r.soort === 'verblijf' ? r.nachten + ' ' + T.r.verblijf : (T.r[r.soort] || r.soort) + (r.code ? ' ' + r.code : '') + (r.pct ? ' ' + r.pct + '%' : '')} v={eur(r.bedrag)} />)}
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}><Rij sterk l={T.totaal} v={eur(totaal)} /></div></>;
}
function Balk({ m, terug, label, T }) {
  return <><div style={{ borderBottom: '1px solid var(--border)' }}><Container m={m} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 64 }}>
    <button onClick={terug} style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, background: 'none', border: 0, padding: 0, color: 'var(--text-1)', cursor: 'pointer', fontSize: 16, fontWeight: 600 }}><Icon name="chevron-left" />{label}</button>
    <span style={{ display: 'flex', alignItems: 'center', gap: 6, ...klein }}><Icon name="lock" size={16} />{T.veilig}</span>
  </Container></div>
  {window.VH_BOEK && window.VH_BOEK.test && <div style={{ background: 'var(--accent-soft)', color: 'var(--text-1)', textAlign: 'center', padding: '10px 20px', fontSize: 16, fontWeight: 600 }}>{T.test}</div>}</>;
}

function BoekLive({ m, n, house, onNav, unit, setUnit }) {
  const lg = lang(), T = TX[lg], B = window.VH_BOEK || {}, L = window.VH_I18N.T(lg);
  const units = window.VH_DATA.units, U = units[unit] || units[Object.keys(units)[0]];
  // Verhuurbare eenheden komen uit het scherm Kanalen. Noemt de site ze niet, dan kiest de gast ze hier.
  const BU = B.units || [], zoek = t => BU.find(x => x.title.trim().toLowerCase() === String(t).trim().toLowerCase());
  const [eigen, setEigen] = React.useState(BU[0] && BU[0].title);
  const los = BU.length > 1 && !zoek(unit), bu = BU.length === 1 ? BU[0] : zoek(los ? eigen : unit);
  if (los) window.VH_UNIT = eigen;
  const K = window.VHKal.use(), max = (bu && bu.max) || U.max || 2;
  const keuze = los ? BU.map(x => x.title) : house.units && house.units.length > 1 ? house.units : null, gekozen = los ? eigen : unit;
  const [step, setStep] = React.useState(0);
  const [adults, setAdults] = React.useState(Math.min(2, max));
  const [kids, setKids] = React.useState(0);
  const [code, setCode] = React.useState('');
  const [codeIn, setCodeIn] = React.useState('');
  const [codeFout, setCodeFout] = React.useState('');
  const [g, setG] = React.useState({ voornaam: '', achternaam: '', email: '', telefoon: '', land: T.landen[0], aankomsttijd: '', bericht: '', website: '' });
  const [mist, setMist] = React.useState([]);
  const [o, setO] = React.useState(null);
  const [fout, setFout] = React.useState('');
  const [bezig, setBezig] = React.useState(false);
  const van = K.iso(K.start), tot = K.iso(K.end), klaar = K.klaar && !K.bezet;
  React.useEffect(() => { if (adults + kids > max) { setAdults(Math.min(adults, max)); setKids(Math.max(0, max - Math.min(adults, max))); } }, [max]);
  const invoer = { slug: window.VH_SLUG, unit_id: bu ? bu.id : null, unit_naam: keuze ? gekozen : null, arrival: van, departure: tot, adults, children: kids, code: code || null };
  // Prijs opnieuw vragen zodra er iets verandert; een laat antwoord op een oude vraag telt niet.
  React.useEffect(() => {
    if (!B.open) return;
    setO(null); if (!klaar) return;
    let actueel = true;
    setFout('');
    const t = setTimeout(() => vraag({ actie: 'prijs', ...invoer }).then(d => { if (actueel) setO(d); }, e => {
      if (!actueel) return;
      if (e.message === 'code') { setCode(''); setCodeFout(foutTekst(T, e)); } else setFout(foutTekst(T, e));
    }), 250);
    return () => { actueel = false; clearTimeout(t); };
  }, [van, tot, klaar, adults, kids, code, gekozen]);
  const veld = k => ({ value: g[k], onChange: e => { const v = e.target.value; setG(x => ({ ...x, [k]: v })); setMist(x => x.filter(y => y !== k)); }, error: mist.includes(k) ? T.foutV[k] : undefined });
  const naarBoven = () => window.scrollTo(0, 0);

  if (!B.open) return <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}><Balk m={m} T={T} label={house.name} terug={() => onNav('home')} />
    <Container m={m} style={{ padding: m ? '32px 20px' : '64px 24px' }}><Card style={{ maxWidth: 600 }}><h1 style={{ fontSize: 28 }}>{T.dicht}</h1><p style={{ fontSize: 17 }}>{T.dichtP}</p>
      <div><Button onClick={() => onNav('home')}>{T.naarHuis}</Button></div></Card></Container></div>;

  async function boek() {
    setBezig(true); setFout('');
    try {
      const { website, ...gast } = g;
      const d = await vraag({ actie: 'boek', ...invoer, totaal: o.totaal, gast: { ...gast, aankomsttijd: gast.aankomsttijd === T.tijden[0] ? '' : gast.aankomsttijd }, website, lang: lg });
      if (d.checkoutUrl) { location.href = d.checkoutUrl; return; } // knop blijft uit tot de betaalpagina er is
      if (d.token) location.hash = 'boeking=' + d.token;
    } catch (e) {
      if (e.message === 'gegevens') { setMist(e.d.velden); setStep(1); } else setFout(foutTekst(T, e));
      if (e.message === 'prijs_gewijzigd') setO(e.d.offerte);
    }
    setBezig(false);
  }
  function verder() {
    if (step === 0) { if (!o) { if (!fout) setFout(K.bezet ? T.fout.bezet : K.klaar ? T.reken : K.wacht ? T.kiesV : T.kiesD); return; } setFout(''); setStep(1); naarBoven(); return; }
    if (step === 1) {
      const x = [!g.voornaam.trim() && 'voornaam', !g.achternaam.trim() && 'achternaam', !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(g.email.trim()) && 'email', (g.telefoon.match(/\d/g) || []).length < 8 && 'telefoon'].filter(Boolean);
      setMist(x); if (!x.length) { setStep(2); naarBoven(); } return;
    }
    boek();
  }
  const wacht = K.bezet ? T.fout.bezet : K.wacht ? T.kiesV : T.kiesD;
  const samen = [K.klaar ? K.tekst(lg) : '', adults + kids + ' ' + T.gasten, keuze ? window.vhName(gekozen) : ''].filter(Boolean).join(' · ');
  const cta = step === 0 ? T.naarG : step === 1 ? T.naarC : bezig ? T.bezig : B.betaalwijze === 'overboeking' ? T.boekO : T.betaal(eur(o ? o.aanbetaling : 0));
  const met = (B.methoden || ['card']).map(x => T.met[x]).filter(Boolean).sort((a, b) => (b === 'iDEAL') - (a === 'iDEAL')).join(', ').replace(/, ([^,]*)$/, T.of + '$1');
  let body;
  if (step === 0) body = <>
    {keuze && <Card><FormField as="select" required label={T.wat} options={keuze} value={gekozen} onChange={e => (los ? setEigen : setUnit)(e.target.value)} /></Card>}
    <Card><h2 style={{ fontSize: 26 }}>{T.wanneer}</h2><CalendarMonth weekdays={L.wd} {...K.maand(0, lg)} /><span style={klein}>{window.vhRegel ? window.vhRegel(lg, van) : ''}</span></Card>
    <Card><h2 style={{ fontSize: 26 }}>{T.hoeveel}</h2><div><Counter label={T.vol} sub={T.volS} value={adults} set={v => setAdults(Math.max(1, Math.min(v, max - kids)))} min={1} /><Counter label={T.kin} sub={T.kinS} value={kids} set={v => setKids(Math.max(0, Math.min(v, max - adults)))} /></div><span style={klein}>{T.max(max)}</span></Card></>;
  if (step === 1) body = <Card><h2 style={{ fontSize: 26 }}>{T.geg}</h2>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: 16 }}>
      <FormField label={T.vn} required autoComplete="given-name" {...veld('voornaam')} /><FormField label={T.an} required autoComplete="family-name" {...veld('achternaam')} />
      <FormField label={T.em} type="email" required autoComplete="email" hint={T.emH} {...veld('email')} /><FormField label={T.tel} type="tel" required autoComplete="tel" hint={T.telH} {...veld('telefoon')} />
      <FormField label={T.land} as="select" required options={T.landen} {...veld('land')} /><FormField label={T.tijd} as="select" optionalLabel={T.opt} options={T.tijden} {...veld('aankomsttijd')} />
      <FormField label={T.ber} as="textarea" optionalLabel={T.opt} maxLength={1500} style={{ gridColumn: '1 / -1' }} {...veld('bericht')} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={g.website} onChange={e => setG({ ...g, website: e.target.value })} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
    </div>{window.VHPrivacyKort && <window.VHPrivacyKort lang={lg} />}</Card>;
  if (step === 2) body = <>
    <Card><h2 style={{ fontSize: 26 }}>{T.klopt}</h2>
      <Punt icon="calendar">{samen}</Punt>
      <Punt icon="users">{g.voornaam} {g.achternaam}, {g.email}</Punt>
      <Punt icon="key-round">{T.aankomst(B.inchecken, B.uitchecken)}</Punt>
      <Punt icon="shield-check">{B.annuleren_dagen == null ? T.geenAnnul : T.annul(B.annuleren_dagen)}</Punt>
      {Number(B.borg) > 0 && <Punt icon="lock">{T.borg(eur(B.borg))}</Punt>}
    </Card>
    {o && <Card><Rij sterk l={T.nu} v={eur(o.aanbetaling)} />{o.rest_voor && <Rij l={T.later(dag(o.rest_voor))} v={eur(o.totaal - o.aanbetaling)} />}
      <span style={klein}>{B.betaalwijze === 'overboeking' ? T.hoeO : T.hoeS(met)}</span></Card>}</>;
  const prijs = <Card style={{ gap: 12 }}><strong style={{ fontSize: 19 }}>{house.name}</strong><span style={klein}>{samen}</span>
    {o ? <Regels T={T} regels={o.regels} totaal={o.totaal} /> : <span style={klein}>{klaar ? (fout ? '' : T.reken) : wacht}</span>}
    {o && window.vhS('codes', []).length > 0 && <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
      <FormField label={T.kc} optionalLabel={T.opt} value={codeIn} onChange={e => { setCodeIn(e.target.value); setCodeFout(''); }} error={codeFout || undefined} style={{ flex: '1 1 120px', minWidth: 0 }} />
      <Button variant="secondary" onClick={() => { setCodeFout(''); setCode(codeIn.trim()); }}>{T.toep}</Button></div>}
  </Card>;
  return <div style={{ minHeight: '100%', background: 'var(--surface-page)', paddingBottom: m ? 24 : 80 }}>
    <Balk m={m} T={T} label={step ? T.terug : house.name} terug={() => { if (bezig) return; setFout(''); if (step) { setStep(step - 1); naarBoven(); } else onNav('home'); }} />
    <Container m={m} style={{ paddingTop: m ? 20 : 40 }}>
      <div style={{ marginBottom: m ? 20 : 40 }}><Stepper steps={T.steps} current={step} compact={m} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: m ? 'minmax(0,1fr)' : n ? 'minmax(0,1fr) 320px' : 'minmax(0,1fr) 380px', gap: m ? 20 : 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>{body}
          {!m && fout && <ErrorMessage title={fout} />}
          {!m && <div><Button size="lg" disabled={bezig || (step === 2 && !o)} onClick={verder} iconRight={step < 2 ? 'arrow-right' : 'lock'}>{cta}</Button></div>}
        </div>
        <div style={m ? null : { position: 'sticky', top: 24 }}>{prijs}</div>
      </div>
    </Container>
    {m && <div style={{ position: 'sticky', bottom: 0, zIndex: 5, marginTop: 24, background: 'var(--surface-card)', borderTop: '1px solid var(--border)', padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {fout ? <span role="alert" style={{ fontSize: 16, fontWeight: 600, color: 'var(--danger)' }}>{fout}</span> : step < 2 && <span style={klein}>{o ? <>{T.totaal}: <strong style={{ color: 'var(--text-1)' }}>{eur(o.totaal)}</strong></> : klaar ? T.reken : wacht}</span>}
      <Button full disabled={bezig || (step === 2 && !o)} onClick={verder}>{cta}</Button>
    </div>}
  </div>;
}

// Pagina van één boeking: na het betalen, en via de link in de mails (ook voor de restbetaling).
function Boekstatus({ m, house, onNav }) {
  const T = TX[lang()], S = T.st, token = (/^#boeking=([0-9a-f]{40})$/.exec(location.hash) || [])[1];
  const [d, setD] = React.useState(null);
  const [fout, setFout] = React.useState('');
  const [bezig, setBezig] = React.useState(false);
  React.useEffect(() => {
    let aan = true, keer = 0, t;
    const haal = () => vraag({ actie: 'status', token }).then(x => {
      if (!aan) return; setD(x); setFout('');
      // Net betaald? Dan komt de bevestiging meestal binnen enkele seconden.
      if ((x.stand === 'wacht' || x.pending) && ++keer < 15) t = setTimeout(haal, 4000);
    }, e => { if (!aan) return; if (e.message === 'onbekend') setD({ stand: 'weg' }); else setFout(foutTekst(T, e)); });
    setD(null); haal();
    return () => { aan = false; clearTimeout(t); };
  }, [token]);
  async function betaal() {
    setBezig(true); setFout('');
    try { location.href = (await vraag({ actie: 'betaal', token })).checkoutUrl; } catch (e) { setFout(foutTekst(T, e)); setBezig(false); }
  }
  let body;
  if (!d) body = <Card><span style={{ fontSize: 17 }}>{fout || S.laad}</span></Card>;
  else if (d.stand === 'weg') body = <Card><h1 style={{ fontSize: 28 }}>{S.weg}</h1><p style={{ fontSize: 17 }}>{S.wegP}</p></Card>;
  else {
    const stand = d.pending ? 'bezig' : d.stand, goed = stand === 'bevestigd' || stand === 'gereserveerd', over = d.betaalwijze === 'overboeking';
    const kan = !over && d.nu.bedrag > 0 && ['wacht', 'bevestigd'].includes(stand), v = d.voorwaarden || {};
    body = <>
      <ErrorMessage variant={goed ? 'success' : 'info'} title={S[stand]}>{S[stand + 'P']}</ErrorMessage>
      {d.iban && <Card><h2 style={{ fontSize: 22 }}>{T.nu}</h2><Rij l={T.bedrag} v={<b>{eur(d.nu.bedrag)}</b>} /><Rij l={T.rek} v={<b>{d.iban}</b>} /><Rij l={T.tnv} v={d.iban_naam} /><Rij l={T.ovv} v={<b>{d.nummer}</b>} /></Card>}
      {(kan || stand === 'verlopen') && <Card>{kan && <Rij sterk l={T.open} v={eur(d.nu.bedrag)} />}{kan && d.nu.soort === 'rest' && d.rest_voor && <span style={klein}>{T.later(dag(d.rest_voor))}</span>}
        <div><Button size="lg" full={m} iconRight="lock" disabled={bezig} onClick={betaal}>{bezig ? T.bezig : T.betaalNu(eur(kan ? d.nu.bedrag : d.aanbetaling))}</Button></div></Card>}
      {fout && <ErrorMessage title={fout} />}
      {goed && <Card><h2 style={{ fontSize: 22 }}>{T.aInfo}</h2>{d.aankomst ? <><strong style={{ fontSize: 17, whiteSpace: 'pre-line' }}>{d.aankomst.adres}</strong><p style={{ fontSize: 17, whiteSpace: 'pre-line' }}>{d.aankomst.tekst}</p></> : <p style={{ fontSize: 17 }}>{T.aStraks}</p>}</Card>}
      <Card style={{ gap: 12 }}><h2 style={{ fontSize: 22 }}>{d.huis}{d.unit ? ', ' + d.unit : ''}</h2>
        <Rij l={T.nr} v={d.nummer} /><Rij l={T.aan} v={dag(d.arrival) + (v.inchecken ? ', ' + v.inchecken : '')} /><Rij l={T.ver} v={dag(d.departure) + (v.uitchecken ? ', ' + v.uitchecken : '')} /><Rij l={T.vol} v={d.adults} />{d.children > 0 && <Rij l={T.kin} v={d.children} />}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}><Regels T={T} regels={d.regels} totaal={d.totaal} /></div>
        {d.betaald > 0 && <Rij l={T.betaald} v={eur(d.betaald)} />}
        {goed && d.betaald > 0 && d.nu.bedrag > 0 && <Rij l={T.open + (d.rest_voor ? ', ' + T.later(dag(d.rest_voor)).toLowerCase() : '')} v={eur(d.nu.bedrag)} />}
        {v.annuleren_dagen != null && goed && <span style={klein}>{T.annul(v.annuleren_dagen)}</span>}
      </Card>
      {(d.contact.email || d.contact.telefoon) && <Card style={{ gap: 8 }}><h2 style={{ fontSize: 22 }}>{T.contact}</h2>
        {d.contact.email && <a href={'mailto:' + d.contact.email} style={{ fontSize: 17, color: 'var(--accent-text)' }}>{d.contact.email}</a>}{d.contact.telefoon && <a href={'tel:' + d.contact.telefoon.replace(/[^\d+]/g, '')} style={{ fontSize: 17, color: 'var(--accent-text)' }}>{d.contact.telefoon}</a>}</Card>}
    </>;
  }
  return <div style={{ minHeight: '100vh', background: 'var(--surface-page)', paddingBottom: 80 }}><Balk m={m} T={T} label={house.name} terug={() => onNav('home')} />
    <Container m={m} style={{ paddingTop: m ? 20 : 40 }}><div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>{body}</div></Container></div>;
}
window.VHBoekLive = BoekLive;
window.VHBoekstatus = Boekstatus;
})();
