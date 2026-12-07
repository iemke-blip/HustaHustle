// Voorbeeldhuizen (verzonnen huizen op huusta.com/voorbeeld/<id>/): een gevulde blog, zodat te zien is hoe een
// af site eruitziet (Iemke 7 dec: verzonnen verhalen zijn hier prima, ook blogverhalen). Gemaakt uit de eigen
// gegevens van het voorbeeldhuis (eten, omgeving, tips). Alleen als site.js zelf geen blog zet.
// Echte voorbeeld- en klantsites (/p/) gebruiken dit niet; daar komt de blog uit de intake (zie apps/voorbeeld/aanvul.js).
(function () {
  var S = window.VH_SITE; if (!S || (S.blog && S.blog.length)) return;
  var D = window.VH_DATA || {}, h = window.vhHouse ? window.vhHouse() : {}, P = h.place || h.region || 'de omgeving', N = h.name || 'ons huis';
  var tpl = S.tpl || '', soort = /alpenlicht|hutte/.test(tpl) ? 'berg' : /spinnaker|longboard/.test(tpl) ? 'kust' : 'land';
  var food = S.food || [], tips = D.tips || [], places = D.places || [];
  var eten = [].concat.apply([], food.map(function (g) { return (g[2] || []).slice(0, 2).map(function (x) { return [x[0], [x[1], x[2]].filter(Boolean).join(' · ')]; }); }));
  var doen = places.slice(0, 6).map(function (p) { return [p.name, [p.category, p.distance && p.time ? p.distance + ' (' + p.time + ')' : p.distance].filter(Boolean).join(' · ')]; });
  var SEIZOEN = {
    berg: ['In de winter draait alles om sneeuw: de pistes, de sauna na afloop en lange avonden binnen. Januari en februari zijn het drukst; rond Pasen is het vaak nog goed en veel rustiger.',
      'Van juni tot september is het een andere vakantie: wandelen, fietsen, zwemmen in een meer en eten op een hut met uitzicht. De dagen zijn lang en de nachten koel.'],
    kust: ['Juli en augustus zijn warm en levendig: strand overdag, terras ’s avonds. Wie rust zoekt, komt in mei, juni of september: het water is dan nog lekker en het is stiller op de weg en in de restaurants.',
      'In de winter is de kust ingetogen en mild, ideaal voor lange wandelingen en vis op de markt.'],
    land: ['Lente en vroege zomer zijn hier op hun mooist: alles bloeit, de markten zijn vol en het is warm maar niet heet.',
      'In juli en augustus begint de dag vroeg en eindigt hij laat, met de middag in de schaduw of bij het zwembad. September en oktober zijn de maanden van de oogst, de wijn en het gouden licht.'] }[soort];
  S.blogTitle = 'Verhalen en tips';
  S.blogIntro = 'Wat we zelf het liefst doen in ' + P + ', en wanneer je het beste kunt komen.';
  S.blog = [
    { kicker: 'Eten en drinken', t: 'Waar wij eten in ' + P, img: 'img/sfeer1.jpg', alt: 'Eten in ' + P,
      intro: 'Na al die jaren hebben we onze vaste adressen. Dit zijn de plekken waar we zelf steeds weer terugkomen.',
      body: ['Een paar avonden koken we zelf, met boodschappen van de markt en de bakker. De andere avonden gaan we uit eten. Reserveer in het hoogseizoen een dag van tevoren.'],
      list: eten },
    { kicker: 'Te doen', t: 'Een week in ' + P + ': onze tips', img: 'img/sfeer2.jpg', alt: P,
      intro: 'Wat je ook komt doen: dit zijn de dingen die we iedere gast aanraden.',
      body: tips.map(function (t) { return t[0] + '. ' + t[1]; }),
      list: doen },
    { kicker: 'Plannen', t: 'Wanneer kom je naar ' + String(h.region || P).split(',')[0] + '?', img: 'img/sfeer3.jpg', alt: h.region || P,
      intro: 'Elk seizoen heeft hier iets eigens. Zo kies je de week die bij jullie past.',
      body: SEIZOEN.concat(['In het klimaatoverzicht op deze site zie je per maand de temperatuur en de kans op regen. Vrije weken zie je in de kalender.']) },
  ];
})();
