// Zet de veelgestelde vragen van de landingspagina als FAQPage-schema in de pagina,
// zodat het schema altijd gelijk loopt met de vragen op de pagina zelf.
// Gebruik: node scripts/seo.js <html-bestand> [...]
const fs = require('fs')
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
for (const file of process.argv.slice(2)) {
  let html = fs.readFileSync(file, 'utf8')
  if (!html.includes('<!--faq-jsonld-->')) continue
  const items = [...html.matchAll(/<details class="q"><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(m => ({ '@type': 'Question', name: strip(m[1]), acceptedAnswer: { '@type': 'Answer', text: strip(m[2]) } }))
  const ld = items.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items }).replace(/</g, '\\u003c')}</script>` : ''
  fs.writeFileSync(file, html.replace('<!--faq-jsonld-->', ld))
  console.log(`${file}: ${items.length} vragen als FAQ-schema`)
}
