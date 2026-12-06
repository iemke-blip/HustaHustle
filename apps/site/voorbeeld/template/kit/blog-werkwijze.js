// Voorbeeldhuizen (verzonnen huizen op huusta.com/voorbeeld/<id>/): blogblok als uitleg hoe Huusta de blog vult
// (Iemke 6 dec: geen verzonnen blogstukken, wel laten zien wat we kunnen en hoe het werkt). Alleen als site.js geen blog zet.
(function () {
  var S = window.VH_SITE; if (!S || (S.blog && S.blog.length)) return;
  var h = window.vhHouse ? window.vhHouse() : {}, P = h.place || h.region || 'de omgeving', N = h.name || 'dit huis';
  var doen = (window.VH_DATA && window.VH_DATA.places || []).slice(0, 4).map(function (p) { return p.name + (p.distance ? ' (' + p.distance + ')' : ''); });
  S.blogTitle = 'Blog: zo werkt het';
  S.blogIntro = 'Zo komen er verhalen en tips over ' + P + ' op de site.';
  S.blog = [
    { kicker: 'Zo werkt het', t: 'Hoe de blog gevuld wordt', img: 'img/sfeer1.jpg', alt: N,
      intro: 'Elke maand een kort stuk over ' + P + ': wat er te doen is in dat seizoen, een evenement in de buurt of een tip van de eigenaar.',
      body: ['In het intakegesprek maken we samen een lijstje: favoriete restaurants, wandelingen, markten en uitjes. Daar schrijven wij de stukken over, in de toon van de eigenaar. Elk stuk wordt eerst goedgekeurd.',
        'Adressen en evenementen halen we uit openbare bronnen (OpenStreetMap, toeristenbureau) en controleren we. We verzinnen niets.',
        'Elk stuk kan ook op Facebook of Instagram. Zo is er zonder extra werk iets te vertellen aan oud-gasten.'] },
    { kicker: 'Onderwerpen', t: 'Eerste onderwerpen voor ' + N, img: 'img/sfeer2.jpg', alt: N,
      intro: 'Met deze onderwerpen zouden we beginnen. Ze passen bij de plek en bij waar gasten op zoeken.',
      body: ['Bij elk onderwerp vragen we de eigen ervaring van de eigenaar.'],
      list: [['Eten en drinken rond ' + P, 'De favoriete adressen van de eigenaar'], ['Wat te doen rond ' + P, doen.length ? doen.join(', ') : 'Uitjes en wandelingen'],
        ['Wanneer kom je?', 'Per seizoen wat er te doen is, met het klimaatoverzicht van deze site'], ['Met kinderen, vrienden of met z’n tweeën', 'Wat werkt voor welke groep']] },
    { kicker: 'Waarom', t: 'Waarom een blog op je eigen site?', img: 'img/sfeer3.jpg', alt: N,
      intro: 'Een blog zorgt dat gasten je vinden zonder dat je voor advertenties betaalt.',
      body: ['Mensen zoeken op Google en in AI-assistenten naar ‘vakantiehuis ' + P + '’. Een site met echte, actuele stukken over de plek komt daar hoger.',
        'Wie via je eigen site boekt, betaalt geen platformkosten. Dat scheelt al snel 15 procent per boeking.'] },
  ];
})();
