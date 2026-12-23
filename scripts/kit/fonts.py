"""Haalt de letters van de templates bij Google Fonts op en zet ze in apps/site/voorbeeld/template/fonts/
(alleen latin en latin-ext). De browser laadt daarvan alleen de letters die op de pagina voorkomen.
Gebruik: python3 scripts/kit/fonts.py"""
import os, re, urllib.request
FAM = 'Overpass:wght@400;500;600;700;800&family=Zilla+Slab:wght@500;600;700&family=Work+Sans:wght@400;500;600&family=Archivo:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;500&family=Alegreya+Sans:wght@400;500;700&family=Young+Serif&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Hanken+Grotesk:wght@400;500;600&family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&family=Shrikhand&family=Karla:wght@400;500;700'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}
haal = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA)).read()
wortel = os.path.join(os.path.dirname(__file__), '..', '..', 'apps', 'site', 'voorbeeld', 'template')
css = haal('https://fonts.googleapis.com/css2?family=' + FAM + '&display=swap').decode()
os.makedirs(wortel + '/fonts', exist_ok=True)
uit, gehad = ['/* Letters van de zeven templates, zelf gehost. Gemaakt door scripts/kit/fonts.py; niet met de hand aanpassen. */'], {}
for set_, blok in re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face \{.*?\})', css, re.S):
    if set_ not in ('latin', 'latin-ext'): continue
    url = re.search(r'url\((.*?)\)', blok)[1]
    if url not in gehad:
        fam = re.search(r"font-family: '(.*?)'", blok)[1].lower().replace(' ', '-')
        st = 'i' if 'italic' in blok else ''
        naam = f"{fam}{'-' + st if st else ''}-{re.search(r'font-weight: ([0-9]+)', blok)[1]}-{set_}.woff2"
        open(f'{wortel}/fonts/{naam}', 'wb').write(haal(url)); gehad[url] = naam
    uit.append(re.sub(r'\s+', ' ', blok.replace(url, '../fonts/' + gehad[url])))
open(wortel + '/tokens/fonts.css', 'w').write('\n'.join(uit) + '\n')
print(len(gehad), 'letterbestanden')
