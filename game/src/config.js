// Lullock — shared constants for the bedtime rotating puzzle.
// One job: every number the other modules agree on lives here.

export const VIEW = { width: 1280, height: 720 };

// One session lasts about three and a half minutes of gentle turning.
// Nothing here is a timer the player sees — it only paces the dimming.
export const SESSION_SECONDS = 210;

// The mandala has three soft rings. Each ring turns on its own and
// settles when its marked tile reaches the guide notch at the top.
export const RINGS = [
  { tiles: 12, radius: 252, width: 58, drift: 0.004 },
  { tiles: 9, radius: 178, width: 52, drift: -0.006 },
  { tiles: 6, radius: 110, width: 46, drift: 0.008 },
];

// Calm dusk palette, bright opening -> near-black indigo ending.
// render.js lerps between these two stops as the dimmer progresses.
export const PALETTE_BRIGHT = {
  skyTop: [58, 74, 122],
  skyBottom: [32, 40, 76],
  tileA: [150, 168, 214],
  tileB: [118, 134, 188],
  tileC: [186, 196, 232],
  moon: [240, 238, 220],
  ink: [238, 240, 250],
  softInk: [190, 198, 226],
  glow: [200, 212, 255],
};

export const PALETTE_DIM = {
  skyTop: [10, 12, 30],
  skyBottom: [4, 5, 14],
  tileA: [52, 58, 92],
  tileB: [38, 44, 74],
  tileC: [70, 76, 110],
  moon: [150, 150, 150],
  ink: [176, 182, 208],
  softInk: [120, 126, 156],
  glow: [90, 100, 150],
};

// Breathing cue: slow breaths, in for 4 counts, out for 6.
export const BREATH = { inSeconds: 4, outSeconds: 6, cycles: 4 };

// Ambient tone: two soft sine voices, eased down by the dimmer.
export const AUDIO = { baseGain: 0.16, endGain: 0.012, lowHz: 110, highHz: 165 };

// Seeded random so ?seed=1 staging is byte-stable between captures.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function lerpColor(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

export function css(rgb, alpha = 1) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
}

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
