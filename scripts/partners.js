// Maakt per partner (makelaar, adviseur) een welkomstpagina en een printbare kaart met QR-code.
// Bron: apps/site/partner/partners.json. Uitvoer: <out>/partner/<code>/index.html en kaart.html.
// Een partner pas toevoegen nadat die akkoord heeft gegeven om met naam (en logo) op de pagina te staan.
const fs = require('fs');
const path = require('path');

const out = process.argv[2] || 'dist/site';
const src = path.join(__dirname, '..', 'apps', 'site', 'partner');
const partners = JSON.parse(fs.readFileSync(path.join(src, 'partners.json'), 'utf8'));
const tpl = fs.readFileSync(path.join(src, 'template.html'), 'utf8');
const kaart = fs.readFileSync(path.join(src, 'kaart.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const FOTO = { Spanje: 'duna', Portugal: 'duna', Frankrijk: 'amandiers', 'Italië': 'ginestre', Oostenrijk: 'almenruh', Kroatië: 'bura', Noorwegen: 'fjellro', Zwitserland: 'almenruh', Griekenland: 'bura' };
const FOTOS = new Set(Object.values(FOTO));

for (const p of partners) {
  if (!/^[a-z0-9-]{2,40}$/.test(p.code)) throw new Error('Ongeldige partnercode: ' + p.code);
  const merk = p.logo
    ? `<img src="${esc(p.logo)}" alt="${esc(p.naam)}">`
    : `<span class="partner-name">${esc(p.naam)}</span>`;
  const foto = FOTOS.has(p.foto) ? p.foto : (FOTO[p.land] || 'duna');
  const fill = (t) => t
    .replace(/{{FOTO}}/g, foto)
    .replace(/{{PARTNER_MERK}}/g, merk)
    .replace(/{{NAAM}}/g, esc(p.naam))
    .replace(/{{LAND}}/g, esc(p.land || 'het buitenland'))
    .replace(/{{CODE}}/g, esc(p.code))
    .replace(/{{CODE_JSON}}/g, JSON.stringify(p.code))
    .replace(/{{LAND_JSON}}/g, JSON.stringify(p.land || null))
    .replace(/{{URL}}/g, `https://huusta.com/partner/${p.code}/`);
  const dir = path.join(out, 'partner', p.code);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), fill(tpl));
  fs.writeFileSync(path.join(dir, 'kaart.html'), fill(kaart));
}
for (const f of ['template.html', 'kaart.html', 'partners.json']) fs.rmSync(path.join(out, 'partner', f), { force: true });
console.log(`partners: ${partners.length} pagina('s) gemaakt`);
