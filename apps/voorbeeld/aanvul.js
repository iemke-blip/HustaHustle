// Aanvullen van lege blokken op voorbeeld- en klantsites (Iemke, 6 dec): elke site toont alle blokken van de template.
// Wat de eigenaar, het CRM of de sales-agent invult gaat altijd voor; dit vult alleen wat leeg is.
// Regels van Iemke: geen verzonnen AI-teksten over het huis of de plek.
//   - Feiten mogen: eten en omgeving uit OpenStreetMap (houses.content.food/places/areaPics, actie 'omgeving' van de
//     sales-agent), inventaris en snelle feiten uit hun eigen tekst en het aantal gasten (onbekend = "volgt").
//   - Sfeer, blog, agenda en reviews: op een voorbeeldsite uitleg hoe we het blok vullen (werkwijze), met hun eigen
//     foto's of gemarkeerde voorbeeldfoto's die bij de template passen. Op live sites alleen wat echt is ingevuld.
//   - Reviews worden nooit aangevuld (ACM: alleen echte reviews).
// Talen (Iemke 7 dec): alle uitlegteksten bestaan in NL, EN en DE; preview.js roept dit per taal aan (cfg.lang).
// Vaste woorden uit OpenStreetMap (soorten adressen, keukens, categorieën) vertaalt VH_WOORD.
(function () {
  // Vaste woorden van de sales-agent (supabase/functions/sales-agent/omgeving.ts) en het beheer: NL -> [EN, DE].
  var W = {
    'Restaurants': ['Restaurants', 'Restaurants'], 'Cafés en bars': ['Cafés and bars', 'Cafés und Bars'],
    'Boodschappen en markt': ['Groceries and market', 'Einkaufen und Markt'], 'Boodschappen': ['Groceries', 'Einkaufen'],
    'Eten en drinken': ['Food and drink', 'Essen und Trinken'], 'Cultuur': ['Culture', 'Kultur'], 'Natuur en uitzicht': ['Nature and views', 'Natur und Aussicht'],
    'Water': ['Water', 'Wasser'], 'Met kinderen': ['With kids', 'Mit Kindern'], 'Sport': ['Sport', 'Sport'], 'Bezienswaardig': ['Sights', 'Sehenswertes'],
    'Skiën': ['Skiing', 'Skifahren'], 'Safari en natuur': ['Safari and nature', 'Safari und Natur'], 'Wandelen en fietsen': ['Hiking and cycling', 'Wandern und Radfahren'],
    'Restaurant': ['Restaurant', 'Restaurant'], 'Café': ['Café', 'Café'], 'Bar': ['Bar', 'Bar'], 'Biergarten': ['Beer garden', 'Biergarten'],
    'Supermarkt': ['Supermarket', 'Supermarkt'], 'Bakker': ['Bakery', 'Bäckerei'], 'Markt': ['Market', 'Markt'], 'Slager': ['Butcher', 'Metzgerei'],
    'Wijnwinkel': ['Wine shop', 'Weinhandlung'], 'Wijngoed': ['Winery', 'Weingut'], 'Boerderijwinkel': ['Farm shop', 'Hofladen'],
    'Buurtwinkel': ['Convenience store', 'Lebensmittelladen'], 'Winkel': ['Shop', 'Geschäft'], 'Adres': ['Address', 'Adresse'],
    'Museum': ['Museum', 'Museum'], 'Kasteel': ['Castle', 'Burg'], 'Bezienswaardigheid': ['Sight', 'Sehenswürdigkeit'], 'Uitzichtpunt': ['Viewpoint', 'Aussichtspunkt'],
    'Strand': ['Beach', 'Strand'], 'Dierentuin': ['Zoo', 'Zoo'], 'Pretpark': ['Theme park', 'Freizeitpark'], 'Waterpark': ['Water park', 'Wasserpark'],
    'Golfbaan': ['Golf course', 'Golfplatz'], 'Skigebied': ['Ski area', 'Skigebiet'], 'Ruïne': ['Ruins', 'Ruine'], 'Klooster': ['Monastery', 'Kloster'],
    'Natuurgebied': ['Nature reserve', 'Naturschutzgebiet'], 'Zwembad': ['Swimming pool', 'Schwimmbad'], 'Zwemplek': ['Bathing spot', 'Badestelle'],
    'Bergtop': ['Summit', 'Gipfel'], 'Waterval': ['Waterfall', 'Wasserfall'], 'Grot': ['Cave', 'Höhle'], 'Aquarium': ['Aquarium', 'Aquarium'],
    'Lift': ['Lift', 'Bergbahn'], 'Kerk': ['Church', 'Kirche'], 'Archeologische plek': ['Archaeological site', 'Ausgrabungsstätte'], 'Jachthaven': ['Marina', 'Yachthafen'],
    'streekkeuken': ['regional cuisine', 'regionale Küche'], 'Franse keuken': ['French', 'französisch'], 'Italiaans': ['Italian', 'italienisch'],
    'pizza': ['pizza', 'Pizza'], 'Spaanse keuken': ['Spanish', 'spanisch'], 'tapas': ['tapas', 'Tapas'], 'Oostenrijkse keuken': ['Austrian', 'österreichisch'],
    'Duitse keuken': ['German', 'deutsch'], 'vis en zeevruchten': ['fish and seafood', 'Fisch und Meeresfrüchte'], 'vis': ['fish', 'Fisch'],
    'mediterraan': ['Mediterranean', 'mediterran'], 'burgers': ['burgers', 'Burger'], 'Aziatisch': ['Asian', 'asiatisch'], 'Chinees': ['Chinese', 'chinesisch'],
    'Indiaas': ['Indian', 'indisch'], 'Japans': ['Japanese', 'japanisch'], 'sushi': ['sushi', 'Sushi'], 'steakhouse': ['steakhouse', 'Steakhaus'],
    'grill': ['grill', 'Grill'], 'crêpes': ['crêpes', 'Crêpes'], 'bistro': ['bistro', 'Bistro'], 'internationaal': ['international', 'international'],
    'vegetarisch': ['vegetarian', 'vegetarisch'], 'ijs': ['ice cream', 'Eis'], 'koffie': ['coffee', 'Kaffee'], 'gebak': ['cakes', 'Kuchen'],
    'paella': ['paella', 'Paella'], 'Portugees': ['Portuguese', 'portugiesisch'], 'Grieks': ['Greek', 'griechisch'], 'Mexicaans': ['Mexican', 'mexikanisch'],
    'kebab': ['kebab', 'Kebab'], 'Beierse keuken': ['Bavarian', 'bayerisch'],
    'Frankrijk': ['France', 'Frankreich'], 'Italië': ['Italy', 'Italien'], 'Spanje': ['Spain', 'Spanien'], 'Oostenrijk': ['Austria', 'Österreich'],
    'Zweden': ['Sweden', 'Schweden'], 'Portugal': ['Portugal', 'Portugal'], 'Kroatië': ['Croatia', 'Kroatien'], 'Duitsland': ['Germany', 'Deutschland'],
    'Zuid-Afrika': ['South Africa', 'Südafrika'], 'Zwitserland': ['Switzerland', 'Schweiz'], 'Griekenland': ['Greece', 'Griechenland'], 'Noorwegen': ['Norway', 'Norwegen'],
  };
  // Vertaalt een regel als "Bakker, streekkeuken · Saint-Cyprien · 1,2 km" deel voor deel; plaatsnamen blijven staan.
  function woord(L, v) {
    if (L === 'nl' || typeof v !== 'string' || !v) return v;
    var i = L === 'en' ? 0 : 1;
    return v.split(' · ').map(function (part) {
      return part.split(', ').map(function (w) { return W[w] ? W[w][i] : w; }).join(', ');
    }).join(' · ').replace(L === 'en' ? /(\d),(\d)/g : /$^/, '$1.$2');
  }
  window.VH_WOORD = woord;

  function aanvul(h, c, cfg, live) {
    var site = cfg.site, data = cfg.data, ov = cfg.ov;
    var L = cfg.lang || 'nl';
    var t = function (nl, en, de) { return L === 'en' ? en : L === 'de' ? de : nl; };
    var w = function (v) { return woord(L, v); };
    var leeg = function (v) { return !v || (Array.isArray(v) && !v.length); };
    var have = {}; (h.photos || []).forEach(function (p) { have[p.key] = p; });
    var foto = function () { for (var i = 0; i < arguments.length; i++) if (have[arguments[i]]) return 'img/' + arguments[i] + '.jpg'; return ''; };
    var N = h.name || t('dit huis', 'this house', 'dieses Haus');
    var P = c.place || h.region || h.country || t('de omgeving', 'the area', 'die Umgebung');
    var land = String(h.country || '').toLowerCase();
    var guests = Number(c.guests || h.sleeps || 0);
    var rooms = Array.isArray(c.rooms) ? c.rooms : [];
    // Feiten zoeken we altijd in de eigen (Nederlandse) tekst, ook voor de Engelse en Duitse site; c is al vertaald.
    var o = h.content || {}, kamers0 = Array.isArray(o.rooms) ? o.rooms : [];
    var txt = [o.intro, o.houseT, o.houseP, o.size, o.place, h.region].concat(o.pills || [], [].concat.apply([], o.ben || []), [].concat.apply([], kamers0))
      .filter(Boolean).join(' ').toLowerCase().replace(/\b(geen|zonder)\s+[\wëéèö-]+/g, ' ');
    var heeft = function (re) { return re.test(txt); };
    // Meer appartementen: staat iets alleen in de tekst van een appartement, dan noemen we erbij in welk appartement.
    var eenheden = (Array.isArray(o.units) ? o.units : []).filter(function (u) { return u && u.name; }), meer = eenheden.length > 1;
    var inEenheid = function (re) {
      return !meer ? '' : eenheden.filter(function (u) { return re.test([u.beds, u.bath, u.extra, u.intro, u.tekst].concat([].concat.apply([], u.rooms || [])).filter(Boolean).join(' ').toLowerCase().replace(/\b(geen|zonder)\s+[\wëéèö-]+/g, ' ')); })
        .map(function (u) { return u.name; }).join(', ');
    };
    // Hele woorden, zodat "bergruimte" of "uitzicht op de bergen" een strandhuis niet in een skihuis verandert.
    var soort = /alpenlicht|hutte/.test(h.template || '') || /oostenrijk|zwitserland/.test(land) ? 'berg'
      : /spinnaker|longboard/.test(h.template || '') || /\bzee\b|strand|\bkust|costa|playa|plage|\bmare\b|beach|boulevard/.test(txt) ? 'kust'
      : /\b(alpen|tirol|pinzgau|savoie|dolomieten|ski|skiën|skigebied|skipistes?|skilift|skiliften|wintersport)\b/.test(txt) ? 'berg' : 'land';

    // Echte adressen uit content.food / content.places (OpenStreetMap, via de sales-agent).
    // Zonder adres van de eigenaar is de plek op de kaart bij benadering (vaak het midden van het dorp). Berekende
    // afstanden en looptijden kloppen dan niet vanaf het huis: onder de 10 km laten we ze weg, daarboven staat er "ca.".
    // Op een live site heeft de eigenaar de omgeving zelf nagekeken.
    var precies = live || !!((h.content || {}).address && String(h.content.address).trim());
    var ver = function (d) {
      if (precies) return d || '';
      return String(d || '').split(' · ').map(function (x) {
        var g = /^(\d+(?:[.,]\d+)?)\s*(km|m)$/.exec(x.trim());
        if (!g) return x;
        var km = Number(g[1].replace(',', '.')) / (g[2] === 'm' ? 1000 : 1);
        return km < 10 ? '' : 'ca. ' + Math.round(km) + ' km';
      }).filter(Boolean).join(' · ');
    };
    var plek = function (p) { return precies ? p : Object.assign({}, p, { distance: ver(p.distance), time: '' }); };
    var food = (Array.isArray(c.food) ? c.food : []).map(function (g) {
      return precies ? g : [g[0], g[1], (g[2] || []).map(function (x) { return [x[0], x[1], ver(x[2])]; })];
    });
    var places = Array.isArray(c.places) ? c.places.filter(function (p) { return p && p.name; }).map(plek) : [];
    if (!precies) {
      if (food.length) site.food = food;
      data.places = (data.places || []).map(plek);
      site.omgevingIntro = t('Dit vind je in de buurt. De eigenaar vult aan met eigen tips.', 'This is what you find nearby. The owner adds their own tips.', 'Das finden Sie in der Nähe. Der Eigentümer ergänzt eigene Tipps.');
    }
    var groep = function (re) { var g = food.filter(function (x) { return re.test(x[0]); })[0]; return g ? g[2] || [] : []; };
    var restaurants = groep(/restaurant/i), winkels = groep(/boodschap|winkel/i);
    var doen = places.filter(function (p) { return !/eten|boodschap/i.test(p.cat || ''); });
    var supermarkt = places.filter(function (p) { return /boodschap/i.test(p.cat || ''); })[0];
    var isSuper = supermarkt && /^supermarkt/i.test(supermarkt.category || '');
    var ligt = function (d) { return precies ? t(' ligt op ', ' is ', ' liegt ') + w(d) + t('', ' away', ' entfernt') : t(' is in de buurt', ' is nearby', ' ist in der Nähe'); };
    var vanaf = precies ? t(', afstand vanaf het huis', ', distance from the house', ', Entfernung ab dem Haus') : '';
    // Foto's van Wikimedia Commons via ons eigen adres (worker/foto.js bewaart een kopie), zodat ze altijd laden.
    var area = (Array.isArray(c.areaPics) ? c.areaPics : []).map(function (p) {
      var g = /^https:\/\/(?:thumb|upload)\.wikimedia\.org(\/wikipedia\/commons\/[^?#]+\.jpe?g)(?:[?#]|$)/i.exec(p[0] || '');
      return g ? [location.origin + '/api/omgevingsfoto?pad=' + encodeURIComponent(g[1])].concat(p.slice(1)) : p;
    });
    if (food.length && !c.foodSource) site.foodSource = t('Adressen uit OpenStreetMap' + vanaf + '. De eigenaar zet er eigen favorieten bij.',
      'Addresses from OpenStreetMap' + vanaf + '. The owner adds their own favourites.',
      'Adressen aus OpenStreetMap' + vanaf + '. Der Eigentümer ergänzt eigene Lieblingsadressen.');
    if (food.length && !c.foodTitle) site.foodTitle = t('Uit eten in en rond ', 'Eating out in and around ', 'Essen gehen in und um ') + P;
    if (area.length) site.areaPics = area;
    // Vaste woorden uit OpenStreetMap in de gekozen taal (namen en plaatsen blijven zoals ze zijn).
    if (L !== 'nl') {
      site.food = (site.food || []).map(function (g) { return [w(g[0]), g[1], (g[2] || []).map(function (x) { return [x[0], w(x[1]), w(x[2])]; })]; });
      data.places = (data.places || []).map(function (p) { return Object.assign({}, p, { cat: w(p.cat), category: w(p.category), distance: w(p.distance) }); });
      if (site.cats) site.cats = site.cats.map(function (x) { return x === 'Alles' ? x : w(x); });
    }

    /* ---------- Zo ziet een week eruit (sfeer) ---------- */
    // Geen verzonnen verhalen: op een voorbeeldsite leggen we uit hoe dit blok gevuld wordt, met hun eigen foto's
    // of (als die er niet zijn) gemarkeerde voorbeeldfoto's die bij de template passen.
    var VB = { alpenlicht: 'almenruh', hutte: 'fjellro', spinnaker: 'bura', longboard: 'duna', zomerdal: 'ginestre', boutique: 'amandiers', raster: 'raster' }[h.template] || 'ginestre';
    var vbFoto = function (k) { return location.origin + '/voorbeeld/' + VB + '/img/' + k + '.jpg'; };
    var eigenOfVb = function (eigen, vb) { var f = foto.apply(null, eigen); return f ? [f, false] : [vbFoto(vb), true]; };
    if (leeg(site.stories) && !live) {
      var s1 = eigenOfVb(['sfeer1', 'terrace'], 'sfeer1'), s2 = eigenOfVb(['sfeer2', 'extra'], 'sfeer2'), s3 = eigenOfVb(['sfeer3', 'living'], 'sfeer3');
      var vbF = t('Voorbeeldfoto', 'Example photo', 'Beispielfoto');
      var vbTekst = t(' Waar nog geen eigen foto is, staat een voorbeeldfoto die past bij deze stijl.',
        ' Where there is no photo of your own yet, you see an example photo that suits this style.',
        ' Wo noch kein eigenes Foto ist, steht ein Beispielfoto, das zu diesem Stil passt.');
      site.stories = [
        [s1[0], s1[1] ? vbF : N, t('Jouw week, in jouw woorden', 'Your week, in your words', 'Ihre Woche, in Ihren Worten'),
          t('Hier vertel je gasten hoe een week in ' + P + ' voelt: de eerste ochtend, een dag op pad, de avonden in huis. In het intakegesprek vragen we wat jullie zelf het liefst doen. Wij schrijven het uit in jouw toon, jij keurt het goed. Niets verzonnen.',
            'Here you tell guests what a week in ' + P + ' feels like: the first morning, a day out, the evenings at home. In the intake call we ask what you like to do yourselves. We write it up in your tone, you approve it. Nothing made up.',
            'Hier erzählen Sie Gästen, wie sich eine Woche in ' + P + ' anfühlt: der erste Morgen, ein Tag unterwegs, die Abende im Haus. Im Erstgespräch fragen wir, was Sie selbst am liebsten machen. Wir schreiben es in Ihrem Ton, Sie geben es frei. Nichts erfunden.')],
        [s2[0], s2[1] ? vbF : N, t('Foto’s die de sfeer laten zien', 'Photos that show the atmosphere', 'Fotos, die die Stimmung zeigen'),
          t('Bij elk verhaal hoort een foto: het terras in de ochtendzon, de tafel bij het avondeten, het uitzicht. We gebruiken jouw foto’s en zeggen je welke nog ontbreken.',
            'Every story comes with a photo: the terrace in the morning sun, the table at dinner, the view. We use your photos and tell you which ones are still missing.',
            'Zu jeder Geschichte gehört ein Foto: die Terrasse in der Morgensonne, der Tisch beim Abendessen, die Aussicht. Wir verwenden Ihre Fotos und sagen Ihnen, welche noch fehlen.') +
          (s1[1] || s2[1] || s3[1] ? vbTekst : '')],
        [s3[0], s3[1] ? vbF : N, t('Waarom dit blok?', 'Why this section?', 'Warum dieser Abschnitt?'),
          t('Gasten boeken niet alleen bedden, ze boeken een gevoel. Een paar echte momenten uit een week maken het verschil tussen ‘mooi huis’ en ‘hier willen we heen’. Het werkt ook voor Google: echte verhalen over de plek worden beter gevonden.',
            'Guests don’t just book beds, they book a feeling. A few real moments from a week make the difference between ‘nice house’ and ‘we want to go there’. It works for Google too: real stories about the place are found more easily.',
            'Gäste buchen nicht nur Betten, sie buchen ein Gefühl. Ein paar echte Momente aus einer Woche machen den Unterschied zwischen „schönes Haus“ und „da wollen wir hin“. Das hilft auch bei Google: Echte Geschichten über den Ort werden besser gefunden.')],
      ];
      if (!c.sfeerIntro) site.sfeerIntro = t('Zo komt dit blok op jouw site: met jouw verhaal en jouw foto’s.', 'This is how this section comes to your site: with your story and your photos.', 'So kommt dieser Abschnitt auf Ihre Website: mit Ihrer Geschichte und Ihren Fotos.');
      if (!c.sfeerTitle) site.sfeerTitle = t('Zo ziet een week in ' + N + ' eruit', 'A week at ' + N, 'Eine Woche in ' + N);
    }
    if (leeg(site.sfeerGrid)) {
      site.sfeerGrid = ['detail', 'sfeer1', 'sfeer2', 'sfeer3', 'terrace', 'extra', 'living', 'hero'].filter(function (k) { return have[k]; }).slice(0, 4)
        .map(function (k) { return [k + '.jpg', have[k].caption || N]; });
    }

    /* ---------- Indeling: kamer voor kamer en plattegrond ---------- */
    // Elke ruimte met de foto's die erbij horen. Een foto hoort bij een ruimte op grond van zijn plek (living, kitchen, ...)
    // of zijn bijschrift ("Slaapkamer met twee bedden"). content.roomPhotos = { main: [[ruimte, [foto's], tekst]] } gaat voor;
    // een foto daarin is een sleutel van het huis ('living') of een https-link.
    var fotoPad = function (p) { return /^https:\/\//.test(p) ? p : have[p] ? 'img/' + p + '.jpg' : ''; };
    if (o.roomPhotos) {
      site.roomPhotos = {};
      Object.keys(o.roomPhotos).forEach(function (k) {
        site.roomPhotos[k] = (o.roomPhotos[k] || []).map(function (r) {
          var i = kamers0.map(function (x) { return x[0]; }).indexOf(r[0]), v = i >= 0 && rooms.length === kamers0.length ? rooms[i] : null; // vertaalde naam en tekst
          return [v ? v[0] : r[0], (r[1] || []).map(fotoPad).filter(Boolean), v ? v[1] : r[2] || ''];
        });
      });
    } else site.roomPhotos = { main: ruimtes() };
    // Meer appartementen: elk zijn eigen indeling en foto's. Wat niet bij één appartement hoort, staat daarna onder "Algemeen".
    if (meer && !o.roomPhotos) {
      var RM0 = site.rooms, namen = eenheden.map(function (u) { return u.name; }), RP = {}, RM = {};
      (o.units || []).filter(function (u) { return u && u.name; }).forEach(function (u) {
        var x = data.units[u.name] || {}, vert = window.vhEenheidIn(o, u, L);
        RP[u.name] = (vert.roomPhotos || []).length ? vert.roomPhotos.map(function (r) { return [r[0], (r[1] || []).map(fotoPad).filter(Boolean), r[2] || '']; })
          : (x.photos || []).reduce(function (R, f) { // zonder onderschrift, of met hetzelfde: samen in één groep
            var n = f[1] || t('Foto’s', 'Photos', 'Fotos'), g = R.filter(function (r) { return r[0] === n; })[0];
            if (g) g[1].push(f[0]); else R.push([n, [f[0]], '']);
            return R;
          }, []);
        RM[u.name] = (vert.rooms || []).length ? vert.rooms : [[t('Slapen', 'Sleeping', 'Schlafen'), x.beds], [t('Badkamer', 'Bathroom', 'Bad'), x.bath], [t('Verder', 'Also', 'Außerdem'), x.extra]].filter(function (r) { return r[1]; });
      });
      var rest = site.roomPhotos.main.filter(function (r) { return namen.indexOf(r[0]) < 0; }), alg = (RM0.main || []).filter(function (r) { return namen.indexOf(r[0]) < 0; });
      if (alg.length || rest.some(function (r) { return r[1].length; })) { RP.main = rest; RM.main = alg; }
      site.roomPhotos = RP; site.rooms = RM;
      site.roomsTitle = t('Indeling per ', 'Layout per ', 'Aufteilung je ') + { appartement: t('appartement', 'apartment', 'Apartment'), kamer: t('kamer', 'room', 'Zimmer'), huis: t('huis', 'house', 'Haus'), verblijf: t('verblijf', 'place', 'Unterkunft') }[site.unitSoort || 'verblijf'];
    }
    function ruimtes() {
      var soortVan = window.vhSoort || function () { return ''; }, bezet = {};
      if (meer) eenheden.forEach(function (u) { (u.photos || []).concat(u.photo || []).forEach(function (k) { bezet[k] = 1; }); }); // die staan al bij het appartement
      var R = rooms.filter(function (r) { return r && r[0] && !/^extra$/i.test(r[0]); }).map(function (r, i) {
        var n = rooms.length === kamers0.length ? kamers0[rooms.indexOf(r)] : r;
        return { naam: r[0], tekst: r[1] || '', soort: soortVan(n[0]), bron: (n[0] + ' ' + (n[1] || '')).toLowerCase(), fotos: [] };
      });
      var NAAM = { woon: t('Woonkamer', 'Living room', 'Wohnzimmer'), eet: t('Eethoek', 'Dining area', 'Essbereich'), keuken: t('Keuken', 'Kitchen', 'Küche'),
        slaap: t('Slaapkamer', 'Bedroom', 'Schlafzimmer'), bad: t('Badkamer', 'Bathroom', 'Badezimmer'), sauna: 'Sauna', buiten: t('Buiten', 'Outside', 'Draußen') };
      var VAST = { living: 'woon', kitchen: 'keuken', bedroom: 'slaap', terrace: 'buiten' }, EIGEN = { woon: /woon/i, keuken: /keuken/i, slaap: /slaap/i };
      ['living', 'kitchen', 'bedroom', 'terrace', 'hero', 'extra', 'detail', 'sfeer1', 'sfeer2', 'sfeer3'].forEach(function (k) {
        if (!have[k] || bezet[k]) return;
        var bij = String(have[k].caption || ''), sr = soortVan(bij), vast = VAST[k];
        // Het bijschrift wint van de plek waar de foto staat ("Loungehoek" op de slaapkamerplek is geen slaapkamer), tenzij het die ruimte zelf ook noemt.
        if (vast && (!sr || (EIGEN[vast] && EIGEN[vast].test(bij)))) sr = vast;
        if (!sr && k === 'hero') sr = 'buiten';
        if (!sr) return;
        var zelfde = R.filter(function (r) { return r.soort === sr; }), doel = zelfde[0];
        if (sr === 'slaap' && zelfde.length > 1) {
          // Meer slaapkamers: kies op bijschrift. Is het niet zeker welke het is, dan een eigen regel in plaats van een gok.
          var past = ['master', 'hoofd', 'grote', 'stapel', 'twee bedden', 'eenpersoons', 'boven', 'beneden', 'kinder', 'zolder'].filter(function (x) { return bij.toLowerCase().indexOf(x) >= 0; });
          var beste = zelfde.filter(function (r) { return past.some(function (x) { return r.bron.indexOf(x) >= 0 || (x === 'twee bedden' && /twee (eenpersoons|boxsprings|losse|bedden)|2 (eenpersoons|bedden|x 1)/.test(r.bron)); }); });
          doel = beste.length === 1 ? beste[0] : null;
        }
        if (!doel && sr === 'keuken') doel = R.filter(function (r) { return /keuken|kitchen|küche/i.test(r.naam); })[0];
        if (!doel) { doel = R.filter(function (r) { return r.nieuw && r.soort === sr; })[0]; }
        if (!doel) { doel = { naam: NAAM[sr], tekst: '', soort: sr, bron: '', fotos: [], nieuw: true }; R.push(doel); }
        if (doel.fotos.length < 4) doel.fotos.push('img/' + k + '.jpg');
      });
      var VOLG = ['woon', 'eet', 'keuken', 'slaap', 'bad', 'sauna', '', 'buiten'];
      return R.map(function (r, i) { return [VOLG.indexOf(r.soort) * 100 + i, r]; }).sort(function (a, b) { return a[0] - b[0]; })
        .map(function (x) { return [x[1].naam, x[1].fotos, x[1].tekst]; });
    }
    // Aantal slaap- en badkamers: wat de eigenaar zelf noemt ("3 slaapkamers", "twee badkamers"), anders de losse kamers in de indeling.
    var TEL = { twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10 };
    // Losse appartementen die samen het hele huis zijn: optellen, als elk appartement een los aantal noemt.
    var telSamen = function (woord) {
      if (!meer || eenheden.reduce(function (n, u) { return n + (Number(u.max) || 99); }, 0) > guests) return 0;
      var re = new RegExp('^(\\d+) ' + woord + 's?( (met|en[ -]suite)[^,+]*)?$', 'i');
      return eenheden.reduce(function (n, u) { var x = re.exec(String((woord === 'slaapkamer' ? u.beds : u.bath) || '').trim()); return n < 0 || !x ? -1 : n + Number(x[1]); }, 0);
    };
    var tel = function (woord) {
      var samen = telSamen(woord); if (samen > 0) return samen;
      var re = new RegExp('(\\d+|' + Object.keys(TEL).join('|') + ')\\s+(?:[\\wëéèö]+\\s+){0,2}?' + woord + 's\\b', 'i');
      var bronnen = [o.size].concat(o.pills || [], [o.houseT, o.intro], kamers0.map(function (r) { return r.join(' '); }), [o.houseP]);
      for (var i = 0, n = 0; i < bronnen.length && !n; i++) { var x = re.exec(bronnen[i] || ''); if (x) n = TEL[x[1].toLowerCase()] || Number(x[1]); }
      kamers0.forEach(function (r) { var x = /^\s*(\d+)\b/.exec(r[1] || ''); if (!n && x && new RegExp('^' + woord + 's$', 'i').test(r[0] || '')) n = Number(x[1]); });
      if (!n && [o.size].concat(o.pills || []).some(function (x) { return new RegExp('\\b1 ' + woord + '\\b', 'i').test(x || ''); })) n = 1;
      var los = kamers0.filter(function (r) { return new RegExp(woord + '(?!s)', 'i').test(r[0] || '') && (window.vhSoort || String)(r[0]) === (woord === 'slaapkamer' ? 'slaap' : 'bad'); }).length;
      return Math.max(n > 40 ? 0 : n, los);
    };
    var slaap = tel('slaapkamer'), bad = tel('badkamer');
    if (c.floorplan) site.floorplan = c.floorplan;
    else if (!live) {
      // Algemene voorbeeldplattegrond met gewone kamernamen, naar het aantal slaapkamers (scripts/plattegrond/plan.py).
      // content.floorplanExample = 'klein' kiest de variant met een los gastenverblijf in de tuin.
      var maat = o.floorplanExample === 'klein' ? 'klein' : 'huis' + Math.min(5, Math.max(2, slaap || Math.ceil((guests || 6) / 2)));
      var tekening = function (m) { return location.origin + '/voorbeeld/plattegronden/' + m + '-' + L + '.svg'; };
      site.floorplanExample = meer ? {} : { main: tekening(maat) }; // geen tekening van alle appartementen als één huis
      // Meerdere appartementen: per appartement de tekening die past bij het aantal slaapkamers.
      // Een losse kamer, tent of woonwagen krijgt er geen.
      (o.units || []).forEach(function (u) {
        if (!u || !u.name || /kamers?\b|chambre|b&b|\btent|tenten?\b|roulotte|caravan/i.test(u.name)) return;
        var n = /(\d+) slaapkamer/i.exec(u.beds || ''), plat = site.unitSoort === 'appartement' || /appartement|apartment|studio/i.test(u.name);
        var k = n ? Number(n[1]) : /studio/i.test(u.name + ' ' + (u.beds || '')) ? 1 : 2;
        site.floorplanExample[u.name] = tekening(k === 1 || (plat && k < 4) ? 'app' + k : 'huis' + Math.min(5, k));
      });
      site.floorplanNote = meer ? t('Dit is een voorbeeldtekening, niet de echte indeling. De echte maken we van een schets, de maten of een filmpje met je telefoon.',
        'This is an example drawing, not the real layout. We make the real one from a sketch, the measurements or a short video on your phone.',
        'Dies ist eine Beispielzeichnung, nicht die echte Aufteilung. Die echte erstellen wir aus einer Skizze, den Maßen oder einem kurzen Handyvideo.') : t('Dit is een voorbeeldtekening, niet de indeling van dit huis. Voor jouw huis maken we de echte, van een schets, de maten of een filmpje met je telefoon.',
        'This is an example drawing, not the layout of this house. For your house we make the real one, from a sketch, the measurements or a short video on your phone.',
        'Dies ist eine Beispielzeichnung, nicht die Aufteilung dieses Hauses. Für Ihr Haus erstellen wir die echte, aus einer Skizze, den Maßen oder einem kurzen Handyvideo.');
    }

    /* ---------- Inventaris: alles wat je wilt weten ---------- */
    var nSlaap = function (n) { return n + t(n > 1 ? ' slaapkamers' : ' slaapkamer', n > 1 ? ' bedrooms' : ' bedroom', ' Schlafzimmer'); };
    var nBad = function (n) { return n + (n > 1 ? t(' badkamers', ' bathrooms', ' Bäder') : t(' badkamer', ' bathroom', ' Bad')); };
    var nGast = function (n) { return n + t(' gasten', ' guests', ' Gäste'); };
    var voorN = guests && !meer ? t('Voor ', 'For ', 'Für ') + guests + t(' personen', ' people', ' Personen') : '';
    if (leeg(site.amen)) {
      // Staat het alleen bij één of meer appartementen, dan komt hun naam erbij ("ja:<namen>", hieronder uit elkaar gehaald).
      var j = function (re) { var e; return heeft(re) ? 'ja' : (e = inEenheid(re)) ? 'ja:' + e : '?'; };
      var jE = j, nE = function () { return ''; };
      var perStuk = function (veld) { return data.units && eenheden.every(function (u) { return (data.units[u.name] || {})[veld]; }) ? eenheden.map(function (u) { return u.name + ': ' + data.units[u.name][veld]; }).join(' · ') : ''; };
      // Toelichting bij iets wat er is: alleen wat uit de eigen tekst blijkt, nooit een open vraag of een keuzelijst.
      var als = function (re, tekst) { return heeft(re) ? tekst : ''; };
      site.amen = [
        [t('Slapen', 'Sleeping', 'Schlafen'), have.bedroom ? ['bedroom'] : [], [['bed-double', t('Bedden', 'Beds', 'Betten'), guests || slaap ? 'ja' : '?', meer && perStuk('beds') || (slaap ? nSlaap(slaap) : '') + (slaap && guests ? t(' voor ', ' for ', ' für ') : '') + (guests ? nGast(guests) : ''), ''],
          ['bed', t('Beddengoed en handdoeken', 'Bed linen and towels', 'Bettwäsche und Handtücher'), j(/(beddengoed|bedlinnen|handdoeken)[^.]{0,30}(inbegrepen|inclusief)|(inclusief|met) (beddengoed|bedlinnen|handdoeken)/), '', ''],
          ['baby', t('Babybedje en kinderstoel', 'Cot and high chair', 'Babybett und Hochstuhl'), j(/babybed|kinderbed|kinderstoel/), '', 'kids']]],
        [t('Badkamers', 'Bathrooms', 'Badezimmer'), [], [['bath', t('Badkamers', 'Bathrooms', 'Badezimmer'), bad ? 'ja' : '?', meer && perStuk('bath') || (bad ? nBad(bad) : ''), bad === 1 ? '' : 'ouderen,tieners'], ['wind', t('Föhn', 'Hairdryer', 'Föhn'), j(/f[öo]hn|haardroger/), '', '']]],
        [t('Keuken', 'Kitchen', 'Küche'), have.kitchen ? ['kitchen'] : [], [['utensils', t('Borden, bestek en pannen', 'Plates, cutlery and pans', 'Geschirr, Besteck und Töpfe'), 'ja', voorN, ''],
          ['refrigerator', t('Vaatwasser', 'Dishwasher', 'Geschirrspüler'), jE(/vaatwas|afwasmachine/), nE(/vaatwas|afwasmachine/), ''], ['coffee', t('Koffiezetapparaat', 'Coffee maker', 'Kaffeemaschine'), j(/koffie|nespresso|senseo/), als(/nespresso/, 'Nespresso') || als(/senseo/, 'Senseo') || als(/dolce gusto/, 'Dolce Gusto'), ''],
          ['microwave', t('Oven', 'Oven', 'Backofen'), j(/(^|[^a-z])(combi-?)?oven\b/), '', ''], ['microwave', t('Magnetron', 'Microwave', 'Mikrowelle'), j(/magnetron|microgolf/), '', 'kids'], ['users', t('Eettafel', 'Dining table', 'Esstisch'), 'ja', voorN, '']]],
        [t('Wassen', 'Laundry', 'Wäsche'), [], [['washing-machine', t('Wasmachine', 'Washing machine', 'Waschmaschine'), jE(/wasmachine/), nE(/wasmachine/), ''], ['wind', t('Droger', 'Dryer', 'Trockner'), j(/(was)?droger|droogkast/), '', 'kids,sport'], ['shirt', t('Strijkijzer en -plank', 'Iron and ironing board', 'Bügeleisen und -brett'), j(/strijk/), '', '']]],
        [t('Warmte en koeling', 'Heating and cooling', 'Heizung und Kühlung'), have.living ? ['living'] : [], soort === 'berg'
          ? [['heater', t('Verwarming', 'Heating', 'Heizung'), 'ja', '', 'ouderen'], ['flame', t('Houtkachel of open haard', 'Wood stove or fireplace', 'Holzofen oder Kamin'), j(/kachel|open haard|haard/), '', ''], ['heater', 'Sauna', j(/sauna/), '', 'sport'], ['thermometer', t('Vloerverwarming', 'Underfloor heating', 'Fußbodenheizung'), j(/vloerverwarming/), '', 'ouderen']]
          : [['snowflake', t('Airco', 'Air conditioning', 'Klimaanlage'), j(/airco|airconditioning/), als(/airco[^.,;]{0,25}(slaapkamers|kamers)|slaapkamers met airco/, t('In de slaapkamers', 'In the bedrooms', 'In den Schlafzimmern')), 'ouderen,kids,werk'], ['wind', t('Ventilatoren', 'Fans', 'Ventilatoren'), j(/ventilator/), '', ''], ['flame', t('Open haard', 'Fireplace', 'Kamin'), j(/open haard|haard|kachel/), '', ''], ['heater', t('Verwarming', 'Heating', 'Heizung'), j(/(centrale|vloer)?verwarming/), '', '']]],
        [t('Wifi en media', 'Wifi and media', 'WLAN und Medien'), [], [['wifi', t('Wifi', 'Wifi', 'WLAN'), j(/wifi|internet|glasvezel/), als(/glasvezel/, t('Glasvezel', 'Fibre', 'Glasfaser')), 'tieners,werk'], ['tv', t('TV en zenders', 'TV and channels', 'TV und Sender'), j(/\b(smart-?)?tv\b|televisie|netflix/), als(/netflix/, 'Netflix'), 'tieners'], ['laptop', t('Werkplek', 'Workspace', 'Arbeitsplatz'), j(/werkplek|bureau/), '', 'werk']]],
        [t('Buiten en vervoer', 'Outdoors and getting around', 'Draußen und unterwegs'), have.terrace ? ['terrace'] : [], [['sun', t('Terras of tuin', 'Terrace or garden', 'Terrasse oder Garten'), j(/terras|tuin|balkon|veranda/), '', ''],
          heeft(/zwembad|\bpool\b/) ? ['waves', t('Zwembad', 'Swimming pool', 'Pool'), 'ja', als(/verwarmd zwembad/, t('Verwarmd', 'Heated', 'Beheizt')), 'kids,tieners,sport'] : ['flame', t('Barbecue', 'Barbecue', 'Grill'), j(/bbq|barbecue/), '', ''],
          ['car', t('Parkeren', 'Parking', 'Parken'), j(/parke(er|re)|parking|garage|\boprit\b/), als(/gratis parke/, t('Gratis', 'Free', 'Kostenlos')), ''], ['plug-zap', t('Laadpunt elektrische auto', 'EV charging point', 'Ladestation für E-Autos'), j(/laadpunt|laadpaal/), '', '']]
          .concat(supermarkt ? [['shopping-basket', isSuper ? t('Supermarkt', 'Supermarket', 'Supermarkt') : t('Winkel in de buurt', 'Shop nearby', 'Geschäft in der Nähe'), 'ja', supermarkt.name + (precies ? t(' op ', ', ', ', ') + w(supermarkt.distance) : ''), '']] : [])],
        [t('Veiligheid', 'Safety', 'Sicherheit'), [], [['bell-ring', t('Rookmelders', 'Smoke alarms', 'Rauchmelder'), j(/rookmelder/), '', 'kids'], ['fire-extinguisher', t('Brandblusser', 'Fire extinguisher', 'Feuerlöscher'), j(/brandblus/), '', ''], ['cross', t('EHBO-doos', 'First aid kit', 'Erste-Hilfe-Kasten'), '?', '', 'kids'], ['shield-check', t('Traphekje', 'Stair gate', 'Treppenschutzgitter'), j(/traphek/), '', 'kids']]],
      ];
    }
    // Voorziening die maar bij een deel van de appartementen hoort: de namen als toelichting en als vijfde veld (kit/Unit.jsx laat per appartement alleen het zijne zien).
    site.amen.forEach(function (g) { g[2].forEach(function (x) {
      if (String(x[2]).indexOf('ja:') !== 0) return;
      var wie = x[2].slice(3); x[2] = 'ja';
      if (wie.split(', ').length < eenheden.length) { x[3] = x[3] || wie; x[5] = wie.split(', '); }
    }); });
    if (meer && !(c.facts || []).length) {
      var SRT = { appartement: t('appartementen', 'apartments', 'Apartments'), kamer: t('kamers', 'rooms', 'Zimmer'), huis: t('huizen', 'houses', 'Häuser') }[site.unitSoort] || t('verblijven', 'places to stay', 'Unterkünfte');
      site.facts = [['house', eenheden.length + ' ' + SRT]].concat(eenheden.length < 4 ? eenheden.filter(function (u) { return Number(u.max) > 0; }).map(function (u) { return ['users', u.name + ': ' + nGast(Number(u.max))]; }) : []);
      slaap = bad = 0; // het totaal van alle appartementen samen zegt een gast niets
    }
    if (!site.facts || site.facts.length < (meer ? 6 : 3)) {
      var F = (site.facts || []).slice();
      if (slaap) F.push(['bed-double', nSlaap(slaap)]);
      if (bad) F.push(['bath', nBad(bad)]);
      if (heeft(/zwembad|pool/)) F.push(['waves', t('Zwembad', 'Swimming pool', 'Pool')]);
      if (heeft(/sauna/)) F.push(['heater', 'Sauna']);
      if (heeft(/airco/)) F.push(['snowflake', t('Airco', 'Air conditioning', 'Klimaanlage')]);
      if (heeft(/wifi|internet/)) F.push(['wifi', t('Wifi', 'Wifi', 'WLAN')]);
      if (supermarkt && precies) F.push(['shopping-basket', (isSuper ? t('Supermarkt ', 'Supermarket ', 'Supermarkt ') : t('Winkel ', 'Shop ', 'Geschäft ')) + w(supermarkt.distance)]);
      var r0 = restaurants[0]; if (r0 && precies && F.length < 6) F.push(['utensils', 'Restaurant ' + w(String(r0[2] || '').split(' · ').pop())]);
      site.facts = F.slice(0, 6);
    }

    /* ---------- Blog ---------- */
    // Geen verzonnen artikelen: op een voorbeeldsite laten we zien hoe de blog werkt en welke onderwerpen we voor
    // dit huis zouden kiezen. Alleen feiten (adressen uit OpenStreetMap) staan erbij.
    if (leeg(c.blog) && !live) {
      var img = function (i, k) { return area[i] ? area[i][0] : foto.apply(null, k); };
      var eten = restaurants.slice(0, 3).concat(winkels.slice(0, 2));
      var R = h.region || P;
      site.blog = [
        { kicker: t('Zo werkt het', 'How it works', 'So funktioniert es'), t: t('Hoe je blog gevuld wordt', 'How your blog gets filled', 'Wie Ihr Blog gefüllt wird'), img: img(0, ['hero']), alt: P,
          intro: t('Elke maand een kort stuk over ' + P + ': wat er te doen is in dat seizoen, een evenement in de buurt of een tip van jou.',
            'Every month a short piece about ' + P + ': what there is to do that season, an event nearby or a tip from you.',
            'Jeden Monat ein kurzer Beitrag über ' + P + ': was es in der Saison zu tun gibt, eine Veranstaltung in der Nähe oder ein Tipp von Ihnen.'),
          body: [t('In het intakegesprek maken we samen een lijstje: jullie favoriete restaurants, wandelingen, markten en uitjes. Daar schrijven wij de stukken over, in jouw toon. Jij krijgt elk stuk eerst te zien en keurt het goed.',
            'In the intake call we make a list together: your favourite restaurants, walks, markets and outings. We write the pieces about those, in your tone. You see every piece first and approve it.',
            'Im Erstgespräch machen wir gemeinsam eine Liste: Ihre Lieblingsrestaurants, Wanderungen, Märkte und Ausflüge. Darüber schreiben wir die Beiträge, in Ihrem Ton. Sie sehen jeden Beitrag vorher und geben ihn frei.'),
            t('Adressen, afstanden en evenementen halen we uit openbare bronnen (OpenStreetMap, toeristenbureau) en controleren we. We verzinnen niets: wat je niet herkent, gaat er niet op.',
              'Addresses, distances and events come from public sources (OpenStreetMap, the tourist office) and we check them. We make nothing up: what you don’t recognise doesn’t go on.',
              'Adressen, Entfernungen und Veranstaltungen holen wir aus öffentlichen Quellen (OpenStreetMap, Tourismusbüro) und prüfen sie. Wir erfinden nichts: Was Sie nicht kennen, kommt nicht drauf.'),
            t('Elk stuk kun je ook delen op Facebook of Instagram. Zo heb je zonder extra werk iets te vertellen aan oud-gasten.',
              'You can also share every piece on Facebook or Instagram. That gives you something to tell past guests without extra work.',
              'Jeden Beitrag können Sie auch auf Facebook oder Instagram teilen. So haben Sie ohne Mehraufwand etwas für frühere Gäste.')] },
        { kicker: t('Onderwerpen', 'Topics', 'Themen'), t: t('Eerste onderwerpen voor ', 'First topics for ', 'Erste Themen für ') + N, img: img(1, ['terrace', 'extra']), alt: P,
          intro: t('Met deze onderwerpen zouden we beginnen. Ze passen bij de plek en bij waar gasten op zoeken.',
            'These are the topics we would start with. They suit the place and what guests search for.',
            'Mit diesen Themen würden wir beginnen. Sie passen zum Ort und zu dem, wonach Gäste suchen.'),
          body: [t('Bij elk onderwerp vragen we jouw eigen ervaring. De adressen hieronder zijn een begin' + (precies ? ': zo ver liggen ze van het huis.' : '.'),
            'For every topic we ask about your own experience. The addresses below are a start' + (precies ? ': this is how far they are from the house.' : '.'),
            'Zu jedem Thema fragen wir nach Ihrer eigenen Erfahrung. Die Adressen unten sind ein Anfang' + (precies ? ': So weit sind sie vom Haus entfernt.' : '.'))],
          list: [[t('Eten en drinken rond ', 'Food and drink around ', 'Essen und Trinken rund um ') + P, eten.length ? eten.map(function (e) { return e[0]; }).join(', ') : t('Jullie favoriete adressen', 'Your favourite places', 'Ihre Lieblingsadressen')],
            [t('Wat te doen rond ', 'Things to do around ', 'Was man rund um ') + P + t('', '', ' unternehmen kann'), doen.length ? doen.slice(0, 4).map(function (p) { return p.name + (p.distance ? ' (' + w(p.distance) + ')' : ''); }).join(', ') : t('Uitjes, wandelingen en plekken die jullie zelf aanraden', 'Outings, walks and places you recommend yourselves', 'Ausflüge, Wanderungen und Orte, die Sie selbst empfehlen')],
            [t('Wanneer kom je naar ' + R + '?', 'When to come to ' + R + '?', 'Wann kommt man am besten nach ' + R + '?'), t('Per seizoen wat er te doen is, met het klimaatoverzicht van deze site', 'What to do in each season, with the climate overview on this site', 'Was es je Saison zu tun gibt, mit der Klimaübersicht dieser Website')],
            [t('Een week met kinderen, met vrienden of met z’n tweeën', 'A week with kids, with friends or as a couple', 'Eine Woche mit Kindern, mit Freunden oder zu zweit'), t('Wat werkt voor welke groep, met tips uit jouw ervaring', 'What works for which group, with tips from your experience', 'Was für welche Gruppe passt, mit Tipps aus Ihrer Erfahrung')]],
          bron: eten.length || doen.length ? t('Adressen uit OpenStreetMap', 'Addresses from OpenStreetMap', 'Adressen aus OpenStreetMap') + vanaf + '.' : '' },
        { kicker: t('Waarom', 'Why', 'Warum'), t: t('Waarom een blog op je eigen site?', 'Why a blog on your own site?', 'Warum ein Blog auf der eigenen Website?'), img: img(2, ['living', 'kitchen']), alt: N,
          intro: t('Een blog zorgt dat gasten je vinden zonder dat je voor advertenties betaalt.', 'A blog helps guests find you without paying for ads.', 'Ein Blog sorgt dafür, dass Gäste Sie finden, ohne dass Sie für Werbung zahlen.'),
          body: [t('Mensen zoeken op Google en in AI-assistenten naar ‘vakantiehuis ' + P + '’ of ‘wat te doen in ' + R + '’. Een site met echte, actuele stukken over de plek komt daar hoger.',
            'People search Google and AI assistants for ‘holiday home ' + P + '’ or ‘things to do in ' + R + '’. A site with real, up-to-date pieces about the place ranks higher there.',
            'Menschen suchen bei Google und in KI-Assistenten nach „Ferienhaus ' + P + '“ oder „was tun in ' + R + '“. Eine Website mit echten, aktuellen Beiträgen über den Ort steht dort weiter oben.'),
            t('Wie via je eigen site boekt, betaalt geen platformkosten. Dat scheelt jou al snel 15 procent per boeking.',
              'Guests who book through your own site pay no platform fees. That quickly saves you 15 percent per booking.',
              'Wer über Ihre eigene Website bucht, zahlt keine Plattformgebühren. Das spart Ihnen schnell 15 Prozent pro Buchung.')].slice(0, (o.direct || {}).uit ? 1 : 2) },
      ];
      site.blogTitle = t('Blog: zo werkt het', 'Blog: how it works', 'Blog: so funktioniert es');
      site.blogIntro = t('Zo komen er verhalen en tips over ' + P + ' op jouw site.', 'This is how stories and tips about ' + P + ' get onto your site.', 'So kommen Geschichten und Tipps über ' + P + ' auf Ihre Website.');
    } else if (!leeg(c.blog)) { site.blog = c.blog; if (c.blogTitle) site.blogTitle = c.blogTitle; if (c.blogIntro) site.blogIntro = c.blogIntro; }

    if (live) return;
    /* ---------- Alleen op voorbeeldsites ---------- */
    if (leeg(data.tips)) {
      var T = [];
      if (restaurants[0]) T.push([t('Uit eten', 'Eating out', 'Essen gehen'), restaurants[0][0] + ' (' + w(restaurants[0][1]).toLowerCase() + ')' + ligt(String(restaurants[0][2] || '').split(' · ').pop()) + t('. Hier zet je je eigen favoriet, met waarom.', '. Here you put your own favourite, and why.', '. Hier steht Ihr eigener Favorit, mit Begründung.')]);
      if (doen[0]) T.push([t('Even weg', 'A day out', 'Ein Ausflug'), doen[0].name + ligt(doen[0].distance) + t('. Hier vertel je wat jullie zelf het liefst doen.', '. Here you tell guests what you like to do yourselves.', '. Hier erzählen Sie, was Sie selbst am liebsten machen.')]);
      if (supermarkt) T.push([t('Boodschappen', 'Groceries', 'Einkaufen'), supermarkt.name + ligt(supermarkt.distance) + t('. Handig voor de eerste avond.', '. Handy for the first evening.', '. Praktisch für den ersten Abend.')]);
      if (!T.length) T.push([t('Tip van de eigenaar', 'Tip from the owner', 'Tipp des Eigentümers'), t('Hier vertelt de eigenaar wat jullie zelf het liefst doen in ' + P + '.', 'Here the owner tells guests what they like to do in ' + P + '.', 'Hier erzählt der Eigentümer, was er selbst in ' + P + ' am liebsten macht.')]);
      data.tips = T;
    }
    // Voorbeeldregels zijn geen regels van de eigenaar: niet in de veelgestelde vragen (kit/Extra.jsx).
    site.rulesVoorbeeld = leeg(site.rules);
    if (leeg(site.rules)) site.rules = [t('Rustig na 22:00, ook voor de buren', 'Quiet after 22:00, for the neighbours too', 'Ruhe ab 22:00, auch für die Nachbarn'), t('Niet roken in huis', 'No smoking indoors', 'Rauchen im Haus nicht erlaubt'),
      t('Huisdieren alleen in overleg', 'Pets by arrangement only', 'Haustiere nur nach Absprache'), t('Aankomst vanaf 16:00, vertrek voor 10:00', 'Check-in from 16:00, check-out by 10:00', 'Anreise ab 16:00, Abreise bis 10:00')]
      .concat(soort === 'berg' ? [t('Skischoenen in de skiruimte, niet in huis', 'Ski boots stay in the ski room, not in the house', 'Skischuhe in den Skiraum, nicht ins Haus')]
        : soort === 'kust' ? [t('Zand afspoelen voor je naar binnen gaat', 'Rinse off the sand before you go inside', 'Sand abspülen, bevor Sie hineingehen')]
          : [t('Afval scheiden zoals de gemeente vraagt', 'Separate rubbish as the municipality asks', 'Müll trennen, wie die Gemeinde es verlangt')]);
    if (!site.guestTip) site.guestTip = t('Standaard huisregels als voorbeeld; je past ze aan in je beheeromgeving. Hier komen ook je tips voor aankomst, zoals sleutel en parkeren.',
      'Standard house rules as an example; you change them in your admin area. Your arrival tips, such as keys and parking, go here too.',
      'Standard-Hausregeln als Beispiel; Sie passen sie in Ihrem Verwaltungsbereich an. Hier stehen auch Ihre Tipps zur Anreise, etwa Schlüssel und Parken.');
    if (leeg(data.events)) {
      var stap = t('stap', 'step', 'Schritt');
      data.events = [
        { d: '1', m: stap, title: t('Evenementen uit de regio', 'Events in the region', 'Veranstaltungen aus der Region'), where: t('Markten, festivals en concerten rond ' + P + ' halen we uit de agenda van het toeristenbureau.', 'We take markets, festivals and concerts around ' + P + ' from the tourist office calendar.', 'Märkte, Feste und Konzerte rund um ' + P + ' holen wir aus dem Kalender des Tourismusbüros.') },
        { d: '2', m: stap, title: t('Jouw eigen tips erbij', 'Add your own tips', 'Ihre eigenen Tipps dazu'), where: t('Het dorpsfeest of de markt die jullie nooit overslaan, zet je er in een minuut bij.', 'The village festival or market you never miss: you add it in a minute.', 'Das Dorffest oder den Markt, den Sie nie verpassen, tragen Sie in einer Minute ein.') },
        { d: '3', m: stap, title: t('Altijd actueel', 'Always up to date', 'Immer aktuell'), where: t('Voorbije evenementen verdwijnen vanzelf. Gasten zien alleen wat er tijdens hun week is.', 'Past events disappear by themselves. Guests only see what’s on during their week.', 'Vergangene Veranstaltungen verschwinden von selbst. Gäste sehen nur, was in ihrer Woche los ist.') },
      ];
      ov.agendaT = t('Agenda: zo werkt het', 'Events: how it works', 'Veranstaltungen: so funktioniert es');
    }
    if (!(c.reviews || []).length && !(c.reviewScores || []).length) {
      ov.revNone = t('Hier komen jouw reviews', 'Your reviews go here', 'Hier stehen Ihre Bewertungen');
      ov.revNoneP = t('We zetten de reviews van je huidige site hier neer, en we tonen je score op Booking.com of Airbnb met een link ernaartoe. Na elk verblijf vragen we gasten automatisch om een review. We tonen alleen echte reviews, ook de kritische.',
        'We put the reviews from your current site here, and show your score on Booking.com or Airbnb with a link to it. After every stay we automatically ask guests for a review. We only show real reviews, including critical ones.',
        'Wir übernehmen hier die Bewertungen Ihrer jetzigen Website und zeigen Ihre Punktzahl auf Booking.com oder Airbnb mit Link dorthin. Nach jedem Aufenthalt bitten wir Gäste automatisch um eine Bewertung. Wir zeigen nur echte Bewertungen, auch kritische.');
    }
    if (!data.owner.title) {
      data.owner.title = t('Welkom in ', 'Welcome to ', 'Willkommen in ') + N;
      data.owner.intro = data.owner.intro || t('Hier stellen de eigenaren zich voor: wie ze zijn, waarom ze van ' + P + ' houden en wat gasten van hen kunnen verwachten. Gasten boeken liever bij iemand die ze een beetje kennen.',
        'This is where the owners introduce themselves: who they are, why they love ' + P + ' and what guests can expect from them. Guests prefer to book with someone they know a little.',
        'Hier stellen sich die Eigentümer vor: wer sie sind, warum sie ' + P + ' lieben und was Gäste von ihnen erwarten können. Gäste buchen lieber bei jemandem, den sie ein wenig kennen.');
    }
  }
  window.VH_AANVUL = aanvul;
})();
