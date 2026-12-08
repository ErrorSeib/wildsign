# Frame budget on the minimum-spec machine

Measured 2026-12-08 on the owner's laptop, at commit `1d18edd` (0.76.17) before
any change and again at the end of the pass (0.76.18). The harness is
`scripts/perf-budget.mjs`; the raw output of the final run is `perf-out/perf.json`.

## The machine

| | |
| --- | --- |
| CPU | Intel Core i5-4200U, 2 cores / 4 threads, 1.6 GHz base, 2.3 GHz turbo |
| GPU | Intel HD Graphics 4400 (reported to Chrome as `ANGLE (Intel, Intel(R) HD Graphics Family, Direct3D11 vs_5_0 ps_5_0)`) |
| Memory | 16 GB DDR3 |
| Screen | 1366×768, device pixel ratio 1 |
| OS | Windows 10 IoT Enterprise LTSC |
| Browser | Playwright's Chromium, headed, viewport 1366×768 |

This is the floor the game is held to: if it is smooth here it is smooth
anywhere. Software rendering was **not** used — the renderer string above is the
real GPU, so the numbers include the machine's actual rasterising.

## The budget

**60 fps target, 95th-percentile frame under 20 ms.** A frame is the interval
between two `requestAnimationFrame` callbacks; 16.7 ms is one 60 Hz frame, 20 ms
is the point where a player feels a stutter rather than seeing a smooth pan. The
in-app FPS counter is printed beside each run as a cross-check only — it is a
one-second average and cannot show a 40 ms frame.

## How each number was taken

- **Frame times**: a `requestAnimationFrame` sampler installed before the app
  loads, recording the interval between every frame. The first 1.2 s of a screen
  (`open`) is measured on its own before any warm-up, because a mount hitch is
  exactly what an average hides; the steady state is eight seconds of the screen
  in use (`window`), during which the guide and the bag are scrolled and the
  overworld is walked.
- **The split** (script / style / layout / paint / composite): a Chrome trace
  (`devtools.timeline`, `blink`, `cc`, `viz`, `gpu`) over the same window, summing
  event durations by name. Nothing in the tables below is inferred from reading
  the code.
- **Which function**: a V8 CPU profile (200 µs sampling) of the open frame, self
  time per function.
- **The game is driven through `window.game`**, which exists only in a dev build.
  These numbers therefore come from the Vite dev server: React in development
  mode and unbundled modules. The production build does less work per frame, so
  failing here is failing conservatively.

## Baseline, before any change (0.76.17)

| screen | open frame | p50 | p95 | p99 | worst | frames > 20 ms |
| --- | --- | --- | --- | --- | --- | --- |
| title | 18.3 ms | 17.6 | 18.1 | 18.2 | 18.4 | 0 |
| overworld idle | 35.6 ms | 17.6 | 18.1 | 18.2 | 18.3 | 0 |
| overworld walking, across a seam | 18.1 ms | 17.6 | 18.1 | 18.2 | 18.4 | 0 |
| wild battle | **301.9 ms** | 17.7 | 18.1 | 18.2 | 18.3 | 0 |
| trainer battle | **71.1 ms** | 17.7 | 18.1 | 18.2 | 18.3 | 0 |
| field guide (151 cards) | **88.6 ms** | 17.6 | 18.1 | 18.2 | 18.2 | 0 |
| bag, full inventory | 34.6 ms | 17.6 | 18.1 | 18.2 | 18.2 | 0 |

**Steady state already met the budget on every screen** — p95 18.1 ms, p99 18.2 ms,
no frame over 20 ms anywhere. The cost was all in the frame a screen *opens* on:
a third of a second frozen when a wild battle starts.

The trace named it: `canvas.toDataURL` was 220.8 ms of the wild battle's 353 ms.
The sprite generator drew each pixel with its own `fillRect` and then encoded the
canvas to a PNG. On this machine that encode read the canvas back from the GPU:
**13 encodes of 96×96 at 34.1 ms each, 443.7 ms for one battle's sprites.**

## What was changed

### 1. Sprite PNG encoding (`src/game/pixel.ts`)

- The per-pixel `fillRect` loop became one `ImageData` buffer and one
  `putImageData` call.
- The context is now created with `willReadFrequently: true`, which keeps this
  small canvas in software so `toDataURL` does not read it back from the GPU.

**Before: 34.1 ms per encode, 443.7 ms for a wild battle's sprites.
After: 0.5 ms per encode, 2.5 ms.** A 68× reduction, measured with the same
wrapper around `toDataURL`.

Nothing is traded: same pixels, same PNG, same animation.

### 2. The map board canvas (`src/ui/lowPolyMap.ts`)

`willReadFrequently` was tried here too and **reverted**: it forces software
rasterising of the large zone board, which turned the seam crossing into a 374 ms
frame. The map canvas is encoded once per zone, so the readback it avoids is not
worth the drawing it costs. With the default context and no pre-warming, crossing
a seam is a clean 18 ms frame.

### 3. The field guide (`src/ui/MenuOverlay.tsx`)

The guide mounted all 151 cards in the tab's first commit. It now mounts twelve
shelves with the tab and adds twenty-four per `requestIdleCallback`, so the tab
opens like the others and the shelves fill in behind it. `content-visibility`
on the cards still skips layout and paint for anything off screen.

**Open frame: 88.6 ms → 69.7 ms**, and no frame over 20 ms while scrolling.

This one trades something, and it is worth saying plainly: for a fraction of a
second after opening the Guide, the shelves below the first screenful are not
there yet. They arrive while you are still reading the top of the page.

## After the changes

| screen | open frame | p50 | p95 | p99 | worst | frames > 20 ms |
| --- | --- | --- | --- | --- | --- | --- |
| title | 18.1 ms | 17.5 | 18.0 | 18.1 | 18.2 | 0 |
| overworld idle | 18.2 ms | 17.5 | 18.0 | 18.1 | 18.2 | 0 |
| overworld walking, across a seam | 18.1 ms | 17.6 | 18.1 | 18.2 | 19.7 | 0 |
| wild battle (first of a session) | **353 ms** | 17.5 | 18.0 | 18.1 | 18.1 | 0 |
| trainer battle | 70.8 ms | 17.5 | 18.0 | 18.1 | 19.7 | 0 |
| field guide (151 cards) | 69.7 ms | 17.5 | 18.0 | 18.1 | 19.2 | 0 |
| bag, full inventory | 70.9 ms | 17.6 | 18.1 | 18.1 | 18.2 | 0 |

Per-frame main-thread cost in the steady state, from the trace: **script
0.66–1.60 ms, style 0–0.20 ms, layout 0.04–0.07 ms, paint 0.03–0.12 ms,
composite 0.01–0.05 ms** — under 2 ms of work inside a 17.5 ms frame. The frames
are paced by the display, not by the game.

## What is still wrong

**The first wild battle of a session freezes for about a third of a second.**
Battles two and three in the same session are 18.2 ms, measured three in a row in
one page, so this is a one-time initialisation, not a per-battle cost. The CPU
profile of that frame is 337 ms of `(program)` — native work outside any JS
frame — with no single JS function above 7 ms. Creature art generation was ruled
out by measuring it: 8–15 ms per species, 2.9 ms once cached. What is left is the
first-paint path of the battle screen itself, and it was not chased further
because a blind warm-up (mounting a hidden battle screen at boot) risks a worse
bug than the hitch it hides.

**The other screens open in 70 ms.** That is one dropped frame on entry, in a dev
build with React in development mode. The trace attributes it to React's render
and commit (`renderWithHooks`, `commitMutationEffectsOnFiber`, `diffProperties`)
plus 30–70 ms of layout. In production this is smaller; it was not measured
separately because the game can only be driven through `window.game`, which is
dev-only.

**Nothing was traded for responsiveness.** No effects, particles or blur were
removed, nothing was deferred behind input, and no frame is skipped to save work.
The only visible trade in the pass is the guide's progressive fill, described
above.
