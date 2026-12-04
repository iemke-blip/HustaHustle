# Designbriefing: 5 templates vakantiehuis-websites

Dec 1, 2026 · @Iemke

## Kort

Design maakt 5 templates voor de gastenwebsite van een vakantiehuis: de 4 schetsen uit de wireframe (Alpenlicht, Hütte, Raster, Zomerdal) aangescherpt plus 1 nieuwe (Boutique). Alle templates gebruiken dezelfde blokken en schermen; alleen de stijl verschilt. Daardoor kan een eigenaar wisselen van template zonder content opnieuw in te voeren.

Dit kan nu al, want de gastschermen staan in [wireframe v2](https://claude.ai/artifact/UWJPYCDjGBxtKescp6HG1d) (pagina 2 en 5). De eigenaar-backend en de verkoopschermen vallen buiten deze opdracht. Basis voor de keuzes is het gemeten onderzoek van 1 december 2026 in de [featurelijst](https://claude.ai/artifact/APxP9A7dxGTPxeNeYLdTQZ).

Oplevering: per template 5 schermen op desktop (1280 px) en mobiel (390 px), plus een gedeelde set componenten. Werknaam van het platform blijft Vakantiehuisplatform.

## Uitgangspunten

1. **Eén set blokken, vijf stijlen.** Volgorde en inhoud van de blokken zijn vast: hoofdfoto met zoekbalk, voordelen, het huis, beschikbaarheid en prijs, reviews, omgeving en weer, agenda, nieuwsbrief, footer. Per template verschillen alleen lettertype, kleur, vormen, fotobehandeling en sfeer (de paarse labels "stijl per template" in de wireframe).
2. **Accentkleur per eigenaar.** Elk template heeft een standaard accentkleur en 4 alternatieven. De eigenaar kiest; contrast met witte of donkere tekst moet altijd minimaal 4,5:1 zijn.
3. **Foto's van de eigenaar zijn leidend.** Ontwerp voor wisselende kwaliteit: liggend en staand, smartphonefoto's, soms maar 8 foto's. Geen template mag alleen werken met professionele fotografie.
4. **Snel op mobiel.** Doel Lighthouse prestaties mobiel 90 of hoger. De toppers uit de meting scoren 35 tot 39, dus snelheid is ons verschil. Maximaal 2 webfonts, geen video in de hoofdfoto die automatisch start, foto's in WebP of AVIF.
5. **Mobiel eerst.** Ruim 6 op de 10 bezoekers kijken op een telefoon (aanname). De boekknop is op mobiel altijd zichtbaar (vaste balk onderin).
6. **Drie talen.** NL, DE en EN, met ruimte voor Duitse woorden die 30 procent langer zijn.
7. **Toegankelijk.** Tekst minimaal 16 px, klikdoelen minimaal 44 px, zichtbare focus, alt-teksten bij foto's.
8. **Voorzichtige claims.** Geen "altijd goedkoper dan Airbnb". Wel: "direct bij de eigenaar, zonder platformkosten".

## Lessen uit de top 10

De best scorende sites winnen op vertrouwen en direct boeken, niet op opsmuk. Sites van Nederlandse eigenaren scoren gemiddeld 39 van 100; 31 van de 34 tonen geen reviewscore. Hieronder wat Design daarvan overneemt (inspiratie, geen kopie).

| Les | Gezien bij (score) | Wat het template doet |
| --- | --- | --- |
| Reviewscore met aantal en bron bovenaan | [Rental12](https://rental12.com) (83), [Berg-Herz](https://berg-herz.at) (76), [Taubenhaus](https://taubenhaus.at) (72) | Score, aantal en bron (Google, Booking, Airbnb) in of direct onder de hoofdfoto |
| Zoekbalk met data en gasten in het eerste scherm | Rental12, [Misfit](https://misfithomes.com) (77) | Zoekbalk in de hoofdfoto; op mobiel vaste knop "Bekijk prijs" |
| Prijs "vanaf" zichtbaar vóór het boeken | Misfit, Berg-Herz | Prijsblok naast de kalender, met seizoensuitleg in 1 zin |
| Rustige, grote foto's en veel witruimte | Misfit, [Almdorf Sankt Johann](https://almdorf-sanktjohann.com) (70), [Montafon Chalets](https://montafon-chalets.at) (61) | Maximaal 1 hoofdboodschap per scherm; fotogrid met 5 tot 7 beelden en "alle foto's" |
| Lokale gids en seizoen | Montafon Chalets (content 10 van 10), Taubenhaus | Blok omgeving met afstanden te voet, weer, sneeuw, webcam en agenda |
| Snelheid blijft achter | Toppers mobiel 35 tot 39; Montafon Chalets 91 | Licht ontwerp, zie uitgangspunt 4 |
| Nederlandstalig en persoonlijk | Taubenhaus (beste NL-site) | Blok "over de eigenaar" met foto en korte tekst, optioneel |

Scores en metingen: scores-sites-2026-12-01.csv. Vindbaarheid is nog niet gemeten.

## Schermen per template

Elk template krijgt dezelfde 5 schermen uit wireframe v2. Functie en inhoud liggen vast; Design bepaalt de vorm.

| Scherm (wireframe) | Wat er minimaal op moet | Let op |
| --- | --- | --- |
| Home | Hoofdfoto met naam, plaats en hoogte; zoekbalk; reviewscore; 3 voordelen; het huis met fotogrid en kenmerken; kalender met prijs; reviews; omgeving en weer; agenda; nieuwsbrief; footer | Score en boekknop zichtbaar zonder scrollen, ook op 390 px |
| Boeken in 5 stappen | Data en gasten, overzicht met totaalprijs (incl. schoonmaak en toeristenbelasting), gegevens, betalen via Mollie (iDEAL, Bancontact, creditcard), bevestiging | Stappenbalk, totaalprijs altijd in beeld, geen verrassingen in stap 4 |
| Omgeving, agenda, weer | Kaart, plekken met afstand en looptijd, weer en sneeuw, webcam, events, tips van de eigenaar | Live data kan ontbreken: ontwerp ook de lege staat |
| Mobiel en gastenmap | Mobiele home met vaste boekbalk; gastenmap na boeking (aankomst, wifi, huisregels, tips) | Gastenmap moet ook offline leesbaar zijn (aanname) |
| Gastomgeving | Mijn boeking, betaalstatus, berichten, review achterlaten na vertrek | Rustig en functioneel, minder sfeer dan de home |

Componenten die Design één keer ontwerpt en per template stijlt: knoppen, zoekbalk, kalenderdag (vrij, gekozen, bezet), prijsblok, reviewkaart, reviewscore-badge, kenmerk-pil, plek-in-de-buurt, weerkaart, webcamkaart, nieuwsbriefblok, stappenbalk, formuliervelden, foutmelding, cookiemelding.

## De 5 templates

Vier templates bestaan als schets in de wireframe en worden aangescherpt; Boutique is nieuw, voor het Premium-pakket en luxe chalets. Samen dekken ze winter en zomer, licht en donker, traditioneel en modern.

| Template | Voor welk huis | Sfeer | Letters (wireframe) | Kleur standaard | Inspiratie uit top 10 | Aanscherpen |
| --- | --- | --- | --- | --- | --- | --- |
| Alpenlicht | Chalet of appartement in de bergen, winter en zomer | Licht, fris, afgeronde vormen | Sora + Manrope | Dennengroen #1e5a4c op lichtgrijs | Almdorf Sankt Johann, Berg-Herz | Reviewscore in de hoofdfoto; werkt met staande telefoonfoto's |
| Hütte | Traditionele berghut, groepen en gezinnen | Donker, warm, houtkachel bij avond | Zilla Slab + Work Sans | Amber #e3a25a op bijna-zwart | Taubenhaus, Almdorf Sankt Johann | Lichte variant voor boeken en gastomgeving; contrast bij donkere foto's |
| Raster | Modern of architectonisch huis, stellen | Grafisch, strak raster, typografie groot | Archivo + IBM Plex Mono | Blauw #2346d8 op wit en zwart | Misfit | Monospace alleen voor labels; leesbaar voor 55-plussers |
| Zomerdal | Huis aan meer of in het zuiden, zomergasten | Zonnig, speels, ontspannen | Outfit + Instrument Serif | Olijf #5b6b2a met zongeel op crème | Rental12, Montafon Chalets (gids) | Winterversie van dezelfde site (seizoenswissel in kleur en hoofdfoto) |
| Boutique (nieuw) | Luxe chalet of villa, Premium-pakket | Rustig en editoriaal, veel witruimte, grote beelden | Voorstel: serif met hoog contrast + neutrale sans (Design kiest) | Zand en steen, accent donker brons (voorstel) | Berg-Herz, Montafon Chalets, Rental12 | Nieuw ontwerpen; video of 360-tour als optioneel blok |

Het wireframe-voorbeeld "Chalet Almenruh" in Sankt Almen is fictief en mag als testcontent blijven. Voor de demo vullen we daarna de pilot in: Trattenbach 21 in Wald im Pinzgau, met 3 appartementen.

## Oplevering en acceptatie

**Oplevering**

- 5 templates × 5 schermen, desktop 1280 px en mobiel 390 px (50 ontwerpen)
- Gedeelde componentenset met per template de stijl (kleur, letters, hoeken, schaduw, fotobehandeling)
- Per template 5 accentkleuren met gecontroleerd contrast
- Variant voor een huis met meerdere eenheden (zoals de pilot met 3 appartementen): keuze van appartement in zoekbalk en kalender
- Lege en foutstaten: geen reviews, geen webcam, weinig foto's, volgeboekte maand

**Acceptatie**

- [ ] Op 390 px zijn naam, reviewscore en boekknop zichtbaar zonder scrollen
- [ ] Totaalprijs is zichtbaar vóór de betaalstap
- [ ] Een eigenaar kan wisselen van template zonder content te verliezen
- [ ] Contrast minimaal 4,5:1, klikdoelen minimaal 44 px
- [ ] Werkt met 8 smartphonefoto's én met 40 professionele foto's
- [ ] NL, DE en EN passen zonder afgebroken knoppen
- [ ] Maximaal 2 webfonts per template; geen automatisch startende video

**Voorgestelde volgorde:** eerst Alpenlicht volledig (alle schermen en componenten) als referentie, daarna de andere 4 als stijlvarianten. Planning in overleg met Design.

## Open vragen en aannames

- Wie is Design: een eigen ontwerper, een bureau of de Design-tool in Claude? Dat bepaalt het formaat van de oplevering.
- Merknaam is nog open (shortlist Second Key, Source, Well, Home, Shore, Blue). De footer houdt daarom "Website door Vakantiehuisplatform (werknaam)".
- Blok "over de eigenaar" is nieuw ten opzichte van de wireframe. Opnemen als optioneel blok in alle templates?
- Is Boutique alleen voor Premium, of voor iedereen te kiezen?
- Aanname: ruim 6 op de 10 bezoekers komen via mobiel. Niet gemeten.
- Aanname: de gastenmap moet offline leesbaar zijn (geen bereik in de bergen).
- Vindbaarheid in Google is nog niet gemeten; dat kan nog eisen opleveren voor koppen en paginastructuur.
