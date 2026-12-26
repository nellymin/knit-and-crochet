"""Puts the pattern, scripts, font and pictures together into one page that also works offline: ../index.html"""
import base64, io, json, os, re
from PIL import Image, ImageDraw

os.chdir(os.path.dirname(os.path.abspath(__file__)))
PICTURES = {k: k for k in ('caston', 'bindoff', 'make1', 'thumb', 'marker', 'join', 'split', 'neckrib', 'neck', 'rib', 'magic', 'balls', 'measure', 'gap')}
PICTURES.update(magicneck='magic_neck', yarn='yarn_photo', swatch='swatch_photo')  # the last two are photos
read = lambda f: open(f, encoding='utf-8').read()
script = lambda f: re.sub(r"\nif \(typeof module.*", '', read(f))  # the exports are only for test.js

BLANK = {'split': [(0, 15, 165, 106), (635, 15, 800, 106), (0, 359, 800, 500)], 'magic': [(0, 30, 800, 100), (100, 506, 700, 582)], 'magicneck': [(0, 30, 800, 100), (100, 506, 700, 582)],
         'neck': [(255, 210, 545, 295)], 'neckrib': [(280, 290, 520, 378)], 'join': [(0, 1084, 800, 1122)], 'balls': [(60, 252, 345, 326)]}
CROP = {'balls': (74, 0), 'marker': (74, 0), 'neck': (0, 485), 'neckrib': (90, 628)}
images, sizes = {}, {}
for key, name in PICTURES.items():
    im = Image.open(f'pictures/{name}.' + ('jpg' if name.endswith('_photo') else 'png')).convert('RGB')
    im = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
    for box in BLANK.get(key, []):  # the page writes its own words and numbers there, for every size
        ImageDraw.Draw(im).rectangle(box, fill='white')
    if key in CROP:
        im = im.crop((0, CROP[key][0], 800, CROP[key][1] or im.height))
    sizes[key] = im.height
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=70 if name.endswith('_photo') else 84, method=6)
    images[key] = 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode()

page = read('page.html')
for name, text in (('FONT', base64.b64encode(open('rubik-s.woff2', 'rb').read()).decode()), ('HELP', read('help.html')), ('IMG', json.dumps(images)), ('TALL', json.dumps(sizes)), ('SIZE', script('size.js')),
                   ('STEPS', script('steps.js')), ('SWEATER', script('sweater.js')), ('CHART', script('chart.js')), ('APP', read('app.js'))):
    page = page.replace(f'%%{name}%%', text)
open('../index.html', 'w', encoding='utf-8').write(page)
print(len(page), 'characters')
