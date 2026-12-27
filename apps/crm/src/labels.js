export const STATUSES = [
  ['gevonden', 'Gevonden'],
  ['benaderd', 'Benaderd'],
  ['preview_bekeken', 'Preview bekeken'],
  ['gesprek', 'Gesprek'],
  ['aanbod', 'Aanbod'],
  ['gekocht', 'Gekocht'],
  ['intake', 'Intake'],
  ['live', 'Live'],
  ['achterstand', 'Achterstand'],
  ['offline', 'Offline'],
  ['opgezegd', 'Opgezegd'],
  ['afgemeld', 'Afgemeld of nee'],
  ['geen_reactie', 'Geen reactie'],
]
export const statusLabel = (s) => (STATUSES.find(([k]) => k === s) || [s, s])[1]

export const SOURCES = [
  ['google', 'Google / eigen site'],
  ['marktplaats', 'Marktplaats'],
  ['verhuursite', 'Verhuursite'],
  ['facebook', 'Facebook'],
  ['social', 'Social-campagne'],
  ['quiz', 'Quiz'],
  ['proefsite', 'Proefsite (zelf gemaakt)'],
  ['partner', 'Partner'],
  ['doorverwijzing', 'Doorverwijzing klant'],
  ['website', 'Website (contactformulier)'],
  ['aanvraagpagina', 'Aanvraagpagina'],
  ['anders', 'Anders'],
]
export const sourceLabel = (s) => (SOURCES.find(([k]) => k === s) || [s, s])[1]

export const PLATFORMS = [
  ['marktplaats', 'Marktplaats'], ['airbnb', 'Airbnb'], ['booking', 'Booking.com'], ['vrbo', 'Vrbo'], ['gids', 'Gids of verhuursite'], ['anders', 'Anders'],
]
export const platformLabel = (p) => (PLATFORMS.find(([k]) => k === p) || [p, p])[1]

export const INTEREST = { geen: 'Geen', lauw: 'Lauw', warm: 'Warm', heet: 'Heet' }

export const EVENT_LABELS = {
  mail_verzonden: 'Mail verstuurd',
  status: 'Status gewijzigd',
  aangemaakt: 'Lead aangemaakt',
  notitie: 'Notitie',
  taak: 'Taak aangemaakt',
  taak_af: 'Taak afgerond',
  blokkade: 'Op blokkadelijst gezet',
  gewijzigd: 'Gegevens gewijzigd',
  preview_bekeken: 'Voorbeeldsite bekeken',
  aanvraag_website: 'Aanvraag via huusta.com',
  ontwerp_gestart: 'Ontwerpkeuze geopend op de voorbeeldsite',
  ontwerp_gekozen: 'Ontwerp gekozen op de voorbeeldsite',
  proefsite_gemaakt: 'Proefsite gemaakt op huusta.com',
  beheer_uitnodiging: 'Inloglink beheeromgeving gemaakt',
  beheer_account_actief: 'Eigenaar heeft een login voor de beheeromgeving',
  eigenaar_bewerkt: 'Eigenaar heeft de site bijgewerkt',
  onboarding_gestart: 'Onboarding gestart',
  onboarding_stap: 'Onboardingstap bijgewerkt',
  site_live: 'Site live gezet',
  site_status: 'Sitestatus gewijzigd',
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('nl-NL', { dateStyle: 'medium', timeStyle: 'short' }) : ''

// "Maak hem van jou" op de voorbeeldsite: leesbare antwoorden in de tijdlijn (vragen in template/kit/MaakEigen.jsx).
const ONTWERP = {
  boutique: 'Landgoed', zomerdal: 'Zonnig', raster: 'Strak', eigen: 'kleuren van ons',
  kanaal: { eigen: 'alleen eigen site', ook: 'ook via platforms' }, accounts: { meer: 'staat op meer platforms', een: 'staat op één platform', geen: 'nog geen platformaccount' },
  weken: { weinig: 'minder dan 5 weken verhuurd', tien: '5 tot 10 weken verhuurd', twintig: '10 tot 20 weken verhuurd', meer: 'meer dan 20 weken verhuurd', weetniet: 'weken verhuur onbekend' },
  prijs: { p75: 'rond € 75 per nacht', p100: 'rond € 100 per nacht', p150: 'rond € 150 per nacht', p200: 'rond € 200 per nacht', p300: '€ 300 of meer per nacht', weetniet: 'nachtprijs onbekend' },
  url: { ja: 'heeft webadres', nee: 'geen webadres', weetniet: 'weet webadres niet' }, inrichten: { zelf: 'richt zelf in', samen: 'wil samen inrichten' },
  wensen: { omgeving: 'weer en omgeving', reviews: 'reviews', map: 'welkomstmap', prijzen: 'prijzen naar platforms', inbox: 'gasteninbox', dynamisch: 'dynamische prijzen', promotie: 'promotie' },
}
// Hoe ver een eigenaar in het paneel kwam en wat er gewijzigd is (tabel ontwerp_trechter, rpc preview_ontwerp).
export function trechterTekst(s) {
  if (!s) return ''
  const vragen = ['kanaal', 'accounts', 'weken', 'prijs', 'url', 'inrichten', 'wensen'].filter((k) => s[k]).length
  const tot = s.advies ? 'het advies' : s.zie_vragen || vragen ? 'de vragen' : s.zie_foto || s.foto ? 'de foto' : s.zie_kleur || s.kleur ? 'de kleur' : 'de sfeer'
  const gewijzigd = ['sfeer', 'kleur', 'foto'].filter((k) => s[k]).map((k) => `${k} ${s[k]}x`)
  return [`Kwam tot ${tot}`, gewijzigd.length ? `Wijzigde ${gewijzigd.join(', ')}` : 'Wijzigde niets aan het ontwerp',
    vragen && `Beantwoordde ${vragen} ${vragen === 1 ? 'vraag' : 'vragen'}`, s.pakket && 'Bekeek ook het andere pakket', s.lijst && 'Opende de volledige lijst'].filter(Boolean).join('. ')
}
export function ontwerpTekst(d) {
  const a = d.antwoorden || {}
  return [
    d.akkoord ? `Vraagt offerte${d.pakket ? ` ${d.pakket}` : ''}` : 'Heeft een vraag', d.reactie && `"${d.reactie}"`, d.email,
    [ONTWERP[d.sfeer] || d.sfeer, ONTWERP[d.kleur] || d.kleur, `foto ${d.foto}`].join(', '),
    ['kanaal', 'accounts', 'weken', 'prijs', 'url', 'inrichten'].map((k) => a[k] && (ONTWERP[k][a[k]] || a[k])).filter(Boolean).join(', '),
    (a.wensen || []).length && `Wensen: ${a.wensen.map((w) => ONTWERP.wensen[w] || w).join(', ')}`,
  ].filter(Boolean).join('. ')
}
