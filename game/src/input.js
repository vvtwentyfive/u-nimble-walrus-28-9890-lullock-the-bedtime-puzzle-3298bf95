// Lullock — gentle input: drag to turn, keys to nudge.
// One job: translate mouse and keyboard into slow ring rotation.
// Dragging picks the ring under the pointer by distance from the
// centre; arrow keys turn the selected ring; up/down choose a ring.
// Every movement is damped so nothing ever spins fast or startles.

import { VIEW } from './config.js';
import { rotateSelected, selectRing } from './puzzle.js';

export function createInput(canvas, puzzle, onFirstTouch) {
  const state = {
    dragging: false,
    lastAngle: 0,
    keys: new Set(),
    touched: false,
  };

  function centre() {
    return { x: VIEW.width / 2, y: VIEW.height / 2 + 12 };
  }

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
    const c = centre();
    return { angle: Math.atan2(y - c.y, x - c.x), dist: Math.hypot(x - c.x, y - c.y) };
  }

  function ringAtDistance(dist) {
    let best = 0;
    let bestGap = Infinity;
    puzzle.rings.forEach((ring, i) => {
      const gap = Math.abs(dist - ring.spec.radius);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    });
    return best;
  }

  function touch() {
    if (!state.touched) {
      state.touched = true;
      if (onFirstTouch) onFirstTouch();
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    touch();
    const p = pointerAngle(event);
    selectRing(puzzle, ringAtDistance(p.dist));
    state.dragging = true;
    state.lastAngle = p.angle;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!state.dragging) return;
    const p = pointerAngle(event);
    let delta = p.angle - state.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // Damp the drag so the ring always turns at a sleepy pace.
    rotateSelected(puzzle, delta * 0.55);
    state.lastAngle = p.angle;
  });

  const endDrag = () => {
    state.dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    touch();
    state.keys.add(event.key);
    if (event.key === 'ArrowUp') selectRing(puzzle, puzzle.selected - 1);
    if (event.key === 'ArrowDown') selectRing(puzzle, puzzle.selected + 1);
    if (event.key.startsWith('Arrow')) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => state.keys.delete(event.key));

  return state;
}

// Held arrow keys nudge the selected ring a little each frame.
export function stepInput(input, puzzle, dt) {
  const speed = 0.55 * dt;
  if (input.keys.has('ArrowLeft')) rotateSelected(puzzle, -speed);
  if (input.keys.has('ArrowRight')) rotateSelected(puzzle, speed);
  return input.dragging;
}
