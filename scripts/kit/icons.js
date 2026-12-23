// Zet alle iconen die de templates kunnen tonen in één bestand (template/icons.js), zodat de browser er geen
// tientallen los hoeft op te halen. Een naam die hier niet in zit, haalt ds_bundle.js alsnog los op.
// Gebruik: npm i --prefix /tmp/lucide lucide-static@0.469.0 && node scripts/kit/icons.js /tmp/lucide/node_modules/lucide-static/icons
const fs = require('fs'), path = require('path');
const bron = process.argv[2], wortel = path.join(__dirname, '..', '..');
const er = new Set(fs.readdirSync(bron).map(f => f.replace('.svg', '')));
let tekst = '';
const lees = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => {
  const p = path.join(d, f.name);
  if (f.isDirectory()) { if (!/node_modules|dist|vendor/.test(f.name)) lees(p); }
  else if (/\.(jsx?|ts)$/.test(f.name) && !/bundle|babel|icons\.js/.test(f.name) || f.name === 'ds_bundle.js') tekst += fs.readFileSync(p, 'utf8');
});
['apps/site/voorbeeld', 'apps/voorbeeld', 'apps/beheer/src', 'supabase/functions'].forEach(d => lees(path.join(wortel, d)));
const namen = [...new Set([...tekst.matchAll(/["'`]([a-z][a-z0-9-]{0,30})["'`]/g)].map(x => x[1]).filter(n => er.has(n)))].sort();
const uit = {};
namen.forEach(n => { uit[n] = fs.readFileSync(path.join(bron, n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s+/g, ' ').replace(/ \/>/g, '/>').replace(/> </g, '><').trim(); });
fs.writeFileSync(path.join(wortel, 'apps/site/voorbeeld/template/icons.js'), '/* Lucide 0.469.0, ISC-licentie, https://lucide.dev. Gemaakt door scripts/kit/icons.js. */\nwindow.VH_ICONS = ' + JSON.stringify(uit) + ';\n');
console.log(namen.length, 'iconen');
