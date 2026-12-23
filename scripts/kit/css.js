// Voegt styles.css en alles wat hij importeert samen tot één bestand: de browser hoeft dan niet op een keten te wachten.
// Gebruik: node scripts/kit/css.js <templatemap>
const fs = require('fs'), path = require('path');
const map = process.argv[2], f = path.join(map, 'styles.css');
const uit = fs.readFileSync(f, 'utf8').replace(/@import url\('([^']+)'\);/g, (_, p) =>
  fs.readFileSync(path.join(map, p), 'utf8').replace(/url\(\.\.\//g, 'url('));
fs.writeFileSync(f, uit.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n/g, '\n'));
console.log('styles.css', Math.round(uit.length / 1024) + ' kB');
