// Lullock — the gradual dim and quiet progression.
// One job: turn elapsed session time into a smooth 0..1 "evening"
// value that render.js uses for light and audio.js uses for volume.
// The easing is deliberately slow at both ends so there is never a
// sudden jump in brightness or loudness.

import { SESSION_SECONDS, clamp01 } from './config.js';

export function createDimmer() {
  return { elapsed: 0, progress: 0, finished: false };
}

export function stepDimmer(dimmer, dt) {
  dimmer.elapsed += dt;
  const raw = clamp01(dimmer.elapsed / SESSION_SECONDS);
  // Smoothstep: gentle start, gentle landing, steady middle.
  dimmer.progress = raw * raw * (3 - 2 * raw);
  dimmer.finished = raw >= 1;
  return dimmer.progress;
}

// Force a fixed point in the evening (screenshot staging only).
export function setDimmerProgress(dimmer, progress) {
  const p = clamp01(progress);
  dimmer.progress = p;
  dimmer.elapsed = p * SESSION_SECONDS;
  dimmer.finished = p >= 1;
}

// A short, calm label for where the evening is. Shown as soft words,
// never as a clock or a countdown.
export function eveningLabel(progress) {
  if (progress < 0.18) return 'dusk — settle in';
  if (progress < 0.45) return 'evening — dimming';
  if (progress < 0.75) return 'night — quieter now';
  if (progress < 1) return 'deep night — almost sleep';
  return 'good night';
}
