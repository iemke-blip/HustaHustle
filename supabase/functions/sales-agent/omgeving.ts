// Omgeving van een huis automatisch vullen voor de voorbeeld- en klantsites:
//   food     [[groep, icoon, [[naam, omschrijving, plaats · afstand]]]]   blok "Eten, drinken en winkels"
//   places   [{name, cat, icon, category, distance, time, mode, why, coords}] blok "Omgeving" + kaart
//   areaPics [[url, onderschrift, maker, licentie, bronpagina]]           blok "Omgeving in beeld"
// Bronnen: OpenStreetMap via Nominatim (echte adressen, max 1 verzoek per seconde, met eigen user-agent)
// en Wikimedia Commons (alleen vrije licenties, altijd met naam van de maker). Niets wordt verzonnen.
// Werkt in Deno (edge function) en in Node 22 (--experimental-strip-types) voor tests.

const UA = "HuustaOmgeving/1.0 (https://huusta.com; hallo@huusta.com)";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

async function nominatim(q: string, lat: number, lon: number, r: number, fetcher: typeof fetch): Promise<Plek[]> {
  const dLat = r / 111, dLon = r / (111 * Math.cos(lat * Math.PI / 180));
  const u = new URL('https://nominatim.openstreetmap.org/search');
  u.search = new URLSearchParams({ q, format: 'jsonv2', limit: '40', bounded: '1', extratags: '1', addressdetails: '1', 'accept-language': 'nl',
    viewbox: [lon - dLon, lat + dLat, lon + dLon, lat - dLat].map((x) => x.toFixed(4)).join(',') }).toString();
  const res = await fetcher(u, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error('Nominatim ' + res.status);
  const list = await res.json() as Array<Record<string, any>>;
  return list.filter((x) => x.name && String(x.name).length < 60).map((x) => {
    const a = x.address || {};
    return { name: String(x.name), lat: Number(x.lat), lon: Number(x.lon), km: km(lat, lon, Number(x.lat), Number(x.lon)), type: String(x.type),
      cuisine: (x.extratags || {}).cuisine, town: a.village || a.town || a.city || a.hamlet || a.municipality || '' };
  });
}

// Zoekopdrachten (Nominatim "special phrases") per blok. r = straal in km.
const ETEN: Array<[string, string, string[], number]> = [
  ['Restaurants', 'utensils', ['restaurant'], 12],
  ['Cafés en bars', 'coffee', ['cafe', 'bar', 'pub'], 10],
  ['Boodschappen en markt', 'shopping-basket', ['supermarket', 'bakery', 'marketplace', 'butcher', 'wine shop'], 12],
];
const DOEN: Array<[string, string, string[], number]> = [
  ['Cultuur', 'landmark', ['museum', 'castle', 'monastery', 'ruins', 'archaeological site'], 25],
  ['Natuur en uitzicht', 'mountain', ['viewpoint', 'nature reserve', 'waterfall', 'cave', 'peak'], 20],
  ['Water', 'waves', ['beach', 'bathing place', 'swimming pool', 'marina'], 20],
  ['Met kinderen', 'baby', ['zoo', 'theme park', 'water park', 'aquarium'], 35],
  ['Sport', 'bike', ['golf course', 'winter sports', 'aerialway station'], 30],
  ['Bezienswaardig', 'map-pin', ['attraction'], 15],
];
// Saaie of onbruikbare treffers (wasplaatsen, kruisen, borden) niet tonen.
const RUIS = /^(lavoir|calvaire|croix|kreuz|wegkreuz|bildstock|marterl|fontaine|brunnen|gariotte|cazelle|info|parking|wc|toilet)/i;

export async function zoekOmgeving(lat: number, lon: number, fetcher: typeof fetch = fetch) {
  const raw: Record<string, Plek[]> = {};
  const fouten: string[] = [];
  const queries = [...ETEN, ...DOEN].flatMap(([g, , qs, r]) => qs.map((q) => [g, q, r] as [string, string, number]));
  for (const [g, q, r] of queries) {
    try { (raw[g] ||= []).push(...await nominatim(q, lat, lon, r, fetcher)); } catch (e) { fouten.push(q + ': ' + String(e).slice(0, 60)); } // één categorie mislukt: rest gaat door
    await wait(1100);
  }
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
  return { food, places, fouten };
}

const tekst = (html?: string) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

// Vrije foto's van Wikimedia Commons binnen ~10 km: alleen CC0/CC BY/CC BY-SA/publiek domein, liggend, groot genoeg.
export async function zoekFotos(lat: number, lon: number, n = 4, fetcher: typeof fetch = fetch) {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', format: 'json', generator: 'geosearch', ggscoord: lat + '|' + lon, ggsradius: '10000',
    ggsnamespace: '6', ggslimit: '50', prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: '900' }).toString();
  const res = await fetcher(u, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error('Commons ' + res.status);
  const d = await res.json() as { query?: { pages?: Record<string, any> } };
  const out: string[][] = [];
  const pages = Object.values(d.query?.pages || {}).sort((a: any, b: any) => (a.index ?? 0) - (b.index ?? 0));
  for (const p of pages) {
    const ii = (p.imageinfo || [])[0]; if (!ii || ii.mime !== 'image/jpeg' || ii.width < 1200 || ii.width < ii.height) continue;
    const m = ii.extmetadata || {};
    const lic = tekst(m.LicenseShortName?.value);
    if (!/^(CC0|CC BY(-SA)? [\d.]+|Public domain|CC BY-SA [\d.]+ \w+)/i.test(lic)) continue;
    const titel = String(p.title).replace(/^File:/, '').replace(/\.[a-z]+$/i, '').replace(/[_-]+/g, ' ').replace(/\s*\d{3,}.*$/, '').trim();
    if (/^(IMG|DSC|P\d|Image|Photo)\b/i.test(titel) || /(map|carte|karte|logo|plan|blason|wappen|coat of arms)/i.test(titel)) continue;
    const maker = tekst(m.Artist?.value).slice(0, 60) || 'onbekend';
    out.push([ii.thumburl, titel.slice(0, 80), maker, lic, ii.descriptionurl]);
    if (out.length >= n) break;
  }
  return out;
}
