// Lullock — drawing the evening.
// One job: paint the current state on the canvas. The palette is
// lerped from the bright dusk stop to the dim indigo stop by the
// dimmer's progress, so every frame is a touch darker than the last
// and nothing ever jumps. Low contrast throughout; the guide notch
// and the marked tiles stay readable even near black.

import {
  VIEW,
  PALETTE_BRIGHT,
  PALETTE_DIM,
  lerp,
  lerpColor,
  css,
  makeRng,
} from './config.js';
import { ringCloseness } from './puzzle.js';
import { eveningLabel } from './dimmer.js';
import { breathAmount, breathText } from './breathing.js';

const TAU = Math.PI * 2;

// Stars are seeded once so staged screenshots are stable.
function makeStars(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const stars = [];
  for (let i = 0; i < 130; i += 1) {
    stars.push({ x: rng() * VIEW.width, y: rng() * VIEW.height * 0.82, r: 0.6 + rng() * 1.7, tw: rng() * TAU });
  }
  return stars;
}

export function createRenderer(seed) {
  return { stars: makeStars(seed), time: 0 };
}

function palette(progress) {
  const out = {};
  for (const key of Object.keys(PALETTE_BRIGHT)) {
    out[key] = lerpColor(PALETTE_BRIGHT[key], PALETTE_DIM[key], progress);
  }
  return out;
}

function drawSky(ctx, pal, progress) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, css(pal.skyTop));
  grad.addColorStop(1, css(pal.skyBottom));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // A soft vignette that deepens with the evening.
  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2;
  const vig = ctx.createRadialGradient(cx, cy, 240, cx, cy, 760);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(0,0,0,${lerp(0.12, 0.5, progress)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawStars(ctx, renderer, pal, progress) {
  for (const star of renderer.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(renderer.time * 0.4 + star.tw);
    const alpha = twinkle * lerp(0.35, 0.85, progress);
    ctx.fillStyle = css(pal.moon, alpha * 0.8);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
}

function drawMoon(ctx, pal, progress) {
  const x = 1110;
  const y = 108;
  const r = 34;
  ctx.save();
  ctx.shadowColor = css(pal.glow, 0.5);
  ctx.shadowBlur = 26;
  ctx.fillStyle = css(pal.moon, lerp(0.95, 0.55, progress));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = css(pal.skyTop, 0.92);
  ctx.beginPath();
  ctx.arc(x + 14, y - 8, r - 4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// One petal tile: a rounded wedge with a soft dot pattern. The marked
// tile of each ring carries a small moon dot so the player can see
// what they are settling toward the notch.
function drawTile(ctx, cx, cy, ring, tileIndex, pal, selected) {
  const { spec, angle } = ring;
  const step = TAU / spec.tiles;
  const start = angle + tileIndex * step - Math.PI / 2 + step * 0.06;
  const end = angle + (tileIndex + 1) * step - Math.PI / 2 - step * 0.06;
  const inner = spec.radius - spec.width / 2;
  const outer = spec.radius + spec.width / 2;
  const close = ringCloseness(ring);
  const marked = tileIndex === 0;

  const base = tileIndex % 3 === 0 ? pal.tileC : tileIndex % 2 === 0 ? pal.tileA : pal.tileB;
  const warm = marked ? lerpColor(base, pal.glow, 0.35 + close * 0.3) : base;
  const alpha = selected ? 0.96 : 0.82;

  ctx.beginPath();
  ctx.arc(cx, cy, outer, start, end);
  ctx.arc(cx, cy, inner, end, start, true);
  ctx.closePath();
  ctx.fillStyle = css(warm, alpha);
  ctx.fill();
  ctx.strokeStyle = css(pal.glow, selected ? 0.35 : 0.16);
  ctx.lineWidth = selected ? 2 : 1;
  ctx.stroke();

  // Soft dot pattern inside the tile.
  const mid = (start + end) / 2;
  const dotR = spec.radius;
  ctx.fillStyle = css(pal.skyBottom, 0.35);
  ctx.beginPath();
  ctx.arc(cx + Math.cos(mid) * dotR, cy + Math.sin(mid) * dotR, marked ? 6 : 3.4, 0, TAU);
  ctx.fill();
  if (marked) {
    ctx.fillStyle = css(pal.moon, 0.9);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(mid) * dotR, cy + Math.sin(mid) * dotR, 3, 0, TAU);
    ctx.fill();
  }
}

function drawPuzzle(ctx, state, pal, progress) {
  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2 + 12;

  // Halo behind the mandala, fading as the night deepens.
  const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 330);
  halo.addColorStop(0, css(pal.glow, lerp(0.22, 0.07, progress)));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 330, 0, TAU);
  ctx.fill();

  // Guide notch at the top: where each marked tile wants to rest.
  ctx.save();
  ctx.translate(cx, cy - 294);
  ctx.fillStyle = css(pal.moon, lerp(0.9, 0.6, progress));
  ctx.beginPath();
  ctx.moveTo(-11, -6);
  ctx.lineTo(11, -6);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rings, outermost first so inner rings sit on top.
  for (let i = state.puzzle.rings.length - 1; i >= 0; i -= 1) {
    const ring = state.puzzle.rings[i];
    const selected = i === state.puzzle.selected;
    if (ring.settlePulse > 0) {
      ctx.save();
      ctx.shadowColor = css(pal.glow, ring.settlePulse * 0.55);
      ctx.shadowBlur = 22 * ring.settlePulse;
      for (let t = 0; t < ring.spec.tiles; t += 1) drawTile(ctx, cx, cy, ring, t, pal, selected);
      ctx.restore();
    } else {
      for (let t = 0; t < ring.spec.tiles; t += 1) drawTile(ctx, cx, cy, ring, t, pal, selected);
    }
  }

  // Centre disc: a quiet moon face.
  const disc = ctx.createRadialGradient(cx - 12, cy - 14, 6, cx, cy, 62);
  disc.addColorStop(0, css(pal.moon, lerp(0.95, 0.6, progress)));
  disc.addColorStop(1, css(pal.tileA, 0.9));
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = css(pal.glow, 0.4);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Closed, sleepy eyes.
  ctx.strokeStyle = css(pal.skyBottom, 0.75);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const dx of [-20, 20]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy - 6, 9, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy + 16, 10, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}

function drawHud(ctx, state, pal, progress) {
  ctx.textAlign = 'center';
  ctx.fillStyle = css(pal.ink, lerp(0.96, 0.8, progress));
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText('LULLOCK', VIEW.width / 2, 66);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = css(pal.softInk, 0.95);
  ctx.fillText('the bedtime puzzle that dims you to sleep', VIEW.width / 2, 98);

  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = css(pal.softInk, 0.9);
  ctx.fillText(eveningLabel(progress), VIEW.width / 2, VIEW.height - 58);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = css(pal.softInk, 0.72);
  ctx.fillText('drag to turn · ↑ ↓ choose a ring · ← → nudge — settle each moon-dot at the notch', VIEW.width / 2, VIEW.height - 28);

  // Settled rings get a tiny moon in the corner — a keepsake, not a score.
  state.puzzle.rings.forEach((ring, i) => {
    const x = 56 + i * 34;
    const y = 60;
    ctx.fillStyle = ring.settled ? css(pal.moon, 0.95) : css(pal.softInk, 0.3);
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = css(pal.skyTop, 0.9);
    ctx.beginPath();
    ctx.arc(x + 4, y - 2, 7, 0, TAU);
    ctx.fill();
  });
  ctx.textAlign = 'left';
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = css(pal.softInk, 0.7);
  ctx.fillText('rings at rest', 48, 96);
  ctx.textAlign = 'center';
}

function drawBreathing(ctx, state, pal) {
  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2 + 10;
  const amount = breathAmount(state.breath);
  const radius = lerp(90, 168, amount);

  const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, radius * 1.9);
  halo.addColorStop(0, css(pal.glow, 0.16));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.9, 0, TAU);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = css(pal.glow, 0.45);
  ctx.shadowBlur = 30;
  const body = ctx.createRadialGradient(cx - 20, cy - 24, 10, cx, cy, radius);
  body.addColorStop(0, css(pal.moon, 0.5));
  body.addColorStop(1, css(pal.tileA, 0.35));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = css(pal.glow, 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = css(pal.ink, 0.95);
  ctx.font = '600 40px Georgia, serif';
  ctx.fillText('LULLOCK', cx, 84);
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillStyle = css(pal.softInk, 0.95);
  ctx.fillText(breathText(state.breath), cx, cy + radius + 64);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = css(pal.softInk, 0.75);
  ctx.fillText('the puzzle is at rest · let your breath slow down', cx, VIEW.height - 44);
}

export function render(ctx, renderer, state, dt) {
  renderer.time += dt;
  const progress = state.dimmer.progress;
  const pal = palette(state.phase === 'breathing' ? Math.max(progress, 0.96) : progress);
  drawSky(ctx, pal, progress);
  drawStars(ctx, renderer, pal, progress);
  drawMoon(ctx, pal, progress);
  if (state.phase === 'breathing') {
    drawBreathing(ctx, state, pal);
  } else {
    drawPuzzle(ctx, state, pal, progress);
    drawHud(ctx, state, pal, progress);
  }
}
