// Mails aan gasten (nl, en, de) en aan de eigenaar over boekingen op de eigen site.
// Pure tekst: index.ts verstuurt ze en legt vast dat ze verstuurd zijn (gast_mails, hooguit één keer per soort).
// deno-lint-ignore no-explicit-any
type Any = any;
export type Taal = "nl" | "en" | "de";
export const taal = (l: unknown): Taal => (l === "en" || l === "de" ? l : "nl");

const LOC = { nl: "nl-NL", en: "en-GB", de: "de-DE" };
export const bedrag = (n: number | string, l: Taal = "nl") => new Intl.NumberFormat(LOC[l], { style: "currency", currency: "EUR" }).format(Number(n)).replace(/\u00a0/g, " ");
export const datum = (iso: string, l: Taal = "nl") =>
  new Date(iso + "T12:00:00Z").toLocaleDateString(LOC[l], { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export type Gegevens = {
  huis: string; b: Any; unit: string | null; inst: Any; link: string;
  betaald: number; nu: number; eigenaar: string | null;
};

const REGEL: Record<string, Record<Taal, string>> = {
  verblijf: { nl: "Verblijf", en: "Stay", de: "Aufenthalt" },
  week: { nl: "Weekkorting", en: "Weekly discount", de: "Wochenrabatt" },
  maand: { nl: "Maandkorting", en: "Monthly discount", de: "Monatsrabatt" },
  code: { nl: "Kortingscode", en: "Discount code", de: "Rabattcode" },
  schoonmaak: { nl: "Eindschoonmaak", en: "Final cleaning", de: "Endreinigung" },
  toeristenbelasting: { nl: "Toeristenbelasting", en: "Tourist tax", de: "Kurtaxe" },
};

function overzicht(g: Gegevens, l: Taal) {
  const { b, inst } = g, v = b.voorwaarden ?? {};
  const T = {
    nl: { nr: "Boekingsnummer", aan: "Aankomst", ver: "Vertrek", va: "vanaf", voor: "vóór", gasten: "Gasten", vol: "volwassenen", kin: "kinderen", tot: "Totaal", bet: "Betaald", nog: "Nog te betalen", uit: "uiterlijk", wat: "Verblijf" },
    en: { nr: "Booking number", aan: "Arrival", ver: "Departure", va: "from", voor: "before", gasten: "Guests", vol: "adults", kin: "children", tot: "Total", bet: "Paid", nog: "Still to pay", uit: "by", wat: "Accommodation" },
    de: { nr: "Buchungsnummer", aan: "Anreise", ver: "Abreise", va: "ab", voor: "vor", gasten: "Gäste", vol: "Erwachsene", kin: "Kinder", tot: "Gesamt", bet: "Bezahlt", nog: "Noch zu zahlen", uit: "bis", wat: "Unterkunft" },
  }[l];
  const r = [
    `${T.nr}: ${b.nummer}`,
    g.unit ? `${T.wat}: ${g.unit}` : "",
    `${T.aan}: ${datum(b.arrival, l)}, ${T.va} ${v.inchecken ?? inst.inchecken}`,
    `${T.ver}: ${datum(b.departure, l)}, ${T.voor} ${v.uitchecken ?? inst.uitchecken}`,
    `${T.gasten}: ${b.adults} ${T.vol}${b.children ? `, ${b.children} ${T.kin}` : ""}`,
    "",
    ...(b.regels ?? []).map((x: Any) => `${REGEL[x.soort]?.[l] ?? x.soort}${x.code ? ` ${x.code}` : ""}${x.pct ? ` ${x.pct}%` : ""}: ${bedrag(x.bedrag, l)}`),
    `${T.tot}: ${bedrag(b.amount, l)}`,
  ];
  if (g.betaald > 0) r.push(`${T.bet}: ${bedrag(g.betaald, l)}`);
  const rest = Number(b.amount) - g.betaald;
  if (g.betaald > 0 && rest > 0.004) r.push(`${T.nog}: ${bedrag(rest, l)}${b.rest_voor ? `, ${T.uit} ${datum(b.rest_voor, l)}` : ""}`);
  return r.filter((x, i) => x !== "" || i === 5).join("\n");
}

function overmaken(g: Gegevens, som: number, l: Taal) {
  const i = g.inst;
  return {
    nl: `Maak ${bedrag(som, l)} over naar:\nRekening: ${i.iban}\nOp naam van: ${i.iban_naam}\nOnder vermelding van: ${g.b.nummer}`,
    en: `Please transfer ${bedrag(som, l)} to:\nIBAN: ${i.iban}\nAccount holder: ${i.iban_naam}\nReference: ${g.b.nummer}`,
    de: `Bitte überweisen Sie ${bedrag(som, l)} an:\nIBAN: ${i.iban}\nKontoinhaber: ${i.iban_naam}\nVerwendungszweck: ${g.b.nummer}`,
  }[l];
}

function annuleren(g: Gegevens, l: Taal) {
  const d = g.b.voorwaarden?.annuleren_dagen;
  if (d == null) return "";
  return {
    nl: `Je kunt gratis annuleren tot ${d} dagen voor aankomst. Stuur dan een antwoord op deze mail.`,
    en: `You can cancel free of charge until ${d} days before arrival. Simply reply to this email.`,
    de: `Sie können bis ${d} Tage vor der Anreise kostenlos stornieren. Antworten Sie dazu einfach auf diese E-Mail.`,
  }[l];
}
function borg(g: Gegevens, l: Taal) {
  const n = Number(g.b.voorwaarden?.borg);
  if (!(n > 0)) return "";
  return {
    nl: `Er geldt een borg van ${bedrag(n, l)}. Die zit niet in het totaal; de eigenaar spreekt met je af hoe je die betaalt en terugkrijgt.`,
    en: `A deposit of ${bedrag(n, l)} applies. It is not included in the total; the owner will arrange payment and refund with you.`,
    de: `Es gilt eine Kaution von ${bedrag(n, l)}. Sie ist nicht im Gesamtpreis enthalten; der Eigentümer bespricht Zahlung und Rückzahlung mit Ihnen.`,
  }[l];
}

const naam = (g: Gegevens) => String(g.b.guest_name ?? "").split(" ")[0];
const hoi = (g: Gegevens, l: Taal) => ({ nl: `Beste ${naam(g)},`, en: `Dear ${naam(g)},`, de: `Guten Tag ${g.b.guest_name ?? ""},` })[l];
const groet = (g: Gegevens, l: Taal) => ({ nl: "Hartelijke groet,", en: "Kind regards,", de: "Herzliche Grüße" })[l] + "\n" + (g.eigenaar ? g.eigenaar + "\n" : "") + g.huis;
const bekijk = (g: Gegevens, l: Taal) => ({ nl: "Je boeking bekijken", en: "View your booking", de: "Ihre Buchung ansehen" })[l] + ": " + g.link;

export type Soort = "reservering" | "bevestiging" | "aanbetaling_herinnering" | "rest_herinnering" | "rest_ontvangen" | "aankomst" | "annulering" | "conflict";

export function gastmail(soort: Soort, g: Gegevens, extra: { terug?: number } = {}): { onderwerp: string; tekst: string } {
  const l = taal(g.b.lang), h = g.huis, b = g.b;
  const m = (onderwerp: string, delen: string[]) => ({ onderwerp, tekst: [hoi(g, l), ...delen, groet(g, l)].filter(Boolean).join("\n\n") });
  if (soort === "reservering") return m(
    { nl: `Je reservering bij ${h}: maak de betaling over`, en: `Your reservation at ${h}: please transfer the payment`, de: `Ihre Reservierung: ${h}, bitte überweisen` }[l], [
      { nl: `Leuk dat je komt! We houden ${h} voor je vast. Je boeking is rond zodra de betaling binnen is.`, en: `We look forward to welcoming you! ${h} is reserved for you. Your booking is final once we have received your payment.`, de: `Wir freuen uns auf Sie! ${h} ist für Sie reserviert. Die Buchung ist verbindlich, sobald Ihre Zahlung eingegangen ist.` }[l],
      overmaken(g, g.nu, l),
      { nl: "Doe dit graag binnen 3 dagen.", en: "Please do so within 3 days.", de: "Bitte innerhalb von 3 Tagen." }[l],
      overzicht(g, l), annuleren(g, l), borg(g, l), bekijk(g, l)]);
  if (soort === "bevestiging") return m(
    { nl: `Je boeking bij ${h} is bevestigd`, en: `Your booking at ${h} is confirmed`, de: `Ihre Buchung ist bestätigt: ${h}` }[l], [
      { nl: "Je betaling is binnen en je boeking is bevestigd. Tot dan!", en: "We have received your payment and your booking is confirmed. See you then!", de: "Ihre Zahlung ist eingegangen und Ihre Buchung ist bestätigt. Bis bald!" }[l],
      overzicht(g, l),
      Number(b.amount) - g.betaald > 0.004
        ? { nl: "Voor de restbetaling krijg je op tijd een herinnering.", en: "We will send you a reminder in time for the remaining amount.", de: "Für die Restzahlung erhalten Sie rechtzeitig eine Erinnerung." }[l] : "",
      { nl: "Vlak voor aankomst krijg je het adres en alle informatie over de sleutel.", en: "Shortly before arrival we will send you the address and all key information.", de: "Kurz vor der Anreise erhalten Sie die Adresse und alle Informationen zur Schlüsselübergabe." }[l],
      annuleren(g, l), borg(g, l), bekijk(g, l)]);
  if (soort === "aanbetaling_herinnering") return m(
    { nl: `Herinnering: betaling voor je reservering bij ${h}`, en: `Reminder: payment for your reservation at ${h}`, de: `Erinnerung: Zahlung für Ihre Reservierung, ${h}` }[l], [
      { nl: "We hebben je betaling nog niet gezien. Heb je hem net gedaan, dan hoef je niets te doen.", en: "We have not received your payment yet. If you have just made it, there is nothing you need to do.", de: "Ihre Zahlung ist noch nicht eingegangen. Falls Sie gerade überwiesen haben, müssen Sie nichts tun." }[l],
      overmaken(g, g.nu, l), bekijk(g, l)]);
  if (soort === "rest_herinnering") return m(
    { nl: `Restbetaling voor je verblijf in ${h}`, en: `Remaining payment for your stay at ${h}`, de: `Restzahlung für Ihren Aufenthalt: ${h}` }[l], [
      { nl: `Je verblijf komt dichterbij. Er staat nog ${bedrag(g.nu, l)} open. Wil je dat uiterlijk ${datum(b.rest_voor, l)} betalen?`, en: `Your stay is getting closer. ${bedrag(g.nu, l)} is still open. Could you pay this by ${datum(b.rest_voor, l)}?`, de: `Ihr Aufenthalt rückt näher. Es sind noch ${bedrag(g.nu, l)} offen. Bitte zahlen Sie bis ${datum(b.rest_voor, l)}.` }[l],
      b.betaalwijze === "overboeking" ? overmaken(g, g.nu, l)
        : { nl: "Betalen doe je hier", en: "Pay here", de: "Hier bezahlen" }[l] + ": " + g.link,
      overzicht(g, l)]);
  if (soort === "rest_ontvangen") return m(
    { nl: `Alles betaald voor je verblijf in ${h}`, en: `Your stay at ${h} is fully paid`, de: `Ihr Aufenthalt ist vollständig bezahlt: ${h}` }[l], [
      { nl: "Je restbetaling is binnen. Er is nu alles betaald.", en: "We have received your remaining payment. Everything is paid now.", de: "Ihre Restzahlung ist eingegangen. Es ist nun alles bezahlt." }[l],
      overzicht(g, l), bekijk(g, l)]);
  if (soort === "aankomst") {
    const a = g.inst.aankomst ?? {}, tekst = String(a[l] || a.nl || a.en || a.de || "").trim();
    const contact = [g.inst.contact_telefoon, g.inst.contact_email].filter(Boolean).join(", ");
    return m({ nl: `Bijna zover: alles voor je aankomst bij ${h}`, en: `Almost time: everything for your arrival at ${h}`, de: `Bald ist es so weit: alles für Ihre Anreise, ${h}` }[l], [
      { nl: `Op ${datum(b.arrival, l)} ben je welkom vanaf ${b.voorwaarden?.inchecken ?? g.inst.inchecken}.`, en: `You are welcome on ${datum(b.arrival, l)} from ${b.voorwaarden?.inchecken ?? g.inst.inchecken}.`, de: `Am ${datum(b.arrival, l)} sind Sie ab ${b.voorwaarden?.inchecken ?? g.inst.inchecken} willkommen.` }[l],
      g.inst.adres ? { nl: "Adres", en: "Address", de: "Adresse" }[l] + ":\n" + g.inst.adres : "",
      tekst,
      contact ? { nl: "Vragen onderweg?", en: "Questions on the way?", de: "Fragen unterwegs?" }[l] + " " + contact : "",
      { nl: `Vertrek: ${datum(b.departure, l)}, vóór ${b.voorwaarden?.uitchecken ?? g.inst.uitchecken}.`, en: `Departure: ${datum(b.departure, l)}, before ${b.voorwaarden?.uitchecken ?? g.inst.uitchecken}.`, de: `Abreise: ${datum(b.departure, l)}, vor ${b.voorwaarden?.uitchecken ?? g.inst.uitchecken}.` }[l],
      { nl: "Goede reis!", en: "Have a good journey!", de: "Gute Reise!" }[l]]);
  }
  if (soort === "annulering") return m(
    { nl: `Je boeking bij ${h} is geannuleerd`, en: `Your booking at ${h} has been cancelled`, de: `Ihre Buchung wurde storniert: ${h}` }[l], [
      { nl: `Je boeking ${b.nummer} (${datum(b.arrival, l)} tot ${datum(b.departure, l)}) is geannuleerd.`, en: `Your booking ${b.nummer} (${datum(b.arrival, l)} to ${datum(b.departure, l)}) has been cancelled.`, de: `Ihre Buchung ${b.nummer} (${datum(b.arrival, l)} bis ${datum(b.departure, l)}) wurde storniert.` }[l],
      extra.terug ? { nl: `Je krijgt ${bedrag(extra.terug, l)} terug. Dat staat binnen enkele werkdagen op je rekening.`, en: `You will receive a refund of ${bedrag(extra.terug, l)} within a few working days.`, de: `Sie erhalten ${bedrag(extra.terug, l)} innerhalb weniger Werktage zurück.` }[l] : "",
      { nl: "Vragen? Antwoord op deze mail.", en: "Any questions? Just reply to this email.", de: "Fragen? Antworten Sie einfach auf diese E-Mail." }[l]]);
  return m( // conflict: betaald nadat de periode was vrijgegeven en door een ander geboekt
    { nl: `Over je betaling voor ${h}`, en: `About your payment for ${h}`, de: `Zu Ihrer Zahlung für ${h}` }[l], [
      { nl: `Je betaling van ${bedrag(g.betaald, l)} is binnen, maar kwam later dan de tijd die we de periode voor je konden vasthouden. Intussen is die periode door iemand anders geboekt. Je boeking gaat dus niet door. De eigenaar neemt contact met je op over een andere periode of het terugbetalen van je geld.`,
        en: `We received your payment of ${bedrag(g.betaald, l)}, but it arrived after the time we could hold the dates for you, and someone else has booked them in the meantime. Your booking is therefore not confirmed. The owner will contact you about other dates or a refund.`,
        de: `Ihre Zahlung über ${bedrag(g.betaald, l)} ist eingegangen, allerdings erst nach Ablauf der Reservierungszeit. Inzwischen hat jemand anderes den Zeitraum gebucht. Ihre Buchung kommt daher nicht zustande. Der Eigentümer meldet sich bei Ihnen wegen eines anderen Zeitraums oder der Rückzahlung.` }[l]]);
}

export type EigenaarSoort = "eigenaar_nieuw" | "eigenaar_rest" | "eigenaar_aanbetaling_open" | "eigenaar_rest_laat" | "eigenaar_aankomst_leeg" | "eigenaar_conflict" | "eigenaar_dubbel";
export function eigenaarmail(soort: EigenaarSoort, g: Gegevens): { onderwerp: string; tekst: string } {
  const b = g.b, wie = b.guest_name, periode = `${datum(b.arrival)} tot ${datum(b.departure)}`;
  const contact = `Gast: ${wie}\nE-mail: ${b.guest_email}${b.guest_phone ? `\nTelefoon: ${b.guest_phone}` : ""}`;
  const scherm = "Alles over deze boeking staat op https://mijn.huusta.com/#/betalen";
  const m = (onderwerp: string, delen: string[]) => ({ onderwerp, tekst: ["Hoi,", ...delen, "Groet,\nHuusta"].filter(Boolean).join("\n\n") });
  switch (soort) {
    case "eigenaar_nieuw": return m(`Nieuwe boeking via je eigen site: ${wie}, ${g.huis}`, [
      `${wie} heeft ${g.huis} geboekt van ${periode}. De data zijn meteen dichtgezet.`, overzicht(g, "nl"), contact,
      b.aankomsttijd ? `Verwachte aankomsttijd: ${b.aankomsttijd}` : "", b.notes ? `Bericht van de gast:\n"${b.notes}"` : "",
      b.betaalwijze === "overboeking" ? `De gast maakt ${bedrag(g.nu)} over met vermelding van ${b.nummer}. Zie je het geld op je rekening, klik dan in mijn.huusta.com op Ontvangen. De gast krijgt dan de bevestiging.` : "De gast heeft online betaald en de bevestiging gekregen.", scherm]);
    case "eigenaar_rest": return m(`Restbetaling binnen: ${wie}, ${g.huis}`, [`${wie} (${periode}) heeft alles betaald.`, scherm]);
    case "eigenaar_aanbetaling_open": return m(`Nog geen betaling van ${wie}, ${g.huis}`, [
      `${wie} boekte 5 dagen geleden ${g.huis} van ${periode}, maar de betaling van ${bedrag(g.nu)} staat nog open. We hebben de gast een herinnering gestuurd.`,
      "Staat het geld al op je rekening, klik dan op Ontvangen. Wil je de data weer vrijgeven, annuleer dan de boeking.", contact, scherm]);
    case "eigenaar_rest_laat": return m(`Restbetaling te laat: ${wie}, ${g.huis}`, [
      `${wie} (${periode}) had uiterlijk ${datum(b.rest_voor)} nog ${bedrag(g.nu)} moeten betalen. Neem even contact op.`, contact, scherm]);
    case "eigenaar_aankomst_leeg": return m(`Aankomstinformatie ontbreekt voor ${wie}, ${g.huis}`, [
      `${wie} komt op ${datum(b.arrival)}, maar je hebt nog geen adres en aankomstinformatie ingevuld. Daarom heeft de gast die nog niet gekregen.`,
      "Vul het in op https://mijn.huusta.com/#/betalen, dan sturen we het de volgende ochtend vanzelf."]);
    case "eigenaar_conflict": return m(`Let op: betaling voor bezette data, ${wie}, ${g.huis}`, [
      `${wie} betaalde ${bedrag(g.betaald)} voor ${periode}, maar te laat: die periode was intussen al door iemand anders geboekt. De boeking is niet doorgegaan.`,
      "Neem contact op met de gast. Terugbetalen kan in mijn.huusta.com.", contact, scherm]);
    case "eigenaar_dubbel": return m(`Te veel betaald: ${wie}, ${g.huis}`, [
      `${wie} heeft ${bedrag(g.betaald)} betaald, meer dan het totaal van ${bedrag(b.amount)}. Neem contact op met Huusta via hallo@huusta.com, dan betalen we het verschil samen terug.`, contact, scherm]);
  }
}

// ---- Opmaak ----
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const links = (s: string) => esc(s).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#3f3a80">${u}</a>`);
export function html(kop: string, tekst: string, l: Taal, voet: string) {
  const alineas = tekst.split(/\n\n+/).map((a) => `<p style="margin:0 0 16px">${a.split("\n").map(links).join("<br>")}</p>`).join("");
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff"><div style="max-width:580px;padding:24px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;color:#01292f">
<div style="font-size:20px;font-weight:700;padding-bottom:14px;margin-bottom:20px;border-bottom:1px solid #dfcdbd">${esc(kop)}</div>
${alineas}
<div style="font-size:12px;color:#6b746f;margin-top:24px;padding-top:12px;border-top:1px solid #dfcdbd">${esc(voet)}</div></div></body></html>`;
}
