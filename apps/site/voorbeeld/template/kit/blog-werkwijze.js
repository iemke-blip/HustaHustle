// Voorbeeldhuizen (verzonnen huizen op huusta.com/voorbeeld/<id>/): een gevulde blog, zodat te zien is hoe een
// af site eruitziet (Iemke 7 dec: verzonnen verhalen zijn hier prima, ook blogverhalen). Gemaakt uit de eigen
// gegevens van het voorbeeldhuis (eten, omgeving, tips). Alleen als site.js zelf geen blog zet.
// Talen: de blog wordt bij elke taalwissel opnieuw opgebouwd in NL, EN of DE, uit de vertaalde gegevens van site.js.
// Echte voorbeeld- en klantsites (/p/) gebruiken dit niet; daar komt de blog uit de intake (zie apps/voorbeeld/aanvul.js).
(function () {
  var S = window.VH_SITE, I = window.VH_I18N; if (!S || !I || (S.blog && S.blog.length)) return;
  var STREEK = { 'Toscane': ['Tuscany', 'die Toskana'], 'Istrië': ['Istria', 'Istrien'], 'Salzburgerland': ['the Salzburg region', 'das Salzburger Land'],
    'Noorwegen': ['Norway', 'Norwegen'], 'Italië': ['Italy', 'Italien'], 'Kroatië': ['Croatia', 'Kroatien'], 'Duitsland': ['Germany', 'Deutschland'] };
  var SEIZOEN = {
    berg: {
      nl: ['In de winter draait alles om sneeuw: de pistes, de sauna na afloop en lange avonden binnen. Januari en februari zijn het drukst; rond Pasen is het vaak nog goed en veel rustiger.',
        'Van juni tot september is het een andere vakantie: wandelen, fietsen, zwemmen in een meer en eten op een hut met uitzicht. De dagen zijn lang en de nachten koel.'],
      en: ['In winter it’s all about snow: the slopes, the sauna afterwards and long evenings indoors. January and February are busiest; around Easter the snow is often still good and it’s much quieter.',
        'From June to September it’s a different holiday: hiking, cycling, swimming in a lake and eating at a mountain hut with a view. The days are long and the nights cool.'],
      de: ['Im Winter dreht sich alles um Schnee: die Pisten, danach die Sauna und lange Abende drinnen. Januar und Februar sind am vollsten; rund um Ostern ist der Schnee oft noch gut und es ist viel ruhiger.',
        'Von Juni bis September ist es ein anderer Urlaub: Wandern, Radfahren, Schwimmen im See und Essen auf einer Hütte mit Aussicht. Die Tage sind lang und die Nächte kühl.'] },
    kust: {
      nl: ['Juli en augustus zijn warm en levendig: strand overdag, terras ’s avonds. Wie rust zoekt, komt in mei, juni of september: het water is dan nog lekker en het is stiller op de weg en in de restaurants.',
        'In de winter is de kust ingetogen en mild, ideaal voor lange wandelingen en vis op de markt.'],
      en: ['July and August are warm and lively: beach by day, terrace in the evening. If you want peace and quiet, come in May, June or September: the water is still pleasant and the roads and restaurants are quieter.',
        'In winter the coast is calm and mild, ideal for long walks and fish from the market.'],
      de: ['Juli und August sind warm und lebendig: tagsüber Strand, abends Terrasse. Wer Ruhe sucht, kommt im Mai, Juni oder September: Das Wasser ist dann noch angenehm und auf den Straßen und in den Restaurants ist es stiller.',
        'Im Winter ist die Küste ruhig und mild, ideal für lange Spaziergänge und Fisch vom Markt.'] },
    land: {
      nl: ['Lente en vroege zomer zijn hier op hun mooist: alles bloeit, de markten zijn vol en het is warm maar niet heet.',
        'In juli en augustus begint de dag vroeg en eindigt hij laat, met de middag in de schaduw of bij het zwembad. September en oktober zijn de maanden van de oogst, de wijn en het gouden licht.'],
      en: ['Spring and early summer are at their most beautiful here: everything is in bloom, the markets are full and it’s warm but not hot.',
        'In July and August the day starts early and ends late, with the afternoon in the shade or by the pool. September and October are the months of the harvest, the wine and the golden light.'],
      de: ['Frühling und Frühsommer sind hier am schönsten: Alles blüht, die Märkte sind voll und es ist warm, aber nicht heiß.',
        'Im Juli und August beginnt der Tag früh und endet spät, den Nachmittag verbringt man im Schatten oder am Pool. September und Oktober sind die Monate der Ernte, des Weins und des goldenen Lichts.'] },
    heuvel: {
      nl: ['Van mei tot en met oktober draait het om wandelen en fietsen. In augustus bloeit de heide paars, in oktober kleurt het beukenbos. Doordeweeks heb je de paden bijna voor jezelf.',
        'In december, januari en februari kan er sneeuw liggen voor een paar dagen skiën of sleeën. Reken er niet op en kijk vooraf op de webcam. Zonder sneeuw is het bos ook in de winter mooi.'],
      en: ['From May to October it’s all about walking and cycling. In August the heather turns purple, in October the beech forest changes colour. On weekdays you almost have the paths to yourself.',
        'In December, January and February there can be enough snow for a few days of skiing or sledging. Don’t count on it, and check the webcam first. Even without snow the forest is lovely in winter.'],
      de: ['Von Mai bis Oktober dreht sich alles ums Wandern und Radfahren. Im August blüht die Heide lila, im Oktober färbt sich der Buchenwald. Unter der Woche haben Sie die Wege fast für sich.',
        'Im Dezember, Januar und Februar kann genug Schnee für ein paar Tage Skifahren oder Rodeln liegen. Verlassen Sie sich nicht darauf und schauen Sie vorher auf die Webcam. Auch ohne Schnee ist der Wald im Winter schön.'] } };

  function maak(L) {
    var D = window.VH_DATA || {}, h = window.vhHouse ? window.vhHouse() : {};
    var t = function (nl, en, de) { return L === 'en' ? en : L === 'de' ? de : nl; };
    var streek = function (v) { return String(v || '').split(', ').map(function (x) { return STREEK[x] && L !== 'nl' ? STREEK[x][L === 'en' ? 0 : 1] : x; }).join(', '); };
    var P = h.place || streek(h.region) || t('de omgeving', 'the area', 'die Umgebung');
    var R = streek(String(h.region || '').split(',')[0]) || P;
    if (R === 'Sauerland') R = t('het', 'the', 'das') + ' Sauerland';
    var tpl = S.tpl || '', soort = SEIZOEN[S.landschap] ? S.landschap : /alpenlicht|hutte/.test(tpl) ? 'berg' : /spinnaker|longboard/.test(tpl) ? 'kust' : 'land';
    var food = S.food || [], tips = D.tips || [], places = D.places || [];
    var eten = [].concat.apply([], food.map(function (g) { return (g[2] || []).slice(0, 2).map(function (x) { return [x[0], [x[1], x[2]].filter(Boolean).join(' · ')]; }); }));
    var doen = places.slice(0, 6).map(function (p) { return [p.name, [p.category, p.distance && p.time ? p.distance + ' (' + p.time + ')' : p.distance].filter(Boolean).join(' · ')]; });
    return {
      blogTitle: t('Verhalen en tips', 'Stories and tips', 'Geschichten und Tipps'),
      blogIntro: t('Wat we zelf het liefst doen in ' + P + ', en wanneer je het beste kunt komen.', 'What we like to do most in ' + P + ', and the best time to come.', 'Was wir in ' + P + ' am liebsten machen, und wann man am besten kommt.'),
      blog: [
        { kicker: t('Eten en drinken', 'Food and drink', 'Essen und Trinken'), t: t('Waar wij eten in ', 'Where we eat in ', 'Wo wir in ') + P + t('', '', ' essen'), img: 'img/sfeer1.jpg', alt: P,
          intro: t('Na al die jaren hebben we onze vaste adressen. Dit zijn de plekken waar we zelf steeds weer terugkomen.', 'After all these years we have our regular places. These are the ones we keep going back to.', 'Nach all den Jahren haben wir unsere Stammadressen. Hier kehren wir selbst immer wieder ein.'),
          body: [t('Een paar avonden koken we zelf, met boodschappen van de markt en de bakker. De andere avonden gaan we uit eten. Reserveer in het hoogseizoen een dag van tevoren.',
            'A few evenings we cook ourselves, with shopping from the market and the bakery. The other evenings we eat out. In high season, book a day ahead.',
            'An ein paar Abenden kochen wir selbst, mit Einkäufen vom Markt und vom Bäcker. An den anderen Abenden gehen wir essen. In der Hochsaison am besten einen Tag vorher reservieren.')],
          list: eten },
        { kicker: t('Te doen', 'Things to do', 'Unternehmungen'), t: t('Een week in ' + P + ': onze tips', 'A week in ' + P + ': our tips', 'Eine Woche in ' + P + ': unsere Tipps'), img: 'img/sfeer2.jpg', alt: P,
          intro: t('Wat je ook komt doen: dit zijn de dingen die we iedere gast aanraden.', 'Whatever you come for: these are the things we recommend to every guest.', 'Egal, weshalb Sie kommen: Das empfehlen wir jedem Gast.'),
          body: tips.map(function (x) { return x[0] + '. ' + x[1]; }),
          list: doen },
        { kicker: t('Plannen', 'Planning', 'Planen'), t: t('Wanneer kom je naar ' + R + '?', 'When to come to ' + R + '?', 'Wann ist die beste Reisezeit für ' + R + '?'), img: 'img/sfeer3.jpg', alt: R,
          intro: t('Elk seizoen heeft hier iets eigens. Zo kies je de week die bij jullie past.', 'Every season has something of its own here. This is how you choose the week that suits you.', 'Jede Jahreszeit hat hier etwas Eigenes. So wählen Sie die Woche, die zu Ihnen passt.'),
          body: SEIZOEN[soort][L].concat([t('In het klimaatoverzicht op deze site zie je per maand de temperatuur en de kans op regen. Vrije weken zie je in de kalender.',
            'The climate overview on this site shows the temperature and chance of rain for each month. Free weeks are in the calendar.',
            'In der Klimaübersicht auf dieser Website sehen Sie je Monat die Temperatur und die Regenwahrscheinlichkeit. Freie Wochen stehen im Kalender.')]) },
      ] };
  }
  var zet = function (l) { Object.assign(S, maak(l === 'en' || l === 'de' ? l : 'nl')); };
  var setL = I.setLang;
  I.setLang = function (l) { setL(l); zet(l); };
  zet('nl');
})();
