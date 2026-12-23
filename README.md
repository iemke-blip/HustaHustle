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
| Betalingen | Mollie voor het Huusta-abonnement. Gasten betalen rechtstreeks aan de eigenaar: per overboeking, of online via een betaaldienst (edge function `boeken`, voorbereid voor Stripe Connect) |
| Zoek-API leadgenerator | Serper (Google-resultaten), SerpAPI als reserve |
| Systeemmail | Resend |
| Mailreeks | Google Workspace-mailbox op apart maildomein |
| Boekhouding | Moneybird |

## Mappen

- `supabase/migrations/`: databaseschema, in volgorde uitgevoerd.

## Geheimen

API-sleutels (Supabase, Serper, Mollie, Resend) komen nooit in de repo. Zet ze in de omgevingsvariabelen; zie `.env.example`.

## CRM-app (`apps/crm`)

React + Vite, praat rechtstreeks met Supabase (Row Level Security regelt wie wat ziet).

```bash
cd apps/crm
npm install
npm run dev     # lokaal
npm run build   # statische bestanden in dist/, te hosten op Cloudflare Pages
```

Nieuwe medewerker toevoegen: gebruiker aanmaken in Supabase (Authentication, Add user) en daarna een rij in `profiles` met `full_name` en `role` (`beheerder`, `verkoper` of `support`). Zonder profiel ziet een ingelogde gebruiker niets.

## Hosting

Alles draait op één Cloudflare-worker (`hustahustle`, zie `wrangler.jsonc` en `worker/index.js`). Cloudflare bouwt automatisch bij elke push naar main (`scripts/build-cloudflare.sh`).

| Adres | Wat | Bron |
|---|---|---|
| crm.huusta.com | CRM | `apps/crm` |
| mijn.huusta.com | beheeromgeving voor eigenaren | `apps/beheer` |
| huusta.com | landingspagina, voorbeeldhuizen (`/voorbeeld/<id>/`) | `apps/site` |
| huusta.com/p/#token | voorbeeldsite per eigenaar | `apps/voorbeeld` |
| huusta.com/proefsite/ | eigenaar maakt zelf een gratis proefsite (edge function `proefsite`) | `apps/site/proefsite` |
| www.huusta.com | stuurt door naar huusta.com | |
| <elk adres>/api/klimaat | klimaatoverzicht per maand voor de gastenwebsites (Open-Meteo-archief, 30 dagen gecachet) | `worker/klimaat.js` |

De site wordt gemaakt in de projectmap `/mnt/project-files/hustahustle-site/`. Haal wijzigingen op met `scripts/sync-site.sh`, commit en push.

## Beheeromgeving eigenaren (`apps/beheer`, mijn.huusta.com)

React + Vite, zelfde opzet als het CRM. Eigenaren beheren hier teksten, foto's, faciliteiten, omgeving (weer, webcam, tips, agenda), prijzen (seizoenen, drukke periodes, kortingen, Booking-referenties) en promotie. Alles komt in `houses.content`, waar de site uit leest.

- Inloggen: in het CRM bij een lead op "Maak uitnodigingslink" klikken (edge function `eigenaar-account`). De eigenaar kiest met die link zelf een wachtwoord; zijn account krijgt rol `klant` en hangt aan `owners.customer_user_id`. Wachtwoord vergeten = nieuwe link maken.
- Meekijken als medewerker: `https://mijn.huusta.com/#/?eigenaar=<owner-id>` (knop in het CRM).
- AI-hulp: edge function `eigenaar-ai` (secret `ANTHROPIC_API_KEY`), max 40 opdrachten per eigenaar per dag, gebruik in `ai_usage`.
- Rechten: migratie `20261202001000_beheer_eigenaren.sql` (eigenaar mag alleen inhoudsvelden van het eigen huis wijzigen).

## Channex-koppeling (Airbnb, Booking.com)

Huusta heeft één Channex-account (API). Elk huis is daar een property; elke verhuurbare eenheid (`house_units`: appartement, combinatie of hele huis) een room type met één rate plan. Eenheden die een fysiek deel (`parts`) delen, gaan samen dicht: is "boven klein" geboekt, dan sluiten "boven samen" en "hele huis" ook.

- Edge function `supabase/functions/channex` (deploy met `--no-verify-jwt`). Acties vanuit mijn.huusta.com (scherm Kanalen en boekingen): `koppel`, `sync`, `kanalen` (Channex-iframe waarin de eigenaar zijn eigen Airbnb/Booking-account koppelt), `ophalen`, `status`.
- Prijzen: dezelfde regels als op het scherm Prijzen (`prijs.js` staat in `apps/beheer/src/` en in de functie en moet gelijk blijven), maal `price_pct` van de eenheid. 500 dagen vooruit.
- Boekingen: Channex stuurt een globale webhook naar de functie (header `x-huusta-secret`, afgeleid van de API-sleutel); de functie haalt de revisie op, slaat hem op in `bookings`, bevestigt (ack) en stuurt de beschikbaarheid opnieuw. Blokkades van de eigenaar staan ook in `bookings` (source `blokkade`).
- Gasteninbox (scherm Inbox gasten, `berichten.ts`): berichten en reviews van Airbnb, Booking.com en Expedia via de Channex-app Messaging & Reviews ($0,50 per eenheid per maand; `koppel` zet hem aan). Tabellen `gast_gesprekken`, `gast_berichten`, `platform_reviews`. Webhook-events `message`, `inquiry`, `message_failed`, `review`, `updated_review`; acties `inbox`, `gesprek`, `stuur`, `review_antwoord`. Bij een nieuw bericht of review krijgt de eigenaar een mail (Resend, `RESEND_API_KEY`). AI-antwoordvoorstel via `eigenaar-ai` tool `gastantwoord`. Tests: `deno test -A supabase/functions/channex/berichten.test.ts`.
- Wijzigingen direct naar Channex: triggers op `houses` (prijzen), `house_units` en `bookings` zetten het huis in `channex_wachtrij` en roepen via pg_net de actie `wachtrij` aan (pg_cron elke 5 min als vangnet). `sync` stuurt alleen dagen die afwijken van `channex_ari` (laatst verstuurde waarden), per soort in één API-aanroep; `koppel` en "Nu bijwerken" sturen alles (volledige sync). Intern geheim: Vault `huusta_intern` = secret `HUUSTA_INTERN_SECRET` (zet het deployscript).
- iCal (Basis-pakket, edge function `ical`): exportlink per eenheid (`/functions/v1/ical/<token>.ics?zonder=airbnb`), importagenda's in `ical_feeds`, elk kwartier opgehaald (pg_cron) als bookings met source `ical`. Tests: `deno test -A supabase/functions/ical/test.ts`.
- Elke nacht (`.github/workflows/channex-nacht.yml`): gemiste boekingen ophalen en prijzen opnieuw sturen.
- Secrets (GitHub, worden bij deploy naar Supabase gezet): `CHANNEX_API_KEY`, en `CHANNEX_BASE_URL` = `https://app.channex.io/api/v1` voor productie (leeg = staging).
- Testen: `deno test -A supabase/functions/channex/test.ts` (rekenregels); met `CHANNEX_API_KEY=...` erbij ook de hele keten tegen Channex staging.

## Klimaatoverzicht

De weermodule van de template toont naast het weerbericht een klimaatoverzicht per maand (temperatuur, zonnige dagen, kans op regen/sneeuw, neerslag, dagen met verse sneeuw). De worker rekent dat uit 10 jaar Open-Meteo-archiefdata voor de ligging van het huis (`VH_SITE.weather`). De gratis Open-Meteo-API is alleen voor niet-commercieel gebruik; zet voor productie de Cloudflare-secret `OPEN_METEO_API_KEY` (betaald abonnement), dan gaat de vraag naar de commerciële API.


## Gastenreviews

De gastenwebsite toont onder "Wat gasten zeggen" de reviews uit `houses.content.reviews` en per platform de totaalscore uit `houses.content.reviewScores` (met link naar de advertentie). De hoogste score (meeste reviews) staat ook als badge in de hero. Verborgen reviews tellen nergens mee. Onder de reviews staat automatisch waar ze vandaan komen en hoe de score berekend is (regels ACM: bron noemen, ook kritische reviews tonen).

- **Voorbeeldsites:** de sales-agent neemt reviews van de eigen site van de eigenaar mee (actie `reviews` van edge function `sales-agent`: schema.org-reviews vanzelf, gastenboektekst letterlijk). Totaalscore van Booking.com/Airbnb/Google mag mee, alleen met link naar de advertentie.
- **Niet toegestaan:** reviewteksten van Airbnb of Booking.com kopiëren of die platforms scrapen (voorwaarden platforms). De functie weigert dat.
- **Beheer:** eigenaar in mijn.huusta.com, scherm Reviews (toevoegen, verbergen met reden, platformscores). Het CRM toont per huis een samenvatting met een link naar dat scherm.
- **Vergelijker:** reviews tellen bij Vertrouwen +30. Komen ze na het meten bij, dan rekent `vergelijk.html` ze vanzelf mee (tenzij `vergelijker.reviewsMeegeteld` al `true` is).
- **Later:** reviews van Airbnb en Booking.com voor live klanten via de Channex Reviews-API (na de Channex-koppeling, eerst voorwaarden checken).
