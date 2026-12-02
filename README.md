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
| huusta.com | landingspagina, voorbeeldhuizen (`/voorbeeld/<id>/`) | `apps/site` |
| huusta.com/p/#token | voorbeeldsite per eigenaar | `apps/voorbeeld` |
| www.huusta.com | stuurt door naar huusta.com | |

De site wordt gemaakt in de projectmap `/mnt/project-files/hustahustle-site/`. Haal wijzigingen op met `scripts/sync-site.sh`, commit en push.
