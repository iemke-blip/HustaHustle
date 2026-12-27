// Rekenregels voor wat verhuren opbrengt. Eén plek voor de opbrengstcalculator (huusta.com/opbrengst) en het advies in
// "Maak hem van jou", zodat we overal hetzelfde zeggen. Aannames, geen metingen; uitleg staat op de calculator.
(function () {
  // Bezetting per maand (jan..dec) voor een goed gepresenteerd huis.
  var BEZET = {
    kust: [.10, .12, .20, .35, .40, .60, .85, .90, .55, .30, .10, .12],
    land: [.05, .05, .12, .25, .35, .50, .80, .85, .45, .20, .05, .10],
    bergen: [.60, .75, .60, .15, .05, .20, .50, .55, .25, .08, .03, .45],
    noorden: [.20, .35, .35, .20, .15, .45, .75, .65, .25, .12, .08, .25] };
  var R = window.VHOpbrengst = { BEZET: BEZET, PLATFORM: .15, BUREAU: .28, BETAAL: .015, DIRECT: .30, EXTRA: .10, LAAG: .75, HOOG: 1.2,
    // Extra boekingen door het pakket: Plus houdt alle agenda's live gelijk.
    BOEK: { basis: 0, plus: .05, premium: .05 },
    // Wat de eigenaar overhoudt van omzet o met een eigen site naast de platforms, vóór de kosten van het pakket.
    // x = { extra: meer boekingen door eigen site en Google, boek: door het pakket, prijs: hogere prijs per nacht, direct: deel dat direct boekt }.
    netto: function (o, x) { var t = o * (1 + x.extra) * (1 + (x.boek || 0)) * (1 + (x.prijs || 0)); return t * (1 - x.direct) * (1 - R.PLATFORM) + t * x.direct * (1 - R.BETAAL); },
    streek: function (h) {
      var c = h.content || {}, land = String(h.country || '').toLowerCase();
      if ((c.prijsindicatie || {}).regio && BEZET[c.prijsindicatie.regio]) return c.prijsindicatie.regio;
      if (/noorwegen|zweden|finland|denemarken/.test(land)) return 'noorden';
      if (/oostenrijk|zwitserland/.test(land)) return 'bergen';
      var t = [h.region, c.place, c.intro, c.houseT, c.houseP].concat(c.pills || []).join(' ').toLowerCase();
      return /\bzee\b|zeezicht|strand|\bkust|costa|côte|playa|plage|beach/.test(t) ? 'kust' : /\b(alpen|savoie|dolomieten|ski|skiën|skigebied|wintersport)\b/.test(t) ? 'bergen' : 'land';
    },
    // Verhuurde nachten en gemiddelde nachtprijs in een jaar volgens de bezetting hierboven, met 4 weken eigen gebruik in de drukste maanden.
    jaar: function (model, streek) {
      var P = window.VHPrijs, nu = new Date(), start = new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth() + 1, 1)), rest = 28, n = 0, som = 0;
      var m = Array.from({ length: 12 }, function (_, k) {
        var d0 = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + k, 1)), mi = d0.getUTCMonth(), dagen = new Date(Date.UTC(d0.getUTCFullYear(), mi + 1, 0)).getUTCDate(), t = 0, g = 0;
        for (var d = 0; d < dagen; d++) { var v = P.prijsVoor(P.iso(new Date(d0.getTime() + d * 864e5)), model, P.iso(start)); if (v) { t += v; g++; } }
        return { dagen: dagen, prijs: g ? t / g : 0, bez: BEZET[streek][mi] };
      });
      m.slice().sort(function (a, b) { return b.bez - a.bez; }).forEach(function (x) { var e = Math.min(rest, x.dagen); rest -= e; if (!x.prijs) return; var k = (x.dagen - e) * x.bez; n += k; som += k * x.prijs; });
      return { nachten: n, prijs: n ? som / n : 0 };
    } };
  // Wat het advies nodig heeft van dit huis. nacht = prijs per nacht in een rustige week (van één appartement als er meer zijn).
  R.huis = function (h) {
    var c = h.content || {}, U = (c.units || []).filter(function (u) { return u && u.name; }), eigen = Number((c.price || {}).from) || 0, pi = c.prijsindicatie || {}, streek = R.streek(h);
    var model = c.pricing && (Number(c.pricing.base) > 0 || (c.pricing.seasons || []).some(function (s) { return Number(s.price) > 0; })) ? c.pricing : null;
    var los = U.map(function (u) { return Number(u.from) || 0; }), nacht = eigen || (model && window.VHPrijs.vanaf(model)) || Number(pi.from) || 0;
    return { nacht: nacht, geschat: !eigen && !model && nacht > 0, stuks: Math.max(1, U.length), streek: streek,
      keer: U.length > 1 ? (nacht && los.every(Boolean) ? los.reduce(function (a, b) { return a + b; }, 0) / nacht : U.length) : 1, model: model };
  };
  var WEKEN = { weinig: 3, tien: 7.5, twintig: 15, meer: 24 }, PRIJS = { p75: 75, p100: 100, p150: 150, p200: 200, p300: 300 };
  // De rekensom: kosten in nachten, en wat een eigen site per jaar extra kan opleveren. Dat laatste alleen als het huis nu al op een
  // platform staat; anders weten we niet waarmee we vergelijken. a = antwoorden, p = pakket uit de tabel packages.
  R.som = function (H, a, p) {
    var nacht = H.nacht || PRIJS[a.prijs] || 0, eerste = Number(p.setup) + 12 * Number(p.monthly), later = 12 * Number(p.monthly), uit = { nacht: nacht, eerste: eerste, later: later };
    if (!nacht) return uit;
    uit.nachten = Math.ceil(eerste / nacht); uit.nachtenBtw = Math.ceil(eerste * 1.21 / nacht); uit.nachtenLater = Math.ceil(later / nacht);
    if (a.kanaal !== 'ook' || !(a.accounts === 'een' || a.accounts === 'meer')) return uit;
    var J = R.jaar(H.model || window.VHPrijs.schatting({ from: nacht, regio: H.streek }), H.streek), n = WEKEN[a.weken] ? WEKEN[a.weken] * 7 : J.nachten, omzet = n * J.prijs * H.keer;
    var meer = R.netto(omzet, { extra: R.EXTRA, boek: R.BOEK[p.code], direct: R.DIRECT }) - omzet * (1 - R.PLATFORM), r = function (v) { return Math.round(v / 50) * 50; };
    uit.weken = Math.round(n / 7); uit.gem = Math.round(J.prijs / 5) * 5; uit.meer = Math.round(((1 + R.EXTRA) * (1 + R.BOEK[p.code]) - 1) * 20) * 5; uit.direct = R.DIRECT * 100; uit.bekend = !!WEKEN[a.weken]; uit.laag = r(meer * R.LAAG); uit.hoog = r(meer * R.HOOG);
    // Alleen een bedrag laten zien als het midden van de schatting de jaarkosten dekt, met btw gerekend.
    uit.dekt = meer >= later * 1.21; uit.ruim = uit.laag >= later * 1.21;
    return uit;
  };
})();
