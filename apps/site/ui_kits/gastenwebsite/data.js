window.VH_DATA = {
  houses: {
    almenruh: { name: 'Chalet Almenruh', place: 'Sankt Almen', region: 'Salzburgerland', alt: '1.120 m', guests: 8, from: 145, photos: 24, units: null, owner: 'Anna en Mark de Vries' },
    trattenbach: { name: 'Trattenbach 21', place: 'Wald im Pinzgau', region: 'Salzburgerland', alt: '885 m', guests: 6, from: 118, photos: 18, units: ['Appartement Gipfel', 'Appartement Wiese', 'Appartement Bach'], owner: 'Familie Rainer' }
  },
  reviews: [
    { name: 'Marieke van Dijk', origin: 'Utrecht', date: 'januari 2026', score: 10, source: 'Google', stay: 'Gezin met 2 kinderen', text: 'Het huis is nog mooier dan op de foto’s. Bakker om de hoek, gondel op acht minuten lopen en ’s avonds de kachel aan. We komen terug.' },
    { name: 'Jonas Weber', origin: 'München', date: 'februari 2026', score: 9, source: 'Booking', stay: 'Skiweek', text: 'Ruhige Lage, perfekte Küche und in wenigen Minuten am Lift. Die Gastgeber haben uns sogar Brötchen bestellt.' },
    { name: 'Sophie Laurent', origin: 'Gent', date: 'augustus 2025', score: 9.4, source: 'Airbnb', stay: 'Zomer, 2 stellen', text: 'Fijne tuin met uitzicht op de Almkogel. Anna gaf ons drie wandelingen die we zonder haar nooit hadden gevonden.' }
  ],
  places: [
    { icon: 'cable-car', name: 'Gondel Almkogel', category: 'Skilift en wandelstart', distance: '600 m', time: '8 min', mode: 'walk', cat: 'Skiën' },
    { icon: 'croissant', name: 'Bakkerei Huber', category: 'Bakker', distance: '350 m', time: '5 min', mode: 'walk', tip: 'open vanaf 6:30', cat: 'Eten' },
    { icon: 'shopping-basket', name: 'Spar Sankt Almen', category: 'Supermarkt', distance: '900 m', time: '12 min', mode: 'walk', cat: 'Boodschappen' },
    { icon: 'utensils', name: 'Gasthof Zur Linde', category: 'Restaurant', distance: '1,1 km', time: '14 min', mode: 'walk', tip: 'reserveer op zaterdag', cat: 'Eten' },
    { icon: 'waves', name: 'Badesee Almen', category: 'Zwemmeer', distance: '4,2 km', time: '7 min', mode: 'car', cat: 'Kinderen' },
    { icon: 'snowflake', name: 'Skischule Almen', category: 'Skiles voor kinderen', distance: '650 m', time: '9 min', mode: 'walk', cat: 'Skiën' }
  ],
  events: [
    { d: '14', m: 'feb', title: 'Fakkeltocht naar de Almhütte', where: 'Start bij de gondel · gratis' },
    { d: '22', m: 'feb', title: 'Nachtskiën op de Almkogel', where: 'Piste 4 · 18:00–21:30' },
    { d: '07', m: 'mrt', title: 'Bauernmarkt', where: 'Dorpsplein · 9:00–13:00' }
  ]
};

// Voorbeeldhuizen (verzonnen, foto's gemaakt met AI). Elk huis gebruikt hetzelfde template-skelet, met eigen fotografie en teksten.
(function () {
  const img = id => ({ hero: '../../assets/huizen/' + id + '-hero.jpg', living: '../../assets/huizen/' + id + '-living.jpg', kitchen: '../../assets/huizen/' + id + '-kitchen.jpg', bedroom: '../../assets/huizen/' + id + '-bedroom.jpg', extra: '../../assets/huizen/' + id + '-extra.jpg', terrace: '../../assets/huizen/' + id + '-terrace.jpg', owner: '../../assets/huizen/' + id + '-owner.jpg' });
  const H = window.VH_DATA.houses;
  Object.assign(H.almenruh, { img: img('almenruh'), extraLabel: 'Sauna', heroAlt: 'Chalet Almenruh in de sneeuw', ownerHi: 'Hoi, wij zijn Anna en Mark', ownerFirst: 'Anna en Mark' });

  H.bura = {
    tpl: 'spinnaker', name: 'Kuća Bura', place: 'Rovinj', region: 'Istrië, Kroatië', alt: '20 m van zee', guests: 6, from: 165, photos: 22, units: null, owner: 'Esther en Joost Brouwer',
    img: img('bura'), heroAlt: 'Stenen huis met blauwe luiken aan een klein haventje', extraLabel: 'Eigen steiger', score: 9.6, count: 74,
    address: 'Ulica Mala 4, 52210 Rovinj, Kroatië', contact: '+385 91 000 00 00 · ahoj@kucabura.hr',
    benefits: [['badge-check', 'Direct bij de eigenaar', 'Geen platformkosten, en een appje naar Esther als je iets wilt weten.'], ['sailboat', 'Eigen steiger en zeilboot', 'Huur de 5,5 meter sloep erbij en vaar zelf naar de eilandjes voor de kust.'], ['sun', 'Terras boven het water', 'Ontbijt in de ochtendzon, ’s avonds eten onder de wijnranken.']],
    title: 'Oud vissershuis direct aan het water', intro: 'Natuurstenen huis uit 1890, in 2021 met respect gerestaureerd. Drie slaapkamers, openslaande deuren naar zee en een steiger waar je vanaf de trap het water in stapt.',
    pills: [['users', '6 gasten'], ['bed-double', '3 slaapkamers'], ['bath', '2 badkamers'], ['anchor', 'Eigen steiger'], ['sailboat', 'Sloep te huur'], ['wifi', 'Wifi'], ['air-vent', 'Airco']],
    reviews: [{ name: 'Ingrid de Wit', origin: 'Haarlem', date: 'juli 2026', score: 10, source: 'Google', stay: 'Gezin met tieners', text: 'Elke ochtend van de steiger het water in. De kinderen hebben zelf leren zeilen met de sloep. Mooiste vakantie in jaren.' }, { name: 'Marco Ferri', origin: 'Trieste', date: 'september 2025', score: 9, source: 'Booking', stay: 'Stel', text: 'Casa bellissima, posizione perfetta. Joost ci ha consigliato una trattoria fantastica.' }, { name: 'Tom Jansen', origin: 'Antwerpen', date: 'juni 2026', score: 9.6, source: 'Airbnb', stay: 'Vriendengroep', text: 'Het terras bij zonsondergang is onbetaalbaar. Rovinj op tien minuten fietsen.' }],
    areaTitle: 'Zee, oude stad en eilandjes', agendaTitle: 'Deze zomer in Rovinj',
    places: [{ icon: 'sailboat', name: 'Jachthaven ACI Rovinj', category: 'Haven en botenverhuur', distance: '1,8 km', time: '8 min', mode: 'bike', cat: 'Water' }, { icon: 'fish', name: 'Konoba Batana', category: 'Visrestaurant', distance: '2,1 km', time: '10 min', mode: 'bike', tip: 'vraag naar de vangst van de dag', cat: 'Eten' }, { icon: 'shopping-basket', name: 'Tržnica Rovinj', category: 'Markt', distance: '2,3 km', time: '11 min', mode: 'bike', tip: 'vroeg gaan, vóór 9:00', cat: 'Boodschappen' }, { icon: 'waves', name: 'Strand Lone', category: 'Kiezelstrand', distance: '900 m', time: '12 min', mode: 'walk', cat: 'Water' }, { icon: 'ice-cream-cone', name: 'Gelateria Mediteran', category: 'IJs', distance: '2,2 km', time: '10 min', mode: 'bike', cat: 'Kinderen' }, { icon: 'trees', name: 'Park Zlatni Rt', category: 'Wandelen en fietsen', distance: '1,2 km', time: '5 min', mode: 'bike', cat: 'Kinderen' }],
    events: [{ d: '06', m: 'jul', title: 'Batana-regatta', where: 'Oude haven · vanaf 17:00' }, { d: '15', m: 'aug', title: 'Grisia kunstmarkt', where: 'Oude stad · hele dag' }, { d: '02', m: 'sep', title: 'Visfeest', where: 'Kade · 19:00–23:00' }],
    ownerHi: 'Hoi, wij zijn Esther en Joost', ownerFirst: 'Esther en Joost', ownerText: 'We zeilen al twintig jaar langs deze kust en kochten het huis toen het nog een ruïne was. Je boekt direct bij ons; we zijn er vaak zelf in het voorjaar en geven je graag onze favoriete ankerplekken.'
  };

  H.duna = {
    tpl: 'longboard', name: 'Casa Duna', place: 'Aljezur', region: 'Costa Vicentina, Portugal', alt: '300 m van het strand', guests: 6, from: 140, photos: 20, units: null, owner: 'Lotte en Sem Visser',
    img: img('duna'), heroAlt: 'Houten strandhuis in de duinen met surfplanken op het terras', extraLabel: 'Buitendouche', score: 9.5, count: 91,
    address: 'Caminho da Praia 7, 8670 Aljezur, Portugal', contact: '+351 910 000 000 · ola@casaduna.pt',
    benefits: [['badge-check', 'Direct bij de eigenaar', 'Geen platformkosten. Lotte en Sem wonen tien minuten verderop.'], ['waves', 'Via het duinpad naar zee', 'Drie minuten lopen naar een breed strand met golven voor beginners en gevorderden.'], ['sunset', 'Zonsondergang vanaf het terras', 'Het huis ligt op het westen. Hangmat, buitendouche en een plank voor iedereen.']],
    title: 'Strandhuis in de duinen', intro: 'Licht houten huis met grote glazen schuifpuien, gebouwd in 2022. Drie slaapkamers, een open keuken en een terras waar je de golven hoort. Surfplanken en wetsuits liggen klaar.',
    pills: [['users', '6 gasten'], ['bed-double', '3 slaapkamers'], ['bath', '2 badkamers'], ['shower-head', 'Buitendouche'], ['waves', '4 surfplanken'], ['wifi', 'Wifi'], ['dog', 'Hond welkom']],
    reviews: [{ name: 'Sanne Bakker', origin: 'Amsterdam', date: 'mei 2026', score: 10, source: 'Google', stay: 'Stel', text: 'Wakker worden van de zee, ’s ochtends surfen en ’s middags in de hangmat. Lotte bracht ons de eerste dag verse broodjes.' }, { name: 'Jonas Müller', origin: 'Köln', date: 'oktober 2025', score: 9, source: 'Airbnb', stay: 'Surfweek', text: 'Perfekte Lage für Surfer, die Bretter sind top. Ruhig, einfach, schön.' }, { name: 'Emma Peeters', origin: 'Leuven', date: 'augustus 2026', score: 9.4, source: 'Booking', stay: 'Gezin met jonge kinderen', text: 'Het duinpad is een avontuur op zich. De kinderen wilden niet meer naar huis.' }],
    areaTitle: 'Golven, kliffen en verse vis', agendaTitle: 'Dit seizoen aan de kust',
    places: [{ icon: 'waves', name: 'Praia da Amoreira', category: 'Surfstrand', distance: '300 m', time: '4 min', mode: 'walk', cat: 'Water' }, { icon: 'graduation-cap', name: 'Surfschool Arrifana', category: 'Surfles', distance: '6 km', time: '9 min', mode: 'car', tip: 'les voor kinderen vanaf 7', cat: 'Kinderen' }, { icon: 'fish', name: 'O Sargo', category: 'Visrestaurant', distance: '2,4 km', time: '5 min', mode: 'car', cat: 'Eten' }, { icon: 'coffee', name: 'Café do Mercado', category: 'Ontbijt en koffie', distance: '3 km', time: '6 min', mode: 'car', cat: 'Eten' }, { icon: 'shopping-basket', name: 'Mercado Municipal', category: 'Markt', distance: '3,1 km', time: '6 min', mode: 'car', cat: 'Boodschappen' }, { icon: 'footprints', name: 'Rota Vicentina', category: 'Kustwandeling', distance: '400 m', time: '5 min', mode: 'walk', cat: 'Kinderen' }],
    events: [{ d: '21', m: 'jun', title: 'Surfwedstrijd Arrifana', where: 'Praia da Arrifana · hele dag' }, { d: '12', m: 'jul', title: 'Festival da Batata-Doce', where: 'Aljezur · 18:00' }, { d: '30', m: 'aug', title: 'Muziek op het klif', where: 'Ponta da Atalaia · zonsondergang' }],
    ownerHi: 'Hoi, wij zijn Lotte en Sem', ownerFirst: 'Lotte en Sem', ownerText: 'We kwamen hier voor een surfweek en zijn nooit meer weggegaan. Je boekt direct bij ons; we wonen om de hoek en wijzen je graag de beste golven van de dag.'
  };

  H.ginestre = {
    tpl: 'zomerdal', name: 'Podere Le Ginestre', place: 'Montepulciano', region: 'Toscane, Italië', alt: '6 ha olijfgaard', guests: 10, from: 260, photos: 32, units: null, owner: 'Marja en Henk de Groot',
    img: img('ginestre'), heroAlt: 'Stenen boerderij met zwembad tussen de cipressen', extraLabel: 'Zwembad', score: 9.7, count: 156,
    address: 'Strada di Valardegna 18, 53045 Montepulciano, Italië', contact: '+39 333 000 0000 · ciao@leginestre.it',
    benefits: [['badge-check', 'Direct bij de eigenaar', 'Geen platformkosten. Marja en Henk wonen in het gastenhuis op het terrein.'], ['waves', 'Zwembad met uitzicht', 'Twaalf meter lang, met ligbedden tussen de lavendel en uitzicht over het dal.'], ['wine', 'Eigen olijfolie en wijn', 'Proef de olie van de eigen bomen. Drie wijnhuizen liggen op fietsafstand.']],
    title: 'Gerestaureerde boerderij op een heuveltop', intro: 'Natuurstenen podere uit de 18e eeuw, met terracotta vloeren, balkenplafonds en een grote open haard. Vijf slaapkamers, een pergola voor lange lunches en een zwembad met uitzicht.',
    pills: [['users', '10 gasten'], ['bed-double', '5 slaapkamers'], ['bath', '4 badkamers'], ['waves', 'Zwembad 12 m'], ['flame', 'Open haard'], ['wifi', 'Wifi'], ['car', '4 parkeerplekken']],
    reviews: [{ name: 'Familie Hendriks', origin: 'Nijmegen', date: 'augustus 2026', score: 10, source: 'Google', stay: 'Drie generaties', text: 'Met tien man aan die lange tafel onder de blauweregen. Henk liet ons de olijfpers zien. Volgend jaar weer.' }, { name: 'Giulia Rossi', origin: 'Milano', date: 'giugno 2026', score: 9.5, source: 'Booking', stay: 'Famiglia', text: 'Vista meravigliosa, casa curata nei dettagli. Marja è gentilissima.' }, { name: 'Pieter Claes', origin: 'Brugge', date: 'september 2025', score: 9.6, source: 'Airbnb', stay: 'Vriendengroep', text: 'Wijnproeven op de fiets, ’s avonds koken in die keuken. Precies wat we zochten.' }],
    areaTitle: 'Wijnhuizen, dorpjes en thermen', agendaTitle: 'Deze zomer rond Montepulciano',
    places: [{ icon: 'wine', name: 'Cantina Contucci', category: 'Wijnproeverij', distance: '3,5 km', time: '7 min', mode: 'car', tip: 'reserveer de rondleiding', cat: 'Eten' }, { icon: 'utensils', name: 'Osteria del Conte', category: 'Restaurant', distance: '3,8 km', time: '8 min', mode: 'car', cat: 'Eten' }, { icon: 'shopping-basket', name: 'Coop Montepulciano', category: 'Supermarkt', distance: '4 km', time: '8 min', mode: 'car', cat: 'Boodschappen' }, { icon: 'droplets', name: 'Terme di Montepulciano', category: 'Thermen', distance: '9 km', time: '14 min', mode: 'car', cat: 'Kinderen' }, { icon: 'bike', name: 'Fietsroute Val d’Orcia', category: 'Fietsen', distance: '500 m', time: '2 min', mode: 'bike', cat: 'Kinderen' }, { icon: 'church', name: 'Pienza', category: 'Dorp en kaasmakers', distance: '14 km', time: '18 min', mode: 'car', cat: 'Eten' }],
    events: [{ d: '27', m: 'jul', title: 'Bravio delle Botti', where: 'Montepulciano · 19:00' }, { d: '10', m: 'aug', title: 'Calici di Stelle, wijn onder de sterren', where: 'Piazza Grande · 20:00' }, { d: '06', m: 'sep', title: 'Fiera del Cacio', where: 'Pienza · hele dag' }],
    ownerHi: 'Benvenuti, wij zijn Marja en Henk', ownerFirst: 'Marja en Henk', ownerText: 'Na dertig jaar in Utrecht kochten we deze vervallen boerderij en knapten hem zelf op. Je boekt direct bij ons; we wonen in het gastenhuis en zijn er als je ons nodig hebt, en anders niet.'
  };

  H.fjellro = {
    tpl: 'hutte', name: 'Hytte Fjellro', place: 'Rauland', region: 'Telemark, Noorwegen', alt: 'aan het meer', guests: 6, from: 125, photos: 18, units: null, owner: 'Femke en Bas Mulder',
    img: img('fjellro'), heroAlt: 'Donkere houten hut met grasdak aan een mistig meer', extraLabel: 'Badestamp', score: 9.8, count: 63,
    address: 'Fjellvegen 31, 3864 Rauland, Noorwegen', contact: '+47 900 00 000 · hei@fjellro.no',
    benefits: [['badge-check', 'Direct bij de eigenaar', 'Geen platformkosten. Femke en Bas zorgen dat de houtvoorraad altijd vol is.'], ['flame', 'Houtgestookte hottub', 'De badestamp op het terras staat in een uur op temperatuur. Daarna de sterren.'], ['ship', 'Kano aan je eigen steiger', 'Vis, peddel of zwem in het meer. In de winter langlaufen vanaf de deur.']],
    title: 'Hut met grasdak aan een stil meer', intro: 'Traditionele Noorse hytte uit 1962, uitgebreid in 2020. Drie slaapkamers met bedsteden, een gietijzeren kachel en een panoramaraam over het water. Geen buren in zicht.',
    pills: [['users', '6 gasten'], ['bed-double', '3 slaapkamers'], ['bath', '1 badkamer'], ['flame', 'Houtkachel'], ['bath', 'Badestamp'], ['ship', 'Kano'], ['wifi', 'Wifi']],
    reviews: [{ name: 'Joris van Leeuwen', origin: 'Groningen', date: 'oktober 2026', score: 10, source: 'Google', stay: 'Stel', text: 'Mist over het meer, kano in, hottub ’s avonds. We hebben vier dagen niemand gezien en het was perfect.' }, { name: 'Ingrid Solberg', origin: 'Oslo', date: 'februar 2026', score: 9.5, source: 'Booking', stay: 'Familie', text: 'Koselig hytte med alt man trenger. Fine skiløyper rett utenfor døren.' }, { name: 'Lisa Wouters', origin: 'Gent', date: 'augustus 2025', score: 9.8, source: 'Airbnb', stay: 'Gezin', text: 'De kinderen vingen hun eerste forel. Bas had een kaartje getekend met de beste plekjes.' }],
    areaTitle: 'Meren, fjellen en stilte', agendaTitle: 'Dit seizoen in Telemark',
    places: [{ icon: 'ship', name: 'Totak', category: 'Meer, kano en vissen', distance: '50 m', time: '1 min', mode: 'walk', cat: 'Water' }, { icon: 'snowflake', name: 'Rauland Skisenter', category: 'Skiën en langlaufen', distance: '8 km', time: '10 min', mode: 'car', cat: 'Kinderen' }, { icon: 'shopping-basket', name: 'Joker Rauland', category: 'Supermarkt', distance: '6 km', time: '8 min', mode: 'car', cat: 'Boodschappen' }, { icon: 'utensils', name: 'Rauland Høgfjellshotell', category: 'Restaurant', distance: '9 km', time: '11 min', mode: 'car', tip: 'reserveer het vrijdagbuffet', cat: 'Eten' }, { icon: 'mountain', name: 'Hardangervidda', category: 'Wandelen', distance: '15 km', time: '18 min', mode: 'car', cat: 'Kinderen' }, { icon: 'coffee', name: 'Bakeriet i Rauland', category: 'Bakker', distance: '6 km', time: '8 min', mode: 'car', cat: 'Eten' }],
    events: [{ d: '14', m: 'mrt', title: 'Langlaufmarathon Rauland', where: 'Skisenter · 9:00' }, { d: '23', m: 'jun', title: 'Sankthans, midzomervuur', where: 'Aan het meer · 21:00' }, { d: '12', m: 'okt', title: 'Folkemusikk i fjellet', where: 'Rauland · 19:00' }],
    ownerHi: 'Hei, wij zijn Femke en Bas', ownerFirst: 'Femke en Bas', ownerText: 'We vonden deze hut tijdens een kanotocht en konden hem niet meer vergeten. Je boekt direct bij ons; we wonen in Nederland maar de buurman van verderop helpt je met alles.'
  };

  H.amandiers = {
    tpl: 'boutique', name: 'Mas des Amandiers', place: 'Ménerbes', region: 'Luberon, Provence', alt: 'privé, 4 ha', guests: 8, from: 480, photos: 36, units: null, owner: 'Claire en Pieter van Rooij',
    img: img('amandiers'), heroAlt: 'Provençaalse mas met lavendelveld en zwembad', extraLabel: 'Zwembad', score: 9.9, count: 48,
    address: 'Chemin des Amandiers, 84560 Ménerbes, Frankrijk', contact: '+33 6 00 00 00 00 · bonjour@masdesamandiers.fr',
    benefits: [['badge-check', 'Direct bij de eigenaar', 'Geen platformkosten. Een persoonlijke conciërge regelt chef, wijn en tafels.'], ['flower-2', 'Lavendel en amandelbomen', 'Vier hectare eigen grond, een zwembad van twintig meter en geen inkijk.'], ['concierge-bell', 'Service op afroep', 'Ontbijt aan huis, een privéchef of een masseur bij het zwembad.']],
    title: 'Mas uit de 17e eeuw tussen de lavendel', intro: 'Met zorg gerestaureerde Provençaalse mas, met kalkstenen vloeren, antiek en vier suites met eigen badkamer. Het zwembad ligt tussen oude olijfbomen, het ontbijt onder de plataan.',
    pills: [['users', '8 gasten'], ['bed-double', '4 suites'], ['bath', '4 badkamers'], ['waves', 'Zwembad 20 m'], ['concierge-bell', 'Conciërge'], ['chef-hat', 'Privéchef op verzoek'], ['wifi', 'Wifi']],
    reviews: [{ name: 'Charlotte Vermeulen', origin: 'Den Haag', date: 'juni 2026', score: 10, source: 'Google', stay: 'Jubileum, 4 stellen', text: 'Alles klopte: het licht, de stilte, de chef op de laatste avond. Claire heeft aan alles gedacht.' }, { name: 'James Whitfield', origin: 'London', date: 'July 2026', score: 9.8, source: 'Booking', stay: 'Family', text: 'Exceptional house, beautifully kept. The pool between the olive trees is something else.' }, { name: 'Sophie Durand', origin: 'Lyon', date: 'mai 2026', score: 10, source: 'Airbnb', stay: 'Couple', text: 'Un lieu rare. Le petit-déjeuner sous le platane, inoubliable.' }],
    areaTitle: 'Dorpjes, markten en wijngaarden', agendaTitle: 'Deze zomer in de Luberon',
    places: [{ icon: 'utensils', name: 'La Bastide de Marie', category: 'Restaurant', distance: '2,5 km', time: '5 min', mode: 'car', tip: 'reserveer een week vooraf', cat: 'Eten' }, { icon: 'wine', name: 'Domaine de la Citadelle', category: 'Wijngaard', distance: '1,8 km', time: '4 min', mode: 'car', cat: 'Eten' }, { icon: 'shopping-basket', name: 'Markt van Lourmarin', category: 'Vrijdagmarkt', distance: '16 km', time: '22 min', mode: 'car', cat: 'Boodschappen' }, { icon: 'croissant', name: 'Boulangerie de Ménerbes', category: 'Bakker', distance: '1,5 km', time: '3 min', mode: 'car', cat: 'Eten' }, { icon: 'flower-2', name: 'Abbaye de Sénanque', category: 'Lavendelvelden', distance: '20 km', time: '28 min', mode: 'car', cat: 'Kinderen' }, { icon: 'bike', name: 'Autour du Luberon', category: 'Fietsroute', distance: '800 m', time: '3 min', mode: 'bike', cat: 'Kinderen' }],
    events: [{ d: '05', m: 'jul', title: 'Fête de la Lavande', where: 'Sault · hele dag' }, { d: '19', m: 'jul', title: 'Festival d’Avignon', where: 'Avignon · tot eind juli' }, { d: '09', m: 'aug', title: 'Truffel- en wijnavond', where: 'Ménerbes · 19:30' }],
    ownerHi: 'Bienvenue, wij zijn Claire en Pieter', ownerFirst: 'Claire en Pieter', ownerText: 'We hebben tien jaar gezocht naar dit huis en het daarna langzaam weer tot leven gebracht. Je boekt direct bij ons; onze conciërge Hélène woont in het dorp en regelt wat je maar wilt.'
  };
  H.almenruh.tpl = 'alpenlicht';
})();
(function () {
  const H = window.VH_DATA.houses;
  H.bura.priceNote = 'Juli en augustus vanaf € 245 per nacht. Minimaal 5 nachten.';
  H.duna.priceNote = 'Zomer vanaf € 195 per nacht. Minimaal 4 nachten, langer verblijf met korting.';
  H.ginestre.priceNote = 'Hoogseizoen vanaf € 390 per nacht. Minimaal 7 nachten, wissel op zaterdag.';
  H.fjellro.priceNote = 'Kerst en wintersport vanaf € 175 per nacht. Minimaal 3 nachten.';
  H.amandiers.priceNote = 'Juli en augustus vanaf € 720 per nacht. Minimaal 7 nachten.';
})();
