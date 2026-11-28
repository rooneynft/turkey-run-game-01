# GOBBLE DASH — a turkey escape game

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rooneynft/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rooneynft/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

**GOBBLE DASH — 3 stages, 1200 m: farmer AI, haystacks, oven & knives.**

Thanksgiving is coming and you are the dinner. Run!

## The game

A side-view runner in plain 2D canvas, no engine, no network, playable
offline in a desktop browser from static files. The turkey runs right
through **three stages** — the farmyard, the garden, then the kitchen —
while **Farmer Bram** chases from the left with a real four-state guard AI
— patrol, suspicious, chase, search — a vision cone, a suspicion meter,
a last-seen memory, and a noise system (a loud dash makes him look).
Dodge the **oven** and the falling **carving knives**, jump the rolling
pumpkins and the garden **rakes**, duck the knives **thrown** at you in
the kitchen, grab corn for score, and reach **1200 m** to escape
Thanksgiving dinner. Bram gets faster every stage, and the knives fall
quicker.

- **Controls:** SPACE / click to jump, SHIFT to dash, M to mute. The dash
  is fast but loud — Bram hears it.
- **HUD:** score, corn, best score, distance to freedom, 3 lives, a dash
  meter, a farmer-proximity meter, the stage label and a progress bar.
- **Screens:** title, run, caught / escaped end screens, restart.
- **Sound:** synthesized WebAudio effects (gobble, alarm, hit, pickup) —
  no audio files.
- **Deterministic:** a seeded RNG drives every spawn, so the same seed
  always deals the same run. `?shot=start|play|oven|end` stages an exact
  frame for screenshots.

## Run it

Open `game/index.html` in desktop Chrome, or serve the folder:

```sh
node serve.ts   # not shipped; any static server works, e.g. python3 -m http.server
```

## Files

| File | What it does |
| --- | --- |
| `main.ts` | Node 22 hand-in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` |
| `game/index.html` | The page that loads the game |
| `game/src/config.js` | Every tunable number + the autumn palette + 3 data-driven stages |
| `game/src/random.js` | Seeded RNG (mulberry32) |
| `game/src/input.js` | Keyboard + mouse, edge-triggered jump/dash |
| `game/src/audio.js` | Synthesized WebAudio SFX |
| `game/src/particles.js` | Feathers, dust, sparkles, bursts |
| `game/src/turkey.js` | The player: run, jump, dash, draw |
| `game/src/farmer.js` | Farmer Bram: 4-state AI + vision cone + draw, pace per stage |
| `game/src/hazards.js` | Oven, knives, thrown knives, pumpkins, rakes, corn |
| `game/src/world.js` | Farmyard / garden / kitchen scenery, parallax |
| `game/src/hud.js` | HUD, title screen, end screens |
| `game/src/shots.js` | Deterministic `?shot=` staging |
| `game/src/main.js` | Game loop, states, collisions, scoring |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |
| `screenshots/` | Real renders of the game's own code |

## License

MIT — see `LICENSE`.
