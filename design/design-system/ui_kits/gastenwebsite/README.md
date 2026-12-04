# UI kit — Gastenwebsite

Interactive recreation of the guest website for a holiday home, as specified in the design brief (5 templates × 5 screens). No production code or Figma existed — this kit is the first rendering of the brief.

- `index.html` — prototype with a control bar: template, screen, device (desktop 1280 / mobiel 390), owner accent (standaard + 4), house (single house / multi-unit pilot), data (normaal / lege staten), season (Zomerdal).
- `alpenlicht.html`, `hutte.html`, `raster.html`, `zomerdal.html`, `boutique.html` — same kit locked to one template (starting points).
- `Chrome.jsx` — Container, Section, SectionHead, header (with NL/DE/EN), footer.
- `Home.jsx` — hero + search + score, voordelen, het huis, beschikbaarheid & prijs, reviews, omgeving & weer, agenda, over de eigenaar (optional), nieuwsbrief, footer, mobile book bar.
- `Booking.jsx` — 5-step flow with live total, Mollie methods, validation error.
- `Omgeving.jsx` — map placeholder, category filter, places, weather, webcam, agenda, owner tips; empty states.
- `Guest.jsx` — Gastenmap (offline guest guide) and Gastomgeving (boeking, betaalstatus, berichten, review).

Hütte automatically switches to `hutte-licht` on booking, gastenmap and gastomgeving (brief: "lichte variant voor boeken en gastomgeving").
