// Lullock — wiring the session together.
// One job: own the game state and the frame loop. A session is one
// slow rotating puzzle that dims and quiets as the evening deepens,
// then closes on a short breathing cue. No score, no timer on
// screen, no fail state — when the dimmer finishes (or every ring
// has settled and the night is deep), the breathing cue begins.

import { VIEW } from './config.js';
import { createPuzzle, stepPuzzle } from './puzzle.js';
import { createDimmer, stepDimmer } from './dimmer.js';
import { createBreathing, stepBreathing } from './breathing.js';
import { createAudio, ensureAudio, setAudioLevel } from './audio.js';
import { createInput, stepInput } from './input.js';
import { createRenderer, render } from './render.js';
import { readShotParams, applyShot } from './shots.js';

const canvas = document.getElementById('stage');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const { shot, seed } = readShotParams(window.location.search);

const state = {
  puzzle: createPuzzle(seed),
  dimmer: createDimmer(),
  breath: createBreathing(),
  audio: createAudio(),
  phase: 'puzzle',
};

const renderer = createRenderer(seed);
const staged = applyShot(state, shot);

const input = createInput(canvas, state.puzzle, () => ensureAudio(state.audio));

if (staged) {
  // One still, deterministic frame for the camera.
  render(ctx, renderer, state, 0);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (state.phase === 'puzzle') {
      const dragging = stepInput(input, state.puzzle, dt);
      stepPuzzle(state.puzzle, dt, dragging);
      stepDimmer(state.dimmer, dt);
      const deepNight = state.dimmer.progress > 0.8;
      if (state.dimmer.finished || (state.puzzle.allSettled && deepNight)) {
        state.phase = 'breathing';
      }
    } else {
      stepBreathing(state.breath, dt);
    }

    setAudioLevel(state.audio, state.dimmer.progress, state.phase === 'breathing');
    render(ctx, renderer, state, dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
