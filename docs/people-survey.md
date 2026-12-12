# People and world props — survey (0.76.188)

Read-only pass. No people sprite and no prop was redrawn. Every number here comes from loading
`ZONES` + `HUB_ROOMS` in Node and listing every object of kind `npc`, and every `decor` entry.

## Where people are drawn

| Part | File | What it holds |
| --- | --- | --- |
| The drawing | `src/game/creatureArt.ts`, section `people`, from `export const PERSON_W = 16` | `personSheet(look)` builds a 3 by 3 sheet; `personCell(look, dir, frame)` draws one 16 by 32 cell |
| The people palette | same file: `PERSON_INK = '#1a1a2e'`, `PERSON_LIGHT = '#ffe3bd'`, `PERSON_SHADOW = '#2e3a5c'` | one navy outline, one warm light, one cool shadow |
| The looks | `src/game/looks.ts` | `LOOKS` (10 entries), `SKIN_TONES` (6), `NPC_HATS` (5), `npcSkin(id)`, `npcHat(id)` |
| The renderer | `src/ui/sprites.tsx`, `PersonSprite` | builds a data-URL sheet and walks it with `background-position` |
| The player | `src/ui/CharacterCreator.tsx` picks one of the 10 `LOOKS` | the player is a `PersonSprite` like any NPC |
| NPC placement | `src/game/interiors.ts` (`buildRoom` makes one `kind: 'npc'` object per room) and `src/game/zones.ts` (town and outdoor zones) | each object holds `name`, `x`, `y`, `dir`, `color`, `hair` |

## Sprite size

- One person: **16 by 32 pixels** per cell.
- One sheet: **48 by 96 pixels** — three directions (`down`, `up`, `side`) by three walk frames.
- Drawn on screen at `size` CSS pixels wide, twice as tall: the default is **64 by 128**. The side row is
  drawn facing right and mirrored for left.

## How many distinct people sprites

- **10 player looks** in `LOOKS`, each a full 3 by 3 sheet.
- **47 placed NPCs**, each drawn from `npcSkin` and `npcHat` by a hash of its id, on top of `shirt` and
  `hair`. Skin comes from 6 tones; one NPC in four gets a hat, from 5 hat colours.
- The sheet in this review has **57 rows**: the 10 player looks, then the 47 NPCs.

## Grid and colour cap

- People are **not** on the creature 64-unit grid, and they are not drawn at 96 by 96. They are 16 by 32
  cells on a 48 by 96 sheet.
- The 23-colour per-sprite cap and the off-palette check in `scripts/art-audit.ts` measure `SPECIES` only.
  **People and props are outside that gate.** They use their own three-step navy, cream and shadow palette.
  That is a gap: nothing measures a people sprite for colour count.

## Every NPC the game places — 47 in all

Towns (17):

| Zone | NPC | Tile |
| --- | --- | --- |
| Saltmarch | Tide-watcher | 9, 13 |
| Saltmarch | Ferrywoman Rill | 12, 13 |
| Saltmarch | Salt-child | 17, 13 |
| Coppervale | Smelter hand | 9, 13 |
| Coppervale | Assayer Marn | 12, 13 |
| Coppervale | A girl with a hammer | 17, 13 |
| Highfen | Fisher with a net | 9, 13 |
| Highfen | Herbalist Wen | 12, 13 |
| Highfen | Child on the boardwalk | 17, 13 |
| Thornhollow | Orchardist Wenna | 8, 12 |
| Thornhollow | Child in the rows | 12, 12 |
| Bellwether | Ringer Adda | 9, 12 |
| Bellwether | Pell the baker | 12, 12 |
| Bellwether | A boy with a stick | 17, 12 |
| Vesper Keep | Clerk of the gate | 9, 13 |
| Vesper Keep | Keep-child | 12, 13 |
| Vesper Keep | Gate-guard | 17, 13 |

Outdoor zones (12):

| Zone | NPC | Tile |
| --- | --- | --- |
| Millrace Path | Ferryman Bo | 3, 12 |
| Millrace Path | Road Warden | 26, 4 |
| Cairn Hollow | Pilgrim Mab | 21, 4 |
| Slagmoor Road | Holloway | 25, 4 |
| Slagmoor | Foreman Odda | 20, 6 |
| Slagmoor | Greta | 12, 15 |
| Slagmoor | Warden Holt | 24, 15 |
| Alder Hollow | Old Merrit | 4, 6 |
| Alder Hollow | Pip | 16, 10 |
| The Ashgate | Warden at the gate | 25, 10 |
| The Foundry Yard | Foundry prentice | 21, 6 |
| Quarry Office | Clerk Vell | 5, 4 |

Interiors (18), one NPC per room:

| Room | NPC | Tile |
| --- | --- | --- |
| The Lamp Room | Orin | 2, 3 |
| The Wool Loft | Sena | 3, 4 |
| The Net Loft | Gale | 3, 3 |
| The Brine House | Briny | 7, 4 |
| The Assay Office | Lode | 8, 3 |
| The Dye Works | Pigment | 2, 4 |
| The Mold Loft | Cinder | 2, 4 |
| The Fen Apothecary | Mallow | 7, 3 |
| The Reed Loft | Weir | 2, 4 |
| The Cider Cellar | Pip | 2, 5 |
| The Grafting Shed | Briar | 2, 5 |
| The Press Room | Stem | 2, 4 |
| The Bell Ossuary | Toll | 4, 4 |
| The Bell Vault | Ossa | 3, 4 |
| The Cooperage | Tace | 3, 3 |
| The Drowned Shift | Nell | 3, 4 |
| The Hum Cellar | Ondine | 4, 4 |
| Tamsin's House | Tamsin | 5, 3 |

Two names appear twice: **Pip** is a child in Alder Hollow and an NPC in The Cider Cellar; **Sena** and
**Pip** are distinct people, so the id hash gives each its own face. Every NPC stands still; `dir` turns the
sprite, and `want` and `after` hold its two conversations.

## World props

- Drawn in `src/ui/propArt.ts`: `PROP_SIZE = 16`, so one prop is **16 by 16 pixels**, with the same navy
  outline (`#1a1a2e`) the people take and a contact shadow that is the one near-black on a tile.
- The kinds are declared in `src/game/zones.ts` as `DecorKind`: **24 in all** — 8 street props, 13 trade
  props, 3 dreamcore props.
- **21 are placed by at least one map.** Counts of placed instances: crate 22, barrel 17, lamp 12,
  planter 12, laundry 11, bench 9, stall 9, well 5, and 2 each of assay_scale, brine_kettle, cider_casks,
  dye_vat, graft_table, herb_drier, loom, mold_shelf, net_rack, ossuary_niche, press_screw, reed_bundle,
  wick_rack.
- **3 kinds no map places:** `odd_armchair`, `odd_door`, `odd_chair`. The source comment at the
  `DecorKind` declaration says the same: "Kinds only - no map places them yet".

## The sheet

`C:\work\wildsign-review\art-0.76.188\people\people-1x.png` — every people sheet at 1x, one row per look,
each row showing the three directions by three frames in reading order. The first 10 rows are the player
looks; the next 47 are the NPCs, in the order of the tables above.
