// Lullock — the closing breathing cue.
// One job: pace slow breaths in and out at the end of the session.
// A soft circle swells as you breathe in and softens as you breathe
// out. After a few cycles the session simply rests — nothing to win,
// nothing to lose, just a quiet place to stop.

import { BREATH } from './config.js';

export function createBreathing() {
  return { elapsed: 0, phase: 'in', phaseT: 0, cycle: 0, resting: false };
}

export function stepBreathing(breath, dt) {
  if (breath.resting) return breath;
  breath.elapsed += dt;
  breath.phaseT += dt;
  const span = breath.phase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
  if (breath.phaseT >= span) {
    breath.phaseT = 0;
    if (breath.phase === 'in') {
      breath.phase = 'out';
    } else {
      breath.phase = 'in';
      breath.cycle += 1;
      if (breath.cycle >= BREATH.cycles) breath.resting = true;
    }
  }
  return breath;
}

// 0 at rest, 1 at the top of a breath in. Sine-eased so the circle
// never jerks.
export function breathAmount(breath) {
  if (breath.resting) return 0.25;
  const span = breath.phase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
  const t = Math.min(1, breath.phaseT / span);
  const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
  return breath.phase === 'in' ? eased : 1 - eased;
}

export function breathText(breath) {
  if (breath.resting) return 'rest now — good night';
  return breath.phase === 'in' ? 'breathe in…' : 'breathe out…';
}

// Freeze mid-breath for a screenshot: top of an inhale, calm and clear.
export function stageBreathing(breath) {
  breath.phase = 'in';
  breath.phaseT = BREATH.inSeconds * 0.72;
  breath.cycle = 1;
  breath.resting = false;
  return breath;
}
