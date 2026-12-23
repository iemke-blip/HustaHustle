"""Maakt kleine webp-versies van de foto's van de voorbeeldhuizen (img/k/<naam>-480/960/1200/1600.webp).
Gebruik: python3 scripts/kit/fotos.py   (nodig: Pillow)"""
import glob, os
from PIL import Image, ImageOps
V = os.path.join(os.path.dirname(__file__), '..', '..', 'apps', 'site', 'voorbeeld')
for h in ('almenruh', 'fjellro', 'ginestre', 'amandiers', 'bura', 'duna', 'raster'):
    os.makedirs(f'{V}/{h}/img/k', exist_ok=True)
    for f in glob.glob(f'{V}/{h}/img/*.jpg'):
        n = os.path.basename(f)[:-4]; im = ImageOps.exif_transpose(Image.open(f)); icc = im.info.get('icc_profile'); im = im.convert('RGB')
        for b in (480, 960, 1600 if n == 'hero' else 1200):
            w = min(b, im.width); im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{V}/{h}/img/k/{n}-{b}.webp', quality=72, method=4, icc_profile=icc)
