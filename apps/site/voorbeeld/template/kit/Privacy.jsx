(() => {
// Privacypagina van elke gastenwebsite (footer, en rechtstreeks via /privacy of #privacy). Noemt alleen diensten die
// deze site ook echt gebruikt: kaart, weer en webcam verdwijnen uit de tekst als de site ze niet heeft.
const { VHContainer: Container } = window;
const TX = {
  nl: {
    t: 'Privacy', lead: 'Wat er met je gegevens gebeurt als je deze site bekijkt, een vraag stelt of boekt.',
    vb: 'Dit is een voorbeeldsite. Op de echte site staan hier de naam en contactgegevens van de eigenaar.',
    eig: 'de eigenaar van dit huis', via: 'via de contactgegevens onderaan deze pagina',
    b: d => [
      ['Wie is verantwoordelijk', [`${d.wie} ${d.meer ? 'verhuren' : 'verhuurt'} ${d.huis} en ${d.meer ? 'beslissen' : 'beslist'} wat er met je gegevens gebeurt. Je bereikt ${d.meer ? 'hen' : 'de eigenaar'} ${d.contact}.`,
        'De site wordt gemaakt en beheerd door Huusta (Bath Valley BV, Badlaan 42, 1399 GN Muiderberg). Huusta verwerkt je gegevens alleen in opdracht van de eigenaar.']],
      ['Als je de site bekijkt', ['We volgen je niet en plaatsen geen advertentiecookies. In je browser bewaren we alleen je taalkeuze en welke huizen je bewaart; dat blijft op je eigen apparaat.', d.extern]],
      ['Als je een vraag stelt of boekt', ['Dan bewaren we wat je invult: je naam, e-mailadres, telefoonnummer, land, reisdata, aantal gasten en je bericht. Die gegevens zijn nodig om je te antwoorden en de boeking uit te voeren.',
        'Je betaalt rechtstreeks aan de eigenaar, per overboeking of via een beveiligde betaaldienst. Bij Huusta komen je bank- of kaartgegevens niet terecht.',
        'In sommige landen moet de eigenaar gasten aanmelden bij de gemeente of politie. Dan vragen we ook de gegevens die daar wettelijk verplicht zijn.']],
      ['Wie je gegevens ziet', ['De eigenaar en Huusta. Verder alleen diensten die nodig zijn: de betaaldienst als je online betaalt, Resend voor de e-mails, Supabase voor de opslag (in Ierland), Cloudflare voor het tonen van de site en Channex om de agenda gelijk te houden met platforms als Airbnb en Booking.com. We verkopen je gegevens nooit.']],
      ['Hoe lang we ze bewaren', ['Boekingen en facturen zo lang als de belastingregels vragen, in Nederland zeven jaar. Een vraag zonder boeking verwijderen we uiterlijk een jaar na het laatste contact. Je adres voor de nieuwsbrief wissen we zodra je je afmeldt.']],
      ['Wat jij kunt vragen', ['Je mag je gegevens inzien, laten verbeteren of laten verwijderen, en je kunt bezwaar maken tegen het gebruik. Stuur de eigenaar een bericht, dan krijg je binnen een maand antwoord.',
        'Kom je er samen niet uit, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens of de toezichthouder in je eigen land.']]
    ],
    ext: a => a.length ? `Voor ${a.join(', ').replace(/, ([^,]*)$/, ' en $1')} haalt je browser gegevens op bij die dienst. Die ziet dan je IP-adres.` : '',
    kaart: 'de kaart (OpenStreetMap, en Google Maps pas als je daar zelf op klikt)', weer: 'het weer (Open-Meteo)', cam: b => `de webcam (${b})`,
    bij: 'Wat gebeurt er met mijn gegevens?', kort: 'We gebruiken je gegevens alleen om je boeking te regelen. Je betaalt rechtstreeks aan de eigenaar; Huusta ziet je bankgegevens niet. Je kunt je gegevens altijd laten inzien, verbeteren of verwijderen. De hele tekst staat op de privacypagina, onderaan de site.'
  },
  de: {
    t: 'Datenschutz', lead: 'Was mit Ihren Daten geschieht, wenn Sie diese Website ansehen, eine Frage stellen oder buchen.',
    vb: 'Dies ist eine Beispielseite. Auf der echten Website stehen hier Name und Kontaktdaten der Gastgeber.',
    eig: 'Der Eigentümer dieses Hauses', via: 'über die Kontaktdaten am Ende dieser Seite',
    b: d => [
      ['Wer verantwortlich ist', [`${d.wie} ${d.meer ? 'vermieten' : 'vermietet'} ${d.huis} und ${d.meer ? 'entscheiden' : 'entscheidet'}, was mit Ihren Daten geschieht. Kontakt: ${d.contact}.`,
        'Die Website wird von Huusta (Bath Valley BV, Badlaan 42, 1399 GN Muiderberg, Niederlande) erstellt und betrieben. Huusta verarbeitet Ihre Daten nur im Auftrag der Eigentümer.']],
      ['Wenn Sie die Website ansehen', ['Wir verfolgen Sie nicht und setzen keine Werbe-Cookies. In Ihrem Browser speichern wir nur Ihre Sprache und welche Häuser Sie sich merken; das bleibt auf Ihrem eigenen Gerät.', d.extern]],
      ['Wenn Sie eine Frage stellen oder buchen', ['Dann speichern wir, was Sie eingeben: Name, E-Mail-Adresse, Telefonnummer, Land, Reisedaten, Zahl der Gäste und Ihre Nachricht. Diese Daten brauchen wir, um Ihnen zu antworten und die Buchung durchzuführen.',
        'Sie zahlen direkt an die Eigentümer, per Überweisung oder über einen gesicherten Zahlungsdienst. Huusta erhält Ihre Bank- oder Kartendaten nicht.',
        'In manchen Ländern müssen Gäste bei der Gemeinde oder Polizei gemeldet werden. Dann fragen wir auch die dort gesetzlich vorgeschriebenen Angaben ab.']],
      ['Wer Ihre Daten sieht', ['Die Eigentümer und Huusta. Darüber hinaus nur notwendige Dienste: der Zahlungsdienst, wenn Sie online bezahlen, Resend für die E-Mails, Supabase für die Speicherung (in Irland), Cloudflare für die Auslieferung der Website und Channex, damit der Kalender mit Plattformen wie Airbnb und Booking.com übereinstimmt. Wir verkaufen Ihre Daten nie.']],
      ['Wie lange wir sie aufbewahren', ['Buchungen und Rechnungen so lange, wie es die Steuerregeln verlangen, in den Niederlanden sieben Jahre. Eine Anfrage ohne Buchung löschen wir spätestens ein Jahr nach dem letzten Kontakt. Ihre Adresse für den Newsletter löschen wir, sobald Sie sich abmelden.']],
      ['Ihre Rechte', ['Sie können Ihre Daten einsehen, berichtigen oder löschen lassen und der Nutzung widersprechen. Schreiben Sie den Eigentümern, Sie erhalten innerhalb eines Monats eine Antwort.',
        'Finden Sie gemeinsam keine Lösung, können Sie sich bei der niederländischen Datenschutzbehörde (Autoriteit Persoonsgegevens) oder der Aufsichtsbehörde in Ihrem Land beschweren.']]
    ],
    ext: a => a.length ? `Für ${a.join(', ').replace(/, ([^,]*)$/, ' und $1')} ruft Ihr Browser Daten bei diesem Dienst ab. Der Dienst sieht dabei Ihre IP-Adresse.` : '',
    kaart: 'die Karte (OpenStreetMap, und Google Maps erst, wenn Sie selbst darauf klicken)', weer: 'das Wetter (Open-Meteo)', cam: b => `die Webcam (${b})`,
    bij: 'Was geschieht mit meinen Daten?', kort: 'Wir nutzen Ihre Daten nur für Ihre Buchung. Sie zahlen direkt an die Eigentümer; Huusta sieht Ihre Bankdaten nicht. Sie können Ihre Daten jederzeit einsehen, berichtigen oder löschen lassen. Der ganze Text steht auf der Datenschutzseite, unten auf der Website.'
  },
  en: {
    t: 'Privacy', lead: 'What happens to your details when you view this site, ask a question or book.',
    vb: 'This is an example site. On the real site, the owner’s name and contact details appear here.',
    eig: 'The owner of this house', via: 'using the contact details at the bottom of this page',
    b: d => [
      ['Who is responsible', [`${d.wie} ${d.meer ? 'rent out' : 'rents out'} ${d.huis} and ${d.meer ? 'decide' : 'decides'} what happens to your details. You can reach them ${d.contact}.`,
        'The site is made and run by Huusta (Bath Valley BV, Badlaan 42, 1399 GN Muiderberg, the Netherlands). Huusta only handles your details on the owner’s instructions.']],
      ['When you view the site', ['We don’t track you and we don’t use advertising cookies. Your browser only stores your language and the houses you save; that stays on your own device.', d.extern]],
      ['When you ask a question or book', ['We keep what you fill in: your name, email address, phone number, country, travel dates, number of guests and your message. We need these to answer you and to carry out the booking.',
        'You pay the owner directly, by bank transfer or through a secure payment service. Huusta does not receive your bank or card details.',
        'In some countries the owner has to register guests with the local council or police. In that case we also ask for the details the law requires there.']],
      ['Who sees your details', ['The owner and Huusta. Beyond that only the services we need: the payment service if you pay online, Resend for email, Supabase for storage (in Ireland), Cloudflare to deliver the site and Channex to keep the calendar in step with platforms such as Airbnb and Booking.com. We never sell your details.']],
      ['How long we keep them', ['Bookings and invoices for as long as tax rules require, seven years in the Netherlands. A question without a booking is deleted within a year of our last contact. Your newsletter address is deleted as soon as you unsubscribe.']],
      ['What you can ask for', ['You can see, correct or delete your details, and you can object to how they are used. Send the owner a message and you will get an answer within a month.',
        'If you can’t work it out together, you can complain to the Dutch data protection authority (Autoriteit Persoonsgegevens) or the regulator in your own country.']]
    ],
    ext: a => a.length ? `For ${a.join(', ').replace(/, ([^,]*)$/, ' and $1')}, your browser fetches data from that service, which then sees your IP address.` : '',
    kaart: 'the map (OpenStreetMap, and Google Maps only once you click on it yourself)', weer: 'the weather (Open-Meteo)', cam: b => `the webcam (${b})`,
    bij: 'What happens to my details?', kort: 'We only use your details to arrange your booking. You pay the owner directly; Huusta never sees your bank details. You can always see, correct or delete your details. The full text is on the privacy page, linked at the bottom of the site.'
  }
};
function PrivacyScreen(p) {
  const { m, house, lang } = p, T = TX[lang] || TX.nl;
  const S = window.VH_SITE || {}, o = window.VH_DATA.owner || {}, naam = String(o.name || house.owner || '').trim();
  const contact = window.VH_I18N.T(lang).contact || '', echt = /@|\d{4}/.test(contact);
  const cam = window.vhWebcam && window.vhWebcam(lang), W = window.vhS('weather', null);
  const extern = T.ext([T.kaart, W && T.weer, cam && cam.src && T.cam(cam.bron || new URL(cam.src, location.href).hostname)].filter(Boolean));
  const wie = naam || T.eig, d = { wie: wie.charAt(0).toUpperCase() + wie.slice(1), huis: house.name, extern,
    meer: /,|&|\s(en|and|und|et|y|e)\s|^famil/i.test(naam), contact: echt ? (lang === 'nl' ? 'via ' : lang === 'en' ? 'at ' : '') + contact : T.via };
  return <div style={{ minHeight: '100%', background: 'var(--surface-page)', color: 'var(--text-1)' }}>
    <window.VHHeader {...p} />
    <main><Container m={m} style={{ paddingTop: m ? 36 : 72, paddingBottom: m ? 56 : 96 }}>
      <h1 style={{ fontSize: m ? 38 : 60 }}>{T.t}</h1>
      <p style={{ fontSize: m ? 18 : 21, lineHeight: 1.5, color: 'var(--text-2)', maxWidth: 640, marginTop: 14 }}>{T.lead}</p>
      {window.VH_MODE !== 'live' && <p style={{ marginTop: 20, padding: '14px 18px', background: 'var(--accent-soft)', maxWidth: 640, boxSizing: 'border-box', fontSize: 16, lineHeight: 1.5 }}>{T.vb}</p>}
      <div style={{ marginTop: m ? 32 : 56 }}>{T.b(d).map(([kop, al]) => <section key={kop} style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '280px minmax(0,640px)', gap: m ? 10 : 48, padding: m ? '24px 0' : '32px 0', borderTop: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: m ? 22 : 24, lineHeight: 1.25 }}>{kop}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{al.filter(Boolean).map((x, i) => <p key={i} style={{ fontSize: 17, lineHeight: 1.6 }}>{x}</p>)}</div>
      </section>)}</div>
    </Container></main>
    <window.VHFooter {...p} />
  </div>;
}
// Korte uitleg bij het invullen van je gegevens (boekscherm); klapt open zodat het formulier blijft staan.
function PrivacyKort({ lang }) {
  const T = TX[lang] || TX.nl;
  return <details style={{ fontSize: 16, lineHeight: 1.5 }}><summary style={{ cursor: 'pointer', minHeight: 32, color: 'var(--accent-text)', textDecoration: 'underline' }}>{T.bij}</summary><p style={{ marginTop: 6, color: 'var(--text-2)' }}>{T.kort}</p></details>;
}
Object.assign(window, { VHPrivacy: PrivacyScreen, VHPrivacyKort: PrivacyKort, vhPrivacyTitel: l => (TX[l] || TX.nl).t });
})();
