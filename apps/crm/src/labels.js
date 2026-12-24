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
