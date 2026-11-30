// Lullock — the rotating puzzle state.
// One job: hold the three rings, turn them gently, and know when each
// ring has settled its marked tile into the guide notch. No score,
// no fail: settling only ever gives a soft glow.

import { RINGS, makeRng } from './config.js';

const TAU = Math.PI * 2;

export function createPuzzle(seed) {
  const rng = makeRng(seed);
  const rings = RINGS.map((spec, i) => {
    // Each ring starts a few tiles away from settled, seeded so the
    // staged screenshots always show the same calm opening.
    const offsetTiles = 2 + Math.floor(rng() * (spec.tiles - 4));
    return {
      spec,
      index: i,
      angle: (offsetTiles / spec.tiles) * TAU + rng() * 0.08,
      target: 0,
      settled: false,
      settlePulse: 0,
    };
  });
  return { rings, selected: 0, allSettled: false };
}

export function stepPuzzle(puzzle, dt, dragging) {
  for (const ring of puzzle.rings) {
    if (!dragging || ring.index !== puzzle.selected) {
      ring.angle += ring.spec.drift * dt;
    }
    const dist = angleDistance(ring.angle, ring.target);
    const step = (TAU / ring.spec.tiles) * 0.5;
    ring.settled = Math.abs(dist) < step * 0.35;
    if (ring.settled) {
      // Ease the last few degrees home so settling feels soft.
      ring.angle += dist * Math.min(1, dt * 1.6);
      ring.settlePulse = Math.min(1, ring.settlePulse + dt * 0.8);
    } else {
      ring.settlePulse = Math.max(0, ring.settlePulse - dt * 0.5);
      // A whisper of magnetic help: when a ring is nearly home and
      // the player is not holding it, it drifts the last fraction
      // toward rest on its own. Sleepy, never snappy — and it can
      // only ever help, so there is still no way to fail.
      const near = Math.abs(dist) < step * 0.9;
      const held = dragging && ring.index === puzzle.selected;
      if (near && !held) ring.angle += dist * Math.min(1, dt * 0.35);
    }
  }
  puzzle.allSettled = puzzle.rings.every((r) => r.settled);
}

export function rotateSelected(puzzle, deltaRadians) {
  const ring = puzzle.rings[puzzle.selected];
  ring.angle += deltaRadians;
}

export function selectRing(puzzle, index) {
  puzzle.selected = ((index % puzzle.rings.length) + puzzle.rings.length) % puzzle.rings.length;
}

export function angleDistance(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

// How close a ring is to settled, 0 (far) .. 1 (home). Used only to
// warm the tile colours gently — never shown as a number or a score.
export function ringCloseness(ring) {
  const step = TAU / ring.spec.tiles;
  const d = Math.abs(angleDistance(ring.angle, ring.target)) % step;
  const wrapped = Math.min(d, step - d);
  return 1 - wrapped / (step * 0.5);
}
