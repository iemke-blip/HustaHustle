// Omgeving van een huis automatisch vullen voor de voorbeeld- en klantsites:
//   food     [[groep, icoon, [[naam, omschrijving, plaats · afstand]]]]   blok "Eten, drinken en winkels"
//   places   [{name, cat, icon, category, distance, time, mode, why, coords}] blok "Omgeving" + kaart
//   areaPics [[url, onderschrift, maker, licentie, bronpagina]]           blok "Omgeving in beeld"
// Bronnen: OpenStreetMap via de Overpass API (één verzoek per huis, met reserveservers en eigen user-agent)
// en Wikimedia Commons (alleen vrije licenties, altijd met naam van de maker). Niets wordt verzonnen.
// Werkt in Deno (edge function) en in Node 22 (--experimental-strip-types) voor tests.

const UA = "HuustaOmgeving/1.0 (https://huusta.com; hallo@huusta.com)";

export type Plek = { name: string; lat: number; lon: number; km: number; type: string; cuisine?: string; town?: string };

export function km(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371, rad = Math.PI / 180;
  const a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Afstand en reistijd zoals gasten ze lezen: lopen tot ~1,5 km, anders met de auto (bochtige wegen: x1,35, 45 km/u).
export function reis(d: number): { distance: string; time: string; mode: string } {
  const distance = d < 1 ? Math.max(100, Math.round(d * 10) * 100) + ' m' : (Math.round(d * 10) / 10).toString().replace('.', ',') + ' km';
  if (d <= 1.5) return { distance, time: Math.max(2, Math.round(d * 1.25 / 4.8 * 60)) + ' min', mode: 'walk' };
  return { distance, time: Math.max(3, Math.round(d * 1.35 / 45 * 60)) + ' min', mode: 'car' };
}

const KEUKEN: Record<string, string> = {
  regional: 'streekkeuken', local: 'streekkeuken', french: 'Franse keuken', italian: 'Italiaans', pizza: 'pizza', spanish: 'Spaanse keuken',
  tapas: 'tapas', austrian: 'Oostenrijkse keuken', german: 'Duitse keuken', seafood: 'vis en zeevruchten', fish: 'vis', mediterranean: 'mediterraan',
  burger: 'burgers', asian: 'Aziatisch', chinese: 'Chinees', indian: 'Indiaas', japanese: 'Japans', sushi: 'sushi', steak_house: 'steakhouse',
  grill: 'grill', crepe: 'crêpes', bistro: 'bistro', international: 'internationaal', vegetarian: 'vegetarisch', ice_cream: 'ijs', coffee_shop: 'koffie',
  cake: 'gebak', paella: 'paella', portuguese: 'Portugees', greek: 'Grieks', mexican: 'Mexicaans', kebab: 'kebab', bavarian: 'Beierse keuken',
};
const TYPE: Record<string, string> = {
  restaurant: 'Restaurant', cafe: 'Café', bar: 'Bar', pub: 'Café', biergarten: 'Biergarten', supermarket: 'Supermarkt', bakery: 'Bakker',
  marketplace: 'Markt', butcher: 'Slager', wine: 'Wijnwinkel', winery: 'Wijngoed', farm: 'Boerderijwinkel', convenience: 'Buurtwinkel',
  museum: 'Museum', castle: 'Kasteel', attraction: 'Bezienswaardigheid', viewpoint: 'Uitzichtpunt', beach: 'Strand', zoo: 'Dierentuin',
  theme_park: 'Pretpark', water_park: 'Waterpark', golf_course: 'Golfbaan', winter_sports: 'Skigebied', ruins: 'Ruïne', monastery: 'Klooster',
  nature_reserve: 'Natuurgebied', swimming_pool: 'Zwembad', bathing_place: 'Zwemplek', peak: 'Bergtop', waterfall: 'Waterval', cave_entrance: 'Grot',
  aquarium: 'Aquarium', station: 'Lift', place_of_worship: 'Kerk', archaeological_site: 'Archeologische plek', marina: 'Jachthaven',
};
const keuken = (c?: string) => (c || '').split(/[;,]/).map((x) => KEUKEN[x.trim()] || '').filter(Boolean).slice(0, 2).join(', ');

// Overpass API (OpenStreetMap-database) in plaats van Nominatim: Nominatim is een adres-zoeker en weigert sinds 6 dec 2026
// de edge function (403) bij ~27 categorie-zoekopdrachten per huis. Overpass is gemaakt voor "alle X rond een punt": één
// verzoek per huis. Publieke servers vallen soms uit, dus we proberen er een paar na elkaar.
export const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://ovp.dresel.systems/api/interpreter', // alleen Europa (buiten Europa: leeg antwoord, dan de volgende)
  'https://maps.vk.com/osm/tools/overpass/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

// Per blok: [groep, icoon, [[OSM-filter, type], ...], straal km]. Alleen plekken met een naam.
type Filter = [string, string];
const ETEN: Array<[string, string, Filter[], number]> = [
  ['Restaurants', 'utensils', [['amenity=restaurant', 'restaurant']], 12],
  ['Cafés en bars', 'coffee', [['amenity=cafe', 'cafe'], ['amenity=bar', 'bar'], ['amenity=pub', 'pub'], ['amenity=biergarten', 'biergarten']], 10],
  ['Boodschappen en markt', 'shopping-basket', [['shop=supermarket', 'supermarket'], ['shop=bakery', 'bakery'], ['amenity=marketplace', 'marketplace'],
    ['shop=butcher', 'butcher'], ['shop=wine', 'wine'], ['shop=farm', 'farm']], 12],
];
const DOEN: Array<[string, string, Filter[], number]> = [
  ['Cultuur', 'landmark', [['tourism=museum', 'museum'], ['historic=castle', 'castle'], ['historic=monastery', 'monastery'], ['amenity=monastery', 'monastery'],
    ['historic=ruins', 'ruins'], ['historic=archaeological_site', 'archaeological_site']], 25],
  ['Natuur en uitzicht', 'mountain', [['tourism=viewpoint', 'viewpoint'], ['leisure=nature_reserve', 'nature_reserve'], ['natural=waterfall', 'waterfall'],
    ['natural=cave_entrance', 'cave_entrance'], ['natural=peak', 'peak']], 20],
  ['Water', 'waves', [['natural=beach', 'beach'], ['leisure=bathing_place', 'bathing_place'], ['leisure=swimming_pool', 'swimming_pool'],
    ['leisure=water_park', 'water_park'], ['leisure=marina', 'marina']], 20],
  ['Met kinderen', 'baby', [['tourism=zoo', 'zoo'], ['tourism=theme_park', 'theme_park'], ['leisure=water_park', 'water_park'], ['tourism=aquarium', 'aquarium']], 35],
  ['Sport', 'bike', [['leisure=golf_course', 'golf_course'], ['landuse=winter_sports', 'winter_sports'], ['aerialway=station', 'station']], 30],
  ['Bezienswaardig', 'map-pin', [['tourism=attraction', 'attraction']], 15],
];
const PLAATS = 'village|town|city|hamlet';

// Bouwt één Overpass-query voor alle blokken plus de dorpen en steden in de buurt (voor "plaats · afstand").
export function overpassQuery(lat: number, lon: number): string {
  const filters = new Map<string, number>(); // filter -> grootste straal
  for (const [, , fs, r] of [...ETEN, ...DOEN]) for (const [f] of fs) filters.set(f, Math.max(filters.get(f) || 0, r));
  // Een vierkant (bbox) is voor Overpass veel sneller dan around; de echte afstand filtert verdeel() daarna.
  const bbox = (r: number) => {
    const dLat = r / 111, dLon = r / (111 * Math.cos(lat * Math.PI / 180));
    return [lat - dLat, lon - dLon, lat + dLat, lon + dLon].map((x) => x.toFixed(4)).join(',');
  };
  const delen = [...filters].map(([f, r]) => {
    const [k, v] = f.split('=');
    return `nwr["${k}"="${v}"]["name"](${bbox(r)});`;
  });
  return `[out:json][timeout:60];(${delen.join('')});out center tags qt;node["place"~"^(${PLAATS})$"]["name"](${bbox(25)});out tags qt;`;
}

// Probeert de servers op volgorde, met een tweede ronde na een korte pauze. Blijft binnen ~110 s (edge function max 150 s).
async function overpass(query: string, fetcher: typeof fetch, fouten: string[]): Promise<Array<Record<string, any>>> {
  const eind = Date.now() + 110000;
  let leeg = 0;
  for (let ronde = 0; ronde < 2; ronde++) {
    if (ronde) await new Promise((r) => setTimeout(r, 4000));
    for (const url of OVERPASS) {
      const over = eind - Date.now();
      if (over < 8000) break;
      try {
        // Referer en Accept: overpass-api.de geeft sinds 2026 een 406 aan verzoeken zonder herkenbare afzender.
        const res = await fetcher(url, { method: 'POST', headers: { 'User-Agent': UA, 'Referer': 'https://huusta.com/', 'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'data=' + encodeURIComponent(query), signal: AbortSignal.timeout(Math.min(45000, over)) });
        const txt = await res.text();
        if (!res.ok || !txt.trimStart().startsWith('{')) throw new Error(res.status + ' ' + txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/.*ODbL\.?/, '').slice(0, 90));
        const d = JSON.parse(txt) as { elements?: Array<Record<string, any>>; remark?: string };
        // Een opmerking (time-out, geheugen) of een leeg antwoord telt als mislukt: probeer de volgende server.
        if (d.remark) throw new Error('remark: ' + d.remark.slice(0, 90));
        if (!d.elements?.length) { leeg++; throw new Error('leeg antwoord'); }
        return d.elements;
      } catch (e) { fouten.push(new URL(url).host + ': ' + String(e).slice(0, 110)); }
    }
  }
  if (leeg >= 2) return []; // twee servers zeggen allebei "niets": dan is er echt niets in de buurt
  throw new Error('Geen Overpass-server bereikbaar: ' + fouten.join(' | '));
}

// Zet Overpass-elementen om naar plekken per blok.
export function verdeel(elements: Array<Record<string, any>>, lat: number, lon: number): Record<string, Plek[]> {
  const dorpen = elements.filter((e) => e.type === 'node' && e.tags?.place && new RegExp(`^(${PLAATS})$`).test(e.tags.place))
    .map((e) => ({ name: String(e.tags['name:nl'] || e.tags.name), lat: Number(e.lat), lon: Number(e.lon) }));
  const dorp = (la: number, lo: number, t: Record<string, string>) => {
    if (t['addr:city'] || t['addr:place'] || t['addr:village']) return t['addr:city'] || t['addr:village'] || t['addr:place'];
    let best = '', d = 6; // alleen een plaats binnen 6 km noemen
    for (const p of dorpen) { const x = km(la, lo, p.lat, p.lon); if (x < d) { d = x; best = p.name; } }
    return best;
  };
  const raw: Record<string, Plek[]> = {};
  for (const e of elements) {
    const t = e.tags || {};
    if (!t.name || t.place || String(t.name).length >= 60) continue;
    const la = Number(e.lat ?? e.center?.lat), lo = Number(e.lon ?? e.center?.lon);
    if (!isFinite(la) || !isFinite(lo)) continue;
    const afstand = km(lat, lon, la, lo);
    for (const [g, , fs, r] of [...ETEN, ...DOEN]) {
      const hit = fs.find(([f]) => { const [k, v] = f.split('='); return t[k] === v; });
      if (!hit || afstand > r) continue;
      (raw[g] ||= []).push({ name: String(t.name), lat: la, lon: lo, km: afstand, type: hit[1], cuisine: t.cuisine, town: dorp(la, lo, t) });
      break; // elke plek in één blok
    }
  }
  return raw;
}

// Saaie of onbruikbare treffers (wasplaatsen, kruisen, borden) niet tonen.
const RUIS = /^(lavoir|calvaire|croix|kreuz|wegkreuz|bildstock|marterl|fontaine|brunnen|gariotte|cazelle|info|parking|wc|toilet)/i;

export async function zoekOmgeving(lat: number, lon: number, fetcher: typeof fetch = fetch) {
  const fouten: string[] = [];
  const elements = await overpass(overpassQuery(lat, lon), fetcher, fouten);
  const raw = verdeel(elements, lat, lon);
  // Dorpen en steden binnen 12 km: helpen bij het kiezen van omgevingsfoto's die echt van hier zijn.
  const plaatsen = elements.filter((e) => e.tags?.place && e.tags?.name && km(lat, lon, Number(e.lat), Number(e.lon)) <= 12).map((e) => String(e.tags.name));
  const seen = new Set<string>();
  const pak = (g: string, n: number) => (raw[g] || []).sort((a, b) => a.km - b.km)
    .filter((p) => !(RUIS.test(p.name) || /camping|maxi zoo/i.test(p.name) || /^[a-z]/.test(p.name)) && !seen.has(p.name.toLowerCase()) && seen.add(p.name.toLowerCase())).slice(0, n);

  const food = ETEN.map(([g, icon]) => [g, icon, pak(g, 5).map((p) => {
    const omschr = [TYPE[p.type] || 'Adres', keuken(p.cuisine)].filter(Boolean).join(', ');
    return [p.name, omschr, [p.town, reis(p.km).distance].filter(Boolean).join(' · ')];
  })]).filter((g) => (g[2] as unknown[]).length);

  const places = DOEN.flatMap(([g, icon]) => pak(g, g === 'Bezienswaardig' ? 3 : 4).map((p) => ({
    name: p.name, cat: g, icon, category: (TYPE[p.type] || 'Bezienswaardigheid') + (p.town ? ' · ' + p.town : ''), ...reis(p.km),
    why: '', coords: [Math.round(p.lat * 1e5) / 1e5, Math.round(p.lon * 1e5) / 1e5],
  })));
  // Ook de dichtstbijzijnde supermarkt en een restaurant in de omgevingslijst (handig op de kaart).
  const winkels = (raw['Boodschappen en markt'] || []).filter((p) => !RUIS.test(p.name)).sort((a, b) => a.km - b.km);
  const sup = winkels.find((p) => p.type === 'supermarket') || winkels[0];
  if (sup) places.push({ name: sup.name, cat: 'Boodschappen', icon: 'shopping-basket', category: (TYPE[sup.type] || 'Winkel') + (sup.town ? ' · ' + sup.town : ''), ...reis(sup.km), why: '', coords: [sup.lat, sup.lon] });
  const rest = (raw['Restaurants'] || []).find((p) => (food[0]?.[2] as string[][] | undefined)?.[0]?.[0] === p.name);
  if (rest) places.push({ name: rest.name, cat: 'Eten en drinken', icon: 'utensils', category: 'Restaurant' + (rest.town ? ' · ' + rest.town : ''), ...reis(rest.km), why: '', coords: [rest.lat, rest.lon] });
  places.sort((a, b) => parseFloat(a.distance.replace(',', '.')) * (a.distance.endsWith(' m') ? 0.001 : 1) - parseFloat(b.distance.replace(',', '.')) * (b.distance.endsWith(' m') ? 0.001 : 1));
  return { food, places, fouten, plaatsen };
}

// Ligging van een plaats (als het huis nog geen coördinaten heeft): Photon (OSM-geocoder van Komoot), anders Open-Meteo.
export async function zoekLigging(q: string, fetcher: typeof fetch = fetch): Promise<[number, number] | null> {
  const rond = (x: number) => Math.round(x * 1000) / 1000;
  try {
    const r = await fetcher('https://photon.komoot.io/api/?limit=1&q=' + encodeURIComponent(q), { headers: { 'User-Agent': UA } });
    const f = r.ok ? ((await r.json()) as { features?: Array<{ geometry: { coordinates: number[] } }> }).features?.[0] : null;
    if (f) return [rond(f.geometry.coordinates[1]), rond(f.geometry.coordinates[0])];
  } catch { /* volgende bron */ }
  try {
    const naam = q.split(',')[0].trim();
    const r = await fetcher('https://geocoding-api.open-meteo.com/v1/search?count=1&language=nl&name=' + encodeURIComponent(naam), { headers: { 'User-Agent': UA } });
    const h = r.ok ? ((await r.json()) as { results?: Array<{ latitude: number; longitude: number }> }).results?.[0] : null;
    if (h) return [rond(h.latitude), rond(h.longitude)];
  } catch { /* niets gevonden */ }
  return null;
}

const tekst = (html?: string) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

// Vrije foto's van Wikimedia Commons binnen ~10 km: alleen CC0/CC BY/CC BY-SA/publiek domein, liggend, groot genoeg.
// Alleen foto's die echt de plek laten zien (dorp, kerk, strand, berg, uitzicht). Niet: ruimte-/satelliet-/luchtfoto's
// (ISS-foto's hebben de coördinaten van het punt eronder), mensen en optredens, close-ups van planten/eten/dieren, wegen en
// techniek. Iemke 8 dec: "ISS foto's?" bij Bretagne.
const FOTO_NEE = new RegExp('\\b(' + [
  String.raw`\bISS\d*\b`, 'international space station', 'nasa', 'astronaut', String.raw`\bexpedition \d`, 'from space', 'outer space', 'satellite', 'sentinel-?\\d',
  'landsat', 'earth observ', 'remote sensing', 'aerial', 'luchtfoto', 'luftbild', 'luftaufnahme', 'vue a[ée]rienne', 'vista a[ée]rea', 'drone', 'night lights',
  'aurora', 'portrait', 'people', 'persons?', 'selfie', 'concert', 'musicians?', 'bands?', 'performers?', 'singers?', 'wedding', 'groups? of', 'men\\b', 'women\\b',
  'children', 'family', 'fruits?', 'flowers?', 'insects?', 'butterfl', 'birds?', 'plants?', 'mushroom', 'fungi', 'food', 'dishes', 'macro', 'animals?',
  'cattle', 'cows?', 'horses?', 'dogs?', 'cats?', 'water supply', 'wasserversorgung', 'motorway', 'autopista', 'autoroute', 'autobahn', String.raw`\bap-? ?7\b`,
  'road signs?', 'power lines?', 'construction', 'parking', 'interior', 'vehicles?', 'cars?', 'trucks?', 'buses', 'trains?', 'locomotive', 'maps?', 'carte',
  'karte', 'logo', 'plan', 'blason', 'wappen', 'coat of arms', 'diagram', 'document', 'screenshot',
  // Na de eerste ronde (8 dec): straatbeeld-dashcams, spamtitels, banners, borden, gedenkplaten, schilderijen, hotels van
  // anderen, industrie en kasten, festivals en podia.
  'mapillary', 'https?', 'www', 'travelogue', 'banners?', 'signs?', 'signpost', 'panneaux?', 'schild', 'circuits?', 'cyclotourisme',
  'plaques?', 'st[eè]les?', 'memorial plaque', 'gedenktafel', 'paintings?', 'peinture', 'gem[äa]lde', 'schilderij', 'pintura',
  'google art project', 'painters?', 'art project', '\\w*hotels?', 'resorts?', 'apartments?', 'silos?', 'industr\\w*', 'factory',
  'desde el cielo', 'vu du ciel', 'from above', 'von oben', 'dall.alto', 'unit[ée] urbaine', 'aire urbaine', 'commune boundary', 'locator',
  'usine', 'fabrik', 'nra', 'telecom\\w*', 'cabinet', 'antenna', 'festivals?', 'music', 'musique', 'stage', 'sc[eè]ne', 'toud.?sames',
].map((x) => x.replace('butterfl', 'butterfl\\w*')).join('|') + ')\\b', 'i');
// Dieren en planten (24 dec, een hagedis bij Casa Gialla): Commons noemt die vaak bij de Latijnse soortnaam of in de landstaal.
const FOTO_NATUUR = new RegExp('(?<![\\p{L}])(' + [
  'lizards?', 'lucertol[ae]', 'lagart(o|os|ija|ijas)', 'eidechsen?', 'l[ée]zards?', 'geckos?', 'snakes?', 'serpientes?', 'serpents?', 'frogs?', 'toads?', 'ranas?', 'grenouilles?', 'fr[öo]sche?',
  'ducks?', 'swallows?', 'herons?', 'storks?', 'gulls?', 'seagulls?', 'flamingos?', 'eagles?', 'owls?', 'sparrows?', 'stilts?', 'cig[uü]e[ñn]uelas?', 'garzas?', 'gaviotas?', 'patos?', 'p[áa]jaros?', 'aves', 'uccell[oi]',
  'oiseaux?', 'v[öo]gel', 'fish(es)?', 'pez', 'peces', 'poissons?', 'fische?', 'pesc[ei]', 'moray', 'corals?', 'underwater', 'spiders?', 'bees?', 'wasps?', 'beetles?', 'moths?', 'dragonfl(y|ies)', 'mariposas?',
  'caterpillars?', 'grasshoppers?', 'cicadas?', 'sheep', 'goats?', 'donkeys?', 'deer', 'squirrels?', 'marmots?', 'parasito[iï]d', 'galls?', 'fauna', 'flora', 'wildlife',
  'flor(es)?', 'fleurs?', 'blumen?', 'bl[üu]ten?', 'fior[ei]', 'orchids?', 'orqu[ií]deas?', 'date palm', 'palmeras?', 'palma datilera', 'cact(us|i)', 'blossoms?', 'nature of', 'unidentified',
  '\\p{L}+(idae|aceae|optera)',
].join('|') + ')(?![\\p{L}])', 'iu');
// Soortnaam: "Podarcis siculus", "Phoenix dactylifera". Alleen met typisch Latijnse uitgangen, zodat plaatsnamen blijven.
const FOTO_SOORT = /(?<!\p{L})\p{Lu}\p{Ll}+(us|is|um|ax|ix|ops|ys|etta|era|ea|ia) \p{Ll}{3,}(us|is|um|ii|ae|ifera|oides|ensis|color)(?!\p{L})/u;
export const isNatuur = (titel: string, cats: string, omschrijving = '') =>
  FOTO_NATUUR.test([titel, cats, omschrijving].join(' ; ')) || FOTO_SOORT.test(titel + ' ; ' + cats);
const FOTO_JA = /(church|[ée]glise|kirche|iglesia|chiesa|kerk|chapel|chapelle|kapelle|ermita|cappella|abbey|abbaye|kloster|monast|castle|ch[âa]teau|schloss|burg|castillo|castello|tower|tour|turm|torre|beach|plage|playa|spiaggia|strand|lake|lac\b|see\b|lago|meer|river|rivi[eè]re|fluss|r[ií]o|fiume|waterfall|cascade|wasserfall|cascata|mountain|montagne|berg|monta[ñn]a|montagna|peak|gipfel|pic\b|alm\b|h[üu]tte|valley|vall[ée]e|tal\b|valle|view|vue|blick|vista|panorama|landscape|paysage|landschaft|paisaje|paesaggio|village|dorf|pueblo|borgo|old town|altstadt|vieille ville|casco|centro storico|harbou?r|port\b|hafen|puerto|porto|marina|bridge|pont\b|br[üu]cke|puente|ponte|square|platz|plaza|piazza|market|march[ée]|mercado|mercato|coast|c[ôo]te|costa|k[üu]ste|cliff|falaise|acantilado|bay|baie|bah[ií]a|forest|for[êe]t|wald|bosque|bosco|ski|town hall|mairie|rathaus|ayuntamiento|municipio|street|rue\b|stra[sß]e|calle|via\b|sunset|sunrise|winter|snow|neige|schnee|garden|jardin|garten|park)/i;

export async function zoekFotos(lat: number, lon: number, n = 4, fetcher: typeof fetch = fetch, plaatsen: string[] = []) {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', format: 'json', generator: 'geosearch', ggscoord: lat + '|' + lon, ggsradius: '10000',
    ggsnamespace: '6', ggslimit: '50', prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: '900' }).toString();
  const res = await fetcher(u, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error('Commons ' + res.status);
  const d = await res.json() as { query?: { pages?: Record<string, any> } };
  const namen = plaatsen.map((x) => String(x || '').split(/[,(]/)[0].trim().toLowerCase()).filter((x) => x.length >= 3);
  const kandidaten: Array<{ rij: string[]; score: number; i: number }> = [];
  const pages = Object.values(d.query?.pages || {}).sort((a: any, b: any) => (a.index ?? 0) - (b.index ?? 0));
  const makers = new Map<string, number>();
  pages.forEach((p: any, i) => {
    const ii = (p.imageinfo || [])[0]; if (!ii || ii.mime !== 'image/jpeg' || ii.width < 1200 || ii.width < ii.height) return;
    const m = ii.extmetadata || {};
    const lic = tekst(m.LicenseShortName?.value);
    if (!/^(CC0|CC BY(-SA)? [\d.]+|Public domain|CC BY-SA [\d.]+ \w+)/i.test(lic)) return;
    const titel = String(p.title).replace(/^File:/, '').replace(/\.[a-z]+$/i, '').replace(/_+/g, ' ').replace(/\s*\(?\d{3,}.*$/, '')
      .replace(/\s*-?\s*panoramio\s*(\(\d+\))?$/i, '').replace(/\s+-\s+(january|february|march|april|may|june|july|august|september|october|november|december)\b.*$/i, '')
      .replace(/\s*\(\d{1,2}\)$/, '').replace(/\s+-\s+/g, ' – ').replace(/[\s(,.–-]+$/, '').replace(/\s+/g, ' ').trim();
    if (titel.length < 4 || /^(IMG|DSC|DSCN|P\d|Image|Photo|Foto|WW)\b/i.test(titel)) return;
    const cats = tekst(m.Categories?.value).replace(/\|/g, ' ');
    const alles = [titel, cats, tekst(m.ImageDescription?.value), tekst(m.ObjectName?.value), tekst(m.Artist?.value), tekst(m.Credit?.value)].join(' ');
    if (FOTO_NEE.test(alles)) return;
    if (isNatuur(titel, tekst(m.Categories?.value).replace(/\|/g, ' ; '), tekst(m.ImageDescription?.value))) return;
    const plek = namen.some((x) => alles.toLowerCase().includes(x));
    if (!plek && !FOTO_JA.test(titel + ' ' + cats)) return; // geen herkenbare plek of bezienswaardigheid: overslaan
    const maker = tekst(m.Artist?.value).slice(0, 60) || 'onbekend';
    kandidaten.push({ rij: [ii.thumburl, titel.slice(0, 80), maker, lic, ii.descriptionurl], score: (plek ? 2 : 0) + (FOTO_JA.test(titel) ? 1 : 0), i });
  });
  // Beste eerst, dichtbij eerst; hoogstens twee foto's van dezelfde maker, geen dubbele titels.
  const out: string[][] = [];
  const titels = new Set<string>();
  for (const k of kandidaten.sort((a, b) => b.score - a.score || a.i - b.i)) {
    const t = k.rij[1].toLowerCase().replace(/\s*\(\d+\)$/, '');
    if (titels.has(t) || (makers.get(k.rij[2]) || 0) >= 2) continue;
    titels.add(t); makers.set(k.rij[2], (makers.get(k.rij[2]) || 0) + 1);
    out.push(k.rij);
    if (out.length >= n) break;
  }
  return out;
}
