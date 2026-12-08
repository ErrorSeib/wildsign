# Feel audit — measured, not vibed

Machine: the minimum-spec laptop (i5-4200U, HD 4400, 1366×768), Chromium headed,
Vite dev server, measured at 0.76.19. Method: an in-page probe records
`performance.now()` at the real `keydown` and again on the first frame the DOM
changed (a `requestAnimationFrame` poll, so the number is press-to-pixel and
includes the paint the player actually sees). Battle cadence is read from the
store's own log with a 4 ms sampler. Nothing here is a stopwatch guess.

Every number below is reproducible with the scripts described in each section.

---

## 1. Input latency

Budget: **100 ms**. Anything over that is a bug; over 150 ms the player assumes
the press was ignored.

| action | press → visible | how it was measured |
| --- | --- | --- |
| walk (ArrowRight / Down / Left) | **7.3, 10.2, 11.7 ms** | keydown → `.player`'s `data-player-x/y` changes |
| open the timing meter (digit `1`) | **20.7 ms** | keydown → `.strike-overlay` in the DOM |
| strike (Space) | **2.7 ms** | keydown → overlay removed |

**No latency bug.** Every path answers inside one to two frames. The 20.7 ms on
the meter is one extra frame for the React commit, not a queue.

One related fact, not a latency number: **the battle menu has no keyboard
cursor.** Arrow keys do nothing there; the move panel is chosen with digits
`1`–`4`, and the main panel (Fight / Act / Bag / Party / Mercy) is pointer-only.
A keyboard player can act, but cannot see where a cursor is.

## 2. Battle pacing

One exchange, from pressing Space on the meter to the panel becoming usable
again, at the default battle speed:

| | measured |
| --- | --- |
| log lines in one exchange | 7 |
| gap between lines | **610–650 ms** (the timer is `620 / battleSpeed`) |
| total, last input → next input | **5000 ms** |
| can the player shorten it in the moment? | **no** — it is a `setInterval`, not a keypress |
| the only escape | Settings → Battle speed → *Instant*, which skips the reading entirely |

The line timer is `620 / battleSpeed` (`store.ts:1666`), default `battleSpeed: 1`
(`prefs.ts:70`). The settings do offer 2× (310 ms), 3× (207 ms) and Instant, so a
player who goes looking can fix it — but at the default, **every exchange costs
five seconds of watching text appear one line at a time, and no key changes it.**

Other timers, for the record:

| thing | ms | skippable |
| --- | --- | --- |
| damage/HP pop | 820 | n/a (it runs alongside play) |
| attack lunge pose | 620 | n/a |
| struck shake | 320 | n/a |
| trainer intro card | **2800** | **no** |

Text crawl: `TEXT_SPEED_MS = [36, 18, 8, 0]` per **two** characters, so the
default is 9 ms per character — 111 chars/s, a 90-character line in 810 ms.
Clicking completes the current line instantly, which is the correct behaviour and
already works.

## 3. Feedback on each action

Four channels: visual, audio, motion, text. An action the player takes should
answer in at least three; an important outcome in all four.

| action | visual | audio | motion | text | channels |
| --- | --- | --- | --- | --- | --- |
| a damaging hit | hurt pose + damage pop | `sfx.hit()` | 320 ms shake, `steps(4)` | 3–4 lines | **4** |
| a miss | — | — | — | "…'s attack missed." | **1** |
| a type-weakness / weather hit | damage number | — | — | "The motes boosts Verdant moves (1.5×)!" | **2** |
| a catch | over-card + caught sprite | `sfx.caught()` | — | result lines | **3** |
| a level-up | XP bar + over-card lines | `sfx.levelUp()` | — | lines | **3** |
| ACT (soothe / spare) | calm meter | `sfx.soothe()` / `sfx.spare()` | — | lines | **3** |
| perfect timing | damage number | `sfx.hit()` | shake | "Perfect timing! The hit lands clean." | **4** |

**A miss answers in one channel.** The player presses a move, five seconds pass,
and the only thing that says "that did nothing" is a line of text. There is no
sound, no movement, no flash. That is the one action in the list that fails the
three-channel rule outright.

## 4. The timing bar

| | value |
| --- | --- |
| sweep | one full pass in **1461 ms** (measured 0.000685 of the track per ms; the code's constant is 1450) |
| bright band, **as drawn** | **13.79%** of the track (52.5 px of 380.6 px) = **201 ms** |
| perfect band, **as scored** | `|pos − 0.5| ≤ 0.055` = 11% = **161 ms** |
| good band, as scored | `≤ 0.16` = 32% = **468 ms** |
| damage multiplier | perfect 1.75×, good 1.25×, miss 0.65× |

Two findings.

**The drawn band is 40 ms wider than the real one.** A player who stops on the
bright edge, clearly inside the gold, is scored "good". The visual makes a
promise the scoring does not keep. That is a lie in the feedback, not a difficulty
setting.

**Perfect and good are indistinguishable.** Both print *"Perfect timing! The hit
lands clean."* (`store.ts:1677`), both get the same sound and the same shake; only
the hidden damage number differs. The player cannot learn which one they got, so
the bar cannot be learned at all — only felt vaguely.

The window itself is humanly reachable: 161 ms at a 1461 ms sweep, and it comes
round every 1.46 s, so it can be anticipated rather than pure-reacted.

## 5. Hitstop and camera

There is **no hitstop** anywhere, and **no camera shake**. Impact feedback is the
sprite's own 320 ms `struck-shake` + flash, plus the damage number. The world
never moves. Whether that is a gap or a style is a taste call (§8), so nothing
was changed here.

## 6. The first sixty seconds

From `newGame` to control: **3 dialog lines** (3 keypresses), then the world.
There is no choice in the opening — the first real decision is the hatch, where
the player picks one of three starters, and choosing it starts a battle
immediately (`store.ts:1245`–`1333`: *"It is waiting to see what you decide."* →
`fight`).

So the first minute contains: three lines of text, a short walk, a three-way
choice, and a fight that shows the choice working. The consequences are there and
they are early. The cost of getting there is the text: at the default crawl
(9 ms/char) the opening is roughly 2–3 seconds of text for 3 keypresses, which is
inside the budget by a wide margin.

## 7. Readability under load

In the busiest moment (a move resolving, all seven log lines landing) the battle
log is visible, 3 HP/XP bars are on screen, and the 5 main-panel buttons are
`disabled` while the phase is `busy` (`disabled={b.phase !== 'choose'}`, measured
on the buttons themselves). The player can answer *where am I*, *what is my
state*, *what is theirs* and *what can I do* at every point in the exchange.

**Correction:** a first version of this section claimed the buttons still looked
pressable. That measurement read the *container's* `pointer-events` and `opacity`,
not the buttons' `disabled` attribute, and was wrong. The buttons are correctly
disabled. Nothing was changed here.

---

## What this audit says is broken (and therefore mine to fix)

1. **A battle exchange is 5.0 s and cannot be skipped.** *(pacing)*
2. **The timing bar's bright band is 40 ms wider than the reward.** *(feedback lying)*
3. **Perfect and good are indistinguishable.** *(feedback missing)*
4. ~~The battle menu looks live while the game is busy.~~ *(not a bug — it is
   already `disabled`; my first measurement read the container, not the buttons)*
5. **A miss answers in one channel out of four.** *(feedback missing)*

## What is taste, and stays a question for the owner (§8 of the report)

- Whether hits should stop the frame (hitstop) and whether the camera should move.
- Whether the default battle speed should be 1× at all.
- Whether 151 creatures' worth of text should be faster by default.
- Whether the trainer intro's 2.8 s should be dismissable.

## Results after the fixes

Each change was made alone and re-measured with the same probe.

### 1. Battle lines can be advanced (pacing)

`store.skipBattleLine()` pushes the next queued line now and restarts the line
timer; `BattleView` calls it on confirm/cancel while the phase is `busy`, and on
a click anywhere in the console. Every line still lands in the log and the turn
still cannot resolve early — only the waiting is the player's.

| one exchange, same battle | before | after |
| --- | --- | --- |
| lines | 7 | 8 |
| last input → next input | **4988 ms** | **1098 ms** when the player presses to advance |
| lines lost | — | none |

At the default speed an impatient player now reads an exchange in about a
second; a patient one still gets the 620 ms cadence and loses nothing.

### 2. The bright band tells the truth

| | before | after |
| --- | --- | --- |
| band as drawn | 13.79% (201 ms) | **10.84% (158 ms)** |
| band as scored | 11% (161 ms) | 11% (161 ms) — unchanged |

Drawn width only. **No scoring or damage value changed**, so this is not a
balance change: a stop that was perfect before is perfect now, and one that said
"good" while visibly inside the gold now says it outside the gold, where it can
be learned from.

### 3. Perfect and good now say different things

| stop | before | after |
| --- | --- | --- |
| 1.75× | "Perfect timing! The hit lands clean." | "Perfect timing! The hit lands clean." |
| 1.25× | "Perfect timing! The hit lands clean." | **"Good timing. The hit lands true."** |
| 0.65× | "A glancing hit. The timing slipped." | unchanged |

### 4. A miss has a sound

The miss branch raises a `miss` battle cue, `sfx.miss()` is a short dull 300→150 Hz
tone (deliberately unlike the hit's sawtooth), and `CUE_SOUND` is exhaustive by
type, so the cue cannot be added without a voice. Verified by forcing accuracy to
1%: both creatures missed, and the battle raised **two `miss` events**.

| a miss | before | after |
| --- | --- | --- |
| channels answered | 1 (text) | **2 (text + audio)** |

It is still below the three-channel bar; the remaining channel is motion, and a
dodge animation is a taste call, not a bug. See the report.
