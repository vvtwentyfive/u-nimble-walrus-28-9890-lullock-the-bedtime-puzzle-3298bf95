// Lullock — the quiet ambient tone, generated in code.
// One job: two soft sine voices under a single gain that the dimmer
// eases down as the evening deepens. No audio files, no network.
// Browsers require a first touch before sound, so the tone starts on
// the player's first drag or key press and fades in from silence.

import { AUDIO, lerp } from './config.js';

export function createAudio() {
  return { ctx: null, gain: null, started: false };
}

export function ensureAudio(audio) {
  if (audio.started) return audio;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return audio;
  const ctx = new Ctx();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(ctx.destination);

  for (const hz of [AUDIO.lowHz, AUDIO.highHz]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = hz;
    const voiceGain = ctx.createGain();
    voiceGain.gain.value = hz === AUDIO.lowHz ? 0.7 : 0.3;
    osc.connect(voiceGain);
    voiceGain.connect(gain);
    osc.start();
  }

  // A very slow swell so the tone breathes instead of droning flat.
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.07;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.015;
  lfo.connect(lfoDepth);
  lfoDepth.connect(gain.gain);
  lfo.start();

  audio.ctx = ctx;
  audio.gain = gain;
  audio.started = true;
  return audio;
}

// Called every frame: map evening progress to loudness, smoothly.
export function setAudioLevel(audio, progress, breathingPhase) {
  if (!audio.started || !audio.gain) return;
  const target = breathingPhase
    ? AUDIO.endGain
    : lerp(AUDIO.baseGain, AUDIO.endGain, progress);
  const now = audio.ctx.currentTime;
  audio.gain.gain.setTargetAtTime(target, now, 1.2);
}
