// Naamgenerator voor huizen zonder (goede) naam, met live domeincheck via RDAP (.com en .nl).
// Regels: type + plek, familienaam (ook verbasterd), gevoel/woord, kleur, combinatie. Taal kies je zelf (lokaal, NL, EN, IT, FR).
(() => {
const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
const { Button, Icon } = NS;
const FormField = p => <NS.FormField optionalLabel="" {...p} />;

const LANGS = [['de', 'Duits'], ['nl', 'Nederlands'], ['en', 'Engels'], ['it', 'Italiaans'], ['fr', 'Frans']];
const TYPES = { de: ['Chalet', 'Haus', 'Landhaus', 'Hof'], nl: ['Huize', 'Chalet', 'Hoeve'], en: ['Chalet', 'Lodge', 'House'], it: ['Casa', 'Villa', 'Baita'], fr: ['Maison', 'Chalet', 'Mas'] };
const FEELS = [['rust', 'Rust'], ['uitzicht', 'Uitzicht'], ['zon', 'Zon'], ['sneeuw', 'Sneeuw'], ['bos', 'Bos'], ['water', 'Water of beek'], ['warmte', 'Warmte'], ['berg', 'Bergen'], ['samen', 'Samen']];
const FEEL = {
  de: { rust: ['Bergruh', 'Almruhe'], uitzicht: ['Bergblick', 'Talblick'], zon: ['Sonnhof', 'Sonnleiten'], sneeuw: ['Schneerose', 'Winterhof'], bos: ['Waldruh', 'Tannenheim'], water: ['Bachgut', 'Haus am Bach'], warmte: ['Stubenglück', 'Ofenwarm'], berg: ['Bergliebe', 'Gipfelglück'], samen: ['Beisammen', 'Haus Miteinander'] },
  nl: { rust: ['Huize Rust', 'De Stille Hoek'], uitzicht: ['Het Uitzicht', 'Bergzicht'], zon: ['Zonnehoek', 'De Zonnekant'], sneeuw: ['Sneeuwroos', 'De Winterhoeve'], bos: ['Het Dennenhuis', 'Bosrand'], water: ['Aan de Beek', 'Bronhoeve'], warmte: ['De Warme Stee', 'Haardvuur'], berg: ['Berghoeve', 'De Bergtop'], samen: ['Samenhuis', 'Het Lange Tafel Huis'] },
  en: { rust: ['Stillwater Lodge', 'Quiet Pines'], uitzicht: ['Valley View', 'Summit View'], zon: ['Sunny Side Chalet', 'Sunridge'], sneeuw: ['Snowrose Lodge', 'Winter Barn'], bos: ['Pinewood Lodge', 'Forest Edge'], water: ['Brookside', 'Springwater'], warmte: ['Hearthstone', 'Fireside Chalet'], berg: ['Alpine Nest', 'High Meadow'], samen: ['The Gathering', 'Long Table House'] },
  it: { rust: ['Casa Quiete', 'Il Rifugio'], uitzicht: ['Bella Vista', 'Belvedere'], zon: ['Casa Solare', 'Villa del Sole'], sneeuw: ['Baita Neve', 'Rosa di Neve'], bos: ['Casa nel Bosco', 'Pineta'], water: ['Casa del Ruscello', 'Fonte Chiara'], warmte: ['Il Focolare', 'Casa Calda'], berg: ['Baita Alta', 'Cima Dolce'], samen: ['Casa Insieme', 'La Tavolata'] },
  fr: { rust: ['Maison du Calme', 'Le Repos'], uitzicht: ['Belle Vue', 'Beau Regard'], zon: ['Mas du Soleil', 'Côté Soleil'], sneeuw: ['Rose des Neiges', 'Chalet Flocon'], bos: ['Orée du Bois', 'Les Sapins'], water: ['Le Ruisseau', 'La Source'], warmte: ['Le Coin du Feu', 'Chalet Braise'], berg: ['Les Cimes', 'Haut Pré'], samen: ['La Grande Tablée', 'Maison Ensemble'] },
};
const COLORS = [['rood', 'Rood'], ['wit', 'Wit'], ['blauw', 'Blauw'], ['groen', 'Groen'], ['geel', 'Geel'], ['bruin', 'Hout of bruin']];
const COLOR = {
  de: { rood: 'Rotes Haus', wit: 'Weißes Chalet', blauw: 'Blaues Haus', groen: 'Grünes Haus', geel: 'Gelbes Haus', bruin: 'Altes Holzhaus' },
  nl: { rood: 'Het Rode Huis', wit: 'Het Witte Huis', blauw: 'Het Blauwe Huis', groen: 'Het Groene Huis', geel: 'Het Gele Huis', bruin: 'Het Houten Huis' },
  en: { rood: 'The Red House', wit: 'White Chalet', blauw: 'The Blue House', groen: 'The Green House', geel: 'The Yellow House', bruin: 'Timber House' },
  it: { rood: 'Casa Rossa', wit: 'Casa Bianca', blauw: 'Casa Azzurra', groen: 'Casa Verde', geel: 'Casa Gialla', bruin: 'Casa di Legno' },
  fr: { rood: 'Maison Rouge', wit: 'Maison Blanche', blauw: 'Maison Bleue', groen: 'Maison Verte', geel: 'Maison Jaune', bruin: 'Chalet de Bois' },
};
const PARTICLES = /^(van der|van den|van de|van 't|van|de|den|der|ten|ter|te|het|'t|la|le|di|da|von|zu)\s+/i;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const core = fam => cap(fam.trim().replace(PARTICLES, '').split(/\s+/)[0] || '');
const firstWord = p => p.trim().split(/\s+(im|am|an|in|bei|sur|di|del)\s+/i)[0].trim();
const deAdj = p => /e$/.test(p) ? p + 'r' : p + 'er'; // Trattenbach -> Trattenbacher

// Bouwt voorstellen per regel. Elke regel levert hooguit 2-3 namen, zodat je een gemengde lijst krijgt.
function suggest({ lang, places, fam, feels, color }) {
  const T = TYPES[lang], out = [];
  const add = (name, rule) => { if (name && !out.some(o => o.name.toLowerCase() === name.toLowerCase())) out.push({ name, rule }); };
  const P = places.split(',').map(firstWord).filter(Boolean);
  P.slice(0, 2).forEach((p, i) => { add(T[i % T.length] + ' ' + p, 'Type + plek'); if (lang === 'de') add(deAdj(p) + ' Hof', 'Type + plek'); });
  const c = core(fam || '');
  if (c) {
    if (lang === 'de') { add('Haus ' + c, 'Familienaam'); add(c + 'hof', 'Familienaam, verbasterd'); add(c + 'erl', 'Familienaam, verbasterd'); }
    if (lang === 'nl') { add('Huize ' + fam.trim().replace(/^./, x => x.toUpperCase()), 'Familienaam'); add('’t ' + c + 'je', 'Familienaam, verbasterd'); add(c + 'hoeve', 'Familienaam, verbasterd'); }
    if (lang === 'en') { add('The ' + c + ' Lodge', 'Familienaam'); add(c + '’s Hideaway', 'Familienaam, verbasterd'); }
    if (lang === 'it') { add('Casa ' + c, 'Familienaam'); add('Villa ' + c.replace(/[aeiou]$/i, '') + 'ina', 'Familienaam, verbasterd'); }
    if (lang === 'fr') { add('Chez ' + c, 'Familienaam'); add('Mas ' + c, 'Familienaam'); }
  }
  feels.forEach(k => (FEEL[lang][k] || []).forEach(n => add(n, 'Gevoel')));
  if (color) add(COLOR[lang][color], 'Kleur');
  if (feels[0] && P[0]) { const f = FEEL[lang][feels[0]][0]; add(lang === 'de' ? f + ' ' + P[0] : f + ' ' + P[0], 'Combinatie'); }
  return out.slice(0, 14);
}

// Domeinnaam maken: kleine letters, umlauts uitschrijven, spaties wordt koppelteken.
const slug = n => n.toLowerCase().replace(/’|'/g, '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Live check werkt voor extensies met een openbare RDAP-dienst (.com via Verisign, .nl via SIDN). .at, .de en .eu niet: die gaan later via de domeinleverancier.
const LIVE = ['com', 'nl'], LATER = ['at', 'de'];
const cache = {};
const queue = []; let busy = 0;
function check(d) {
  if (cache[d]) return cache[d];
  cache[d] = new Promise(res => { queue.push([d, res]); pump(); });
  return cache[d];
}
function pump() {
  while (busy < 3 && queue.length) {
    const [d, res] = queue.shift(); busy++;
    fetch('https://rdap.org/domain/' + d, { headers: { Accept: 'application/rdap+json' } })
      .then(r => r.status === 404 ? 'vrij' : r.ok ? 'bezet' : 'onbekend').catch(() => 'onbekend')
      .then(v => v !== 'onbekend' ? res(v) : setTimeout(() => fetch('https://rdap.org/domain/' + d).then(r => res(r.status === 404 ? 'vrij' : r.ok ? 'bezet' : 'onbekend')).catch(() => res('onbekend')), 1500))
      .finally(() => { busy--; pump(); });
  }
}
function DomainChip({ d }) {
  const [s, setS] = React.useState(null);
  React.useEffect(() => { let on = true; setS(null); check(d).then(v => on && setS(v)); return () => { on = false; }; }, [d]);
  const tone = s === 'vrij' ? ['var(--success-soft, #e3f1e7)', 'var(--success, #1d6b3a)', 'check'] : s === 'bezet' ? ['var(--surface-sunken)', 'var(--text-2)', 'x'] : ['var(--surface-sunken)', 'var(--text-2)', 'loader'];
  return <span title={s === 'onbekend' ? 'Kon niet controleren' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 'var(--radius-pill)', background: tone[0], color: tone[1], fontSize: 14, fontWeight: 600, textDecoration: s === 'bezet' ? 'line-through' : 'none', overflowWrap: 'anywhere' }}>
    <Icon name={tone[2]} size={14} />{d}{s === null ? '' : s === 'onbekend' ? ' ?' : ''}</span>;
}

function NameGen({ m, st, set, onPick }) {
  const g = st.ng || {};
  const up = o => set({ ng: { ...g, ...o } });
  const lang = g.lang || 'de', places = g.places ?? 'Trattenbach, Wald im Pinzgau, Pinzgau', fam = g.fam ?? '', feels = g.feels || ['rust', 'uitzicht'], color = g.color ?? 'bruin';
  const list = React.useMemo(() => suggest({ lang, places, fam, feels, color }), [lang, places, fam, feels.join(), color]);
  const [more, setMore] = React.useState(false);
  const chip = (on, label, onClick) => <button key={label} onClick={onClick} aria-pressed={on} style={{ minHeight: 40, padding: '0 14px', borderRadius: 'var(--radius-pill)', border: on ? '2px solid var(--accent)' : '1.5px solid var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface-card)', color: 'var(--text-1)', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>{label}</button>;
  const lbl = { fontSize: 16, fontWeight: 600 };
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : '1fr 1fr', gap: 16 }}>
      <FormField label="Plaats, straat of streek" value={places} onChange={e => up({ places: e.target.value })} hint="Meerdere mag, met komma’s." />
      <FormField label="Familienaam (mag leeg)" value={fam} onChange={e => up({ fam: e.target.value })} placeholder="bijv. de Vries" hint="We maken er ook een verbastering van." />
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={lbl}>Taal van de naam</span><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{LANGS.map(([k, n]) => chip(lang === k, n + (k === 'de' ? ' (lokaal)' : ''), () => up({ lang: k })))}</div></div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={lbl}>Welk gevoel past bij het huis? <span style={{ fontWeight: 400, color: 'var(--text-2)' }}>Kies er een paar</span></span><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{FEELS.map(([k, n]) => chip(feels.includes(k), n, () => up({ feels: feels.includes(k) ? feels.filter(x => x !== k) : [...feels, k] })))}</div></div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={lbl}>Kleur van het huis</span><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{chip(!color, 'Maakt niet uit', () => up({ color: '' }))}{COLORS.map(([k, n]) => chip(color === k, n, () => up({ color: k })))}</div></div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={lbl}>{list.length} voorstellen</span>
      {(more ? list : list.slice(0, 8)).map(({ name, rule }) => { const s = slug(name); const on = st.hname === name;
        return <div key={name} style={{ display: 'grid', gridTemplateColumns: m ? '1fr' : 'minmax(0,1fr) auto', gap: 10, alignItems: 'center', padding: 14, borderRadius: 'var(--radius-md)', border: on ? '2px solid var(--accent)' : '1px solid var(--border)', background: on ? 'var(--accent-soft)' : 'var(--surface-card)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><strong style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{name}</strong><span style={{ fontSize: 14, color: 'var(--text-2)' }}>{rule}</span></span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{LIVE.map(x => <DomainChip key={x} d={s + '.' + x} />)}{LATER.map(x => <span key={x} style={{ padding: '3px 10px', borderRadius: 'var(--radius-pill)', border: '1px dashed var(--border)', color: 'var(--text-2)', fontSize: 14 }}>{s}.{x}</span>)}</span>
          </div>
          <Button variant={on ? 'primary' : 'secondary'} icon={on ? 'check' : undefined} onClick={() => onPick(name, s)}>{on ? 'Gekozen' : 'Kies deze'}</Button>
        </div>; })}
      {list.length > 8 && !more && <div><Button variant="secondary" icon="plus" onClick={() => setMore(true)}>Toon nog {list.length - 8} voorstellen</Button></div>}
      <span style={{ fontSize: 15, color: 'var(--text-2)' }}>Groen is vrij, doorgestreept is bezet; we kijken live in de registers van .com en .nl. Gestippeld (.at, .de) controleren we bij het vastleggen via onze domeinleverancier. Nog niets gevonden? Je site werkt meteen op <strong>naam.huusta.com</strong>.</span>
    </div>
  </div>;
}
Object.assign(window, { VHNameGen: NameGen, VHDomainChip: DomainChip, vhSlug: slug, vhDomainCheck: check });
})();
