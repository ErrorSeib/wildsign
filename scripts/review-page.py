import io, os, re, struct, glob, shutil

ROOT = 'C:/work/wildsign'
REV = 'C:/work/wildsign-review'
OUT = REV + '/art-0.76.47'
VERSION = '0.76.47'

ELEMENTS = ['Verdant', 'Tide', 'Gale', 'Ember', 'Stone', 'Volt', 'Frost', 'Gloom']

def png_size(path):
    with open(path, 'rb') as f:
        head = f.read(24)
    return struct.unpack('>II', head[16:24])

src = io.open(ROOT + '/src/game/creatures.ts', encoding='utf8').read()
species = []
for m in re.finditer(r"\{ type: '(\w+)'(?:, type2: '(\w+)')?.*?names: \[(.*?)\]", src):
    t, t2, names = m.group(1), m.group(2), m.group(3)
    for n in [x.strip().strip("'") for x in names.split(',') if x.strip()]:
        species.append({'name': n, 'type': t, 'type2': t2})

# Deduplicate, keep dex order.
seen, dex = set(), []
for s in species:
    if s['name'] in seen:
        continue
    seen.add(s['name'])
    dex.append(s)

os.makedirs(OUT, exist_ok=True)

cards = {}
missing = []
for s in dex:
    slug = s['name'].lower()
    b = ROOT + '/docs/screenshots/creature-battle-%s.png' % slug
    w = ROOT + '/docs/screenshots/creature-world-%s.png' % slug
    if not (os.path.exists(b) and os.path.exists(w)):
        missing.append(s['name'])
        continue
    shutil.copyfile(b, '%s/creature-battle-%s.png' % (OUT, slug))
    shutil.copyfile(w, '%s/creature-world-%s.png' % (OUT, slug))
    cards[s['name']] = (png_size(b), png_size(w))

order = []
for e in ELEMENTS:
    group = [s for s in dex if s['type'] == e]
    if group:
        order.append((e, group))
for s in dex:
    if s['type'] not in ELEMENTS:
        pass
extra = [s for s in dex if s['type'] not in ELEMENTS]
if extra:
    order.append(('Other', extra))

html = []
html.append(u"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wildsign creature review %s</title>
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;padding:22px 24px 90px;background:#0e1013;color:#e7eaee;
  font:14px/1.45 "Segoe UI",system-ui,sans-serif}
h1{font-size:21px;font-weight:600;margin:0 0 6px}
.stats{display:flex;flex-wrap:wrap;gap:8px 26px;margin:0 0 8px;color:#9ba2ac;font-size:13px}
.stats b{color:#e7eaee;font-weight:600}
.hint{color:#6f7681;font-size:12px;margin:0 0 22px}
nav{position:sticky;top:0;z-index:2;background:#0e1013ee;padding:8px 0 10px;
  border-bottom:1px solid #23262c;margin-bottom:8px;backdrop-filter:blur(3px)}
nav a{color:#9ba2ac;text-decoration:none;font:12px/1 "Cascadia Mono",Consolas,monospace;
  margin-right:14px;letter-spacing:.04em}
nav a:hover{color:#fff}
section{margin:26px 0 0}
h2{font:600 16px/1.2 "Cascadia Mono",Consolas,monospace;margin:0 0 2px;color:#dfe4ea}
p.count{color:#7d848f;font:12px/1.4 "Cascadia Mono",Consolas,monospace;margin:0 0 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
figure{margin:0;background:#15181d;border:1px solid #23262c;border-radius:5px;padding:10px 10px 8px}
figcaption{margin:0 0 8px;font-size:13px;font-weight:600}
figcaption span{display:block;font:11.5px/1.5 "Cascadia Mono",Consolas,monospace;
  color:#7d848f;font-weight:400;margin-top:1px}
.row{display:flex;gap:8px;align-items:flex-end}
.shot{background:#0b0d10;border:1px solid #1d2026;border-radius:3px;padding:4px;text-align:center}
.shot img{display:block;image-rendering:pixelated;image-rendering:crisp-edges}
.shot em{display:block;margin-top:3px;color:#6f7681;font:10.5px/1.2 "Cascadia Mono",Consolas,monospace;
  font-style:normal}
.wide{overflow:hidden}
</style></head><body>
<h1>Wildsign creature review &mdash; v%s</h1>
""" % (VERSION, VERSION))

stats = open(REV + '/_stats.txt', encoding='utf8').read().strip().split('\n') if os.path.exists(REV + '/_stats.txt') else []
html.append('<p class="stats">')
html.append('<span><b>%d</b> species</span>' % len(dex))
for line in stats:
    parts = line.split('|')
    if len(parts) == 2:
        html.append('<span>%s <b>%s</b></span>' % (parts[0], parts[1]))
html.append('</p>\n')
html.append('<p class="hint">Battle frame and world frame at 1x, then the same two at 8x (CSS '
            'pixel scaling, so the page stays small). Grouped by element in dex order. '
            'Images load lazily.</p>\n')
html.append('<nav>')
for e, _ in order:
    html.append('<a href="#%s">%s</a>' % (e.lower(), e.upper()))
html.append('</nav>\n')

for e, group in order:
    html.append('<section id="%s"><h2>%s</h2>\n<p class="count">%d species &middot; dex order</p>\n<div class="grid">'
                % (e.lower(), e, len(group)))
    for s in group:
        name = s['name']
        if name not in cards:
            html.append('<figure><figcaption>%s<span>missing capture</span></figcaption></figure>' % name)
            continue
        (bw, bh), (ww, wh) = cards[name]
        sub = s['type'] if not s['type2'] else '%s / %s' % (s['type'], s['type2'])
        slug = name.lower()
        html.append(
            '<figure><figcaption>%s<span>%s</span></figcaption><div class="row">'
            '<div class="shot wide"><img src="art-%s/creature-battle-%s.png" alt="%s battle 1x" '
            'width="%d" height="%d" loading="lazy" decoding="async"><em>battle 1x</em></div>'
            '<div class="shot"><img src="art-%s/creature-battle-%s.png" alt="%s battle 8x" '
            'width="%d" height="%d" loading="lazy" decoding="async"><em>8x</em></div>'
            '</div>'
            '<div class="row" style="margin-top:8px">'
            '<div class="shot wide"><img src="art-%s/creature-world-%s.png" alt="%s world 1x" '
            'width="%d" height="%d" loading="lazy" decoding="async"><em>world 1x</em></div>'
            '<div class="shot"><img src="art-%s/creature-world-%s.png" alt="%s world 8x" '
            'width="%d" height="%d" loading="lazy" decoding="async"><em>8x</em></div>'
            '</div></figure>' % (
                name, sub, VERSION, slug, name, bw, bh,
                VERSION, slug, name, bw * 8, bh * 8,
                VERSION, slug, name, ww, wh,
                VERSION, slug, name, ww * 8, wh * 8,
            ))
    html.append('</div></section>\n')

html.append('<p class="hint" style="margin-top:34px">Built from the game\'s own captures in '
            '<code>docs/screenshots</code>. Re-run <code>node scripts/art-shots.mjs</code> and '
            '<code>python scripts/review-page.py</code> to refresh.</p>\n</body></html>\n')

with io.open(REV + '/gallery.html', 'wb') as f:
    f.write(''.join(html).replace('\r\n', '\n').encode('utf8'))

print('species', len(dex), 'cards', len(cards), 'missing', len(missing), missing[:6])
print('page bytes', os.path.getsize(REV + '/gallery.html'))
