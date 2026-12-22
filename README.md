# Neon Drift Kart GP · 霓虹漂移卡丁大奖赛

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/kamuran813/makefun-neon-drift-kart/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/kamuran813/makefun-neon-drift-kart/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Bounty: https://make.fun/bounty/best-kart-racer-game-20261222-1600

A first-person kart racer in a single self-contained HTML file.
You sit in the cockpit — photoreal steering wheel, gloved hands,
dashboard and red nose cone — and race five rival karts over three
laps of a wide, bendy track that changes character six times a lap.
It plays offline in a desktop browser with zero network requests:
open `game/index.html` in Chrome and drive.

## The race

- **Six karts, three laps.** Countdown lights, a starting grid, live
  position, lap counter, race timer, best lap and a podium with
  confetti at the finish.
- **Drift to charge.** Hold Shift through a bend: sparks, smoke and
  a charge bar; release for a boost burst and drift score. Fast
  bends taken without drifting throw you wide and scrub speed, so
  the racing line matters.
- **Nitro.** Coins and drift charge fill the tank; F fires it with
  blue-purple flames and speed lines.
- **Items from ? boxes.** Mushroom boost, full nitro, invincible
  star with a rainbow trail, homing shell, banana peel and shield —
  all shown as big photoreal icons on track and in the item slot.
  Trailing racers roll comeback items more often.
- **Six sections a lap.** Neon Avenue, a rainbow sea bridge, a
  mountain climb with real up-and-down grades, a neon tunnel of
  light rings, a beach boardwalk and a neon night road. A banner
  names each section as you enter it; slopes change your speed.

## Controls

- Arrow keys: throttle, brake, steer. Shift + steer: drift.
- F: nitro. Space: use item. P: pause. R: restart. M: mute.
- Difficulty 1 / 2 / 3, touch controls on small screens.
- `?demo=1` auto-drive demo, `?shot=grid|finish` screenshot states,
  `?test=1` built-in logic self-check.

## Repository layout

- `game/index.html` — the complete game (single file, offline).
- `game/kart-core.js` — the race rules as testable functions:
  sections, item table, drift, nitro, ranking and scoring.
- `game/kart-core.test.mjs` — headless checks for those rules:
  `node game/kart-core.test.mjs`.
- `screenshots/` — four gameplay captures, cover first.
- `main.ts` — stages the bundle and writes `dossier.json` via the
  vendored helper in `vendor/makefun-game.ts` (Node 22, stdlib
  only). Local test: `MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts`.
