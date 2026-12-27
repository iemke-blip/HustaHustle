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

// Echte datumkiezer (Iemke 13 dec): maanden vanaf vandaag, bladeren met de pijltjes, aankomst en vertrek
// aanklikken. Eén keuze gedeeld door home, appartementpagina en boeken. Op live sites staan bezette nachten uit
// window.VH_BOEK (rpc boek_info, zie preview.js); voorbeeldsites hebben geen (en dus ook geen verzonnen) bezette dagen.
(function () {
  var DAG = 864e5;
  var nu = new Date(), vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate());
  // De kalender opent op de huidige maand, zonder gekozen week (Iemke 23 dec). leeg = de gast koos nog niets;
  // start is dan alleen het ijkpunt voor de prijsregels, niet een gekozen datum.
  var store = { start: vandaag, end: vandaag, leeg: true, wacht: false, gekozen: false, off: 0, subs: [] };
  var meld = function () { store.subs.forEach(function (f) { f(function (x) { return x + 1; }); }); };
  var loc = function (lang) { return lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL'; };
  var naam = function (y, m, lang) { var s = new Date(y, m, 1).toLocaleDateString(loc(lang), { month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1); };
  // Bezette nachten voor de gekozen eenheid. Eenheden die een deel delen sluiten elkaar uit; zonder eenheid = hele huis.
  // Aankomen op iemands vertrekdag en vertrekken op iemands aankomstdag kan wel.
  function bezet(van, tot) {
    var B = window.VH_BOEK; if (!B || !B.bezet || !B.bezet.length) return false;
    var U = B.units || [], ik = U.length === 1 ? U[0] : U.filter(function (u) { return u.title === window.VH_UNIT; })[0];
    return B.bezet.some(function (b) {
      if (!(b.van < tot && b.tot > van)) return false;
      var u = b.unit_id && U.filter(function (x) { return x.id === b.unit_id; })[0];
      return !ik || !u || (u.parts || []).some(function (p) { return (ik.parts || []).indexOf(p) >= 0; });
    });
  }
  var plus1 = function (dt) { return ymd(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1)); };
  var nachtBezet = function (dt) { return bezet(ymd(dt), plus1(dt)); };
  function kies(y, m, d) {
    var dt = new Date(y, m, d);
    if (nachtBezet(dt) && !(store.wacht && dt > store.start && !bezet(ymd(store.start), ymd(dt)))) return;
    store.leeg = false;
    var R = regels(), nn = Math.round((dt - store.start) / DAG);
    var vOk = (!R || vertrekOk(R, ymd(store.start), ymd(dt), nn)) && !bezet(ymd(store.start), ymd(dt));
    if (store.wacht && dt > store.start && nn <= 28 && vOk) { store.end = dt; store.wacht = false; store.gekozen = true; }
    else if (nachtBezet(dt)) { meld(); return; }
    // Eerste klik = alleen aankomst (geen vaste week meer, Iemke 13 dec); de tweede klik kiest het vertrek.
    else { store.start = dt; store.end = dt; store.wacht = true; }
    meld();
  }
  var ymd = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  var regels = function () { var P = window.vhS ? window.vhS('pricing', null) : null, V = window.VHPrijs; return P && V && V.magAankomst ? { P: P, V: V } : null; };
  // Kan een verblijf hier beginnen? Alleen op een toegestane aankomstdag waarop de eigenaar een prijs heeft.
  var aankomstOk = function (R, iso) { return R.V.magAankomst(iso, R.P) && !!R.V.prijsVoor(iso, R.P); };
  var vertrekOk = function (R, a, iso, nn) { return nn <= 28 && R.V.magVertrek(a, iso, R.P) && !!R.V.verblijf(a, nn, R.P); };
  // Eén keer, zodra de prijsregels er zijn: verhuurt de eigenaar deze en volgende maand niet, dan opent de kalender
  // in de eerste maand waarin een gast wel kan aankomen (Iemke 13 dec), anders gewoon op de huidige maand.
  function init() {
    if (store.init) return; var R = regels(); if (!R) return; store.init = true;
    if (!store.leeg) return;
    for (var i = 0; i < 730; i++) {
      var dt = new Date(vandaag.getFullYear(), vandaag.getMonth(), vandaag.getDate() + i);
      if (!aankomstOk(R, ymd(dt)) || nachtBezet(dt)) continue;
      store.start = store.end = dt;
      var off = (dt.getFullYear() - vandaag.getFullYear()) * 12 + dt.getMonth() - vandaag.getMonth();
      if (off > 1 && !store.off) store.off = off;
      return;
    }
  }
  var maandVan = function (k) { var f = new Date(vandaag.getFullYear(), vandaag.getMonth() + store.off + k, 1); return { y: f.getFullYear(), m: f.getMonth(), first: f, days: new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate() }; };
  window.VHKal = {
    // Hook: geeft per zichtbare maand (k = 0, 1) de props voor CalendarMonth. De zichtbare maand is gedeeld
    // (store.off), zodat het prijsblok weet welke periode de gast bekijkt.
    use: function () {
      var Rt = window.React, f = Rt.useState(0)[1];
      Rt.useEffect(function () { store.subs.push(f); return function () { store.subs = store.subs.filter(function (x) { return x !== f; }); }; }, []);
      init();
      return {
        maand: function (k, lang, vol) {
          var M = maandVan(k), y = M.y, m = M.m, first = M.first, days = M.days, last = new Date(y, m, days);
          var past = first > vandaag ? 0 : last < vandaag ? days : vandaag.getDate() - 1;
          var s = store.start, e = store.end, range;
          if (!store.leeg && !(e < first || s > last)) range = [s < first ? 0 : s.getDate(), e > last ? 32 : e.getDate()];
          var booked = vol ? Array.from({ length: days }, function (_, i) { return i + 1; }) : [];
          if (!vol) for (var q = past + 1; q <= days; q++) {
            var dq = new Date(y, m, q);
            if (nachtBezet(dq) && !(store.wacht && dq > store.start && !bezet(ymd(store.start), ymd(dq)))) booked.push(q);
          }
          // Prijsregels (wisseldag, minimum verblijf, periodes zonder prijs): dagen die nu niet te kiezen zijn worden
          // grijs. Eerst aankomstdagen; na de aankomst de mogelijke vertrekdagen.
          var R = regels(), closed = [];
          if (R) {
            var a = ymd(store.start);
            for (var d = past + 1; d <= days; d++) {
              var dt = new Date(y, m, d), iso = ymd(dt), nn = Math.round((dt - store.start) / DAG);
              var ok = store.wacht && dt > store.start ? (vertrekOk(R, a, iso, nn) && !bezet(a, iso)) || (nn >= R.V.minNachten(a, R.P) && aankomstOk(R, iso) && !nachtBezet(dt))
                : store.wacht && iso === a ? true : aankomstOk(R, iso);
              if (!ok) closed.push(d);
            }
          }
          return { month: naam(y, m, lang), days: days, startOffset: (first.getDay() + 6) % 7, past: past, booked: booked, closed: closed, range: range, today: store.off + k === 0 ? vandaag.getDate() : undefined,
            onSelect: function (d) { kies(y, m, d); },
            onPrev: function () { store.off = Math.max(0, store.off - 1); meld(); },
            onNext: function () { store.off = Math.min(23, store.off + 1); meld(); } };
        },
        start: store.start, end: store.end,
        // gekozen: de gast koos zelf aankomst én vertrek (dan toont het prijsblok de prijs voor die periode);
        // wacht: aankomst gekozen, vertrek nog niet.
        gekozen: store.gekozen, wacht: store.wacht, leeg: store.leeg,
        klaar: !store.leeg && !store.wacht && store.end > store.start,
        // Gekozen periode is (intussen, of na wisselen van appartement) bezet.
        bezet: !store.leeg && !store.wacht && store.end > store.start && bezet(ymd(store.start), ymd(store.end)),
        iso: function (d) { return ymd(d || store.start); },
        nachten: Math.round((store.end - store.start) / DAG),
        // Laagste prijs per nacht in de zichtbare maanden (aantal = 1 of 2), voor "vanaf" dat meebeweegt.
        vanafZicht: function (aantal) {
          var R = regels(), lo = null; if (!R) return null;
          for (var k = 0; k < (aantal || 2); k++) { var M = maandVan(k);
            for (var d = 1; d <= M.days; d++) { var dt = new Date(M.y, M.m, d); if (dt < vandaag) continue;
              var v = R.V.prijsVoor(ymd(dt), R.P); if (v && (lo == null || v < lo)) lo = v; } }
          return lo;
        },
        tekst: function (lang) {
          var f1 = function (d, o) { return d.toLocaleDateString(loc(lang), o); };
          return f1(store.start, { day: 'numeric', month: 'short' }) + ' – ' + f1(store.end, { day: 'numeric', month: 'short', year: 'numeric' });
        }
      };
    }
  };
})();
// Soort ruimte uit een naam of fotobijschrift (NL/EN/DE). Het woord dat het eerst voorkomt telt: "Badkamer bij slaapkamer 1" = bad.
window.vhSoort = function (n) {
  var K = { slaap: /slaap|stapelbed|master|kinderkamer|bedroom|bunk|schlaf|kinderzimmer|chambre|suite/, bad: /badkamer|\bbad\b|douche|toilet|\bwc\b|bathroom|shower|badezimmer|\bbäder\b|dusche/,
    keuken: /keuken|kitchen|küche/, eet: /eetkamer|eettafel|eethoek|dining|esszimmer|esstisch|essbereich/, woon: /woonkamer|woonruimte|leefruimte|leefkamer|zitkamer|zithoek|living|salon|wohn|lounge|open haard|fireplace|kamin\b/,
    sauna: /sauna|wellness/, buiten: /buiten|terras|tuin|pergola|veranda|balkon|patio|zwembad|pool|outside|outdoor|garden|terrace|balcony|garten|draußen/ };
  var s = String(n || '').toLowerCase(), best = '', plek = 1e9;
  for (var k in K) { var i = s.search(K[k]); if (i >= 0 && i < plek) { plek = i; best = k; } }
  return best;
};
