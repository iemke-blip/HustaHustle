// Voorbeeldsite per eigenaar: haalt via de previewlink (#token) de huisgegevens op uit
// Supabase en toont ze in de gedeelde gastenwebsite-template (/voorbeeld/template/).
// Elk bezoek wordt door preview_get gelogd in de tijdlijn van de lead (behalve met ?intern).
// Live klantsites (<naam>.huusta.com, live.html zet VH_MODE = 'live') gebruiken dezelfde renderer,
// maar halen de inhoud op via site_get(<naam>) en tonen geen voorbeeldteksten.
(function () {
  var LIVE = window.VH_MODE === 'live';
  // Eigen controle (Iemke, agents): ?intern in de link, daarna onthoudt deze browser het.
  // Dan telt een bezoek niet als "bekeken" door de lead.
  var INTERN = false;
  try {
    if (/[?&]intern\b/.test(location.search)) localStorage.setItem('huusta_intern', '1');
    INTERN = localStorage.getItem('huusta_intern') === '1';
  } catch (e) { INTERN = /[?&]intern\b/.test(location.search); }
  var SUPA = 'https://vnkqiorzrawvhysrbkmj.supabase.co';
  var KEY = 'sb_publishable_G8lA_ooKhC1iCPU9C-BXkA_48HnR1X0';
  var KIT = location.origin + '/voorbeeld/template/'; // absoluut: de <base> wijst naar de fotomap
  var BABEL = ['Chrome', 'Live', 'Share', 'Extra', 'Home', 'Huis3D', 'ZomerDag', 'HuisEerst', 'MaakEigen', 'Surf', 'Sferen', 'HuisCompleet', 'Unit', 'Booking', 'BoekLive', 'Omgeving', 'Guest', 'Privacy', 'App'];

  function message(title, text) {
    document.getElementById('root').innerHTML =
      '<div style="max-width:520px;margin:15vh auto;padding:0 20px;font-family:system-ui,sans-serif;color:#01292f">' +
      '<h1 style="font-size:26px">' + title + '</h1><p style="font-size:17px;line-height:1.5">' + text + '</p></div>';
  }

  function loadScript(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = function () { fail(new Error('Laden mislukt: ' + src)); };
      document.head.appendChild(s);
    });
  }

  // Eigen teksten van de eigenaar, verbeterd in de stijl van de template en vertaald (sales-agent, playbook stap 6):
  //   content.i18n = { stijl, datum, src: {veld: origineel}, nl: {...}, en: {...}, de: {...} }
  // met platte velden intro, houseT, houseP, ben, pills, size, rooms, rules, ownerIntro, ownerTitle, priceNote.
  // Een veld wordt alleen vervangen als het origineel sindsdien niet is veranderd (de eigenaar past het anders zelf aan
  // in mijn.huusta.com; dan geldt zijn eigen tekst). Het origineel blijft altijd bewaard in content zelf.
  var TEKSTVELDEN = ['intro', 'houseT', 'houseP', 'ben', 'pills', 'size', 'rooms', 'rules', 'ownerIntro', 'ownerTitle', 'priceNote'];
  function teksten(c0, L) {
    var I = c0.i18n, T = I && I[L];
    if (!T || !I.src) return c0;
    var c = Object.assign({}, c0, { owner: Object.assign({}, c0.owner), price: Object.assign({}, c0.price) });
    var get = function (o, k) { return k === 'ownerIntro' ? (o.owner || {}).intro : k === 'ownerTitle' ? (o.owner || {}).title : k === 'priceNote' ? (o.price || {}).note : o[k]; };
    var zelfde = function (a, b) { return JSON.stringify(a == null ? '' : a) === JSON.stringify(b == null ? '' : b); };
    TEKSTVELDEN.forEach(function (k) {
      var v = T[k];
      if (v == null || v === '' || (Array.isArray(v) && !v.length) || !zelfde(get(c0, k), I.src[k])) return;
      if (k === 'ownerIntro') c.owner.intro = v; else if (k === 'ownerTitle') c.owner.title = v; else if (k === 'priceNote') c.price.note = v; else c[k] = v;
    });
    return c;
  }

  // Een appartement met zijn teksten in taal L: content.i18n.<taal>.units = { <naam>: {intro, beds, bath, extra, size, rooms, roomPhotos} }.
  // Net als bij teksten(): past de eigenaar de appartementen aan (anders dan i18n.src.units), dan geldt zijn eigen tekst.
  function eenheidIn(c0, u, L) {
    var I = c0.i18n || {}, V = (I[L] || {}).units;
    return Object.assign({}, u, V && (!(I.src || {}).units || JSON.stringify(I.src.units) === JSON.stringify(c0.units)) && V[u.name]);
  }
  window.vhEenheidIn = eenheidIn; // ook voor aanvul.js

  // De oorspronkelijke indeling (kit/Home.jsx, zoals de voorbeeldhuizen op huusta.com) is de standaard voor elk huis en elke stijl
  // (Iemke, 27 dec 2026: in de andere indeling raakten onderdelen kwijt). "Huis eerst" (opzet.js, kit/HuisCompleet.jsx) komt alleen nog
  // met ?opzet=huis (alleen om terug te kijken) of met content.opzet.aan; ?opzet=oud zet hem altijd uit. De links met ?opzet=nieuw&maak
  // die zes eigenaren op 24 dec kregen, tonen dus ook de oorspronkelijke indeling, met "Maak hem van jou" (ja Iemke, 27 dec).
  function nieuweOpzet(h) {
    var q = (/[?&]opzet=(huis|oud)\b/.exec(location.search) || [])[1];
    return !!window.VH_OPZET && !!window.VH_KLEUREN[h.template] && q !== 'oud' && (q === 'huis' || ((h.content || {}).opzet || {}).aan === true);
  }
  // "Maak hem van jou" hoort bij nieuwe voorbeeldsites (houses.opzet_nieuw, gaat vanzelf aan) of komt met ?maak in de link.
  // Niet op klantsites en niet op zelfgemaakte proefsites: daar koos de eigenaar de stijl al.
  function metMaak(h) { return !LIVE && (/[?&]maak\b/.test(location.search) || (h.opzet_nieuw === true && !(h.content || {}).proef)); }

  // Zet de gegevens uit de database om naar de instellingen die de template leest.
  // Alles wat we (nog) niet weten wordt leeg gemaakt, zodat er nooit inhoud van een ander huis verschijnt.
  // L = taal (nl, en, de). Vaste teksten en uitleg bestaan in alle drie; eigen teksten van de eigenaar staan in
  // content (meestal NL) en per taal optioneel in content.i18n.<taal> (zelfde sleutels), dat gaat dan voor.
  function build(h, L) {
    if (nieuweOpzet(h) && (h.content || {}).opzet) {
      var OZ = h.content.opzet, KM = (OZ[L] || {}).kamers;
      h = Object.assign({}, h, { photos: (h.photos || []).filter(function (p) { return (OZ.verberg || []).indexOf(p.key) < 0; }), content: KM ? Object.assign({}, h.content, { roomPhotos: { main: KM } }) : h.content });
    }
    L = L || 'nl';
    var t = function (nl, en, de) { return L === 'en' ? en : L === 'de' ? de : nl; };
    var reg = (h.content || {}).reg;
    var B = JSON.parse(JSON.stringify(window.VH_BASE));
    var c = teksten(h.content || {}, L);
    var pick = function (v, d) { return v === undefined || v === null || v === '' ? d : v; };
    var have = {}; (h.photos || []).forEach(function (p) { have[p.key] = p; });
    var guests = pick(c.guests, h.sleeps || 0);

    var site = B.site;
    site.tpl = h.template || 'alpenlicht';
    site.season = pick(c.season, 'zomer');
    site.storageKey = (LIVE ? 'vh-site-' : 'vh-preview-') + h.id;
    site.adminHref = 'https://mijn.huusta.com'; // beheeromgeving voor eigenaren
    if (!LIVE) site.huustaPrivacy = 'https://huusta.com/privacy/'; // wat Huusta met de gegevens van de eigenaar doet; niet op live sites
    // Hoofdfoto gekozen in "Maak hem van jou": die komt bovenaan, de oorspronkelijke schuift naar zijn plek in het fotoblok.
    var top = (h.keuze || {}).foto && have[h.keuze.foto] ? h.keuze.foto : 'hero', ruil = function (k) { return k === top && have.hero ? 'hero' : k; };
    site.hero = 'img/' + top + '.jpg';
    var rv = reviews(c, L);
    site.reviewCount = rv.badge ? rv.badge.count : 0; site.score = rv.badge && rv.badge.score; site.scoreSource = rv.badge && rv.badge.source;
    site.reviewScores = rv.scores; site.reviewNote = rv.note;
    site.grid = ['living', 'kitchen', 'bedroom', 'terrace', 'extra'].filter(function (k) { return have[k]; }).map(ruil)
      .map(function (k) { return [k, have[k].caption || '']; });
    if (!site.grid.length) site.grid = [['hero', (have.hero && have.hero.caption) || '']]; // de template heeft minstens één foto nodig
    site.facts = pick(c.facts, guests ? [['users', 'Max. ' + guests + t(' gasten', ' guests', ' Gäste')]] : []);
    site.benIcons = pick(c.benIcons, ['badge-check', 'map-pin', 'heart']).slice(0, (c.ben || []).length); // één icoon per voordeel
    site.pillIcons = (c.pills || []).map(function (_, i) { return (c.pillIcons || [])[i] || 'check'; });
    site.rooms = { main: pick(c.rooms, []) };
    site.roomsTitle = t('Indeling', 'Layout', 'Aufteilung');
    site.size = pick(c.size, '');
    site.sfeerTitle = pick(c.sfeerTitle, t('Zo voelt een week in ', 'A week at ', 'Eine Woche in ') + (h.name || t('dit huis', 'this house', 'diesem Haus')));
    site.sfeerIntro = pick(c.sfeerIntro, '');
    site.stories = pick(c.stories, []);
    site.sfeerGrid = ['detail', 'sfeer1', 'sfeer2', 'sfeer3'].filter(function (k) { return have[k]; })
      .map(function (k) { return [k + '.jpg', have[k].caption || '']; });
    site.food = pick(c.food, []);
    site.foodTitle = pick(c.foodTitle, t('Uit eten', 'Eating out', 'Essen gehen'));
    site.foodSource = t('De eigenaar zet hier eigen favorieten en tips bij.', 'The owner adds their own favourites and tips here.', 'Der Eigentümer ergänzt hier eigene Lieblingsadressen und Tipps.');
    site.areaPics = [];
    site.tips = undefined;
    site.cats = ['Alles'];
    site.amen = pick(c.amen, []); // voorzieningen pas tonen als de eigenaar ze heeft ingevuld
    site.rules = pick(c.rules, []);
    site.guestTip = pick(c.guestTip, '');
    site.wifi = ['', ''];
    site.maxNote = guests ? t('Maximaal ' + guests + ' gasten, kinderen meegeteld.', 'Maximum ' + guests + ' guests, including children.', 'Höchstens ' + guests + ' Gäste, Kinder mitgezählt.') : '';
    site.peakLabel = pick((c.price || {}).peak, '');
    site.changeNote = ''; // geen standaardtekst van de template ("wisseldag zaterdag"); regels komen uit de prijsregels
    site.bookingNo = LIVE ? '' : 'VOORBEELD';
    site.adres = pick(c.address, ''); // openbaar adres: alleen als de eigenaar het zelf invult (mijn.huusta.com, Omgeving)
    delete site.floorplan; delete site.roomPhotos; delete site.unitCards;
    site.unitCards = [];
    if (c.coords) {
      site.weather = { lat: c.coords[0], lon: c.coords[1], tz: pick(c.tz, 'Europe/Amsterdam'), label: pick(c.place, h.region || '') };
      delete site.weatherQuery;
    } else {
      delete site.weather;
      // Geen coördinaten: het klimaatoverzicht zoekt de ligging zelf op via plaats/regio/land.
      site.weatherQuery = { plaats: pick(c.place, ''), regio: pick(h.region, ''), land: pick(h.country, ''), label: pick(c.place, h.region || '') };
    }

    var price = c.price || {};
    // Geen eigen prijs bekend: op voorbeeldsites een duidelijk gelabelde prijsindicatie (zie prijsIndicatie hieronder).
    var PI = LIVE ? null : prijsIndicatie(c, price, L);
    if (PI) price = Object.assign({}, price, { from: PI.from, top: PI.top });
    site.prijsBasis = PI ? PI.basis : [];
    site.prijsBasisTitle = PI ? PI.basisTitle : '';
    site.prijsUitleg = PI ? PI.uitleg : '';
    // Prijsmodel voor de prijs per periode (Home.jsx PrijsKaart, boekscherm): de prijsregels van de eigenaar
    // (content.pricing, ingesteld op mijn.huusta.com) of de schatting. Alleen een prijstekst = geen model.
    var V = window.VHPrijs, PM = null;
    if (V && prijsModel(c.pricing)) PM = c.pricing;
    else if (V && PI) PM = Object.assign(V.schatting(c.prijsindicatie) || {}, { discounts: (c.pricing || {}).discounts });
    site.pricing = PM;
    site.prijsSchatting = !!(PM && PI);
    // "Vanaf" = laagste prijs per nacht in het komende jaar volgens het model (een eigen price.from gaat voor).
    if (PM && !(Number(price.from) > 0)) { var lo = V.vanaf(PM); if (lo) price = Object.assign({}, price, { from: lo }); }
    var data = B.data;
    var land = window.VH_WOORD ? window.VH_WOORD(L, h.country || '') : h.country || '';
    data.houses.main = {
      name: h.name || t('Jouw vakantiehuis', 'Your holiday home', 'Ihr Ferienhaus'), place: pick(c.place, h.region || ''), region: pick(h.region, ''), alt: pick(c.alt, land),
      guests: guests, from: pick(price.from, 0), photos: (h.photos || []).length, owner: pick((c.owner || {}).name, ''),
      address: c.address ? c.address : pick(c.place, h.region || '') + (land ? ', ' + land : ''), coords: c.coords || [0, 0], units: null,
    };
    data.units.main = { max: guests, beds: '', bath: '', extra: '', from: pick(price.from, 0), top: pick(price.top, pick(price.from, 0)), clean: pick(price.clean, 0) };
    // Meerdere verhuurbare eenheden (appartementen/kamers) in één huis, zoals Trattenbach 21:
    //   content.units [{name, max, beds, bath, extra, size, intro, from, top, clean, rooms:[[ruimte, tekst]], photo:'<foto-key>', photos:['<key>'],
    //                   roomPhotos:[[ruimte, ['<key>' of 'https://…'], tekst]]}]   (roomPhotos: elke foto van dit appartement bij zijn ruimte)
    // Vanaf 2 eenheden: kaarten op de home, een keuze in zoekbalk/kalender en een pagina per eenheid.
    var UN = (c.units || []).filter(function (u) { return u && u.name; }).map(function (u) { return eenheidIn(h.content || {}, u, L); });
    if (UN.length > 1) {
      var cap = function (k) { return (have[k] && have[k].caption) || ''; };
      data.units = {};
      site.unitPhotos = {};
      UN.forEach(function (u) {
        var ks = (u.photos || []).filter(function (k) { return have[k]; });
        if (u.photo && have[u.photo] && ks.indexOf(u.photo) < 0) ks.unshift(u.photo);
        // Alle foto's van dit appartement: eerst de hoofdfoto's, dan die per ruimte. Elke foto één keer.
        var FO = ks.map(function (k) { return ['img/' + k + '.jpg', cap(k)]; });
        (u.roomPhotos || []).forEach(function (r) { (r[1] || []).forEach(function (p) {
          var f = /^https:\/\//.test(p) ? p : have[p] ? 'img/' + p + '.jpg' : '', al = FO.filter(function (x) { return x[0] === f; })[0];
          if (al) al[1] = r[0]; else if (f) FO.push([f, r[0]]);
        }); });
        data.units[u.name] = { max: Number(u.max) || 0, beds: u.beds || '', bath: u.bath || '', extra: u.extra || '', intro: u.intro || '', size: u.size || '', where: u.where || '',
          from: Number(pick(u.from, pick(price.from, 0))) || 0, top: Number(pick(u.top, pick(u.from, pick(price.top, pick(price.from, 0))))) || 0, clean: Number(pick(u.clean, pick(price.clean, 0))) || 0,
          photos: FO };
        site.unitPhotos[u.name] = FO.length ? FO[0][0] : ''; // geen eigen foto: dat staat er dan, nooit de foto van een ander appartement
        if (u.rooms && u.rooms.length) site.rooms[u.name] = u.rooms;
      });
      data.houses.main.units = UN.map(function (u) { return u.name; });
      site.unitCards = data.houses.main.units;
      site.unit = UN[0].name;
      site.unitMoreText = pick(((c.i18n || {})[L] || {}).unitsMore, pick(c.unitsMore, ''));
      site.unitSoort = soortEenheid(h, UN);
    }
    // Prijs per periode per eenheid: de prijsregels gelden voor het huis; een eenheid met een eigen vanaf-prijs
    // rekent naar verhouding (pf = eenheid.from / huis.from).
    var hf = Number(price.from) || 0;
    // Een eenheid zonder eigen prijs bij meerdere eenheden (bijv. alleen samen te huur): geen prijs per periode (pf null).
    var eigenFrom = {}; UN.forEach(function (u) { eigenFrom[u.name] = Number(u.from) > 0; });
    Object.keys(data.units).forEach(function (k) { var x = data.units[k];
      x.pf = UN.length > 1 && !eigenFrom[k] && !PI ? null : PM && hf > 0 && x.from > 0 ? x.from / hf : 1; }); // schatting: geldt per eenheid
    // Live: percentage en maximum van de verhuurbare eenheid (scherm Kanalen), dezelfde als waarmee de server en de platforms rekenen.
    var BU = (LIVE && window.VH_BOEK && window.VH_BOEK.units) || [];
    Object.keys(data.units).forEach(function (k) { var x = data.units[k];
      var bu = BU.length === 1 ? BU[0] : BU.filter(function (q) { return q.title.trim().toLowerCase() === k.trim().toLowerCase(); })[0];
      if (bu) { if (PM) x.pf = Number(bu.pct) / 100 || 1; x.max = bu.max || x.max; } });
    var o = c.owner || {};
    data.owner = { name: pick(o.name, ''), photo: have.owner ? 'img/owner.jpg' : '', title: pick(o.title, eigenaarTitel(o, t)),
      intro: pick(o.intro, ''), cv: (o.cv || []) };
    data.socials = [];
    data.reviews = rv.list; data.events = []; data.places = []; data.tips = pick(c.tips, []);
    // Wat de eigenaar in de beheeromgeving (mijn.huusta.com) invult: omgeving, agenda en webcam.
    var ICON = { 'Eten en drinken': 'utensils', 'Skiën': 'mountain-snow', 'Wandelen en fietsen': 'footprints', 'Met kinderen': 'baby',
      'Cultuur': 'landmark', 'Boodschappen': 'shopping-basket', 'Water': 'waves', 'Safari en natuur': 'paw-print' };
    data.places = (c.places || []).filter(function (p) { return p && p.name; }).map(function (p) {
      return { icon: p.icon || ICON[p.cat] || 'map-pin', name: p.name, category: p.category || p.cat || '', distance: p.distance || '',
        time: p.time || '', mode: p.mode || 'car', cat: p.cat || '', tip: p.why || '', coords: p.coords || undefined };
    });
    if (data.places.length) site.cats = ['Alles'].concat(data.places.map(function (p) { return p.cat; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }));
    var MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'], vandaag = new Date().toISOString().slice(0, 10);
    data.events = (c.agenda || []).filter(function (e) { return e && e.title && e.date && (e.to || e.date) >= vandaag; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 6).map(function (e) {
        return { d: e.date.slice(8, 10), m: MND[Number(e.date.slice(5, 7)) - 1], title: e.title, where: e.where || '' };
      });
    var cam = (c.webcams || []).filter(function (w) { return w && (w.src || w.href); })[0];
    if (cam) { site.webcam = cam; c.cam = c.cam || cam.title; }

    var ov = B.ov;
    ov.intro = pick(c.intro, '');
    ov.heroAlt = pick(have[top] && have[top].caption, h.name || '');
    ov.ben = pick(c.ben, []);
    ov.houseT = pick(c.houseT, h.name || '');
    ov.houseP = pick(c.houseP, '');
    ov.pills = pick(c.pills, []);
    ov.areaT = pick(c.areaT, t('De omgeving', 'The area', 'Die Umgebung'));
    ov.agendaT = pick(c.agendaT, t('Agenda in de buurt', 'Events nearby', 'Veranstaltungen in der Nähe'));
    ov.cam = pick(c.cam, t('Webcam in de buurt', 'Webcam nearby', 'Webcam in der Nähe'));
    ov.contact = pick(c.contact, t('Telefoon en e-mail van de eigenaar', 'Owner’s phone and email', 'Telefon und E-Mail des Eigentümers'));
    ov.reg = LIVE ? (reg ? t('Registratienummer ', 'Registration number ', 'Registrierungsnummer ') + reg : '')
      : t('Voorbeeld van je nieuwe website, gemaakt door Huusta. Nog niet openbaar.', 'Preview of your new website, made by Huusta. Not public yet.', 'Vorschau Ihrer neuen Website, erstellt von Huusta. Noch nicht öffentlich.');
    // Datums en aantallen in de zoekbalk en kalender: in andere talen die van de template zelf.
    if (L !== 'nl') ['cin', 'cout', 'guests', 'feb', 'mar'].forEach(function (k) { delete ov[k]; });
    // Gasten in de zoekbalk: nooit meer dan het huis toelaat (standaard 6, of minder als het maximum lager is).
    if (guests) ov.guests = Math.min(6, guests) + t(' gasten', ' guests', ' Gäste');
    var note = PI ? PI.note : pick(price.note, '');
    directBoeken(c, site, L);
    if (site.bureau) ov.trust = t('Boeken via ', 'Book through ', 'Buchung über ') + site.bureau;
    var out ={ site: site, data: data, ov: ov, note: note, lang: L };
    // Lege blokken aanvullen met feiten en (op voorbeeldsites) uitleg hoe we ze vullen; zie aanvul.js.
    if (window.VH_AANVUL) window.VH_AANVUL(h, c, out, LIVE);
    if (nieuweOpzet(h)) window.VH_OPZET(h, h.content || {}, c, out, LIVE);
    return out;
  }

  // Hoe we de eenheden noemen: appartement, kamer, huis, of (gemengd) verblijf. content.unitsSoort gaat voor. Woorden: vhMeer in kit/Chrome.jsx.
  function soortEenheid(h, U) {
    var c = h.content || {}, elk = function (re) { return U.every(function (u) { return re.test(u.name); }); };
    return c.unitsSoort || (elk(/appartement|apartment|studio/i) || /^appartementen\b/i.test(h.name || '') || /^(twee|drie|vier|vijf|zes) appartementen\b(?! en )/i.test(c.unitsMore || '') ? 'appartement' : elk(/\bkamers?\b/i) ? 'kamer' : elk(/huis|\bcas(a|etta|ita)\b|villa|chalet|g[iî]te/i) ? 'huis' : 'verblijf');
  }

  // Direct boeken (Iemke 16 dec): extra's die de eigenaar op mijn.huusta.com (Promotie) aanzet, plus de terugkeercode
  // voor oud-gasten. content.direct = { extras: { <sleutel>: { aan, tekst } }, eigen: [{ titel, tekst }] },
  // content.terugkeer = { aan, code, pct, min_nights }. Het blok staat in kit/Extra.jsx (VHDirect).
  // Live: alleen wat de eigenaar aanzette (anders geen blok). Voorbeeldsite: zonder eigen keuze een gemarkeerd voorbeeld.
  // site.codes = geldige kortingscodes voor het boekingsformulier (aanbiedingen met code + terugkeercode).
  function directBoeken(c, site, L) {
    var dx = c.direct || {}, ex = dx.extras || {};
    // Verhuurbureau (content.direct = { uit: true, via: '<naam>' }): boekingen via Booking en Belvilla zijn daar ook omzet, dus geen pleidooi voor direct boeken.
    if (dx.uit) { site.bureau = String(dx.via || '').trim(); site.direct = null; site.terugkeer = null; site.codes = []; return; }
    var items = Object.keys(ex).filter(function (k) { return ex[k] && ex[k].aan; })
      .map(function (k) { return { key: k, tekst: String(ex[k].tekst || '').trim() }; });
    var eigen = (dx.eigen || []).filter(function (e) { return e && String(e.titel || '').trim(); })
      .map(function (e) { return { titel: String(e.titel).trim(), tekst: String(e.tekst || '').trim() }; });
    var tk = c.terugkeer || {};
    var terug = tk.aan && Number(tk.pct) > 0 && String(tk.code || '').trim() ? { pct: Number(tk.pct), code: String(tk.code).trim().toUpperCase(), min: Number(tk.min_nights) || 0 } : null;
    if (items.length || eigen.length || terug) site.direct = { items: items, eigen: eigen, terugkeer: terug ? { pct: terug.pct } : null };
    else site.direct = LIVE ? null : { voorbeeld: true, items: ['geenkosten', 'welkom', 'vroeglaat', 'beddengoed', 'annuleren', 'contact'].map(function (k) { return { key: k, tekst: '' }; }), eigen: [], terugkeer: { pct: 10 } };
    site.terugkeer = terug;
    var vandaag = new Date().toISOString().slice(0, 10);
    site.codes = (c.promos || []).filter(function (p) { return p && p.active && String(p.code || '').trim() && Number(p.pct) > 0 && (!p.to || p.to >= vandaag); })
      .map(function (p) { return { code: String(p.code).trim(), pct: Number(p.pct), from: p.from || '', to: p.to || '', min_nights: Number(p.min_nights) || 0, titel: p.title || '' }; });
    if (terug) site.codes.push({ code: terug.code, pct: terug.pct, min_nights: terug.min, titel: L === 'en' ? 'Returning guest' : L === 'de' ? 'Stammgast' : 'Terugkerende gast' });
  }

  // Heeft de eigenaar prijsregels ingesteld? (een basisprijs of minstens één seizoen met prijs)
  function prijsModel(p) {
    return !!(p && (Number(p.base) > 0 || (p.seasons || []).some(function (x) { return x && x.from && x.to && Number(x.price) > 0; })));
  }

  // Prijsindicatie voor voorbeeldsites van huizen zonder eigen prijs (de eigen site noemt er geen, of "op aanvraag").
  //   content.prijsindicatie = { from, top, n, gasten, periode:['JJJJ-MM-DD','JJJJ-MM-DD'], datum:'JJJJ-MM-DD', bron:'Booking.com',
  //                              basis:[{name, url, prijs, plaats}] }  (sales-agent, playbook stap 6 "Prijsindicatie")
  // from = 25e percentiel van de prijs per nacht van ~10 vergelijkbare huizen in de buurt, in een rustige week.
  // Nooit op live sites, en nooit als de eigenaar zelf een prijs heeft (price.from > 0): dan geldt altijd zijn eigen prijs.
  var MND_KORT = { nl: ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    de: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'] };
  function prijsIndicatie(c, price, L) {
    var P = c.prijsindicatie, van = Math.round(Number(P && P.from) || 0);
    if (Number(price.from) > 0 || !(van > 0)) return null;
    var t = function (nl, en, de) { return L === 'en' ? en : L === 'de' ? de : nl; };
    var dag = function (d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? Number(m[3]) + ' ' + MND_KORT[L][Number(m[2]) - 1] + ' ' + m[1] : ''; };
    var eur = function (n) { return '€ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var per = P.periode || [], wk = per[0] ? dag(per[0]) + (per[1] ? ' – ' + dag(per[1]) : '') : '';
    var bron = P.bron || 'Booking.com', n = Number(P.n) || (P.basis || []).length;
    var wie = [n ? n + t(' vergelijkbare vakantiehuizen in de buurt op ', ' comparable holiday homes nearby on ', ' vergleichbaren Ferienhäusern in der Nähe auf ') + bron
      : t('vergelijkbare vakantiehuizen in de buurt', 'comparable holiday homes nearby', 'vergleichbaren Ferienhäusern in der Nähe')];
    var extra = [P.gasten ? P.gasten + t(' gasten', ' guests', ' Gäste') : '', wk, P.datum ? t('gemeten ', 'checked ', 'Stand ') + dag(P.datum) : ''].filter(Boolean).join(', ');
    var uitleg = t('Dit is nog geen prijs van de eigenaar, maar een schatting. De vanaf-prijs komt van ', 'This is not the owner’s price yet, but an estimate. The from-price is based on ', 'Dies ist noch kein Preis des Eigentümers, sondern eine Schätzung. Der Ab-Preis beruht auf ') +
      wie + (extra ? ' (' + extra + ')' : '') + '. ' +
      t('Voor een gekozen periode rekenen we er het seizoen en de Nederlandse schoolvakanties bij. Met Huusta stelt de eigenaar zelf de prijzen en kortingen in; daarna rekent de site de prijs per nacht automatisch uit en staat dezelfde prijs ook op Airbnb en Booking.com.',
        'For a chosen period we add the season and Dutch school holidays. With Huusta the owner sets their own prices and discounts; the site then works out the nightly price automatically, and the same price appears on Airbnb and Booking.com.',
        'Für einen gewählten Zeitraum rechnen wir Saison und niederländische Schulferien hinzu. Mit Huusta legt der Eigentümer Preise und Rabatte selbst fest; die Website berechnet den Preis pro Nacht dann automatisch, und derselbe Preis steht auch bei Airbnb und Booking.com.');
    var note = t('Prijsindicatie: vanaf ca. ', 'Price indication: from approx. ', 'Preisindikation: ab ca. ') + eur(van) + t(' per nacht. ', ' per night. ', ' pro Nacht. ') + uitleg;
    var basis = (P.basis || []).filter(function (b) { return b && b.name && /^https:\/\/www\.booking\.com\//.test(b.url || ''); }).slice(0, 3)
      .map(function (b) { return { name: b.name, url: b.url, place: b.plaats || '', price: Number(b.prijs) > 0 ? eur(b.prijs) + t(' per nacht', ' per night', ' pro Nacht') : '' }; });
    return { from: van, top: Math.max(van, Math.round(Number(P.top) || 0)), note: note, uitleg: uitleg, basis: basis,
      basisTitle: t('Vergeleken met onder andere', 'Compared with, among others', 'Verglichen u. a. mit') };
  }

  // Kop boven "wie wij zijn": enkelvoud of meervoud passend bij de eigenaar(s).
  //   meerdere namen ("Anna en Mark", "Tom, Linda", "Familie X", "De eigenaren") -> "Hoi, wij zijn ..."
  //   één naam -> "Hoi, ik ben ...", tenzij de eigen tekst in de wij-vorm staat: dan neutraal "Maak kennis met ...".
  //   content.owner.plural (true/false) gaat voor de automatische inschatting.
  function eigenaarTitel(o, t) {
    var n = String(o.name || '').trim();
    if (!n) return '';
    var meer = typeof o.plural === 'boolean' ? o.plural
      : /,|&|\s(en|and|und|et|y|e)\s|^(de\s+)?famil|^fam\.|eigenaren|owners/i.test(n);
    if (/^de\s/i.test(n)) n = n.charAt(0).toLowerCase() + n.slice(1); // "De eigenaren" midden in een zin
    if (meer) return t('Hoi, wij zijn ', 'Hi, we are ', 'Hallo, wir sind ') + n;
    if (typeof o.plural !== 'boolean' && /\b(wij|we|ons|onze)\b/i.test(o.intro || '')) return t('Maak kennis met ', 'Meet ', 'Lernen Sie ') + n + t('', '', ' kennen');
    return t('Hoi, ik ben ', 'Hi, I’m ', 'Hallo, ich bin ') + n;
  }

  // Gastenreviews uit houses.content (beheerd in mijn.huusta.com en het CRM, of door de sales-agent van de eigen site gehaald).
  //   content.reviews      [{name, from, date:'JJJJ-MM', score, scale, text, source, url, stay, hidden}]
  //   content.reviewScores [{source, score, scale, count, url}]  totaalscore per platform (Booking, Airbnb, Google), met link
  // Verborgen reviews tellen nergens mee. Onder de reviews staat altijd waar ze vandaan komen (regels ACM).
  var MAANDEN = {
    nl: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'] };
  function reviews(c, L) {
    L = L || 'nl';
    var t = function (nl, en, de) { return L === 'en' ? en : L === 'de' ? de : nl; };
    var num = function (v) { var n = Number(String(v == null ? '' : v).replace(',', '.')); return v === '' || v == null || isNaN(n) ? undefined : n; };
    var list = (c.reviews || []).filter(function (r) { return r && !r.hidden && r.text && String(r.text).trim(); })
      .sort(function (a, b) { return String(b.date || '') < String(a.date || '') ? -1 : 1; })
      .map(function (r) {
        var d = /^(\d{4})-(\d{2})/.exec(r.date || '');
        var sc = num(r.score), scale = num(r.scale) || 10;
        return { name: r.name || t('Gast', 'Guest', 'Gast'), origin: r.from || '', date: d ? MAANDEN[L][Number(d[2]) - 1] + ' ' + d[1] : (r.date || ''),
          score: sc, scale: scale, source: r.source || t('Eigen gasten', 'Own guests', 'Eigene Gäste'), stay: r.stay || '', text: String(r.text).trim() };
      });
    var scores = (c.reviewScores || []).map(function (s) {
      return { source: s.source, score: num(s.score), scale: num(s.scale) || 10, count: Math.round(num(s.count) || 0), url: s.url || '' };
    }).filter(function (s) { return s.source && s.score && s.count; });
    // Eigen reviews met een cijfer tellen als eigen score (omgerekend naar 10), als er geen platform met meer reviews is.
    var eigen = list.filter(function (r) { return typeof r.score === 'number'; });
    var all = scores.slice();
    if (eigen.length) {
      var gem = eigen.reduce(function (t, r) { return t + r.score * 10 / r.scale; }, 0) / eigen.length;
      all.push({ source: t('deze site', 'this site', 'diese Website'), score: Math.round(gem * 10) / 10, scale: 10, count: eigen.length });
    }
    var badge = all.sort(function (a, b) { return b.count - a.count; })[0];
    var bronnen = list.map(function (r) { return r.source; }).concat(scores.map(function (s) { return s.source; }))
      .filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    var note = bronnen.length ? t('Waar deze reviews vandaan komen: ', 'Where these reviews come from: ', 'Woher diese Bewertungen stammen: ') + bronnen.join(', ') +
      t('. We tonen alle reviews van echte gasten, ook kritische, met de nieuwste eerst. Scores van Booking.com, Airbnb en Google zijn het gemiddelde op dat platform; klik erop om alle reviews daar te lezen.',
        '. We show all reviews from real guests, including critical ones, newest first. Scores from Booking.com, Airbnb and Google are the average on that platform; click one to read all reviews there.',
        '. Wir zeigen alle Bewertungen echter Gäste, auch kritische, die neuesten zuerst. Punktzahlen von Booking.com, Airbnb und Google sind der Durchschnitt auf der jeweiligen Plattform; klicken Sie darauf, um dort alle Bewertungen zu lesen.') +
      (eigen.length ? t(' De score van deze site is het gemiddelde van de reviews hierboven.', ' The score for this site is the average of the reviews above.', ' Die Punktzahl dieser Website ist der Durchschnitt der Bewertungen oben.') : '') : '';
    return { list: list, scores: scores, badge: badge, note: note };
  }

  // cfgs = { nl, en, de }: per taal de uitkomst van build(). De taalknop wisselt tussen deze drie.
  // Prijsblok rustig houden (Iemke 13 dec): een lange prijstekst toont eerst één korte zin,
  // de rest klapt open met "Alle prijzen".
  var NOOT_MAX = 120;
  function NootMeer(p) {
    var R = window.React, st = R.useState(false), open = st[0], zet = st[1];
    var lab = p.lang === 'en' ? ['All prices', 'Less'] : p.lang === 'de' ? ['Alle Preise', 'Weniger'] : ['Alle prijzen', 'Minder'];
    var knop = R.createElement('button', { type: 'button', onClick: function () { zet(!open); },
      style: { background: 'none', border: 0, padding: 0, font: 'inherit', color: 'var(--accent, inherit)', textDecoration: 'underline', cursor: 'pointer' } },
      open ? lab[1] : lab[0]);
    return R.createElement('span', null, open ? p.tekst : p.kort, ' ', knop);
  }
  function korteNoot(tekst, lang) {
    if (!tekst || typeof tekst !== 'string' || tekst.length <= NOOT_MAX || !window.React) return tekst;
    // Hele zinnen zolang het past (een korte eerste zin als "Per week." krijgt zo zijn vervolg mee).
    var zinnen = tekst.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý€(])/), kort = '';
    for (var i = 0; i < zinnen.length && (kort + ' ' + zinnen[i]).trim().length <= NOOT_MAX; i++) kort = (kort + ' ' + zinnen[i]).trim();
    kort = kort || tekst.slice(0, NOOT_MAX).replace(/[\s,;:(]+\S*$/, '') + '…';
    return window.React.createElement(NootMeer, { tekst: tekst, kort: kort, lang: lang });
  }

  function apply(cfgs) {
    var cur = function (l) { return cfgs[l] || cfgs.nl; };
    window.VH_SITE = Object.assign({}, cfgs.nl.site); // kopie: wisselen mag de NL-instellingen niet overschrijven
    window.VH_DATA = Object.assign(window.VH_DATA || {}, cfgs.nl.data);
    var I = window.VH_I18N, T0 = I.T, D0 = I.data, setL = I.setLang;
    I.T = function (l) { var cfg = cur(l); return Object.assign({}, T0(cfg.lang), cfg.ov, { note: function () { return korteNoot(cfg.note, cfg.lang); } }); };
    // Alleen de nieuwsbrief-teksten van de template per taal; omgeving, agenda en eigenaar komen uit cfg.
    I.data = function (l) { var d = l === 'en' || l === 'de' ? D0(l) : null; return d ? { news: d.news } : null; };
    // Standaard Nederlands (eigenaren en leads zijn Nederlands); de gekozen taal onthoudt de template zelf.
    I.pickLang = function () { return 'nl'; };
    I.setLang = function (l) { var cfg = cur(l); setL(cfg.lang); Object.assign(window.VH_SITE, cfg.site); Object.assign(window.VH_DATA, cfg.data); };
  }

  // "Maak hem van jou" (kit/MaakEigen.jsx): de eigenaar wisselt sfeer, kleur en hoofdfoto en de site bouwt zich meteen opnieuw op.
  // Wanneer: zie metMaak. Met ?intern wordt er niets verstuurd.
  function maakEigen(h, bouw, cfgs) {
    var token = location.hash.replace(/^#/, '').trim(), sleutel = 'vh-keuze-' + h.id, O = (h.content || {}).opzet || {}, eerst = { sfeer: h.template, kleur: 'eigen', foto: nieuweOpzet(h) && O.gevel || 'hero' };
    // In de oorspronkelijke indeling zijn alle zeven stijlen te kiezen.
    if (!nieuweOpzet(h)) window.VH_KLAAR = Object.keys(window.VH_SFEREN);
    var goed = function (k) { return k && (k.sfeer === h.template || window.VH_KLAAR.indexOf(k.sfeer) >= 0) && window.VH_KLEUREN[k.sfeer] && window.VH_PALET[k.kleur] !== undefined && (h.photos || []).some(function (p) { return p.key === k.foto; }) ? k : null; };
    var bewaard = null; try { bewaard = JSON.parse(localStorage.getItem(sleutel) || 'null'); } catch (e) { /* geen opslag */ }
    var antw = {}; try { antw = JSON.parse(localStorage.getItem(sleutel + '-a') || '{}') || {}; } catch (e) { /* geen opslag */ }
    var M = window.VH_MAAK = { eerst: eerst, vergelijk: (h.content || {}).vergelijker ? location.origin + '/p/vergelijk.html' + (INTERN ? '?intern' : '') + location.hash : '',
      fotos: (h.photos || []).filter(function (p) { return p.key !== 'owner'; }).map(function (p) { return { key: p.key, src: 'img/' + p.key + '.jpg', bij: p.caption || '' }; }), huis: window.VHOpbrengst.huis(h), keuze: goed(bewaard) || goed(h.ontwerp) || eerst, intern: INTERN,
      kies: function (deel) {
        M.keuze = Object.assign({}, M.keuze, deel);
        try { localStorage.setItem(sleutel, JSON.stringify(M.keuze)); } catch (e) { /* geen opslag */ }
        bouw(M.keuze); Object.assign(window.VH_SITE, cfgs.nl.site); window.dispatchEvent(new Event('vh-keuze'));
      },
      antwoorden: antw, onthoud: function (a) { M.antwoorden = a; try { localStorage.setItem(sleutel + '-a', JSON.stringify(a)); } catch (e) { /* geen opslag */ } },
      pakketten: function () { return fetch(SUPA + '/rest/v1/packages?select=code,setup,monthly,setup_terms&active=eq.true', { headers: { apikey: KEY } }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); },
      // Alleen welke stap, niet wat er gekozen of geantwoord is: dat komt pas binnen als de eigenaar het zelf verstuurt.
      stap: function (s) { if (!INTERN) post({ stap: s }); },
      gestart: function () { if (!M.begonnen) { M.begonnen = true; M.stap('start'); try { if (!INTERN) localStorage.setItem(sleutel + '-b', '1'); } catch (e) { /* geen opslag */ } } },
      // De pop-up komt één keer per bezoek. Bij eigen controle na elke keer laden opnieuw.
      vraag: function () { M.gevraagd = true; try { if (!INTERN) sessionStorage.setItem(sleutel + '-p', '1'); } catch (e) { /* geen opslag */ } },
      stuur: function (x) { return INTERN ? Promise.resolve(true) : post(Object.assign({}, M.keuze, x)); } };
    if (!INTERN) try { M.gevraagd = !!(sessionStorage.getItem(sleutel + '-p') || localStorage.getItem(sleutel + '-b') || bewaard || h.ontwerp); } catch (e) { /* geen opslag */ }
    function post(x) {
      return fetch(SUPA + '/rest/v1/rpc/preview_ontwerp', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: token, p_keuze: x }) })
        .then(function (r) { return r.ok ? r.json() : false; }).catch(function () { return false; });
    }
    bouw(M.keuze);
  }

  // Subdomein van huusta.com, of ?site=<naam> om lokaal te testen.
  function slugFromHost() {
    var q = new URLSearchParams(location.search).get('site');
    if (q) return q.toLowerCase();
    var m = /^([a-z0-9-]+)\.huusta\.com$/.exec(location.hostname);
    return m ? m[1] : '';
  }

  async function fetchHouse() {
    if (LIVE) {
      var slug = slugFromHost();
      if (!/^[a-z0-9-]{3,40}$/.test(slug)) { message('Deze site bestaat niet', 'Controleer het adres.'); return null; }
      var vraag = function (naam) {
        return fetch(SUPA + '/rest/v1/rpc/' + naam, {
          method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_slug: slug }),
        }).then(function (r) { return r.ok ? r.json() : null; });
      };
      window.VH_FN = SUPA + '/functions/v1/boeken'; window.VH_KEY = KEY; window.VH_SLUG = slug;
      // boek_info: bezette periodes, eenheden en regels (geen gastgegevens). Mislukt dit, dan blijft de site gewoon werken.
      var beide = await Promise.all([vraag('site_get'), vraag('boek_info').catch(function () { return null; })]);
      var site = beide[0]; window.VH_BOEK = beide[1];
      if (!site) message('Deze site is (nog) niet online', 'Kom binnenkort terug, of kijk op huusta.com.');
      return site;
    }
    var token = location.hash.replace(/^#/, '').trim();
    if (!/^[0-9a-f]{24}$/.test(token)) { message('Geen geldige link', 'Controleer of je de hele link uit de mail of brief hebt gebruikt.'); return null; }
    var res = await fetch(SUPA + '/rest/v1/rpc/preview_get', {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token, p_version: INTERN ? 'intern' : /[?&]maak\b/.test(location.search) ? 'maak' : 'nieuw' }),
    });
    var h = res.ok ? await res.json() : null;
    if (!h) message('Deze link is verlopen', 'Voorbeeldsites blijven 30 dagen staan. Wil je hem nog eens zien? Laat het ons weten via huusta.com.');
    return h;
  }

  async function start() {
    var h = await fetchHouse();
    if (!h) return;
    // Eigen controle: hetzelfde huis in een andere stijl bekijken, bijvoorbeeld ?intern&stijl=longboard.
    var stijl = INTERN && /[?&]stijl=([a-z]+)/.exec(location.search);
    if (stijl && window.VH_KLEUREN[stijl[1]]) h.template = stijl[1];

    document.title = LIVE ? (h.name || 'Vakantiehuis') : (h.name || 'Voorbeeldsite') + ' (voorbeeld)';
    // Foto's staan in de opslag van het huis; het testhuis leent die van een voorbeeldhuis (content.fotomap).
    var leen = /^\/voorbeeld\/[a-z]+\/$/.exec((h.content || {}).fotomap || '');
    var fotomap = leen ? location.origin + leen[0] : SUPA + '/storage/v1/object/public/huisfotos/' + h.id + '/';
    if (LIVE && window.VH_BOEK && window.VH_BOEK.test) testBalk();
    // Hoofdfoto meteen laten laden (grootste element bovenaan; scheelt seconden op mobiel).
    var pre = document.createElement('link');
    pre.rel = 'preload'; pre.as = 'image'; pre.fetchPriority = 'high';
    pre.href = fotomap + 'img/' + ((nieuweOpzet(h) && (h.content.opzet || {}).deur || {}).foto || 'hero') + '.jpg';
    document.head.appendChild(pre);
    if ((h.content || {}).intro) {
      var d = document.createElement('meta'); d.name = 'description'; d.content = String(h.content.intro).slice(0, 160);
      document.head.appendChild(d);
    }
    // De <base> wijst naar de fotomap; het klimaatoverzicht moet naar onze eigen worker.
    window.VH_CLIMATE_API = window.VH_CLIMATE_API || location.origin + '/api/klimaat';
    var base = document.createElement('base');
    base.href = fotomap;
    document.head.prepend(base);

    await loadScript(KIT + 'kit/data.js');
    await loadScript(KIT + 'kit/i18n.js');
    var eigen = metMaak(h), cfgs = {};
    var bouw = function (k) {
      var x = k ? Object.assign({}, h, { template: k.sfeer, keuze: k }) : h;
      ['nl', 'en', 'de'].forEach(function (l) { cfgs[l] = build(x, l); });
    };
    if (eigen) maakEigen(h, bouw, cfgs); else bouw();
    apply(cfgs);
    // Snel: de JSX is bij het bouwen al vertaald (kit.bundle.js, scripts/kit/compile.js).
    // Ontbreekt die (lokaal testen), dan als vroeger vertalen in de browser met Babel.
    try {
      await loadScript(KIT + 'kit/kit.bundle.js');
    } catch (e) {
      await loadScript('https://unpkg.com/@babel/standalone@7.29.0/babel.min.js');
      BABEL.forEach(function (n) {
        var s = document.createElement('script');
        s.type = 'text/babel'; s.src = KIT + 'kit/' + n + '.jsx';
        document.body.appendChild(s);
      });
      window.Babel.transformScriptTags();
    }
    if (!LIVE && (h.content || {}).vergelijker && !eigen && !nieuweOpzet(h)) vergelijkKnop(); // anders staat hij in de balk bovenaan
    if (!LIVE && (h.content || {}).proef) proefBalk();
  }

  // Huis van een testeigenaar (owners.is_test): op elke pagina zichtbaar, en niet in zoekmachines.
  function testBalk() {
    var m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex, nofollow'; document.head.appendChild(m);
    var d = document.createElement('div');
    d.setAttribute('style', 'background:#f9b43a;color:#01292f;text-align:center;font:600 15px/1.4 system-ui,sans-serif;padding:9px 16px');
    d.textContent = 'Testsite van Huusta. Dit huis bestaat niet en je betaalt niets. / Test site: nothing here is real.';
    document.body.insertBefore(d, document.body.firstChild);
  }

  // Zelfgemaakte proefsite (huusta.com/proefsite): balk met de weg naar live zetten.
  function proefBalk() {
    var d = document.createElement('div');
    d.setAttribute('style', 'position:fixed;left:16px;bottom:' + (window.innerWidth < 720 ? 92 : 16) + 'px;z-index:9999;display:flex;gap:10px;align-items:center;flex-wrap:wrap;' +
      'max-width:calc(100% - 32px);background:#fff;color:#01292f;font:500 14px/1.3 system-ui,sans-serif;padding:10px 10px 10px 16px;' +
      'border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25)');
    var t = document.createElement('span');
    t.textContent = 'Je gratis proefsite';
    var a = document.createElement('a');
    a.href = location.origin + '/#pakketten'; // absoluut: <base> wijst naar de fotomap
    a.textContent = 'Zet hem live';
    a.setAttribute('style', 'background:#01292f;color:#fff;font-weight:600;padding:10px 16px;border-radius:999px;text-decoration:none');
    d.appendChild(t); d.appendChild(a);
    document.body.appendChild(d);
  }

  // Knop naar de vergelijker (/p/vergelijk.html, zelfde token): huidige site naast het voorbeeld.
  function vergelijkKnop() {
    var a = document.createElement('a');
    a.href = location.origin + '/p/vergelijk.html' + (INTERN ? '?intern' : '') + location.hash; // absoluut: <base> wijst naar de fotomap
    a.textContent = 'Vergelijk met je huidige site';
    a.setAttribute('style', 'position:fixed;right:16px;bottom:' + (window.innerWidth < 720 ? 92 : 16) + 'px;z-index:9999;background:#01292f;color:#fff;' +
      'font:600 15px/1 system-ui,sans-serif;padding:14px 18px;border-radius:999px;text-decoration:none;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.25)');
    document.body.appendChild(a);
  }

  start().catch(function (e) { console.error(e); message('Er ging iets mis', 'Probeer het later nog eens.'); });
})();
