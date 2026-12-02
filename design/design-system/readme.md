# Vakantiehuisplatform — Design System

Design system for **guest websites of holiday homes** (tweede-huis verhuur), sold by a platform with the working name *Vakantiehuisplatform* (brand name still open — shortlist: Second Key, Source, Well, Home, Shore, Blue). Owners pick one of **7 templates** (5 from the brief + Spinnaker + Longboard); every template uses the same blocks and screens, only the style differs, so an owner can switch template without re-entering content.

The choices are based on measured research (1 Dec 2026) of the best holiday-home sites: winners win on **trust and direct booking**, not decoration. Dutch owner sites score 39/100 on average and 31 of 34 show no review score.

## Sources
- `uploads/Designbriefing 5 templates vakantiehuis-websites.md` — the design brief (read in full; this is the ground truth).
- Wireframe v2: https://claude.ai/artifact/UWJPYCDjGBxtKescp6HG1d (pages 2 and 5) — **not accessible**; not used.
- Featurelijst / research: https://claude.ai/artifact/APxP9A7dxGTPxeNeYLdTQZ — **not accessible**; not used.
- `scores-sites-2026-12-01.csv` — referenced in the brief, not provided.
- Reference sites from the research (inspiration, not copied): rental12.com, berg-herz.at, taubenhaus.at, misfithomes.com, almdorf-sanktjohann.com, montafon-chalets.at.

No codebase, Figma, logo, photography or icon set was provided.

## Products / surfaces
One product: the **guest website** (gastenwebsite), in 7 templates × 5 screens (desktop 1280, mobiel 390):
1. Home · 2. Boeken in 5 stappen · 3. Omgeving, agenda, weer · 4. Mobiel + gastenmap · 5. Gastomgeving.
Owner back-end and sales pages are out of scope.

| Template | House | Mood | Fonts | Default accent |
|---|---|---|---|---|
| Alpenlicht (reference) | Mountain chalet/apartment | Light, fresh, rounded | Sora + Manrope | Dennengroen #1e5a4c on light grey |
| Hütte (+ Hütte licht) | Traditional hut, groups | Dark, warm, wood-stove | Zilla Slab + Work Sans | Amber #e3a25a on near-black |
| Raster | Modern/architectural | Graphic, strict grid, big type | Archivo + IBM Plex Mono (labels only) | Blue #2346d8 on white/black |
| Zomerdal (+ winter) | Lake / south, summer | Sunny, playful, relaxed | Outfit + Instrument Serif | Olive #5b6b2a + sun yellow on cream |
| Spinnaker (addition, not in brief) | Beach house, coast, sailing towns | Nautical, crisp, regatta | Barlow Condensed + Barlow | Spinnaker red #c8372d + signal yellow on sail white, navy ink |
| Longboard (addition, not in brief) | Surf house, beach cottage | Faded surfboard, sun-bleached pastels, laid-back | Shrikhand (retro 70s surf display, headings only) + Karla | Oud roze #d9a5a0 (dark text) + mint on sand; links in deep rose #9a4f4a |
| Boutique (new, proposal) | Luxury chalet/villa, Premium | Calm, editorial, white space | Bodoni Moda + Hanken Grotesk *(Design's pick)* | Dark bronze #6b5232 on sand/stone |

Test content: fictional **Chalet Almenruh, Sankt Almen**. Pilot: **Trattenbach 21, Wald im Pinzgau**, 3 apartments (multi-unit variant).

## How theming works
Set `data-template` on `<html>` or a wrapper: `alpenlicht` (default = `:root`) · `hutte` · `hutte-licht` · `raster` · `zomerdal` · `zomerdal-winter` · `boutique` · `spinnaker` · `longboard`. Components only read semantic tokens (`--surface-*`, `--text-*`, `--accent*`, `--radius-*`, `--shadow-*`, `--font-*`), so they restyle automatically.

**Owner accent:** each template has a default + `--accent-alt-1..4`. Apply by overriding on the same element: `--accent: var(--accent-alt-2); --on-accent: var(--on-accent-alt); --accent-text: …; --accent-soft: color-mix(in oklab, var(--accent-alt-2) 16%, var(--surface-card))`. Contrast against on-accent text is computed live in the "Accent per eigenaar" card (must be ≥ 4.5:1).

---

## CONTENT FUNDAMENTALS
- **Languages:** NL (primary), DE, EN. Leave ≥ 30% room for German; never fixed-width buttons.
- **Address:** informal **je/jij** in NL ("Kies je week", "Jouw gegevens"), *du/ihr* tone-matched in DE is the owner's choice; EN plain "you". Owners speak as **wij** ("Wat wij zelf doen", "Hoi, wij zijn Anna en Mark").
- **Casing:** sentence case everywhere ("Bekijk prijs", "Alle foto’s"). Uppercase only via the template's label style (Hütte, Raster, Boutique) — never typed in caps.
- **Tone:** concrete, warm, factual. Numbers over adjectives: "600 meter van de gondel", "Bakker om de hoek, open vanaf 6:30", "8 min lopen". One main message per screen.
- **Careful claims:** never "altijd goedkoper dan Airbnb". Use **"Direct bij de eigenaar, zonder platformkosten"**.
- **Prices:** Dutch format `€ 1.320`, "vanaf € 145 per nacht" + one-sentence season note. All costs (schoonmaak, toeristenbelasting) shown before payment: "Het totaal is het totaal."
- **Reviews:** always score + count + source ("9,4 · 128 reviews · Google"). Decimal comma.
- **Errors & empty states:** say what happened, then what to do: "Betaling niet gelukt. Er is niets afgeschreven. Probeer het opnieuw." / "Februari is volgeboekt. De eerstvolgende vrije week begint op zaterdag 7 maart."
- **CTAs:** verb first, short: "Bekijk prijs", "Boek direct", "Verder naar betalen", "Betaal € 396".
- **Emoji:** none. Unicode only for ★ in the compact book bar and · as separator.

## VISUAL FOUNDATIONS
- **Principle:** one block set, five styles. Only font, colour, shapes, photo treatment and mood differ (the brief's "stijl per template").
- **Colour:** each template = 1 page surface, 1 alt section surface, 1 card surface, 3 text greys (all ≥ 4.5:1), 1 accent (+ optional 2nd accent in Zomerdal: sun yellow). Sections alternate `--surface-page` / `--surface-alt`. Footer uses `--surface-inverse`. No gradients except the photo scrim.
- **Type:** max 2 webfonts per template. Display font for h1–h4, prices and the house name; body font for everything else. Body 17px, never below 16px; 14px only for label-style kickers. Raster: mono **only** for labels (55+ readability).
- **Spacing:** 4-based scale 4 → 128. Sections 88px desktop / 48px mobile. Container 1200, gutters 24/20.
- **Corner radii:** Alpenlicht soft (10/16/24, pill buttons); Hütte tight (3/6/10, 6px buttons); Raster 0 everywhere; Zomerdal generous (14/22/32, pill); Boutique 0–2px, uppercase tracked buttons; Spinnaker 6/10/14 with crisp 4px uppercase buttons; Longboard soft 14/20/28 with pill buttons.
- **Cards:** surface-card + `--border-card` + `--shadow-card`. Alpenlicht/Zomerdal: no border, soft diffuse shadow. Hütte: 1px warm line + deep shadow. Raster: 1px black line, no shadow (pop = 8px hard offset shadow). Boutique: hairline border, no shadow.
- **Photography:** owner photos lead; design for 8 smartphone photos as well as 40 pro ones. Always `object-fit: cover`, portrait photos crop into landscape slots. Grid 1 large + 4, plus "Alle foto’s (n)". Treatment per template via `--photo-filter` (Hütte warm sepia, Boutique slightly desaturated, Longboard faded — lower saturation and contrast, others untouched). Imagery vibe: natural light, real rooms, no stock.
- **Protection:** text on photos sits on the template's bottom `--hero-scrim` gradient; the review badge on photos is a dark blurred capsule (`rgba(14,14,12,.6)` + blur 10px) — the only use of blur/transparency.
- **Decoration:** only Spinnaker has a motif — a navy/white stripe band (`--deco-band`, CSS gradient, 10px) above the footer; Longboard a rose/sand/mint triple stripe (surfboard stringer) in the same slot. All other templates: none.
- **Motion:** minimal. 120–200ms `cubic-bezier(.2,.7,.2,1)` on hover/press. No parallax, no autoplay video (Lighthouse ≥ 90 goal).
- **Hover:** filled buttons darken (brightness .92); outline/ghost get `--surface-sunken`; calendar days get a strong border. **Press:** scale .98. **Focus:** always visible 2-ring (`--focus-ring`, page colour + accent).
- **Fixed elements:** mobile book bar (72px, vanaf-prijs + score + CTA) always at the bottom. Booking flow keeps the total visible (sticky side card on desktop, bottom bar on mobile).
- **Accessibility:** tap targets ≥ 44px, contrast ≥ 4.5:1, booked days hatched + struck through (not colour-only), alt text on every photo.

## ICONOGRAPHY
- **Lucide** (line icons, 2px stroke, rounded caps) via `lucide-static@0.469.0` on unpkg, rendered through the `Icon` component as a CSS mask so icons inherit `currentColor`. **Substitution flag:** no icon set was provided; Lucide was chosen as a neutral, CDN-available line set.
- Icons sit in accent colour (`--accent-text`) inside soft-accent squares for benefits and nearby places; inline at 18–20px next to text.
- No emoji, no icon font, no PNG icons. No illustrations.
- Common: calendar, users, search, map-pin, footprints, car, cable-car, croissant, sun, cloud-snow, snowflake, mountain-snow, wifi, key-round, bed-double, bath, flame, badge-check, lock, check.

## Brand mark
**No logo was provided.** The platform name is rendered in plain type (Sora 600) only in the footer credit "Website door Vakantiehuisplatform (werknaam)". On guest sites the **house name** in the template's display font is the mark.

---

## Index
- `styles.css` — entry; imports `tokens/fonts.css` (Google Fonts), `tokens/palette.css` (raw colours per template), `tokens/scale.css` (type sizes, spacing, motion), `tokens/themes.css` (semantic tokens per `data-template`), `tokens/base.css` (element defaults).
- `guidelines/` — foundation cards (Colors per template, accents with live contrast, semantic; Type per template + scale; Spacing, radii, elevation; Brand).
- `components/` — React primitives (see below), one card per folder.
- `ui_kits/gastenwebsite/` — interactive 5-screen kit with template switcher; per-template starting points.
- `thumbnail.html`, `SKILL.md`.

## Components
From the brief's component list: **Button** (knoppen), **SearchBar** (zoekbalk), **CalendarDay** (kalenderdag vrij/gekozen/bezet), **PriceBlock** (prijsblok), **ReviewCard** (reviewkaart), **ReviewScoreBadge** (reviewscore-badge), **FeaturePill** (kenmerk-pil), **NearbyPlace** (plek-in-de-buurt), **WeatherCard** (weerkaart), **WebcamCard** (webcamkaart), **NewsletterBlock** (nieuwsbriefblok), **Stepper** (stappenbalk), **FormField** (formuliervelden), **ErrorMessage** (foutmelding), **CookieBanner** (cookiemelding).

Folders: `actions/` (Button, Icon) · `booking/` (SearchBar, CalendarDay, CalendarMonth, PriceBlock, Stepper, StickyBookBar) · `reviews/` · `house/` (Photo, FeaturePill) · `area/` · `forms/` (FormField, ErrorMessage, NewsletterBlock, CookieBanner).

### Intentional additions
- **Icon** — wrapper for the Lucide glyph set so icons tint with the template.
- **Photo** — owner-photo frame applying per-template radius, filter and scrim; placeholder when no photo.
- **CalendarMonth** — month grid composed of CalendarDay; needed in home and booking.
- **StickyBookBar** — the brief's mandatory fixed mobile booking bar.

## Open points (from the brief)
Who "Design" is; brand name; whether "over de eigenaar" is a standard optional block (included as optional in the kit); whether Boutique is Premium-only; mobile share (6/10) and offline guest guide are assumptions.

**Pastel accents (Longboard):** the accent is light, so it always carries dark ink (`--on-accent`), never white; text-coloured accents use the deeper `--accent-text`.
