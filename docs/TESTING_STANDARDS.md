# Testing standards

Detail lives in `../TESTING.md`; this file is the contract.

## 1. Layers

| Layer | Command | Covers | Runs in CI |
| --- | --- | --- | --- |
| Types | `npx tsc --noEmit` | Whole `src/` | yes |
| Unit/smoke | `npm test` | Rules, saves, data tables | yes |
| Battle | `npm run battle:pass` | Battle resolution across the roster | yes |
| Campaign | `npm run play` | Scripted full playthrough to the cap | yes |
| Trainers | `npm run play:trainers` | Every trainer reachable and beatable | yes |
| Text | `npm run test:text` | Text-size / string QA | yes |
| Browser | `npm run test:browser` | Title → journal smoke in Chromium | separate workflow |
| Art | `npm run art:motion` | Sprite motion audit | on art changes |
| Build | `npm run build` | Production bundle | yes |

## 2. Gates

- **Prerelease gate:** types, unit, battle, campaign, trainers, text, build.
- **Art gate:** add `art:motion` when sprites or motion change.
- **Save gate:** any change to save keys, shape or migration must be proven by
  loading a `.wsave` fixture produced by the previous release.
- **Stable gate:** everything above, plus a human playtest session and audio/
  visual review.

## 3. Regression policy

- A gate that goes red is fixed, not skipped.
- A test that was wrong is corrected in the same commit as the behaviour it
  describes, with the reason in the message.
- Deleting a test requires a backlog item that says what replaces its coverage.

## 4. Baselines

Baselines are recorded here when measured, with the commit they were measured
at. Do not quote remembered numbers.

| Baseline | Where | Status |
| --- | --- | --- |
| Renderer bundle size | `npm run build` output | measured per release, recorded in the release notes |
| Campaign completion | `npm run play` | asserted by the gate |
| Trainer coverage | `npm run play:trainers` | asserted by the gate |
| Browser smoke | `npm run test:browser` | title → journal |
| Frame budget | manual, 2019-class laptop | **not measured**, needs hardware |
| Audio mix | manual, speakers | **not measured**, needs hardware |
| Human playtest | manual | **not performed** |

## 5. What a cloud session can and cannot prove

Can: types, rules, data integrity, playthrough completion, trainer reachability,
bundle size, packaging, release publication and asset integrity.

Cannot: feel, audio balance, visual polish, accessibility by real users,
performance on real hardware. Never describe a build as "played" or "looks
right" on the strength of scripted tests.

## 6. Manual playtest protocol (for the owner or a session with hardware)

1. Fresh save, no debug flags. Play to sigil 3.
2. Record: battles that ended in one turn, strings that read wrong, places where
   the way forward was unclear.
3. Save, quit, relaunch, load every slot.
4. Enter and leave three battles with sound on; note any cue that is too loud.
5. Write the findings into `KNOWN_ISSUES.md` with a `KI-` id.
