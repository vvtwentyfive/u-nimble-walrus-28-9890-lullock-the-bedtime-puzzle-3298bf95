// Lullock — deterministic screenshot staging.
// One job: when the page is opened with ?shot=start|play|dim|end
// (and an optional ?seed=), freeze the session at that exact moment
// of the evening so a capture always shows the intended scene:
// bright opening, dimming middle, deep dim, breathing close.
// Without the parameter the game simply plays normally.

import { setDimmerProgress } from './dimmer.js';
import { stageBreathing } from './breathing.js';

export function readShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seedRaw = params.get('seed');
  const seed = seedRaw === null ? 1 : Number.parseInt(seedRaw, 10) || 1;
  return { shot, seed };
}

// Returns true when a staged shot was applied (the caller then draws
// a single still frame instead of running the live loop).
export function applyShot(state, shot) {
  if (!shot) return false;
  if (shot === 'start') {
    setDimmerProgress(state.dimmer, 0.04);
    state.phase = 'puzzle';
    return true;
  }
  if (shot === 'play') {
    setDimmerProgress(state.dimmer, 0.42);
    // Mid-session: the outer ring has come to rest, the rest still turn.
    state.puzzle.rings[0].angle = state.puzzle.rings[0].target;
    state.puzzle.rings[0].settled = true;
    state.puzzle.rings[0].settlePulse = 0.8;
    state.puzzle.selected = 1;
    state.phase = 'puzzle';
    return true;
  }
  if (shot === 'dim') {
    setDimmerProgress(state.dimmer, 0.84);
    state.puzzle.rings[0].angle = state.puzzle.rings[0].target;
    state.puzzle.rings[0].settled = true;
    state.puzzle.rings[0].settlePulse = 0.6;
    state.puzzle.rings[1].angle = state.puzzle.rings[1].target;
    state.puzzle.rings[1].settled = true;
    state.puzzle.rings[1].settlePulse = 0.5;
    state.puzzle.selected = 2;
    state.phase = 'puzzle';
    return true;
  }
  if (shot === 'end') {
    setDimmerProgress(state.dimmer, 1);
    stageBreathing(state.breath);
    state.phase = 'breathing';
    return true;
  }
  return false;
}
