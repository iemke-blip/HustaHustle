// Bouwt kit.bundle.js uit de .jsx-bestanden van de template, met dezelfde Babel-instellingen
// als de browser eerst gebruikte (presets env + react, losse scripts in de globale scope).
// Gebruik: node scripts/kit/compile.js <kitmap> <naam1> <naam2> ...
const fs = require('fs'), path = require('path');
const Babel = require('@babel/standalone');
const [dir, ...names] = process.argv.slice(2);
const parts = names.map((n) => {
  const src = fs.readFileSync(path.join(dir, n + '.jsx'), 'utf8');
  const out = Babel.transform(src, { presets: ['env', 'react'], sourceType: 'script', compact: false, comments: false, filename: n + '.jsx' }).code;
  return `/* ${n}.jsx */\n${out}`;
});
fs.writeFileSync(path.join(dir, 'kit.bundle.js'), parts.join('\n;\n'));
console.log('kit.bundle.js', parts.length, 'bestanden');
