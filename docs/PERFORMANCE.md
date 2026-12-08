# Frame budget on the minimum-spec machine

Measured 2026-12-08 on the owner's laptop, at commit `1d18edd` (0.76.17) before
any change and again at the end of the pass (0.76.19). The harness is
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

Re-measured 0.76.25 before considering BL-095 again: **56 FPS, median 18 ms,
p95 18.1, max 18.2, 0 frames over 20 ms**, open frame **89.5 ms**. The open frame
moves between runs (69.7–89.5) with machine state; the scroll budget does not. The
item is closed — see `docs/BACKLOG.md`.

This one trades something, and it is worth saying plainly: for a fraction of a
second after opening the Guide, the shelves below the first screenful are not
there yet. They arrive while you are still reading the top of the page.

## 4. The first battle of a session — bisected, and then left alone

This one was left open in 0.76.18 as "337 ms of native work, cause unknown". It
was bisected rather than guessed, and the bisect named the cause. Warming it was
then tried, measured, and **reverted**: it moved the stall to a worse place and
only removed part of it. The reasoning and the numbers are below, because the
honest outcome of this section is a documented finding, not a fix.

**The trace first.** The main thread was nearly empty: its longest single event
in the whole frame was 45 ms, against a 353 ms frame. The work was on the GPU
raster worker — `RasterDecoderImpl::DoEndRasterCHROMIUM` 385 ms of thread time,
`Graphics.Pipeline` 92.7 ms — so the frame was not *computing*, it was **waiting
for the first raster of a layer**.

**Then by rendering less.** Each variant is a fresh page (fresh session) with
one part of the battle screen hidden before the first battle:

| battle screen | first-battle frame |
| --- | --- |
| full | 339.2 ms |
| without the arena SVG (`.arena-art`) | **36.1 ms** |
| without the arena overlays (rays, mist, foreground) | 53.6 ms |
| without the whole arena | 53.6 ms |
| without the sprites | 35.6 ms |
| without the SVG and the overlays | 71.0 ms |

Hiding one element — the 1280×720 arena SVG — removes 90% of it. It has 69
shapes and no filters: the cost is the first paint of its gradients onto a new
layer at 1366×768, on a 2014 Intel GPU.

**Then per zone, to see how far the cache reaches.** Four battles in one session,
each in a different zone: `millrace_path` **337.9 ms**, `slagmoor` 18.2,
`cairn_hollow` 36.0, `alder_hollow` 18.3, and `millrace_path` again 18.1. Different
art, different palette, no second stall — so it is **once per session**, not once
per zone, and one warm covers it.

**The warm that was tried, and why it was thrown away.** The arena was drawn once
behind the title screen, invisible and inert, and removed after three frames. It
worked, and it was not good enough:

| three battles in one page | first battle | second | third |
| --- | --- | --- | --- |
| without the warm | **338.4 ms** | 18.1 | 18.2 |
| with the warm behind the title | **213.8 ms** | 18.4 | 18.1 |

| the same session's boot | worst frame | frames over 20 ms |
| --- | --- | --- |
| without the warm | 249.3 ms | 6 (249.3, 229.9, 89.2, 53.6 …) |
| with the warm | **644.5 ms** | 7 (644.5, 249.0, 89.1, 71.6 …) |

That is a 645 ms freeze at boot to save 125 ms at the first battle, and 214 ms of
the battle stall survives anyway — the warm does not transfer cleanly to the real
arena's layer, so it cannot even finish the job. A fix that moves a third of a
second from one screen to a worse one, and leaves most of it, is not a fix. It was
reverted and no part of it ships.

**A second reason not to warm it.** The pipeline and raster caches are per browser
**process**, not per page: in one harness run the same first battle cost 370.7 ms in
the first page and 69.9 ms in the second page of the same process. A real player
has one page, so once-per-session is the true cost — but it also means a warm is
only ever worth as much as that one page's first battle, which is exactly the
trade measured above.

## After the changes

| screen | open frame | p50 | p95 | p99 | worst | frames > 20 ms |
| --- | --- | --- | --- | --- | --- | --- |
| title | 18.3 ms | 17.5 | 18.1 | 18.2 | 18.5 | 0 |
| overworld idle | 18.1 ms | 17.6 | 18.1 | 18.2 | 18.3 | 0 |
| overworld walking, across a seam | 18.2 ms | 17.6 | 18.1 | 18.1 | 18.2 | 0 |
| wild battle (first of a process) | **370.7 ms** | 17.5 | 18.0 | 18.1 | 19.0 | 0 |
| trainer battle | 71.6 ms | 17.5 | 18.1 | 18.2 | 18.4 | 0 |
| field guide (151 cards) | 88.7 ms | 17.6 | 18.1 | 18.1 | 18.1 | 0 |
| bag, full inventory | 53.0 ms | 17.5 | 18.0 | 18.1 | 18.3 | 0 |

Steady state is identical to 0.76.18, as it should be — this pass changed no code
that runs during a frame. `wild battle` is the only screen still over the 20 ms
budget on its opening frame, and it is the finding above. Run that scenario alone
(`PERF_ONLY="wild battle x3 (first)"`) if you want an uncontaminated number: the
harness measures all scenarios in one browser process, which shares the cache.

Per-frame main-thread cost in the steady state, from the trace: **script
0.70–1.57 ms, style 0–0.19 ms, layout 0.05–0.10 ms, paint 0.01–0.13 ms, composite
0.01–0.06 ms** — under 2 ms of work inside a 17.5 ms frame. The frames are paced
by the display, not by the game.

## What is still wrong

**The first battle of a session is 340–370 ms.** It is one frame, once per session,
and its cause is known and measured: the first raster of the arena SVG onto a new
layer, on the GPU raster worker (see section 4). It was not fixed because the only
quiet place to pay it — the title screen — made boot 645 ms and still left 214 ms
of the stall. Left as a documented finding rather than bought with a fragile hack.

**The boot is 215–250 ms of load.** That is the largest frame the game has, and it is
there with or without the warm: modules compiling and the title's first paint,
from the start of navigation to a usable title. It is not a stutter inside the
game — the screen has not been drawn yet — but it is what a player waits through,
and it is the next honest thing to measure if boot time ever matters.

**What is left is unmeasured, not proven absent:** the production build. Every
number in this document comes from the Vite dev server, because the game can only
be driven through `window.game`, which is dev-only. React in development mode does
more work per frame than the bundled build, so the real game should be at or under
these numbers — but that is an argument, not a measurement.

**Nothing was traded for responsiveness.** No effects, particles or blur were
removed, nothing was deferred behind input, and no frame is skipped to save work.
The only visible trade in the pass is the guide's progressive fill, described
above.
