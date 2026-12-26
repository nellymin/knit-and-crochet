"""Puts the pattern, scripts, font and pictures together into one page that also works offline: ../index.html"""
import base64, io, json, os, re
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))
PICTURES = {k: k for k in ('caston', 'bindoff', 'make1', 'thumb', 'marker', 'join', 'split', 'neckrib', 'neck', 'rib', 'magic', 'balls')}
PICTURES['magicneck'] = 'magic_neck'
read = lambda f: open(f, encoding='utf-8').read()
script = lambda f: re.sub(r"\nif \(typeof module.*", '', read(f))  # the exports are only for test.js

images = {}
for key, name in PICTURES.items():
    im = Image.open(f'pictures/{name}.png').convert('RGB')
    if key in ('balls', 'marker'):  # the page has its own titles
        im = im.crop((0, 74 * im.width // 800, im.width, im.height))
    im.thumbnail((800, 3000))
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=84, method=6)
    images[key] = 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode()

page = read('page.html')
for name, text in (('FONT', base64.b64encode(open('rubik-s.woff2', 'rb').read()).decode()), ('HELP', read('help.html')), ('IMG', json.dumps(images)),
                   ('STEPS', script('steps.js')), ('SWEATER', script('sweater.js')), ('CHART', script('chart.js')), ('APP', read('app.js'))):
    page = page.replace(f'%%{name}%%', text)
open('../index.html', 'w', encoding='utf-8').write(page)
print(len(page), 'characters')
