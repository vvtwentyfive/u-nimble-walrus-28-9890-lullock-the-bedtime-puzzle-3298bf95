# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun bounty](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/vvtwentyfive/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/vvtwentyfive/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow session of a single rotating puzzle that gradually dims and quiets, then closes on a short breathing cue — a calm wind-down for a tired adult, with no score, no timer, and no way to lose.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit the local page). Drag on a ring to turn it, or use ↑ / ↓ to choose a ring and ← / → to nudge it. Each ring has one moon-dotted tile: settle it into the notch at the top and the ring comes to rest with a soft glow. As the minutes pass the whole scene dims from dusk-blue to near-black indigo and the ambient tone quiets with it. When the night is deep, the puzzle gives way to a slow breathing circle — breathe in as it swells, out as it softens — and then the session rests.

## How it works

Vanilla canvas 2D and WebAudio, no libraries and no network: the game is plain static files under `game/`. The source is split one job per file — `config.js` (constants and palette), `puzzle.js` (the rotating rings), `dimmer.js` (the gradual dim-and-quiet progression), `breathing.js` (the closing cue), `audio.js` (the generated ambient tone), `input.js` (drag and keys), `render.js` (drawing the evening), `shots.js` (deterministic `?shot=start|play|dim|end&seed=1` staging for screenshots), and `main.js` (the session loop). The entry harness `main.ts` copies `game/` and `screenshots/` to the output and writes the judge's `dossier.json` with the vendored make.fun library.
