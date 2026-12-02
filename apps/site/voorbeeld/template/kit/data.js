// Voorbeeldsite Trattenbach 21 — inhoud uit het pilotdocument (1 dec 2026). Prijzen voorlopig.
window.VH_DATA = {
  houses: {
    trattenbach: {
      name: 'Trattenbach 21', place: 'Wald im Pinzgau', region: 'Salzburgerland', alt: 'Oberpinzgau',
      guests: 10, from: 95, photos: 0, owner: 'de eigenaar', address: 'Trattenbach 21, 5742 Wald im Pinzgau, Oostenrijk', coords: [47.2525, 12.0747],
      units: ['Boven groot', 'Beneden', 'Boven klein', 'Boven samen', 'Hele huis']
    }
  },
  // Per boekbare unit: max personen, bedden, sanitair, vanaf-prijs (tussenseizoen) en topwinterprijs per nacht.
  units: {
    'Boven groot': { max: 10, beds: '3 slaapkamers · 10 bedden', bath: '2 badkamers, 2 aparte wc’s', extra: 'Eigen sauna, vide met open dak, houtkachel, tafel voor 10-12', from: 260, top: 700, clean: 120 },
    'Beneden': { max: 8, beds: '3 slaapkamers · 8 bedden', bath: '3 badkamers', extra: 'Terras met openslaande deuren, ski- en schoenenruimte', from: 170, top: 440, clean: 100 },
    'Boven klein': { max: 4, beds: '1 slaapkamer + slaapbank · 4 bedden', bath: '1 badkamer met inloopdouche', extra: 'Houtkachel, eethoek, tussendeur naar de Heuboden', from: 95, top: 240, clean: 60 },
    'Boven samen': { max: 10, beds: 'Heuboden + Kammerl · 14 bedden', bath: '3 badkamers, 2 aparte wc’s', extra: 'Tussendeur open: twee woonkamers, sauna', from: 310, top: 800, clean: 160 },
    'Hele huis': { max: 10, beds: 'Alle drie de appartementen · 22 bedden', bath: '6 badkamers', extra: 'Ieder gezin een eigen verdieping, max. 10 gasten', from: 360, top: 900, clean: 240 }
  },
  // Invullen door de eigenaar (intake). Zolang leeg, toont de site deze voorbeeldtekst.
  owner: {
    name: '', photo: '',
    title: 'Wie wij zijn',
    intro: 'Hier stelt de eigenaar zich voor: wie het huis heeft gerenoveerd, waarom juist hier, en wat gasten van hen kunnen verwachten. Je boekt direct bij de eigenaar en stelt je vragen rechtstreeks.',
    cv: [['Eigenaar sinds', 'jaar invullen'], ['Talen', 'Nederlands, Duits, Engels'], ['Achtergrond', 'beroep of korte CV invullen'], ['Waarom dit huis', 'één zin invullen']]
  },
  socials: [
    { label: 'Instagram', icon: 'instagram', href: '' },
    { label: 'Facebook', icon: 'facebook', href: '' },
    { label: 'WhatsApp', icon: 'message-circle', href: '' }
  ],
  reviews: [],
  places: [
    { icon: 'mountain-snow', name: 'Zillertal Arena, instap Königsleiten', category: '150 km piste, tot 2.505 m', distance: 'ca. 9 km', time: 'ca. 15 min', mode: 'car', tip: 'ook met de skibus', cat: 'Skiën', coords: [47.2067, 12.1003] },
    { icon: 'cable-car', name: 'Wildkogel-Arena', category: '75 km piste, 14 km rodelbaan', distance: 'ca. 16 km', time: 'ca. 15 min', mode: 'car', tip: 'Wildkogelbahn Neukirchen', cat: 'Skiën', coords: [47.2510, 12.2790] },
    { icon: 'waves', name: 'Krimmler Watervallen', category: 'Hoogste watervallen van Europa, 380 m', distance: 'ca. 10 km', time: 'ca. 12 min', mode: 'car', tip: 'entree ca. € 9', cat: 'Kinderen', coords: [47.2050, 12.1730] },
    { icon: 'snowflake', name: 'Wintersportschule Wald/Königsleiten', category: 'Skiles voor kinderen en volwassenen', distance: 'ca. 9 km', time: 'ca. 15 min', mode: 'car', cat: 'Skiën' },
    { icon: 'utensils', name: 'Restaurant Kirchstub’n', category: 'Restaurant in het dorp', distance: 'in Wald', time: 'ca. 5 min', mode: 'car', cat: 'Eten' },
    { icon: 'footprints', name: 'Paardensleetochten Familie Kreidl', category: 'Sleetocht door de sneeuw', distance: 'Trattenbach 30', time: 'naast de deur', mode: 'walk', cat: 'Kinderen' },
    { icon: 'info', name: 'Toeristenbureau Wald-Königsleiten', category: 'Gastenkaart, skibus, agenda', distance: 'Wald 126', time: 'ca. 5 min', mode: 'car', cat: 'Boodschappen' }
  ],
  events: [
    { d: '29', m: 'dec', title: 'Wintermarkt Königsleiten', where: 'Königsleiten' },
    { d: '21', m: 'jan', title: 'Maanlichtskiën', where: 'Zillertal Arena · ook 22 feb en 22 mrt' },
    { d: '25', m: 'mrt', title: 'Bergliebe Festival', where: 'Königsleiten · 25 – 28 maart' }
  ],
  tips: [
    ['Twee skigebieden, één week', 'Begin in de Wildkogel-Arena met de rodelbaan van 14 km en ga daarna een dag naar de Zillertal Arena voor de hoge pistes.'],
    ['Na het skiën de sauna in', 'De Heuboden heeft een eigen sauna. Daarna eten aan de lange tafel bij de houtkachel.'],
    ['Zomer: de watervallen', 'De Krimmler Watervallen liggen op 10 minuten rijden. Ga ’s ochtends vroeg, dan is het pad nog rustig.']
  ]
};

// Namen per appartement (voorstel, eigenaar kiest). Sleutels blijven intern gelijk.
window.VH_NAMES = { 'Boven groot': 'Heuboden', 'Beneden': 'Stube', 'Boven klein': 'Kammerl', 'Boven samen': 'Heuboden + Kammerl', 'Hele huis': 'Hele huis' };
// Per-site configuratie (voorbeeldhuizen): site.js zet window.VH_SITE. Zonder VH_SITE gelden de Trattenbach-waarden.
window.vhC = function (v) { var l = (document.documentElement.lang || 'nl').slice(0, 2), D = (window.VH_CTR || {})[l]; if (!D || l === 'nl') return v; var f = function (x) { if (typeof x === 'string') return D[x] !== undefined ? D[x] : x; if (Array.isArray(x)) return x.map(f); if (x && typeof x === 'object') { var o = {}; for (var k in x) o[k] = f(x[k]); return o; } return x; }; return f(v); };
window.vhS = function (k, d) { var S = window.VH_SITE; return window.vhC(S && S[k] !== undefined ? S[k] : d); };
window.vhHouse = function () { var S = window.VH_SITE, H = window.VH_DATA.houses; return (S && H[S.house]) || H.trattenbach; };
window.vhName = function (k) { return (window.VH_NAMES && window.VH_NAMES[k]) || k; };
// Per appartement: ligging, korte tekst, foto's per ruimte.
window.VH_UNITINFO = {
  'Boven groot': { where: 'Bovenverdieping, groot', intro: 'Het hart van het huis: een woonkamer onder het open dak met vide, een lange tafel voor tien tot twaalf, houtkachel en een eigen sauna. Drie slaapkamers voor tien gasten.',
    photos: [['groot-vide', 'Woonkamer met vide onder het open dak'], ['groot-lounge', 'Lounge met grote hoekbank'], ['groot-eettafel', 'Lange eettafel'], ['groot-keuken', 'Keuken'], ['groot-slaap1', 'Slaapkamer met 2-persoonsbed'], ['groot-slaap2', 'Slaapkamer met stapelbed'], ['groot-bad', 'Badkamer met twee wastafels'], ['groot-sauna', 'Eigen sauna']] },
  'Beneden': { where: 'Begane grond', intro: 'Gelijkvloers met openslaande deuren naar het terras, een eigen ski- en schoenenruimte en drie badkamers. Fijn voor gezinnen met kinderen en wie liever geen trap neemt.',
    photos: [['ben-woon', 'Woonkamer'], ['ben-eet', 'Eettafel en keuken'], ['ben-keuken', 'Keuken'], ['ben-slaap1', 'Slaapkamer met 2-persoonsbed'], ['ben-stapel', 'Kamer met stapelbedden'], ['ben-bad', 'Badkamer met inloopdouche'], ['ben-terrasdeur', 'Openslaande deuren naar het terras'], ['ben-kapstok', 'Kapstok bij de entree']] },
  'Boven klein': { where: 'Bovenverdieping, klein', intro: 'Knus appartement voor vier met eigen houtkachel en eethoek. Via de tussendeur samen te huren met de Heuboden.',
    photos: [['klein-keuken', 'Keuken met eettafel'], ['klein-woon', 'Woonkamer met houtkachel'], ['klein-kachel', 'Zithoek'], ['klein-slaap', 'Slaapkamer met 2-persoonsbed en stapelbed'], ['klein-slaap2', 'Slaapkamer'], ['klein-douche', 'Inloopdouche'], ['klein-wastafel', 'Wastafel']] }
};
