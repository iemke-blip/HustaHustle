// Aanvullen van lege blokken op voorbeeld- en klantsites (Iemke, 6 dec): elke site toont alle blokken van de template.
// Wat de eigenaar, het CRM of de sales-agent invult gaat altijd voor; dit vult alleen wat leeg is.
// Regels van Iemke: geen verzonnen AI-teksten over het huis of de plek.
//   - Feiten mogen: eten en omgeving uit OpenStreetMap (houses.content.food/places/areaPics, actie 'omgeving' van de
//     sales-agent), inventaris en snelle feiten uit hun eigen tekst en het aantal gasten (onbekend = "volgt").
//   - Sfeer, blog, agenda en reviews: op een voorbeeldsite uitleg hoe we het blok vullen (werkwijze), met hun eigen
//     foto's of gemarkeerde voorbeeldfoto's die bij de template passen. Op live sites alleen wat echt is ingevuld.
//   - Reviews worden nooit aangevuld (ACM: alleen echte reviews).
(function () {
  function aanvul(h, c, cfg, live) {
    var site = cfg.site, data = cfg.data, ov = cfg.ov;
    var leeg = function (v) { return !v || (Array.isArray(v) && !v.length); };
    var have = {}; (h.photos || []).forEach(function (p) { have[p.key] = p; });
    var foto = function () { for (var i = 0; i < arguments.length; i++) if (have[arguments[i]]) return 'img/' + arguments[i] + '.jpg'; return ''; };
    var N = h.name || 'dit huis';
    var P = c.place || h.region || h.country || 'de omgeving';
    var land = String(h.country || '').toLowerCase();
    var guests = Number(c.guests || h.sleeps || 0);
    var rooms = Array.isArray(c.rooms) ? c.rooms : [];
    var txt = [c.intro, c.houseT, c.houseP, c.size, c.place, h.region].concat(c.pills || [], [].concat.apply([], c.ben || []), [].concat.apply([], rooms))
      .filter(Boolean).join(' ').toLowerCase();
    var heeft = function (re) { return re.test(txt); };
    var soort = /alpenlicht|hutte/.test(h.template || '') || /oostenrijk|zwitserland/.test(land) ||
      /alpen|tirol|pinzgau|savoie|dolomiet|ski|piste|berg/.test(txt) ? 'berg'
      : /spinnaker|longboard/.test(h.template || '') || /\bzee\b|strand|kust|costa|playa|plage|mare\b|beach|boulevard/.test(txt) ? 'kust' : 'land';
    var bakker = /frankrijk/.test(land) ? 'croissants' : /itali/.test(land) ? 'cornetti' : /spanje/.test(land) ? 'pan con tomate' : /oostenrijk|duits/.test(land) ? 'Semmeln' : 'vers brood';

    // Echte adressen uit content.food / content.places (OpenStreetMap, via de sales-agent).
    var food = Array.isArray(c.food) ? c.food : [];
    var places = Array.isArray(c.places) ? c.places.filter(function (p) { return p && p.name; }) : [];
    var groep = function (re) { var g = food.filter(function (x) { return re.test(x[0]); })[0]; return g ? g[2] || [] : []; };
    var restaurants = groep(/restaurant/i), winkels = groep(/boodschap|winkel/i), cafes = groep(/caf|bar/i);
    var doen = places.filter(function (p) { return !/eten|boodschap/i.test(p.cat || ''); });
    var supermarkt = places.filter(function (p) { return /boodschap/i.test(p.cat || ''); })[0];
    var area = Array.isArray(c.areaPics) ? c.areaPics : [];
    if (food.length && !c.foodSource) site.foodSource = 'Adressen uit OpenStreetMap, afstand vanaf het huis. De eigenaar zet er eigen favorieten bij.';
    if (food.length && !c.foodTitle) site.foodTitle = 'Uit eten in en rond ' + P;
    if (area.length) site.areaPics = area;

    /* ---------- Zo ziet een week eruit (sfeer) ---------- */
    // Geen verzonnen verhalen: op een voorbeeldsite leggen we uit hoe dit blok gevuld wordt, met hun eigen foto's
    // of (als die er niet zijn) gemarkeerde voorbeeldfoto's die bij de template passen.
    var VB = { alpenlicht: 'almenruh', hutte: 'fjellro', spinnaker: 'bura', longboard: 'duna', zomerdal: 'ginestre', boutique: 'amandiers', raster: 'amandiers' }[h.template] || 'ginestre';
    var vbFoto = function (k) { return location.origin + '/voorbeeld/' + VB + '/img/' + k + '.jpg'; };
    var eigenOfVb = function (eigen, vb) { var f = foto.apply(null, eigen); return f ? [f, false] : [vbFoto(vb), true]; };
    if (leeg(site.stories) && !live) {
      var s1 = eigenOfVb(['sfeer1', 'terrace'], 'sfeer1'), s2 = eigenOfVb(['sfeer2', 'extra'], 'sfeer2'), s3 = eigenOfVb(['sfeer3', 'living'], 'sfeer3');
      var vbTekst = ' Waar nog geen eigen foto is, staat een voorbeeldfoto die past bij deze stijl.';
      site.stories = [
        [s1[0], s1[1] ? 'Voorbeeldfoto' : N, 'Jouw week, in jouw woorden', 'Hier vertel je gasten hoe een week in ' + P + ' voelt: de eerste ochtend, een dag op pad, de avonden in huis. In het intakegesprek vragen we wat jullie zelf het liefst doen. Wij schrijven het uit in jouw toon, jij keurt het goed. Niets verzonnen.'],
        [s2[0], s2[1] ? 'Voorbeeldfoto' : N, 'Foto’s die de sfeer laten zien', 'Bij elk verhaal hoort een foto: het terras in de ochtendzon, de tafel bij het avondeten, het uitzicht. We gebruiken jouw foto’s en zeggen je welke nog ontbreken.' + (s1[1] || s2[1] || s3[1] ? vbTekst : '')],
        [s3[0], s3[1] ? 'Voorbeeldfoto' : N, 'Waarom dit blok?', 'Gasten boeken niet alleen bedden, ze boeken een gevoel. Een paar echte momenten uit een week maken het verschil tussen ‘mooi huis’ en ‘hier willen we heen’. Het werkt ook voor Google: echte verhalen over de plek worden beter gevonden.'],
      ];
      if (!c.sfeerIntro) site.sfeerIntro = 'Zo komt dit blok op jouw site: met jouw verhaal en jouw foto’s.';
      if (!c.sfeerTitle) site.sfeerTitle = 'Zo ziet een week in ' + N + ' eruit';
    }
    if (leeg(site.sfeerGrid)) {
      site.sfeerGrid = ['detail', 'sfeer1', 'sfeer2', 'sfeer3', 'terrace', 'extra', 'living', 'hero'].filter(function (k) { return have[k]; }).slice(0, 4)
        .map(function (k) { return [k + '.jpg', have[k].caption || N]; });
    }

    /* ---------- Indeling: kamer voor kamer en plattegrond ---------- */
    // Eigen foto's bij de ruimtes (woonkamer, keuken, eerste slaapkamer, buiten); de overige ruimtes uit 'rooms' tonen "foto volgt".
    if (!c.roomPhotos) {
      var eerste = function (re, d) { var r = rooms.filter(function (x) { return re.test(x[0] || ''); })[0]; return r ? r[0] : d; };
      var RP = [];
      if (have.living) RP.push([eerste(/woon|living|salon/i, 'Woonkamer'), ['img/living.jpg']]);
      if (have.kitchen) RP.push([eerste(/keuken|kitchen/i, 'Keuken'), ['img/kitchen.jpg']]);
      if (have.bedroom) RP.push([eerste(/slaap|bedroom|chambre/i, 'Slaapkamer'), ['img/bedroom.jpg']]);
      var buiten = ['terrace', 'hero'].filter(function (k) { return have[k]; }).map(function (k) { return 'img/' + k + '.jpg'; });
      if (buiten.length) RP.push(['Buiten', buiten]);
      if (have.extra) RP.push([have.extra.caption || 'Extra', ['img/extra.jpg']]);
      site.roomPhotos = { main: RP };
    }
    if (c.floorplan) site.floorplan = c.floorplan;
    else if (!live) {
      site.floorplanExample = location.origin + '/voorbeeld/' + VB + '/img/plattegrond-nl.svg';
      site.floorplanNote = 'Voorbeeld van een plattegrond (van een van onze voorbeeldhuizen). Voor jouw huis maken we hem met RoomSketcher, ' +
        'van een schets, de maten of een filmpje met je telefoon. Gasten klikken dan op een ruimte en zien de foto’s van die kamer.';
    }

    /* ---------- Inventaris: alles wat je wilt weten ---------- */
    var slaap = rooms.filter(function (r) { return /slaap|kamer|bedroom|chambre/i.test(r[0] || '') && !/bad|woon/i.test(r[0] || ''); }).length;
    var badM = /(\d+)\s*badkamers?/.exec(txt);
    var bad = badM ? Number(badM[1]) : rooms.filter(function (r) { return /badkamer|douche/i.test(r[0] || ''); }).length;
    if (leeg(site.amen)) {
      var j = function (re) { return heeft(re) ? 'ja' : '?'; };
      site.amen = [
        ['Slapen', have.bedroom ? ['bedroom'] : [], [['bed-double', 'Bedden', guests || slaap ? 'ja' : '?', (slaap ? slaap + ' slaapkamers' : '') + (slaap && guests ? ' voor ' : '') + (guests ? guests + ' gasten' : ''), ''],
          ['bed', 'Beddengoed en handdoeken', j(/beddengoed|handdoek|linnen/), 'Inbegrepen of zelf meenemen', ''], ['baby', 'Babybedje en kinderstoel', j(/babybed|kinderstoel|baby/), '', 'kids']]],
        ['Badkamers', [], [['bath', 'Badkamers', bad ? 'ja' : '?', bad ? bad + (bad > 1 ? ' badkamers' : ' badkamer') : '', 'ouderen'], ['wind', 'Föhn', j(/f[öo]hn|haardroger/), '', '']]],
        ['Keuken', have.kitchen ? ['kitchen'] : [], [['utensils', 'Borden, bestek en pannen', 'ja', guests ? 'Voor ' + guests + ' personen' : '', ''],
          ['refrigerator', 'Vaatwasser', j(/vaatwas/), '', ''], ['coffee', 'Koffiezetapparaat', j(/koffie|nespresso|senseo/), 'Filter, pads of bonen', ''],
          ['microwave', 'Oven en magnetron', j(/oven|magnetron/), '', ''], ['users', 'Eettafel', 'ja', guests ? 'Voor ' + guests + ' personen' : '', '']]],
        ['Wassen', [], [['washing-machine', 'Wasmachine', j(/wasmachine/), '', ''], ['wind', 'Droger', j(/droger/), '', ''], ['shirt', 'Strijkijzer en -plank', j(/strijk/), '', '']]],
        ['Warmte en koeling', have.living ? ['living'] : [], soort === 'berg'
          ? [['heater', 'Verwarming', 'ja', '', 'ouderen'], ['flame', 'Houtkachel of open haard', j(/kachel|open haard|haard/), '', ''], ['heater', 'Sauna', j(/sauna/), '', 'sport'], ['thermometer', 'Vloerverwarming', j(/vloerverwarming/), '', 'ouderen']]
          : [['snowflake', 'Airco', j(/airco|airconditioning/), 'In de slaapkamers?', 'ouderen,kids'], ['wind', 'Ventilatoren', j(/ventilator/), '', ''], ['flame', 'Open haard', j(/open haard|haard|kachel/), 'Voor koele avonden', ''], ['heater', 'Verwarming', j(/verwarming/), 'Voor voor- en naseizoen', '']]],
        ['Wifi en media', [], [['wifi', 'Wifi', j(/wifi|internet|glasvezel/), 'Snelheid volgt', 'tieners,werk'], ['tv', 'TV en zenders', j(/\btv\b|televisie|netflix/), 'NL-zenders?', 'tieners'], ['laptop', 'Werkplek', j(/werkplek|bureau/), '', 'werk']]],
        ['Buiten en vervoer', have.terrace ? ['terrace'] : [], [['sun', 'Terras of tuin', j(/terras|tuin|balkon|veranda/), '', ''],
          heeft(/zwembad|pool/) ? ['waves', 'Zwembad', 'ja', '', 'kids,sport'] : ['flame', 'Barbecue', j(/bbq|barbecue/), '', ''],
          ['car', 'Parkeren', j(/parkeer|parking|garage|oprit/), '', ''], ['plug-zap', 'Laadpunt elektrische auto', j(/laadpunt|laadpaal/), '', '']]
          .concat(supermarkt ? [['shopping-basket', /^supermarkt/i.test(supermarkt.category || '') ? 'Supermarkt' : 'Winkel in de buurt', 'ja', supermarkt.name + ' op ' + supermarkt.distance, '']] : [])],
        ['Veiligheid', [], [['bell-ring', 'Rookmelders', '?', '', 'kids'], ['fire-extinguisher', 'Brandblusser', '?', '', ''], ['cross', 'EHBO-doos', '?', '', 'kids'], ['shield-check', 'Traphekje en stopcontactbeveiliging', '?', '', 'kids']]],
      ];
    }
    if (!site.facts || site.facts.length < 3) {
      var F = (site.facts || []).slice();
      if (slaap) F.push(['bed-double', slaap + ' slaapkamers']);
      if (bad) F.push(['bath', bad + (bad > 1 ? ' badkamers' : ' badkamer')]);
      if (heeft(/zwembad|pool/)) F.push(['waves', 'Zwembad']);
      if (heeft(/sauna/)) F.push(['heater', 'Sauna']);
      if (heeft(/airco/)) F.push(['snowflake', 'Airco']);
      if (heeft(/wifi|internet/)) F.push(['wifi', 'Wifi']);
      if (supermarkt) F.push(['shopping-basket', (/^supermarkt/i.test(supermarkt.category || '') ? 'Supermarkt ' : 'Winkel ') + supermarkt.distance]);
      var r0 = restaurants[0]; if (r0 && F.length < 6) F.push(['utensils', 'Restaurant ' + String(r0[2] || '').split(' · ').pop()]);
      site.facts = F.slice(0, 6);
    }

    /* ---------- Blog ---------- */
    // Geen verzonnen artikelen: op een voorbeeldsite laten we zien hoe de blog werkt en welke onderwerpen we voor
    // dit huis zouden kiezen. Alleen feiten (adressen uit OpenStreetMap) staan erbij.
    if (leeg(c.blog) && !live) {
      var img = function (i, k) { return area[i] ? area[i][0] : foto.apply(null, k); };
      var eten = restaurants.slice(0, 3).concat(winkels.slice(0, 2));
      site.blog = [
        { kicker: 'Zo werkt het', t: 'Hoe je blog gevuld wordt', img: img(0, ['hero']), alt: P,
          intro: 'Elke maand een kort stuk over ' + P + ': wat er te doen is in dat seizoen, een evenement in de buurt of een tip van jou.',
          body: ['In het intakegesprek maken we samen een lijstje: jullie favoriete restaurants, wandelingen, markten en uitjes. Daar schrijven wij de stukken over, in jouw toon. Jij krijgt elk stuk eerst te zien en keurt het goed.',
            'Adressen, afstanden en evenementen halen we uit openbare bronnen (OpenStreetMap, toeristenbureau) en controleren we. We verzinnen niets: wat je niet herkent, gaat er niet op.',
            'Elk stuk kun je ook delen op Facebook of Instagram. Zo heb je zonder extra werk iets te vertellen aan oud-gasten.'] },
        { kicker: 'Onderwerpen', t: 'Eerste onderwerpen voor ' + N, img: img(1, ['terrace', 'extra']), alt: P,
          intro: 'Met deze onderwerpen zouden we beginnen. Ze passen bij de plek en bij waar gasten op zoeken.',
          body: ['Bij elk onderwerp vragen we jouw eigen ervaring. De adressen hieronder zijn een begin: zo ver liggen ze van het huis.'],
          list: [['Eten en drinken rond ' + P, eten.length ? eten.map(function (e) { return e[0]; }).join(', ') : 'Jullie favoriete adressen'],
            ['Wat te doen rond ' + P, doen.length ? doen.slice(0, 4).map(function (p) { return p.name + ' (' + p.distance + ')'; }).join(', ') : 'Uitjes, wandelingen en plekken die jullie zelf aanraden'],
            ['Wanneer kom je naar ' + (h.region || P) + '?', 'Per seizoen wat er te doen is, met het klimaatoverzicht van deze site'],
            ['Een week met kinderen, met vrienden of met z’n tweeën', 'Wat werkt voor welke groep, met tips uit jouw ervaring']],
          bron: eten.length || doen.length ? 'Adressen uit OpenStreetMap, afstand vanaf het huis.' : '' },
        { kicker: 'Waarom', t: 'Waarom een blog op je eigen site?', img: img(2, ['living', 'kitchen']), alt: N,
          intro: 'Een blog zorgt dat gasten je vinden zonder dat je voor advertenties betaalt.',
          body: ['Mensen zoeken op Google en in AI-assistenten naar ‘vakantiehuis ' + P + '’ of ‘wat te doen in ' + (h.region || P) + '’. Een site met echte, actuele stukken over de plek komt daar hoger.',
            'Wie via je eigen site boekt, betaalt geen platformkosten. Dat scheelt jou al snel 15 procent per boeking.'] },
      ];
      site.blogTitle = 'Blog: zo werkt het';
      site.blogIntro = 'Zo komen er verhalen en tips over ' + P + ' op jouw site.';
    } else if (!leeg(c.blog)) { site.blog = c.blog; if (c.blogTitle) site.blogTitle = c.blogTitle; if (c.blogIntro) site.blogIntro = c.blogIntro; }

    if (live) return;
    /* ---------- Alleen op voorbeeldsites ---------- */
    if (leeg(data.tips)) {
      var T = [];
      if (restaurants[0]) T.push(['Uit eten', restaurants[0][0] + ' (' + restaurants[0][1].toLowerCase() + ') ligt op ' + String(restaurants[0][2] || '').split(' · ').pop() + '. Hier zet je je eigen favoriet, met waarom.']);
      if (doen[0]) T.push(['Even weg', doen[0].name + ' ligt op ' + doen[0].distance + '. Hier vertel je wat jullie zelf het liefst doen.']);
      if (supermarkt) T.push(['Boodschappen', supermarkt.name + ' ligt op ' + supermarkt.distance + '. Handig voor de eerste avond.']);
      if (!T.length) T.push(['Tip van de eigenaar', 'Hier vertelt de eigenaar wat jullie zelf het liefst doen in ' + P + '.']);
      data.tips = T;
    }
    if (leeg(site.rules)) site.rules = ['Rustig na 22:00, ook voor de buren', 'Niet roken in huis', 'Huisdieren alleen in overleg', 'Aankomst vanaf 16:00, vertrek voor 10:00']
      .concat(soort === 'berg' ? ['Skischoenen in de skiruimte, niet in huis'] : soort === 'kust' ? ['Zand afspoelen voor je naar binnen gaat'] : ['Afval scheiden zoals de gemeente vraagt']);
    if (!site.guestTip) site.guestTip = 'Standaard huisregels als voorbeeld; je past ze aan in je beheeromgeving. Hier komen ook je tips voor aankomst, zoals sleutel en parkeren.';
    if (leeg(data.events)) {
      data.events = [
        { d: '1', m: 'stap', title: 'Evenementen uit de regio', where: 'Markten, festivals en concerten rond ' + P + ' halen we uit de agenda van het toeristenbureau.' },
        { d: '2', m: 'stap', title: 'Jouw eigen tips erbij', where: 'Het dorpsfeest of de markt die jullie nooit overslaan, zet je er in een minuut bij.' },
        { d: '3', m: 'stap', title: 'Altijd actueel', where: 'Voorbije evenementen verdwijnen vanzelf. Gasten zien alleen wat er tijdens hun week is.' },
      ];
      ov.agendaT = 'Agenda: zo werkt het';
    }
    if (!(c.reviews || []).length && !(c.reviewScores || []).length) {
      ov.revNone = 'Hier komen jouw reviews';
      ov.revNoneP = 'We zetten de reviews van je huidige site hier neer, en we tonen je score op Booking.com of Airbnb met een link ernaartoe. Na elk verblijf vragen we gasten automatisch om een review. We tonen alleen echte reviews, ook de kritische.';
    }
    if (!data.owner.title) {
      data.owner.title = 'Welkom in ' + N;
      data.owner.intro = data.owner.intro || 'Hier stellen de eigenaren zich voor: wie ze zijn, waarom ze van ' + P + ' houden en wat gasten van hen kunnen verwachten. Gasten boeken liever bij iemand die ze een beetje kennen.';
    }
  }
  window.VH_AANVUL = aanvul;
})();
