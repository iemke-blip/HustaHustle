// Live data voor de voorbeeldsite: weer + sneeuw (Open-Meteo, gratis, geen sleutel) en een echte kaart (Leaflet + OpenStreetMap).
// Valt terug op voorbeelddata als een bron niet bereikbaar is.
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { WeatherCard, Photo, Icon } = NS;
const DAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
const icon = c => c === 0 || c === 1 ? 'sun' : c === 2 ? 'cloud-sun' : c === 3 ? 'cloud' : c === 45 || c === 48 ? 'cloud-fog' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'cloud-snow' : c >= 95 ? 'cloud-lightning' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? 'cloud-rain' : 'cloud';
const cm = m => Math.round((m || 0) * 100) + ' cm';
// Ligging per site via vhS('weather'); standaard Trattenbach.
const W = () => window.vhS('weather', { lat: 47.2525, lon: 12.0747, elev: 885, tz: 'Europe/Vienna', label: 'Wald im Pinzgau, 885 m', mtn: { lat: 47.2067, lon: 12.1003, elev: 2300, label: '2.300 m' } });
const BASE = () => 'https://api.open-meteo.com/v1/forecast?timezone=' + encodeURIComponent(W().tz || 'auto');
let cache = null;
function loadWeather() {
  if (cache) return cache;
  // Ligging van dit huis onbekend: geen weer, nooit dat van een ander huis.
  if (window.VH_SITE && !window.VH_SITE.weather) return Promise.reject(new Error('geen ligging'));
  const w = W();
  const valley = fetch(BASE() + '&latitude=' + w.lat + '&longitude=' + w.lon + (w.elev ? '&elevation=' + w.elev : '') + '&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum&current=snow_depth&forecast_days=5').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const mountain = w.mtn ? fetch(BASE() + '&latitude=' + w.mtn.lat + '&longitude=' + w.mtn.lon + '&elevation=' + w.mtn.elev + '&current=snow_depth').then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
  cache = Promise.all([valley, mountain]).then(([v, mt]) => {
    const d = v.daily;
    const fresh = Math.round(d.snowfall_sum[0] || 0);
    const time = (v.current && v.current.time || '').slice(11, 16);
    return X => ({ days: d.time.map((t, i) => ({ day: i === 0 ? X.today : X.days[new Date(t + 'T12:00').getDay()], icon: icon(d.weather_code[i]), max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]) })), snow: w.mtn ? { valley: cm(v.current && v.current.snow_depth), mountain: mt && mt.current ? cm(mt.current.snow_depth) + ' (' + w.mtn.label + ')' : X.unknown, fresh: X.fresh(fresh) } : null, updated: 'Live · ' + time });
  });
  cache.catch(() => { cache = null; });
  return cache;
}
function LiveWeather({ style, lang, onFail }) {
  const X = window.VH_I18N ? window.VH_I18N.T(lang || 'nl') : null;
  const [w, setW] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => { let on = true; loadWeather().then(x => on && setW(() => x)).catch(() => { if (on) { setFailed(true); if (onFail) onFail(); } }); return () => { on = false; }; }, []);
  const loc = W();
  if (w) { const f = w(X); return <WeatherCard location={loc.label} days={f.days} snow={f.snow} updated={f.updated} style={style} />; }
  // Geen verbinding met de weerdienst: niets tonen, nooit voorbeeldcijfers.
  if (failed) return null;
  return <div role="status" style={{ minHeight: 220, display: 'grid', placeItems: 'center', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', color: 'var(--text-2)', ...style }}>{X.loading}</div>;
}

// Klimaat door het jaar: gemiddelden per maand voor de plek van het huis (10 jaar Open-Meteo/ERA5),
// via de Huusta-worker (/api/klimaat, gecachet). Zonder coördinaten of bij een storing verschijnt er niets.
const KL = {
  nl: { t: 'Klimaat door het jaar', sub: (a, b) => 'Gemiddelden ' + a + '–' + b + ' op deze plek', mo: ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'], temp: 'Temperatuur overdag en ’s nachts', sun: 'Zonnige dagen', wet: 'Kans op regen of sneeuw', rain: 'Kans op regen', mm: 'Neerslag per maand', snow: 'Dagen met verse sneeuw', now: 'nu', note: s => 'Zonnige dag: gemiddeld minder dan 40% bewolking. ' + (s ? 'Kans op regen of sneeuw' : 'Kans op regen') + ': deel van de dagen met minstens 1 mm neerslag. ' + (s ? 'Dagen met verse sneeuw: minstens 1 cm sneeuwval. ' : '') + 'Bron: Open-Meteo (ERA5), afgerond. Een indicatie, geen belofte.' },
  en: { t: 'Climate through the year', sub: (a, b) => 'Averages ' + a + '–' + b + ' at this spot', mo: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], temp: 'Temperature by day and night', sun: 'Sunny days', wet: 'Chance of rain or snow', rain: 'Chance of rain', mm: 'Precipitation per month', snow: 'Days with fresh snow', now: 'now', note: s => 'Sunny day: on average less than 40% cloud cover. ' + (s ? 'Chance of rain or snow' : 'Chance of rain') + ': share of days with at least 1 mm of precipitation. ' + (s ? 'Days with fresh snow: at least 1 cm of snowfall. ' : '') + 'Source: Open-Meteo (ERA5), rounded. A guide, not a promise.' },
  de: { t: 'Klima im Jahresverlauf', sub: (a, b) => 'Durchschnitt ' + a + '–' + b + ' an diesem Ort', mo: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'], temp: 'Temperatur tagsüber und nachts', sun: 'Sonnige Tage', wet: 'Regen- oder Schneewahrscheinlichkeit', rain: 'Regenwahrscheinlichkeit', mm: 'Niederschlag pro Monat', snow: 'Tage mit Neuschnee', now: 'jetzt', note: s => 'Sonniger Tag: im Schnitt weniger als 40 % Bewölkung. ' + (s ? 'Regen- oder Schneewahrscheinlichkeit' : 'Regenwahrscheinlichkeit') + ': Anteil der Tage mit mindestens 1 mm Niederschlag. ' + (s ? 'Tage mit Neuschnee: mindestens 1 cm Schneefall. ' : '') + 'Quelle: Open-Meteo (ERA5), gerundet. Ein Richtwert, keine Garantie.' },
};
// Absoluut pad: op /p/ wijst <base> naar de fotomap in Supabase.
const KL_API = () => window.VH_CLIMATE_API || (/(^|\.)huusta\.com$/.test(location.hostname) ? location.origin + '/api/klimaat' : 'https://huusta.com/api/klimaat');
let klCache = null;
function loadClimate() {
  if (klCache) return klCache;
  // Een site met eigen instellingen maar zonder ligging krijgt geen klimaat (niet terugvallen op Trattenbach).
  const w = window.VH_SITE && !window.VH_SITE.weather ? null : W();
  const n = !w && window.VH_SITE && window.VH_SITE.weatherQuery; // alleen plaats/regio/land bekend
  let qs;
  if (w && isFinite(w.lat) && isFinite(w.lon) && (w.lat || w.lon)) qs = '?lat=' + w.lat + '&lon=' + w.lon + (w.elev ? '&elev=' + w.elev : '');
  else if (n && (n.plaats || n.regio)) qs = '?' + new URLSearchParams({ plaats: n.plaats || '', regio: n.regio || '', land: n.land || '' });
  else return Promise.reject(new Error('geen ligging'));
  klCache = fetch(KL_API() + qs).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { if (!d.maanden || d.maanden.some(x => !x)) throw new Error('onvolledig'); return d; });
  klCache.catch(() => { klCache = null; });
  return klCache;
}
const deg = n => Math.round(n) + '°';
const one = (n, lang) => (Math.round(n * 10) / 10).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL');
function Climate({ m, lang = 'nl', style }) {
  const L = KL[lang] || KL.nl;
  const [d, setD] = React.useState(null);
  React.useEffect(() => { let on = true; loadClimate().then(x => on && setD(x)).catch(() => {}); return () => { on = false; }; }, []);
  if (!d) return null;
  const M = d.maanden, cur = new Date().getMonth();
  const hasSnow = M.reduce((a, x) => a + x.sneeuwDagen, 0) >= 0.5;
  const wet = hasSnow ? L.wet : L.rain;
  const lo = Math.min(...M.map(x => x.tmin)), hi = Math.max(...M.map(x => x.tmax)), span = Math.max(hi - lo, 1);
  const box = { display: 'flex', flexDirection: 'column', gap: 16, padding: m ? 20 : 24, boxSizing: 'border-box', background: 'var(--surface-card)', color: 'var(--text-1)', border: 'var(--border-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-card)', ...style };
  const muted = { color: 'var(--text-2)' };
  const head = <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}><span style={{ fontWeight: 700, fontSize: 17 }}>{L.t} · {window.VH_SITE && !window.VH_SITE.weather && window.VH_SITE.weatherQuery ? window.VH_SITE.weatherQuery.label : W().label}</span><span style={{ fontSize: 16, ...muted }}>{L.sub(d.van, d.tot)}</span></div>;
  const note = <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, ...muted }}>{L.note(hasSnow)}</p>;
  const I = ({ n }) => <span aria-hidden="true" style={{ color: 'var(--accent-text)', display: 'inline-flex' }}><NS.Icon name={n} size={18} /></span>;
  const hl = i => i === cur ? { background: 'var(--accent-soft)', borderRadius: 'var(--radius-sm)' } : null;
  const num = { fontVariantNumeric: 'tabular-nums' };
  if (m) {
    // Mobiel: één regel per maand.
    const cols = '44px 1fr 44px 52px' + (hasSnow ? ' 44px' : '');
    return <div style={box} role="region" aria-label={L.t}>{head}
      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '0 8px', alignItems: 'center', fontSize: 15 }}>
        <span></span><span style={{ fontSize: 13, ...muted }}>max / min</span>
        <span title={L.sun} style={{ justifySelf: 'center' }}><I n="sun" /></span>
        <span title={wet} style={{ justifySelf: 'center' }}><I n="cloud-rain" /></span>
        {hasSnow && <span title={L.snow} style={{ justifySelf: 'center' }}><I n="snowflake" /></span>}
        {M.map((x, i) => <React.Fragment key={i}>
          <span style={{ padding: '8px 4px', fontWeight: i === cur ? 700 : 500, ...hl(i) }}>{L.mo[i]}</span>
          <span style={{ ...num }}><strong>{deg(x.tmax)}</strong> <span style={muted}>{deg(x.tmin)}</span></span>
          <span style={{ ...num, textAlign: 'center' }}>{x.zonnigeDagen}</span>
          <span style={{ ...num, textAlign: 'center' }}>{x.kansNeerslag}%</span>
          {hasSnow && <span style={{ ...num, textAlign: 'center' }}>{Math.round(x.sneeuwDagen)}</span>}
        </React.Fragment>)}
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 14, ...muted }}>
        <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><I n="sun" />{L.sun}</span>
        <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><I n="cloud-rain" />{wet}</span>
        {hasSnow && <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><I n="snowflake" />{L.snow}</span>}
      </div>
      {note}
    </div>;
  }
  // Desktop: temperatuurbalkjes (min tot max) en daaronder de andere waarden per maand.
  const grid = { display: 'grid', gridTemplateColumns: '190px repeat(12, minmax(0, 1fr))', gap: '0 4px', alignItems: 'center' };
  const rows = [['sun', L.sun, x => x.zonnigeDagen], ['cloud-rain', wet, x => x.kansNeerslag + '%'], ['droplets', L.mm, x => x.neerslagMm + ' mm'], hasSnow && ['snowflake', L.snow, x => one(x.sneeuwDagen, lang)]].filter(Boolean);
  const H = 120;
  return <div style={box} role="region" aria-label={L.t}>{head}
    <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 720 }}>
      <div style={grid}>
        <span></span>
        {M.map((x, i) => <span key={i} style={{ textAlign: 'center', padding: '6px 0', fontWeight: i === cur ? 700 : 500, ...hl(i) }}>{L.mo[i]}</span>)}
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', fontSize: 15 }}><I n="thermometer" />{L.temp}</span>
        {M.map((x, i) => { const top = (hi - x.tmax) / span * H, h = Math.max((x.tmax - x.tmin) / span * H, 4); return <div key={i} title={L.mo[i] + ': ' + deg(x.tmax) + ' / ' + deg(x.tmin)} style={{ position: 'relative', height: H + 44, ...num, fontSize: 15 }}>
          <span style={{ position: 'absolute', top: top, left: 0, right: 0, textAlign: 'center', fontWeight: 700 }}>{deg(x.tmax)}</span>
          <span style={{ position: 'absolute', top: top + 22, height: h, left: '50%', width: 10, marginLeft: -5, borderRadius: 5, background: 'var(--accent)' }}></span>
          <span style={{ position: 'absolute', top: top + 22 + h, left: 0, right: 0, textAlign: 'center', ...muted }}>{deg(x.tmin)}</span>
        </div>; })}
      </div>
      {rows.map(([ic, label, f]) => <div key={label} style={{ ...grid, borderTop: '1px solid var(--border)' }}>
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', fontSize: 15, padding: '10px 0' }}><I n={ic} />{label}</span>
        {M.map((x, i) => <span key={i} style={{ textAlign: 'center', padding: '10px 0', fontSize: 15, ...num, ...hl(i) }}>{f(x)}</span>)}
      </div>)}
    </div></div>
    {note}
  </div>;
}

// Kaart: MapLibre GL van cdnjs met kaartdata van OpenFreeMap (gratis, zonder sleutel, ook voor bedrijven; gegevens van OpenStreetMap).
// Niet terug naar tile.openstreetmap.org: die weigert pagina's zonder Referer (onze /p/-links sturen die bewust niet mee) en is
// niet voor een dienst als deze bedoeld. Laadt de kaart niet, dan komt er een rustig vlak; de Google-knop blijft werken.
const MAPLIBRE = 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.24.2/', KAART = 'https://tiles.openfreemap.org/styles/bright';
let maplibreP = null;
function loadMaplibre() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (maplibreP) return maplibreP;
  maplibreP = new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPLIBRE + 'maplibre-gl.min.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = MAPLIBRE + 'maplibre-gl.min.js'; s.onload = () => res(window.maplibregl); s.onerror = rej; document.head.appendChild(s);
  });
  maplibreP.catch(() => { maplibreP = null; });
  return maplibreP;
}
const KT = {
  nl: ['Kaart van de omgeving', 'Gebruik ctrl en scroll om te zoomen', 'Gebruik ⌘ en scroll om te zoomen', 'Gebruik twee vingers om de kaart te bewegen', 'Inzoomen', 'Uitzoomen'],
  en: ['Map of the area', 'Use ctrl and scroll to zoom', 'Use ⌘ and scroll to zoom', 'Use two fingers to move the map', 'Zoom in', 'Zoom out'],
  de: ['Karte der Umgebung', 'Zum Zoomen Strg und Scrollen verwenden', 'Zum Zoomen ⌘ und Scrollen verwenden', 'Karte mit zwei Fingern bewegen', 'Vergrößern', 'Verkleinern']
};
const kaartTaal = () => KT[document.documentElement.lang] || KT.nl;
// Cirkel van km rond [lat, lon] als GeoJSON-vlak.
const cirkel = ([lat, lon], km) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [Array.from({ length: 65 }, (_, i) => {
  const h = i / 32 * Math.PI; return [lon + km / (111.32 * Math.cos(lat * Math.PI / 180)) * Math.cos(h), lat + km / 110.57 * Math.sin(h)]; })] } });
// globaal: geen adres bekend of bewust niet getoond; dan een cirkel om de plek in plaats van een punt.
function LiveMap({ ratio = '16/10', places, globaal = !window.vhS('adres', '') }) {
  const ref = React.useRef(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    let map = null, on = true, kijk = null, zie = null;
    const stuk = () => { if (on) setFailed(true); };
    const start = () => loadMaplibre().then(ML => {
      if (!on || !ref.current) return;
      const T = kaartTaal(), house = window.vhHouse(), ll = c => [Number(c[1]), Number(c[0])];
      map = new ML.Map({ container: ref.current, style: KAART, center: ll(house.coords), zoom: globaal ? 11 : 12, maxZoom: 17, attributionControl: false,
        cooperativeGestures: true, dragRotate: false, pitchWithRotate: false, touchPitch: false,
        locale: { 'Map.Title': T[0], 'CooperativeGesturesHandler.WindowsHelpText': T[1], 'CooperativeGesturesHandler.MacHelpText': T[2], 'CooperativeGesturesHandler.MobileHelpText': T[3], 'NavigationControl.ZoomIn': T[4], 'NavigationControl.ZoomOut': T[5] } });
      map.touchZoomRotate.disableRotation();
      map.addControl(new ML.NavigationControl({ showCompass: false }), 'top-left');
      map.addControl(new ML.AttributionControl({ compact: false }), 'bottom-right');
      // Komt de stijl niet binnen of weigert de bron de kaartdata, dan geen half beeld laten staan.
      let klaar = false, fouten = 0, stijl = false;
      map.once('styledata', () => { stijl = true; });
      map.once('load', () => { klaar = true; });
      map.on('error', () => { if (!klaar && (!stijl || ++fouten >= 3)) stuk(); });
      map.on('styleimagemissing', e => { if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) }); });
      const accent = getComputedStyle(ref.current).getPropertyValue('--accent').trim() || '#1e5a4c';
      const punt = (kleur, maat, titel) => { const el = document.createElement('div'); el.title = titel; el.style.cssText = 'box-sizing:border-box;cursor:pointer;width:' + maat + 'px;height:' + maat + 'px;border-radius:50%;background:' + kleur + ';border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)'; return el; };
      const tekst = (kop, regel) => { const d = document.createElement('div'), b = document.createElement('strong'); b.textContent = kop; d.style.cssText = 'color:#222;font-size:14px;line-height:1.4'; d.append(b, document.createElement('br'), regel || ''); return d; };
      const zet = (c, el, inhoud) => new ML.Marker({ element: el }).setLngLat(ll(c)).setPopup(new ML.Popup({ offset: 12, closeButton: false }).setDOMContent(inhoud)).addTo(map);
      const vak = new ML.LngLatBounds();
      if (globaal) {
        const C = cirkel(house.coords, 3);
        map.on('load', () => {
          map.addSource('vh-plek', { type: 'geojson', data: C });
          map.addLayer({ id: 'vh-plek', type: 'fill', source: 'vh-plek', paint: { 'fill-color': accent, 'fill-opacity': .18 } });
          map.addLayer({ id: 'vh-plek-rand', type: 'line', source: 'vh-plek', paint: { 'line-color': accent, 'line-width': 2 } });
        });
      } else zet(house.coords, punt(accent, 22, house.name), tekst(house.name, window.VH_I18N.ui('Ligging bij benadering')));
      vak.extend(ll(house.coords));
      (places || []).filter(p => p.coords).forEach(p => { zet(p.coords, punt('#444', 14, p.name), tekst(p.name, p.category)); vak.extend(ll(p.coords)); });
      const pas = () => { map.resize(); map.fitBounds(vak, { padding: 32, maxZoom: globaal ? 11 : 12, animate: false }); };
      pas();
      // De kolom wordt breder als het weer niet geladen kan worden; de kaart groeit dan mee.
      if (window.ResizeObserver) { let b = ref.current.offsetWidth; kijk = new ResizeObserver(() => { if (ref.current && ref.current.offsetWidth !== b) { b = ref.current.offsetWidth; pas(); } }); kijk.observe(ref.current); }
    }).catch(stuk);
    // Pas laden als de kaart bijna in beeld is.
    if (window.IntersectionObserver) { zie = new IntersectionObserver(E => { if (E.some(e => e.isIntersecting)) { zie.disconnect(); start(); } }, { rootMargin: '600px' }); zie.observe(ref.current); } else start();
    return () => { on = false; if (zie) zie.disconnect(); if (kijk) kijk.disconnect(); if (map) map.remove(); };
  }, [places && places.map(p => p.name).join('|')]);
  if (failed) return <Photo ratio={ratio} label={window.VH_I18N.ui('Kaart kon niet laden')} />;
  return <div ref={ref} role="region" aria-label={kaartTaal()[0]} style={{ aspectRatio: ratio, width: '100%', borderRadius: 'var(--radius-photo, var(--radius-lg))', overflow: 'hidden', background: 'var(--surface-sunken)', zIndex: 0, position: 'relative' }}></div>;
}
/* ---------- Ligging en route ---------- */
// Eerst de kaart van OpenFreeMap; Google Maps laadt pas na een klik (Google plaatst cookies en ziet het IP-adres).
// vhS('adres') = het adres dat de eigenaar zelf openbaar wil tonen (houses.content.address). Zonder adres: alleen de plaats.
const LT = {
  nl: { t: 'Hier ligt het huis', ben: 'We laten de omgeving zien, niet het exacte adres. Dat krijg je van de eigenaar.', midden: 'De route gaat naar het midden van dit gebied. Het adres op de kaart is niet dat van het huis.', van: 'Waar vertrek je?', ph: 'Bijvoorbeeld Utrecht', knop: 'Toon de route', g: 'Bekijk in Google Maps', uit: 'Google Maps laadt pas als je erop klikt. Google kan dan cookies plaatsen.', open: 'Open de route in Google Maps', groot: 'Open de kaart in Google Maps', kaart: 'Kaart met de ligging van het huis', leeg: 'Vul een plaats of adres in.' },
  en: { t: 'Where the house is', ben: 'We show the area, not the exact address. You get that from the owner.', midden: 'The route leads to the centre of this area. The address on the map is not that of the house.', van: 'Where are you coming from?', ph: 'For example Utrecht', knop: 'Show the route', g: 'View in Google Maps', uit: 'Google Maps only loads when you click it. Google may then place cookies.', open: 'Open the route in Google Maps', groot: 'Open the map in Google Maps', kaart: 'Map showing where the house is', leeg: 'Enter a town or address.' },
  de: { t: 'Hier liegt das Haus', ben: 'Wir zeigen die Umgebung, nicht die genaue Adresse. Diese bekommen Sie vom Eigentümer.', midden: 'Die Route führt in die Mitte dieses Gebiets. Die Adresse auf der Karte ist nicht die des Hauses.', van: 'Wo starten Sie?', ph: 'Zum Beispiel Köln', knop: 'Route anzeigen', g: 'In Google Maps ansehen', uit: 'Google Maps lädt erst, wenn Sie darauf klicken. Google kann dann Cookies setzen.', open: 'Route in Google Maps öffnen', groot: 'Karte in Google Maps öffnen', kaart: 'Karte mit der Lage des Hauses', leeg: 'Geben Sie einen Ort oder eine Adresse ein.' }
};
// Vliegvelden en treinstations in de buurt met kilometers (Iemke, 27 dec 2026). Bron: worker/reis.js. Bewust geen links naar tickets.
// Zonder openbaar adres rekenen we vanaf het midden van het gebied: dan staat er "ca." en onder de 10 km geen getal.
const RT = {
  nl: { t: 'Met het vliegtuig of de trein', v: 'Vliegvelden in de buurt', v1: 'Vliegveld in de buurt', s: 'Treinstations in de buurt', s1: 'Treinstation in de buurt', ca: 'ca. ', min: 'minder dan 10 km', boot: 'met de veerboot', weg: 'Afstand over de weg', vogel: 'Afstand hemelsbreed', mid: ', gerekend vanaf het midden van dit gebied', bron: 'Gegevens: OpenStreetMap, OurAirports, Trainline.' },
  en: { t: 'By plane or train', v: 'Airports nearby', v1: 'Airport nearby', s: 'Train stations nearby', s1: 'Train station nearby', ca: 'approx. ', min: 'less than 10 km', boot: 'by ferry', weg: 'Distance by road', vogel: 'Distance as the crow flies', mid: ', measured from the centre of this area', bron: 'Data: OpenStreetMap, OurAirports, Trainline.' },
  de: { t: 'Mit Flugzeug oder Bahn', v: 'Flughäfen in der Nähe', v1: 'Flughafen in der Nähe', s: 'Bahnhöfe in der Nähe', s1: 'Bahnhof in der Nähe', ca: 'ca. ', min: 'weniger als 10 km', boot: 'mit der Fähre', weg: 'Entfernung auf der Straße', vogel: 'Entfernung Luftlinie', mid: ', gerechnet ab der Mitte dieses Gebiets', bron: 'Daten: OpenStreetMap, OurAirports, Trainline.' }
};
const PLAATS = { en: { Lissabon: 'Lisbon', Parijs: 'Paris', Milaan: 'Milan', Napels: 'Naples', Genua: 'Genoa', Turijn: 'Turin', 'Venetië': 'Venice', 'Triëst': 'Trieste', Wenen: 'Vienna', 'München': 'Munich', 'Genève': 'Geneva', Straatsburg: 'Strasbourg', Sevilla: 'Seville', Athene: 'Athens', Kopenhagen: 'Copenhagen', Brussel: 'Brussels', Keulen: 'Cologne', Luik: 'Liège', Kaapstad: 'Cape Town', Zuid: 'South', Noord: 'North', Rhodos: 'Rhodes', Tirana: 'Tirana' },
  de: { Lissabon: 'Lissabon', Parijs: 'Paris', Milaan: 'Mailand', Napels: 'Neapel', Turijn: 'Turin', 'Venetië': 'Venedig', 'Triëst': 'Triest', Wenen: 'Wien', 'Genève': 'Genf', Nice: 'Nizza', Florence: 'Florenz', Rome: 'Rom', Straatsburg: 'Straßburg', Athene: 'Athen', Kopenhagen: 'Kopenhagen', Brussel: 'Brüssel', Keulen: 'Köln', Luik: 'Lüttich', Kaapstad: 'Kapstadt', Zuid: 'Süd', Noord: 'Nord', Corfu: 'Korfu' } };
// Verre bestemmingen (worker/reis.js zegt ver: true): eerst de vlucht vanuit Nederland, dan pas de weg naar het huis.
const VT = {
  nl: { t: 'Zo reis je naar ons huis', vlieg: 'Vlieg naar ', daarna: (n, a) => 'Reis verder met een binnenlandse vlucht naar ' + n + ' of met een huurauto' + (a && ' (' + a + ' rijden)') + '.', auto: a => a ? 'Vandaar is het ' + a + ' rijden met een huurauto of transfer.' : 'Reis verder met een huurauto of transfer.', tip: 'Kijk vooraf of en op welke dagen de binnenlandse vlucht gaat.', van: 'Met de huurauto: waar begin je?', ph: 'Bijvoorbeeld het vliegveld' },
  en: { t: 'How to get to our house', vlieg: 'Fly to ', daarna: (n, a) => 'Continue with a domestic flight to ' + n + ' or by rental car' + (a && ' (' + a + ' drive)') + '.', auto: a => a ? 'From there it is a ' + a + ' drive by rental car or transfer.' : 'Continue by rental car or transfer.', tip: 'Check in advance whether and on which days the domestic flight operates.', van: 'By rental car: where do you start?', ph: 'For example the airport' },
  de: { t: 'So reisen Sie zu unserem Haus', vlieg: 'Fliegen Sie nach ', daarna: (n, a) => 'Weiter geht es mit einem Inlandsflug nach ' + n + ' oder mit dem Mietwagen' + (a && ' (' + a + ' Fahrt)') + '.', auto: a => a ? 'Von dort sind es ' + a + ' mit dem Mietwagen oder Transfer.' : 'Weiter geht es mit Mietwagen oder Transfer.', tip: 'Prüfen Sie vorab, ob und an welchen Tagen der Inlandsflug geht.', van: 'Mit dem Mietwagen: Wo starten Sie?', ph: 'Zum Beispiel am Flughafen' }
};
const plaatsNaam = (s, lang) => PLAATS[lang] ? s.split(' ').map(w => PLAATS[lang][w] || w).join(' ') : s;
function useReis(c) {
  const [d, setD] = React.useState(null);
  React.useEffect(() => {
    if (!c) return;
    let on = true; const kort = n => Math.round(n * 100) / 100;
    fetch(KL_API().replace('/api/klimaat', '/api/reis') + '?lat=' + kort(c[0]) + '&lon=' + kort(c[1])).then(r => r.ok ? r.json() : null).then(x => on && setD(x)).catch(() => {});
    return () => { on = false; };
  }, [c && c[0], c && c[1]]);
  return d;
}
function Reis({ m, d, precies, lang }) {
  const T = RT[lang] || RT.nl;
  if (!d || !(d.vliegvelden || []).length && !(d.stations || []).length) return null;
  const naam = s => plaatsNaam(s, lang), V = VT[lang] || VT.nl, A = d.ver && d.aankomst, afstand = k => d.vogel ? '' : precies ? k + ' km' : k < 10 ? T.min : T.ca + k + ' km';
  // Is het aankomstvliegveld zelf al vlakbij (Kaapstad), dan is er geen binnenlandse vlucht nodig.
  const door = A && A.km > 150 && d.vliegvelden.find(x => x.code !== A.code && x.km < A.km / 2);
  const stappen = A && [V.vlieg + naam(A.naam) + ' (' + A.code + ').', door ? V.daarna(naam(door.naam), afstand(A.km)) : V.auto(afstand(A.km))];
  const lijst = (kop, L, icoon) => L.length > 0 && <div><h4 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontFamily: 'inherit', fontWeight: 600, margin: '0 0 4px' }}><Icon name={icoon} size={22} />{kop}</h4>
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>{L.map(x => <li key={x.naam} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '11px 0', borderBottom: '1px solid var(--border)', fontSize: 18, lineHeight: 1.35 }}>
      <span>{naam(x.naam)}{x.boot && <span style={{ color: 'var(--text-2)' }}>{' (' + T.boot + ')'}</span>}</span><b style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{precies ? x.km + ' km' : x.km < 10 ? T.min : T.ca + x.km + ' km'}</b></li>)}</ul></div>;
  return <div id="reis" style={{ marginTop: m ? 40 : 56 }}>
    <h3 style={{ fontSize: m ? 24 : 'var(--fs-h3)', margin: '0 0 20px' }}>{A ? V.t : T.t}</h3>
    {A && <ol style={{ margin: '0 0 28px', paddingLeft: 24, maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 18, lineHeight: 1.5 }}>{stappen.map(s => <li key={s}>{s}</li>)}</ol>}
    <div style={{ display: 'grid', gridTemplateColumns: m || !d.stations.length || !d.vliegvelden.length ? 'minmax(0,640px)' : 'minmax(0,1fr) minmax(0,1fr)', gap: m ? 28 : 56 }}>
      {lijst(d.vliegvelden.length > 1 ? T.v : T.v1, d.vliegvelden, 'plane')}{lijst(d.stations.length > 1 ? T.s : T.s1, d.stations, 'train-front')}</div>
    <p style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--text-2)', margin: '14px 0 0' }}>{door && V.tip + ' '}{(d.vogel ? T.vogel : T.weg) + (precies ? '' : T.mid)}. {T.bron}</p>
  </div>;
}
function Ligging({ m, house, lang }) {
  const { Button } = NS, T = LT[lang] || LT.nl;
  const [google, setGoogle] = React.useState(false), [van, setVan] = React.useState(''), [route, setRoute] = React.useState(''), [fout, setFout] = React.useState(false);
  const c = house.coords, heeft = Array.isArray(c) && isFinite(c[0]) && isFinite(c[1]) && (c[0] || c[1]), adres = window.vhS('adres', '');
  const reis = useReis(heeft ? c : null), ver = !!(reis && reis.ver), V = VT[lang] || VT.nl;
  const start = ver && (reis.aankomst || reis.vliegvelden[0]), begin = start ? plaatsNaam(start.naam, lang) + ' Airport (' + start.code + ')' : '';
  // Ver weg begint de route bij het vliegveld; de gast kan het veranderen.
  React.useEffect(() => { if (begin) setVan(v => v || begin); }, [begin]);
  if (!heeft && !adres) return null;
  const doel = adres || c.join(','), e = encodeURIComponent, hl = '&hl=' + lang + '&output=embed';
  const src = route ? 'https://www.google.com/maps?saddr=' + e(route) + '&daddr=' + e(doel) + hl : 'https://www.google.com/maps?q=' + e(doel) + '&z=' + (adres ? 15 : 12) + hl;
  const link = route ? 'https://www.google.com/maps/dir/?api=1&origin=' + e(route) + '&destination=' + e(doel) : 'https://www.google.com/maps/search/?api=1&query=' + e(doel);
  const ga = ev => { ev.preventDefault(); const v = van.trim(); setFout(!v); if (!v) return; setRoute(v); setGoogle(true); if (window.vhTrack) window.vhTrack('route'); };
  const ratio = m ? '1/1' : '16/10', plek = [house.place, house.region].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');
  return <window.VHSection m={m} id="ligging">
    <div style={{ display: 'grid', gridTemplateColumns: m ? 'minmax(0,1fr)' : 'minmax(0,1.6fr) minmax(0,1fr)', gap: m ? 24 : 56, alignItems: 'center' }}>
      <div style={{ order: m ? 1 : 0, position: 'relative' }}>
        {google || !heeft ? (google ? <iframe key={src} src={src} title={T.kaart} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" style={{ display: 'block', width: '100%', aspectRatio: ratio, border: 0, borderRadius: 'var(--radius-photo, var(--radius-lg))', background: 'var(--surface-sunken)' }}></iframe>
          : <div style={{ aspectRatio: ratio, display: 'grid', placeItems: 'center', background: 'var(--surface-sunken)', borderRadius: 'var(--radius-photo, var(--radius-lg))' }}><Button variant="secondary" onClick={() => setGoogle(true)}>{T.g}</Button></div>)
          : <><LiveMap ratio={ratio} places={[]} globaal={!adres} />
            <div style={{ position: 'absolute', left: 16, bottom: m ? 32 : 16, background: 'var(--surface-card)', borderRadius: 'var(--radius-btn)' }}><Button variant="secondary" icon="map-pin" onClick={() => setGoogle(true)}>{T.g}</Button></div></>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ fontSize: m ? 30 : 'var(--fs-h2)' }}>{window.vhMeer && window.vhMeer(lang) ? { nl: 'Hier vind je ons', en: 'Where to find us', de: 'Hier finden Sie uns' }[lang] || T.t : T.t}</h2>
        <p style={{ fontSize: 19, fontWeight: 600, margin: 0 }}>{adres || plek}</p>
        {!adres && <p style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--text-2)', margin: 0 }}>{T.ben}{google && route && ' ' + T.midden}</p>}
        <form onSubmit={ga} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
          <label htmlFor="vh-van" style={{ fontSize: 16, fontWeight: 600 }}>{ver ? V.van : T.van}</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <input id="vh-van" value={van} onChange={ev => setVan(ev.target.value)} placeholder={ver ? V.ph : T.ph} autoComplete="address-level2" aria-invalid={fout} aria-describedby={fout ? 'vh-van-fout' : undefined} style={{ flex: '1 1 180px', minWidth: 0, minHeight: 48, boxSizing: 'border-box', padding: '0 14px', border: '1.5px solid ' + (fout ? 'var(--error, #b3261e)' : 'var(--border-strong)'), borderRadius: 'var(--radius-btn)', background: 'var(--surface-card)', color: 'var(--text-1)', font: 'inherit', fontSize: 17 }} />
            <Button type="submit">{T.knop}</Button>
          </div>
          {fout && <span id="vh-van-fout" role="alert" style={{ fontSize: 15 }}>{T.leeg}</span>}
        </form>
        {google ? <a href={link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 16, color: 'var(--accent-text)' }}>{route ? T.open : T.groot}</a> : <p style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--text-2)', margin: 0 }}>{T.uit}</p>}
      </div>
    </div>
    {heeft && <Reis m={m} d={reis} precies={!!adres} lang={lang} />}
  </window.VHSection>;
}
Object.assign(window, { vhWeer: loadWeather, vhKlimaat: loadClimate, vhKlimaatTekst: KL, VHLigging: Ligging, VHLiveWeather: LiveWeather, VHLiveMap: LiveMap, VHClimate: Climate });
// Webcam: { src, href, title, bron }. Met src het beeld zelf (alleen als de beheerder van de camera dat toestaat), altijd
// klikbaar naar de bron; zonder src een link naar de camera. title mag per taal: { nl, de, en }.
window.vhWebcam = lang => {
  const w = (window.VH_SITE || {}).webcam;
  if (!w || !(w.src || w.href)) return null;
  const t = w.title && typeof w.title === 'object' ? w.title[lang] || w.title.nl : w.title;
  return { ...w, href: w.href || w.src, title: t || window.VH_I18N.T(lang).cam };
};
const CAM = { nl: ['Live, beeld van ', 'Kijk live op ', 'opent een nieuw venster'], de: ['Live, Bild von ', 'Live ansehen auf ', 'öffnet ein neues Fenster'], en: ['Live, image from ', 'Watch live on ', 'opens a new window'] };
window.VHWebcam = ({ lang }) => {
  const c = window.vhWebcam(lang), T = CAM[lang] || CAM.nl, Icon = window.VakantiehuisplatformDesignSystem_2f09bb.Icon;
  const [stuk, setStuk] = React.useState(false);
  if (!c) return null;
  let bron = c.bron; if (!bron) try { bron = new URL(c.href, location.href).hostname.replace(/^www\./, ''); } catch (e) { bron = ''; }
  const beeld = c.src && !stuk;
  return <a href={c.href} target="_blank" rel="noopener" aria-label={c.title + ', ' + (beeld ? T[0] : T[1]) + bron + ' (' + T[2] + ')'} style={{ display: 'flex', flexDirection: 'column', gap: 12, color: 'var(--text-1)', textDecoration: 'none' }}>
    {beeld && <img src={c.src} alt="" loading="lazy" onError={() => setStuk(true)} style={{ display: 'block', width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 'var(--radius-photo)', background: 'var(--surface-sunken)' }} />}
    <span style={{ display: 'flex', alignItems: 'center', gap: 14, ...(beeld ? {} : { padding: '18px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }) }}>
      {!beeld && <Icon name="video" size={24} />}
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', lineHeight: 1.4 }}><strong style={{ fontSize: 17 }}>{c.title}</strong><span style={{ fontSize: 16, color: 'var(--text-2)' }}>{(beeld ? T[0] : T[1]) + bron}</span></span>
      <Icon name="external-link" size={18} />
    </span>
  </a>;
};
})();
