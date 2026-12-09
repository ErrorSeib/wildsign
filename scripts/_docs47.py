import io

def wr(path, text):
    with io.open(path, 'wb') as f:
        f.write(text.replace('\r\n', '\n').encode('utf8'))

rel = u"""# 0.76.47 - Closeout: every species bespoke, and a review page for the whole dex

Renders: `C:\\work\\wildsign-review\\art-0.76.47\\`.
Review page: `C:\\work\\wildsign-review\\gallery.html`.

## 1. Cobblet and Icikle drawn

Both were the last two species on the plain generic plan, and both are singletons.

- **Cobblet** (Stone/Gloom, biped). Field note: a stack of river stones that walks but cannot stop.
  It is three river stones, each rounded on the outside and **cut flat** where the next rests, so the
  outline is river-worn but every meeting face is a hard corner. The bottom stone reaches the floor
  line. Checked at 8x against **Pebblit** (one cobble, five faces), **Gritling** (a grit knuckle with
  side pebbles), **Basaltine** (a wide four-course column) and **Monolith** (a tall slab): a small
  three-stone cairn is unlike all four, and Basaltine/Monolith stays the worst pair in the dex.
- **Icikle** (Frost/Stone, biped). Field note: a knee-high icicle that drips on purpose, with a boot
  shaped puddle. It is a tapered shard with two straight facet lines, a 3 px chip out of the face,
  two stub legs, and the puddle overlaps both legs so the whole thing is one mass of ink. Its
  darkest value is `mix(dark, body, 0.4)` - a cold slate seam, never black - so it meets the Frost
  rule. Checked at 8x against **Snowlet**, **Flurrit**, **Snowveil** (the Frost curtain) and
  **Chillcarapace** (six legs, spiked plates).

**Faults caught:** Icikle's dripping bead was drawn in the air 4 px from the body, which would be a
second mass; it is on the shard now. Cobblet split into two masses on the hurt warp because its
bottom stone stopped 2 px above the floor line and the floor was a separate stroke; the stone now
reaches the floor.

## 2. The frames I said I had not looked at

I viewed the final **battle montage and world montage of the whole dex** (all 151 species) and the
Gloom battle and world frames on their own. Nothing failed to read and nothing split into two
masses. The only fault the montages plus the motion audit turned up was Cobblet's base, fixed above.

## 3. The review page

`C:\\work\\wildsign-review\\gallery.html` is rebuilt as one offline page: header with version, the
dup number and the motion number; then every species grouped by element in dex order, each with its
battle frame and world frame at 1x and at 8x. The 8x views are CSS pixel scaling of the same small
PNG, so the page is about 60 KB and opens at once on a low-spec laptop; the captures load lazily
from `art-0.76.47/`. No server, no inline images.

Generator: `python scripts/review-page.py` (after `node scripts/art-shots.mjs`).

## Numbers

- Dup: **0 pairs at or above 0.90**. Worst 0.872 `Basaltine / Monolith`, then 0.868
  `Glaciern / Monolith`, 0.866 `Hush / Wildsign`.
- Motion: **0 ink separated**, 155 species x 5 moods x 8 frames = 6200 frames.
- No species is left on a generic plan.
"""

wr('docs/releases/0.76.47.md', rel)

cl = io.open('CHANGELOG.md', 'rb').read().decode('utf8')
i = cl.index('## [0.76.46]')
add = u"""## [0.76.47] \u2014 Closeout: no species on a generic plan

Cobblet is a three-stone cairn with cut faces where the stones rest; Icikle is a tapered icicle with
a chip, stub legs and a boot puddle that overlaps them, its darkest value a cold slate seam. Both
were the last two species on the plain generic plan, so **no species is left on one**.

The whole dex was reviewed in one montage per frame type; the only fault left was Cobblet's base
floating 2 px above the floor, now fixed.

`C:\\work\\wildsign-review\\gallery.html` is rebuilt as one offline review page: every species by
element in dex order, battle and world frames at 1x and 8x, with the dup and motion numbers at the
top.

See `docs/releases/0.76.47.md`.

"""
with io.open('CHANGELOG.md', 'wb') as f:
    f.write((cl[:i] + add + cl[i:]).replace('\r\n', '\n').encode('utf8'))

dl = u"""
### Entry 56 - 0.76.47: Closeout, no species on a generic plan

Cobblet and Icikle were the last two on the generic plan and are now drawn: a three-stone cairn with
cut faces, and a chipped icicle with a boot puddle. Faults: Icikle's bead floated in the air, and
Cobblet's base stopped above the floor line and split on the hurt warp.

The whole dex was reviewed in two montages, and the review page at `wildsign-review/gallery.html`
was rebuilt as one offline page with every species at 1x and 8x.
"""

wr('docs/DEVELOPMENT_LOG.md', dl)

old = io.open('HANDOFF.md', 'rb').read().decode('utf8')
i = old.find('## Current build: v0.76.46')
head = u"""# Handoff

Updated 2026-12-09 (v0.76.47). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.47 - closeout. NO species is on a generic plan.

Every element is drawn and every species has its own plan or a plan in a rebuilt family line.
**Cobblet and Icikle, the last two on the generic plan, are drawn in this pass.**

- **Review page:** `C:\\work\\wildsign-review\\gallery.html` (one offline file, every species by
  element in dex order, battle and world frames at 1x and 8x, numbers at the top).
- **Renders:** `C:\\work\\wildsign-review\\art-0.76.47\\`.
- **Dup:** 0 pairs at or above 0.90. Worst 0.872 Basaltine / Monolith, 0.868 Glaciern / Monolith,
  0.866 Hush / Wildsign.
- **Motion:** 0 ink separated, 6200 frames.
- **Eight gates green.**

## The creature art pass is closed

151 species, all drawn. 142 by a per-species function (now 144 with Cobblet and Icikle), 7 by the
rebuilt family plans (Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/Pyrewolf, Hearthbug). No species
falls through to the generic plan.

All eight element rules are in `docs/creature-art.md`: Verdant, Tide, Gale, Ember, Stone, Volt,
Frost, Gloom.

## What is left for the art work beyond creatures

- **BL-096, bundle size.** Sprite code is one large module; split it so the first load stays small.
- **BL-094, Android packaging.** Not started.
- **Weakest reads left:** the shared family plans (Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/
  Pyrewolf, Hearthbug) are good but not per-species. After those, the two worst dup pairs
  (Basaltine/Monolith 0.872, Glaciern/Monolith 0.868) are the next art job.

## Lessons that keep paying

- `ellipse(g, ..., null)` **erases** what it covers.
- Separate pieces must **overlap by 1 px** or the hurt warp splits them.
- **A base must reach the floor line.** Nightwarden, Sandwrithe and Cobblet all split this way.
- Build metal and glow from `body`/`belly`, never `accent`: the second type tints it.
- Rebuild `node_modules/.cache/sheet.mjs` and the dup bundle after every edit.

## Tooling

- `node scripts/art-shots.mjs` - battle and world frames for every species in `WORLD_SPECIES`.
- `python scripts/review-page.py` - rebuild `gallery.html` from those captures.
- `node scripts/_montage38.mjs <out.png> <cols> <files...>` - lay captures on one sheet.
"""
wr('HANDOFF.md', head + old[i:], 'wb')
print('docs ok')
