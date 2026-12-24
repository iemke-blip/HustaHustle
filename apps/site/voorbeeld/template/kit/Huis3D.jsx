// Het huis in 3D: een plattegrond die uit de grond omhoog komt. Getekend als SVG uit maten in meters, dus zonder 3D-bibliotheek.
// plan = { schets, muur, accent, vloer, lagen: [{ naam: {nl,en,de}, b, d, kamers: [{ id, n: {nl,en,de}, s: {nl,en,de}, x, y, w, d, foto?, vloer?, meubels: [[soort, x, y, w, d]] }],
//   deuren: [[x, y, 'h'|'v']], ramen: [[x, y, 'h'|'v']], buiten: [kamer zonder muren] }] }
// x loopt naar rechts, y naar de kijker toe. Deuren en ramen: middelpunt op een muur die horizontaal (h) of verticaal (v) op de tekening staat.
(() => {
const C = Math.cos(Math.PI / 6), S = .5, MUUR = 2.1, LAAG = .95, DIK = .16;
const pt = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
const veel = L => 'M' + L.map(p => p[0].toFixed(3) + ' ' + p[1].toFixed(3)).join('L') + 'Z';
// Kleur lichter (+) of donkerder (-).
const tint = (hex, f) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0'); }).join('');
// Blok met drie zichtbare kanten: boven, links voor (y+) en rechts voor (x+).
function blok(x, y, w, d, z0, z1, kleur, zonder) {
  const k = [];
  if (z1 > z0 + .005) {
    if (zonder !== 'v') k.push([veel([pt(x, y + d, z0), pt(x + w, y + d, z0), pt(x + w, y + d, z1), pt(x, y + d, z1)]), tint(kleur, -.1)]);
    if (zonder !== 'h') k.push([veel([pt(x + w, y, z0), pt(x + w, y + d, z0), pt(x + w, y + d, z1), pt(x + w, y, z1)]), tint(kleur, -.24)]);
  }
  k.push([veel([pt(x, y, z1), pt(x + w, y, z1), pt(x + w, y + d, z1), pt(x, y + d, z1)]), kleur]);
  return { diep: x + w / 2 + y + d / 2, vlakken: k };
}
const HOUT = '#b98254', WIT = '#fbf9f5', STOF = '#efe7da', GROEN = '#7d9468';
function meubel([soort, x, y, w, d], r, A) {
  const b = (dx, dy, bw, bd, z0, z1, k, plus = 0) => { const o = blok(x + dx, y + dy, bw, bd, z0 * r, z1 * r, k); o.diep += plus; return o; };
  switch (soort) {
    case 'bed': return [b(0, 0, w, d, 0, .28, HOUT), b(.04, .04, w - .08, d - .08, .28, .5, WIT, .01), b(.04, d * .36, w - .08, d * .64 - .04, .5, .56, A, .02), b(.12, .12, w / 2 - .18, .4, .5, .64, WIT, .03), b(w / 2 + .06, .12, w / 2 - .18, .4, .5, .64, WIT, .04)];
    case 'enkel': return [b(0, 0, w, d, 0, .28, HOUT), b(.04, .04, w - .08, d - .08, .28, .48, WIT, .01), b(.04, d * .36, w - .08, d * .64 - .04, .48, .54, A, .02), b(.14, .12, w - .28, .36, .48, .6, WIT, .03)];
    case 'stapel': return [b(0, 0, w, d, 0, .4, HOUT), b(.04, .04, w - .08, d - .08, .4, .5, A, .01), b(0, 0, .08, .08, .5, 1.5, HOUT, .02), b(w - .08, d - .08, .08, .08, .5, 1.5, HOUT, .05), b(0, d - .08, .08, .08, .5, 1.5, HOUT, .03), b(0, 0, w, d, 1.42, 1.52, HOUT, .06), b(.04, .04, w - .08, d - .08, 1.52, 1.62, WIT, .07)];
    case 'bank': return [b(0, 0, w, d, 0, .42, '#a4532f'), b(0, 0, w, .26, .42, .8, '#a4532f', .01), b(0, .26, .24, d - .26, .42, .62, '#a4532f', .02)];
    case 'hoekbank': return [b(0, 0, w, .9, 0, .42, '#a4532f'), b(0, 0, w, .26, .42, .8, '#a4532f', .01), b(0, .9, .9, d - .9, 0, .42, '#a4532f', .02), b(0, .26, .26, d - .26, .42, .8, '#a4532f', .03), b(.4, .34, .4, .4, .42, .6, WIT, .04)];
    case 'tafel': return [b(.08, .08, .08, .08, 0, .7, HOUT), b(w - .16, d - .16, .08, .08, 0, .7, HOUT, .01), b(.08, d - .16, .08, .08, 0, .7, HOUT), b(0, 0, w, d, .7, .76, HOUT, .05)];
    case 'laag': return [b(0, 0, w, d, .1, .36, '#e8dcc6')];
    case 'stoel': return [b(0, 0, w, d, 0, .44, '#d9b98f'), b(0, 0, w, .07, .44, .84, '#d9b98f', .01)];
    case 'keuken': return [b(0, 0, w, d, 0, .84, A), b(0, 0, w, d, .84, .9, '#d5ab78', .01)];
    case 'kast': return [b(0, 0, w, d, 0, 1.7, '#8a5a3a')];
    case 'bad': return [b(0, 0, w, d, 0, .52, WIT), b(.09, .09, w - .18, d - .18, .5, .53, '#bfe0ea', .01)];
    case 'douche': return [b(0, 0, w, d, 0, .06, '#cfe3e8')];
    case 'wastafel': return [b(0, 0, w, d, .3, .8, WIT)];
    case 'wc': return [b(0, 0, w, .22, 0, .75, WIT), b(.03, .22, w - .06, d - .22, 0, .42, WIT, .01)];
    case 'trap': return Array.from({ length: 8 }, (_, i) => b(0, d - (i + 1) * d / 8, w, d / 8, 0, .13 * (i + 1), '#d8bd97'));
    case 'kleed': return [{ ...b(0, 0, w, d, 0, .02, STOF), diep: -50 }];
    case 'paal': return [b(0, 0, w, d, 0, 1.9, '#c9b594')];
    case 'balk': return [b(0, 0, w, d, 1.9, 2.05, HOUT, .5)];
    case 'ligstoel': return [b(0, 0, w, d, .1, .3, '#e9cf6a'), b(0, 0, w, .5, .3, .55, '#e9cf6a', .01)];
    case 'struik': return [b(0, 0, w, d, 0, .5, GROEN), b(.08, .08, w - .16, d - .16, .5, .7, '#93a97b', .01)];
    case 'zwembad': return [b(0, 0, w, d, 0, .08, '#f1e6cf'), b(.3, .3, w - .6, d - .6, .08, .09, '#45aede', .01), b(.3, .3, w - .6, .22, .09, .1, '#8fd3ee', .02)];
    case 'olijf': return [b(w / 2 - .08, d / 2 - .08, .16, .16, 0, .7, '#8a6b4a'), b(.05, .05, w - .1, d - .1, .7, 1.25, '#8fa079', .01), b(.22, .22, w - .44, d - .44, 1.25, 1.55, '#a3b38c', .02)];
    case 'oven': return [b(0, 0, w, d, 0, .8, '#c98f62'), b(.1, .1, w - .2, d - .2, .8, 1.25, '#e2b48a', .01), b(w * .38, .1, .2, .2, 1.25, 1.7, '#c98f62', .02)];
    case 'haard': return [b(0, 0, w, d, 0, 1, '#b5643f'), b(w * .2, d * .3, w * .6, d * .7 + .02, .1, .55, '#ffb23e', .01), b(-.06, 0, w + .12, d + .06, 1, 1.12, '#7a4b2c', .02)];
    case 'lavendel': return Array.from({ length: Math.max(1, Math.round(w / .45)) }, (_, i) => b(i * .45, 0, .32, d, 0, .32, i % 2 ? '#9a88c4' : '#8b78b8'));
    default: return [];
  }
}
// Muren uit de kamerranden: elke rand in stukjes van een halve meter, zodat de volgorde van tekenen altijd klopt.
function muren(L) {
  const T = new Map(), stap = .5;
  L.kamers.forEach(k => {
    const rand = (vast, van, tot, ri) => { for (let a = van; a < tot - .01; a = Math.min(tot, (Math.floor(a / stap + .001) + 1) * stap)) { const e = Math.min(tot, (Math.floor(a / stap + .001) + 1) * stap); T.set(ri + vast.toFixed(2) + ':' + a.toFixed(2) + ':' + e.toFixed(2), [ri, vast, a, e]); } };
    rand(k.y, k.x, k.x + k.w, 'h'); rand(k.y + k.d, k.x, k.x + k.w, 'h'); rand(k.x, k.y, k.y + k.d, 'v'); rand(k.x + k.w, k.y, k.y + k.d, 'v');
  });
  return [...T.values()];
}
const inGat = (G, ri, vast, a, e, half) => (G || []).some(([x, y, r]) => r === ri && Math.abs((ri === 'h' ? y : x) - vast) < .2 && (a + e) / 2 > (ri === 'h' ? x : y) - half && (a + e) / 2 < (ri === 'h' ? x : y) + half);
// Alle vlakken van één verdieping bij opbouw r (0 = platte tekening, 1 = af).
function teken(L, r, plan) {
  const uit = [], M = plan.muur || '#efe9de', A = plan.accent || '#6f97c4', G = plan.nacht ? '#ffd676' : '#cfe4f1';
  // Loopt de muur door in het volgende stuk, dan blijft de kopse kant weg (anders zie je naden).
  const stukken = muren(L).filter(([ri, vast, a, e]) => !inGat(L.deuren, ri, vast, a, e, .5)), begin = new Set(stukken.map(([ri, vast, a]) => ri + vast.toFixed(2) + ':' + a.toFixed(2)));
  stukken.forEach(([ri, vast, a, e]) => {
    const zo = begin.has(ri + vast.toFixed(2) + ':' + e.toFixed(2)) ? ri : '';
    const achter = vast < .01, hoog = (achter ? MUUR : LAAG) * r, raam = inGat(L.ramen, ri, vast, a, e, .55);
    const x = ri === 'h' ? a : vast - DIK / 2, y = ri === 'h' ? vast - DIK / 2 : a, w = ri === 'h' ? e - a : DIK, d = ri === 'h' ? DIK : e - a;
    if (raam && achter) { uit.push(blok(x, y, w, d, 0, .75 * r, M, zo)); const g = blok(x, y, w, d, .75 * r, 1.65 * r, G, zo); g.diep += .002; uit.push(g); const b = blok(x, y, w, d, 1.65 * r, hoog, M, zo); b.diep += .004; uit.push(b); }
    else if (raam) { uit.push(blok(x, y, w, d, 0, .5 * r, M, zo)); const g = blok(x, y, w, d, .5 * r, hoog, G, zo); g.diep += .002; uit.push(g); }
    else uit.push(blok(x, y, w, d, 0, hoog, M, zo));
  });
  // Luiken naast de ramen in de achtermuren, in de kleur van het huis.
  (L.ramen || []).forEach(([x, y, ri]) => { if ((ri === 'h' ? y : x) > .01) return; [-.92, .56].forEach(o => { const b = ri === 'h' ? blok(x + o, y + DIK / 2, .36, .05, .7 * r, 1.7 * r, A) : blok(x + DIK / 2, y + o, .05, .36, .7 * r, 1.7 * r, A); b.diep += .15; uit.push(b); }); });
  L.kamers.concat(L.buiten || []).forEach(k => (k.meubels || []).forEach(q => uit.push(...meubel([q[0], k.x + q[1], k.y + q[2], q[3], q[4]], r, A))));
  return uit.sort((a, b) => a.diep - b.diep);
}
function Laag({ boven, L, r, plan, actief, kies, taal }) {
  const alles = L.kamers.concat(L.buiten || []).filter(k => k.n); // zonder naam (hal, trap): niet aan te klikken
  const vlakken = React.useMemo(() => teken(L, r, plan), [L, r, plan]);
  const V = k => veel([pt(k.x, k.y), pt(k.x + k.w, k.y), pt(k.x + k.w, k.y + k.d), pt(k.x, k.y + k.d)]);
  return <g>
    <path d={veel([pt(-.3, -.3, -.35), pt(L.b + .3, -.3, -.35), pt(L.b + .3, L.d + .3, -.35), pt(-.3, L.d + .3, -.35)])} fill={boven ? 'rgba(20,28,50,.09)' : 'rgba(20,28,50,.17)'} transform="translate(.35 .3)" />
    {(L.buiten || []).map(k => <path key={k.id} d={V(k)} fill={k.vloer || '#e6dccb'} />)}
    {L.kamers.map(k => <path key={k.id} d={V(k)} fill={k.vloer || plan.vloer || '#d9a67e'} />)}
    {alles.map(k => <path key={k.id} d={V(k)} fill={plan.licht || '#ffe9a8'} style={{ opacity: actief === k.id ? .85 : 0, transition: 'opacity .35s' }} />)}
    <g style={{ pointerEvents: 'none' }}>{vlakken.map((v, i) => v.vlakken.map(([d, k], j) => <path key={i + '-' + j} d={d} fill={k} stroke={k} strokeWidth=".012" />))}</g>
    {alles.map(k => <path key={k.id} d={V(k)} fill="transparent" role="button" tabIndex={0} aria-label={k.n[taal] || k.n.nl} aria-pressed={actief === k.id} className="he-klik" style={{ cursor: 'pointer' }}
      onClick={() => kies(k.id)} onMouseEnter={() => kies(k.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(k.id); } }} />)}
  </g>;
}
function Huis3D({ plan, taal, actief, kies }) {
  const rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [r, setR] = React.useState(rustig ? 1 : 0), ref = React.useRef(null);
  React.useEffect(() => { if (rustig || !ref.current) return;
    let raf, t0;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect();
      const ga = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1500); setR(1 - Math.pow(1 - p, 3)); if (p < 1) raf = requestAnimationFrame(ga); };
      raf = requestAnimationFrame(ga); }, { threshold: .35 });
    io.observe(ref.current); return () => { io.disconnect(); cancelAnimationFrame(raf); }; }, []);
  const n = plan.lagen.length, gat = 7.4;
  // Tekenvlak om alle verdiepingen heen; de bovenste verdieping zweeft boven de onderste.
  let x0 = 0, x1 = 0, y1 = 0; const y0 = -MUUR - .2 - gat * (n - 1);
  plan.lagen.forEach((L, i) => L.kamers.concat(L.buiten || []).forEach(k => { x0 = Math.min(x0, pt(k.x, k.y + k.d)[0]); x1 = Math.max(x1, pt(k.x + k.w, k.y)[0]); y1 = Math.max(y1, pt(k.x + k.w, k.y + k.d)[1] - gat * i); }));
  return <svg ref={ref} viewBox={[x0 - .5, y0, x1 - x0 + 1, y1 - y0 + .9].map(v => v.toFixed(2)).join(' ')} style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '86vh', overflow: 'visible' }}>
    {plan.lagen.map((L, i) => <g key={i} transform={'translate(0 ' + (-gat * i * r).toFixed(3) + ')'} style={{ opacity: i ? Math.min(1, r * 1.6) : 1 }}><Laag boven={i > 0} L={L} r={r} plan={plan} actief={actief} kies={kies} taal={taal} /></g>)}
  </svg>;
}
window.VHHuis3D = Huis3D;
})();
