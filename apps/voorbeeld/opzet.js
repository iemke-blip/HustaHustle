// Nieuwe opzet "huis eerst" (Iemke, 24 dec 2026): korte kop met de sterkste punten, de rest van de eigen tekst
// verdeeld over de pagina bij de foto's waar hij over gaat, en uitleg over Huusta alleen in een balk voor de eigenaar.
// Zet de gegevens klaar voor kit/HuisCompleet.jsx (site.he). Alleen bekende feiten: wat we niet weten, staat in de balk.
//
//   content.opzet = { src: { intro, houseP, ownerIntro },          // originelen waar de tekst uit komt
//     deur: { foto, binnen, punt: [x%, y%] },                     // Boutique: door deze foto loop je naar foto 'binnen'
//     fotos: [sleutel] = volgorde van het fotoblok,
//     gevel: fotosleutel van het hele huis; achter de deur in de kop (kit/HuisCompleet.jsx),
//     verberg: [sleutel] = foto's die niet op de site horen (bijv. met het logo van een ander; zie build in preview.js),
//     kleur: { vlak, inkt, nacht, zacht },                         // uit de eigen foto's
//     nl|en|de: { kop, punten: [tekst], eigenaar, bij: { fotosleutel: bijschrift },
//       hoofdstukken: [{ t, p, fotos: [sleutel], avond }], wat: [[kop, zin]],
//       hoofdstuk.vorm: 'zon' (ondergaande zon),
//         'plan' (het huis in 3D, content.opzet.plan, zie kit/Huis3D.jsx) of leeg (tekst met foto's)
//         'nacht' (sterrenhemel achter de foto)
//       cijfers: [[getal, tekst]], afspraken: [[kop, zin]], eropuit: [fotosleutel bij de omgeving],
//       kamers: [[ruimte, [sleutel], tekst]] in plaats van de automatische koppeling van foto's aan kamers,
//       ligging: { t, punten: [[afstand, tekst]] }, prijs: { t, p, kolommen: [[periode, prijs]] } } }
// Past de eigenaar zijn tekst later aan, dan klopt src niet meer en verdelen we de nieuwe tekst zelf (zie automatisch).
(function () {
  var KLEUR = { zomerdal: { vlak: '#f0c65a', inkt: '#23264a', nacht: '#171a3b', zacht: '#f6f0dc' }, boutique: { vlak: '#b8c9c8', inkt: '#22302f', nacht: '#22302f', zacht: '#e9e4da' } };
  KLEUR.raster = { vlak: '#cfd4d6', inkt: '#16191b', nacht: '#16191b', zacht: '#eceeef' };
  // b1, b2, b3 = gekleurde banen in de kop (kit/Surf.jsx), pagina = achtergrond, knop = de boekknop.
  KLEUR.alpenlicht = { vlak: '#b5d0c7', inkt: '#14312a', nacht: '#143f35', zacht: '#eaf0ee' };
  KLEUR.hutte = { vlak: '#e9b26c', inkt: '#2a1d13', nacht: '#1f1610', zacht: '#f3e9da', pagina: '#fdf9f3', knop: '#8a3f1d' };
  KLEUR.spinnaker = { vlak: '#c5dbe8', inkt: '#0f2340', nacht: '#0f2340', zacht: '#edf2f5', knop: '#c8372d', b1: '#c8372d', b2: '#f2b705' };
  KLEUR.longboard = { vlak: '#dba6a1', inkt: '#2b2724', nacht: '#251f1d', zacht: '#e0f0e8', pagina: '#f7f0e4', b1: '#dba6a1', b2: '#f1e1c6', b3: '#bfe3d3' };
  window.VH_KLEUREN = KLEUR;
  // Alle zeven stijlen in de oorspronkelijke indeling, in de volgorde van "Maak hem van jou".
  window.VH_SFEREN = { boutique: 1, zomerdal: 1, raster: 1, longboard: 1, spinnaker: 1, alpenlicht: 1, hutte: 1 };
  // Stijlen die in "huis eerst" te kiezen zijn. In de oorspronkelijke indeling zijn dat ze alle zeven (VH_SFEREN).
  window.VH_KLAAR = ['boutique', 'zomerdal', 'raster', 'longboard'];
  var HOEK = { zomerdal: '6px', alpenlicht: '6px', hutte: '6px', spinnaker: '4px', longboard: '999px' };
  // Kleuren waar de eigenaar uit kan kiezen (kit/MaakEigen.jsx). 'eigen' = de kleuren bij het huis. Alle paren halen 4,5:1.
  window.VH_PALET = { eigen: null, olijf: { vlak: '#c9cf9a', inkt: '#2a3120', nacht: '#232b1b', zacht: '#eef0dd' }, terracotta: { vlak: '#eeb092', inkt: '#43211a', nacht: '#3a1a14', zacht: '#f8e8df' },
    zee: { vlak: '#9fd0cf', inkt: '#10343c', nacht: '#0b2a33', zacht: '#e0f0ee' }, lavendel: { vlak: '#c9bbe6', inkt: '#2e2650', nacht: '#241d42', zacht: '#eee9f7' }, zon: { vlak: '#f3c94f', inkt: '#33270c', nacht: '#2b210b', zacht: '#fbf2d6' } };
  // Gekozen kleur in de oorspronkelijke indeling: dezelfde tokens als template/tokens/themes.css, alleen andere kleuren. De stijl
  // houdt zijn eigen letters, vormen en foto's. accent = knoppen, tekst = links en cijfers; elk paar haalt 4,5:1. 'eigen' = niets.
  var ACCENT = { olijf: ['#5b6b2a', '#fff', '#53622a'], terracotta: ['#a14a2c', '#fff', '#964325'], zee: ['#17636d', '#fff', '#17636d'], lavendel: ['#5d4a95', '#fff', '#5d4a95'], zon: ['#f3c94f', '#33270c', '#765600'] };
  window.VH_KLEURSTIJL = function (kleur, thema) {
    var P = window.VH_PALET[kleur], A = ACCENT[kleur], mix = function (a, n, b) { return 'color-mix(in srgb, ' + a + ' ' + n + '%, ' + b + ')'; };
    if (!P || !A) return null;
    var uit = thema === 'hutte' ? { '--surface-page': mix(P.nacht, 62, '#000'), '--surface-alt': mix(P.nacht, 84, '#000'), '--surface-card': P.nacht, '--surface-sunken': mix(P.nacht, 50, '#000'), '--border': mix(P.nacht, 80, '#fff'),
      '--accent': P.vlak, '--on-accent': P.inkt, '--accent-text': P.vlak, '--accent-soft': mix(P.nacht, 80, P.vlak), '--cal-free': P.nacht, '--cal-booked': mix(P.nacht, 50, '#000') }
      : { '--surface-page': thema === 'raster' ? '#fff' : mix(P.zacht, 45, '#fff'), '--surface-alt': P.zacht, '--surface-card': '#fff', '--surface-sunken': P.zacht, '--surface-inverse': P.nacht, '--on-inverse': '#fff', '--border': mix(P.inkt, 18, '#fff'),
        '--accent': A[0], '--on-accent': A[1], '--accent-text': A[2], '--accent-soft': mix(P.vlak, 42, '#fff'), '--cal-free': '#fff', '--cal-booked': P.zacht };
    uit['--accent-2'] = P.vlak; uit['--on-accent-2'] = P.inkt; uit['--cal-range'] = uit['--accent-soft']; uit['--cal-selected'] = uit['--accent'];
    if (thema === 'spinnaker') uit['--deco-band'] = 'repeating-linear-gradient(90deg,' + P.nacht + ' 0 14px,#fff 14px 28px)';
    if (thema === 'longboard') uit['--deco-band'] = 'linear-gradient(180deg,' + A[0] + ' 0 33.3%,' + P.zacht + ' 33.3% 66.6%,' + P.vlak + ' 66.6% 100%)';
    return uit;
  };
  var gelijk = function (a, b) { return String(a == null ? '' : a) === String(b == null ? '' : b); };
  var volgt = function (s) { return /volgt|\bfollows?\b|\bfolgt\b|onbekend/i.test(s || ''); };
  var zin = function (s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/[.\s]+$/, '') + '.' : ''; };
  var zinnen = function (s) { return String(s || '').split(/(?<=[.!?])(?<!\b(?:St|Sta|Ste|Sto|Dr|Mr|Nr|nr|ca|bijv|bv|incl|excl|max|min|resp|tel|o\.a|m\.u\.v)\.)\s+(?=[A-ZÀ-Ý‘'"])/).map(function (x) { return x.trim(); }).filter(Boolean); };

  // Zonder geschreven opzet: hele zinnen van de eigenaar in volgorde over twee of drie hoofdstukken.
  function automatisch(h, c, have, t) {
    var soort = window.vhSoort || function () { return ''; };
    var binnen = [], buiten = [];
    ['terrace', 'extra', 'sfeer1', 'living', 'kitchen', 'bedroom', 'detail', 'sfeer2', 'sfeer3'].forEach(function (k) {
      if (!have[k]) return;
      var s = soort(have[k].caption || '') || { living: 'woon', kitchen: 'keuken', bedroom: 'slaap', terrace: 'buiten' }[k] || '';
      (s && s !== 'buiten' ? binnen : buiten).push(k);
    });
    var Z = zinnen(c.houseP), stukken = [], per = Math.max(2, Math.ceil(Z.length / 3));
    for (var i = 0; i < Z.length; i += per) stukken.push(Z.slice(i, i + per).join(' '));
    var groepen = [buiten.slice(0, 3), binnen.slice(0, 3), buiten.slice(3).concat(binnen.slice(3))].filter(function (g) { return g.length; });
    var H = [];
    for (i = 0; i < Math.max(stukken.length, groepen.length); i++) H.push({ t: i ? '' : c.houseT || '', p: stukken[i] || '', fotos: groepen[i] || [] });
    var wat = (c.rooms || []).filter(function (r) { return r && r[0] && r[1] && !volgt(r[1]); }).map(function (r) { return [r[0], zin(r[1])]; });
    if (c.size) wat.unshift([t('Grootte', 'Size', 'Größe'), zin(c.size)]);
    if ((c.pills || []).length) wat.push([t('Verder', 'Also', 'Außerdem'), zin(c.pills.join(', '))]);
    if ((c.rules || []).length) wat.push([t('Goed om te weten', 'Good to know', 'Gut zu wissen'), c.rules.map(zin).join(' ')]);
    return { kop: c.houseT && c.houseT.length <= 64 ? c.houseT : c.intro || '', punten: (c.ben || []).slice(0, 3).map(function (b) { return b[0]; }),
      eigenaar: (c.owner || {}).intro || '', hoofdstukken: H.map(function (x, i) { return !i && x.t === c.houseT && x.t.length <= 64 ? Object.assign(x, { t: '' }) : x; }), wat: wat,
      ligging: null, prijs: { p: volgt((c.price || {}).note) ? '' : (c.price || {}).note || '' } };
  }

  // c0 = originele inhoud, c = inhoud in taal L, cfg = uitkomst van build() (na aanvul.js).
  function opzet(h, c0, c, cfg, live) {
    var L = cfg.lang, t = function (nl, en, de) { return L === 'en' ? en : L === 'de' ? de : nl; };
    var site = cfg.site, data = cfg.data, O = c0.opzet || {}, S = O.src || {}, o = c.owner || {};
    var have = {}; (h.photos || []).forEach(function (p) { have[p.key] = p; });
    var geldt = O.nl && gelijk(S.intro, c0.intro) && gelijk(S.houseP, c0.houseP) && gelijk(S.ownerIntro, (c0.owner || {}).intro);
    var T = geldt ? O[L] || O.nl : automatisch(h, c, have, t), bij = T.bij || {};
    var foto = function (k) { return { key: k, src: 'img/' + k + '.jpg', bij: bij[k] || (L === 'nl' ? have[k].caption : '') || '' }; };
    // Elke foto één keer: wat in geen hoofdstuk staat, komt in een laatste rij.
    var kz = h.keuze || {}, zelf = kz.foto && kz.foto !== (O.gevel || 'hero') && have[kz.foto] ? kz.foto : ''; // hoofdfoto gekozen door de eigenaar
    var D = !zelf && geldt && O.deur && have[O.deur.foto] && have[O.deur.binnen] ? O.deur : null, top = zelf || (D ? D.foto : have.hero ? 'hero' : Object.keys(have)[0] || 'hero');
    var op = { owner: 1 }; op[top] = 1; if (D) op[D.binnen] = 1;
    var H = (T.hoofdstukken || []).map(function (x) {
      return { t: x.t || '', p: x.p || '', vorm: x.vorm || '', fotos: (x.fotos || []).filter(function (k) { var ok = have[k] && !op[k]; op[k] = 1; return ok; }).map(foto) };
    }).filter(function (x) { return x.t || x.p || x.fotos.length || x.vorm === 'plan'; });
    // Kamerfoto's in de plattegrond tellen ook als getoond.
    var plan = geldt && O.plan && (!live || !O.plan.schets) ? O.plan : null;
    if (plan) plan.lagen.forEach(function (l) { l.kamers.forEach(function (k) { if (k.foto) op[k.foto] = 1; }); });
    else H = H.filter(function (x) { return x.vorm !== 'plan'; });
    var rest = Object.keys(have).filter(function (k) { return !op[k]; });
    if (rest.length) H.push({ t: '', p: '', vorm: '', fotos: rest.map(foto) });

    // In de buurt: eerst de tips van de eigenaar, anders per soort het dichtstbijzijnde adres. Zonder adres van het huis
    // kloppen de afstanden niet precies; dan alleen de tips.
    var lig = T.ligging;
    if (!lig) {
      var P = (data.places || []).filter(function (p) { return p.distance; }), tips = P.filter(function (p) { return p.tip; }), soorten = {};
      lig = { t: '', punten: (tips.length || !c0.address ? tips : P.filter(function (p) { if (!/supermarkt|strand|restaurant|skigebied|lift|markt|kasteel|uitzichtpunt|supermarket|beach|viewpoint|castle|ski/i.test(p.category) || soorten[p.category.split(' · ')[0]]) return false; soorten[p.category.split(' · ')[0]] = 1; return true; }))
        .slice(0, 5).map(function (p) { return [p.distance, p.name + (p.tip ? '. ' + zin(p.tip) : ', ' + String(p.category).split(' · ')[0].toLowerCase())]; }) };
    }

    var pr = c.price || {}, vandaag = new Date().toISOString().slice(0, 10);
    var seizoenen = ((c0.pricing || {}).seasons || []).filter(function (x) { return x && x.from && x.to >= vandaag && Number(x.price) > 0; }).sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    if (geldt && (T.prijs || {}).p) cfg.note = ''; // de prijstekst staat al leesbaar in het prijsblok
    var orde = (geldt && O.fotos || []).concat(['hero', 'kitchen', 'living', 'bedroom', 'extra', 'terrace', 'detail', 'sfeer1', 'sfeer2', 'sfeer3']), alleF = orde.filter(function (k, i) { return have[k] && orde.indexOf(k) === i; }).concat(Object.keys(have).filter(function (k) { return k !== 'owner' && orde.indexOf(k) < 0; }));
    site.he = { geschreven: !!geldt, gevel: !zelf && geldt && have[O.gevel] ? foto(O.gevel) : null, fotos: alleF.map(foto), tekst: T, hoofdstukken: H, ligging: lig, seizoenen: seizoenen, top: have[top] ? foto(top) : { key: top, src: 'img/' + top + '.jpg', bij: '' }, deur: D ? { binnen: foto(D.binnen), punt: D.punt || [50, 50] } : null, plan: plan,
      eigenPrijs: Number(pr.from) > 0, naam: o.name || '', eigenaarFoto: have.owner ? foto('owner') : null, contact: c.contact || '',
      agenda: !!(c.agenda || []).length, blog: !!(c.blog || []).length, reviews: data.reviews.length + (site.reviewScores || []).length > 0,
      balk: live ? null : Object.assign(balk(c0, c, have, site, t, geldt), { vergelijk: c0.vergelijker ?
        location.origin + '/p/vergelijk.html' + (/[?&]intern\b/.test(location.search) ? '?intern' : '') + location.hash : '' }) };
    var gekozen = (window.VH_PALET || {})[kz.kleur], K = Object.assign({}, KLEUR[site.tpl] || KLEUR.zomerdal, O.kleur, gekozen, (gekozen || O.kleur) && { b1: '', b2: '', b3: '', knop: '' }), mix = function (n) { return 'color-mix(in srgb, ' + K.inkt + ' ' + n + '%, #fff)'; };
    site.hePalet = Object.assign({}, KLEUR[h.keuze ? (window.VH_MAAK || { eerst: { sfeer: site.tpl } }).eerst.sfeer : site.tpl] || KLEUR.zomerdal, O.kleur); // 'eigen' in de kleurkeuze
    site.heStijl = { '--he-vlak': K.vlak, '--he-nacht': K.nacht, '--he-zacht': K.zacht, '--he-knop': K.knop || K.nacht,
      '--he-b1': K.b1 || K.vlak, '--he-b2': K.b2 || 'color-mix(in srgb, ' + K.vlak + ' 55%, #fff)', '--he-b3': K.b3 || 'color-mix(in srgb, ' + K.vlak + ' 70%, ' + K.nacht + ')',
      '--surface-page': K.pagina || '#fff', '--surface-alt': '#fff', '--surface-card': '#fff', '--surface-sunken': mix(7), '--surface-inverse': K.nacht, '--on-inverse': '#fff',
      '--text-1': K.inkt, '--text-2': mix(82), '--text-3': mix(70), '--border': mix(24), '--border-strong': K.inkt,
      '--accent': K.inkt, '--on-accent': '#fff', '--accent-text': K.inkt, '--accent-soft': K.zacht, '--accent-2': K.vlak, '--on-accent-2': K.inkt,
      '--cal-free': '#fff', '--cal-selected': K.inkt, '--cal-range': K.zacht, '--cal-booked': mix(7), '--cal-booked-text': mix(60),
      '--photo-filter': 'none', '--radius-photo': '0px', '--radius-btn': HOEK[site.tpl] || '0px', '--focus-ring': '0 0 0 3px #fff, 0 0 0 5px ' + K.inkt, '--radius-sm': '0px', '--radius-md': '4px', '--radius-lg': '4px' };
  }

  // Alleen op voorbeeldsites: wat ontbreekt er nog, en wat kan er bij? In de balk bovenaan, niet tussen de blokken van het huis.
  function balk(c0, c, have, site, t, geldt) {
    var o = c0.owner || {}, alles = JSON.stringify([c0.intro, c0.houseP, c0.pills, c0.rooms, c0.rules, (c0.price || {}).note, c0.amen]).toLowerCase();
    var mist = function (re) { return !re.test(alles); };
    var vul = [
      !o.intro && t('Een paar zinnen over wie jullie zijn', 'A few sentences about who you are', 'Ein paar Sätze darüber, wer Sie sind'),
      !have.owner && t('Een foto van jullie zelf', 'A photo of yourselves', 'Ein Foto von Ihnen'),
      !(Number((c0.price || {}).from) > 0) && (site.prijsSchatting || site.prijsUitleg ? t('Jullie eigen prijzen. Nu staat er een schatting.', 'Your own prices. We show an estimate for now.', 'Ihre eigenen Preise. Im Moment zeigen wir eine Schätzung.') : t('Jullie prijzen', 'Your prices', 'Ihre Preise')),
      mist(/beddengoed|bedlinnen|linnen|handdoek|opgemaakte bed/) && t('Beddengoed en handdoeken: erbij of zelf meenemen?', 'Bed linen and towels: included or bring your own?', 'Bettwäsche und Handtücher: inklusive oder mitbringen?'),
      mist(/wifi|wi-fi|internet|glasvezel/) && t('Is er wifi?', 'Is there wifi?', 'Gibt es WLAN?'),
      mist(/wasmachine|wasruimte/) && t('Is er een wasmachine?', 'Is there a washing machine?', 'Gibt es eine Waschmaschine?'),
      !c0.address && t('Het adres, voor de kaart en de route', 'The address, for the map and directions', 'Die Adresse, für Karte und Route'),
      Object.keys(have).some(function (k) { return k !== 'owner' && !String(have[k].caption || '').trim(); }) && t('Wat staat er op de foto’s? Eén regel per foto is genoeg.', 'What do the photos show? One line per photo is enough.', 'Was zeigen die Fotos? Eine Zeile pro Foto genügt.')
    ].filter(Boolean);
    var bij = [
      !(c0.reviews || []).length && !(c0.reviewScores || []).length && t('Reviews van jullie gasten, met score en bron', 'Reviews from your guests, with score and source', 'Bewertungen Ihrer Gäste, mit Punktzahl und Quelle'),
      !c0.floorplan && (geldt && (c0.opzet.plan || {}).schets ? t('De echte indeling in 3D. Nu staat er een voorbeeldtekening; stuur een schets of filmpje en wij maken hem kloppend.', 'The real layout in 3D. For now it’s an example drawing; send a sketch or video and we’ll make it accurate.', 'Die echte Aufteilung in 3D. Jetzt steht dort eine Beispielzeichnung; mit einer Skizze oder einem Video machen wir sie passend.')
        : t('Een plattegrond in 3D, die maken wij van een schets of filmpje', 'A 3D floor plan, which we make from a sketch or video', 'Ein Grundriss in 3D, den wir aus einer Skizze oder einem Video erstellen')),
      !(c0.places || []).some(function (p) { return p && p.why; }) && t('Jullie eigen adressen en tips in de buurt', 'Your own addresses and tips nearby', 'Ihre eigenen Adressen und Tipps in der Nähe'),
      t('Een blog en een agenda met wat er te doen is', 'A blog and a calendar of what’s on', 'Ein Blog und ein Kalender mit Veranstaltungen')
    ].filter(Boolean);
    var D = site.direct;
    var zelf = [(!D || D.voorbeeld) && t('Voordelen voor wie direct boekt, zoals een welkomstpakket', 'Perks for booking direct, such as a welcome pack', 'Vorteile für Direktbucher, etwa ein Willkommenspaket'),
      !(c0.terugkeer || {}).aan && t('Korting voor gasten die terugkomen', 'A discount for returning guests', 'Rabatt für wiederkehrende Gäste')].filter(Boolean);
    return { voor: o.name || t('de eigenaar', 'the owner', 'den Eigentümer'),
      uitleg: geldt ? t('De tekst komt uit jullie eigen woorden, korter gemaakt en verdeeld over de pagina. Klopt er iets niet, dan passen we het aan.', 'The text comes from your own words, shortened and spread over the page. If anything is wrong, we will change it.', 'Der Text stammt aus Ihren eigenen Worten, gekürzt und auf der Seite verteilt. Stimmt etwas nicht, ändern wir es.') : '',
      lijsten: [[t('Vul aan, dan komt het op de site', 'Tell us, and it goes on the site', 'Ergänzen Sie es, dann kommt es auf die Website'), vul], [t('Komt erbij zodra het er is', 'Added as soon as it’s there', 'Kommt dazu, sobald es da ist'), bij], [t('Zet je zelf aan', 'You switch on yourself', 'Schalten Sie selbst ein'), zelf]].filter(function (x) { return x[1].length; }) };
  }
  window.VH_OPZET = opzet;
})();
