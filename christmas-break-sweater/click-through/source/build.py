"""Puts the pattern, scripts, font, drawings and photos together into one page that also works offline: ../index.html"""
import base64, io, json, os, re
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))
read = lambda f: open(f, encoding='utf-8').read()
script = lambda f: re.sub(r"\nif \(typeof module.*", '', read(f))  # the exports are only for test.js
images = {}
for key in ('yarn', 'swatch'):  # the photos; every drawing comes from pictures.js
    im, out = Image.open(f'pictures/{key}_photo.jpg').convert('RGB').resize((800, 1000), Image.LANCZOS), io.BytesIO()
    im.save(out, 'WEBP', quality=74, method=6)
    images[key] = 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode()

page = read('page.html')
for name, text in (('FONT', base64.b64encode(open('libre-franklin.woff2', 'rb').read()).decode()), ('HELP', read('help.html')), ('IMG', json.dumps(images)), ('SIZE', script('size.js')), ('STEPS', script('steps.js')),
                   ('SWEATER', script('sweater.js')), ('CHART', script('chart.js')), ('PICTURES', script('pictures.js')), ('APP', read('app.js'))):
    page = page.replace(f'%%{name}%%', text)
open('../index.html', 'w', encoding='utf-8').write(page)
print(len(page), 'characters')
