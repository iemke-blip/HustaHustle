# hustahustle

Eén codebase voor drie onderdelen:

1. **Leadgenerator**: Nederlandse eigenaren van een vakantiehuis in het buitenland vinden (zoek-API + handmatige import, bijv. Marktplaats-links).
2. **CRM**: statussen, tijdlijn per eigenaar, mailreeks A–D, previewlinks, afspraken, overeenkomsten, orders en facturen, met rollen en een volledige log.
3. **Klantsites en klant-backend**: de website van de eigenaar op een template, plus hun eigen beheeromgeving.

## Ontwerpdocumenten

- Verkoopaanpak: https://claude.ai/artifact/9qps3ufFemJUPGmXE7WsmR
- CRM-ontwerp (met besluiten): https://claude.ai/artifact/JxNA5CC7vBF9J39kYVQexM

## Techniek (voorstel)

| Onderdeel | Keuze |
| --- | --- |
| Database, logins, rollen | Supabase (Postgres + Auth + Row Level Security) |
| Kanaalbeheer Airbnb/Booking | Channex (API) |
| Betalingen | Mollie (abonnement maandfee, Connect voor gastbetalingen) |
| Zoek-API leadgenerator | Serper (Google-resultaten), SerpAPI als reserve |
| Systeemmail | Resend |
| Mailreeks | Google Workspace-mailbox op apart maildomein |
| Boekhouding | Moneybird |

## Mappen

- `supabase/migrations/`: databaseschema, in volgorde uitgevoerd.

## Geheimen

API-sleutels (Supabase, Serper, Mollie, Resend) komen nooit in de repo. Zet ze in de omgevingsvariabelen; zie `.env.example`.
