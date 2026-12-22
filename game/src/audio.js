// audio.js — every sound is synthesized with WebAudio; the game ships
// no audio files and requests nothing. Sounds start on the first click,
// as browsers require, and a mute toggle silences the master gain.

let ctx = null;
let master = null;
let muted = false;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.55;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.2, at = 0, slide = 0 } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  osc.connect(env).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise({ dur = 0.15, gain = 0.15, at = 0, freq = 900 } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const env = ctx.createGain();
  env.gain.setValueAtTime(gain, t);
  env.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  src.connect(filter).connect(env).connect(master);
  src.start(t);
}

export const sounds = {
  click: () => tone(620, { type: 'triangle', dur: 0.07, gain: 0.12 }),
  pickup: () => { tone(520, { type: 'triangle', dur: 0.12, gain: 0.16 }); tone(780, { type: 'triangle', dur: 0.16, gain: 0.14, at: 0.07 }); },
  drawer: () => noise({ dur: 0.32, gain: 0.12, freq: 420 }),
  creak: () => tone(140, { type: 'sawtooth', dur: 0.5, gain: 0.05, slide: 90 }),
  matchStrike: () => { noise({ dur: 0.18, gain: 0.2, freq: 2600 }); tone(190, { dur: 0.4, gain: 0.05, at: 0.12, slide: 60 }); },
  unlock: () => {
    noise({ dur: 0.08, gain: 0.22, freq: 1800 });
    tone(340, { type: 'square', dur: 0.1, gain: 0.08, at: 0.05 });
    tone(880, { type: 'triangle', dur: 0.3, gain: 0.16, at: 0.14 });
    tone(1320, { type: 'triangle', dur: 0.4, gain: 0.12, at: 0.24 });
  },
  chainFall: () => { for (let i = 0; i < 7; i += 1) noise({ dur: 0.07, gain: 0.13, freq: 1500 + i * 220, at: i * 0.055 }); },
  keyBeep: () => tone(1046, { type: 'square', dur: 0.09, gain: 0.06 }),
  buzz: () => tone(128, { type: 'square', dur: 0.42, gain: 0.14, slide: -30 }),
  dialTurn: () => { noise({ dur: 0.06, gain: 0.16, freq: 1100 }); tone(440, { type: 'triangle', dur: 0.09, gain: 0.1, at: 0.03 }); },
  tick: () => noise({ dur: 0.035, gain: 0.07, freq: 2100 }),
  purr: () => { for (let i = 0; i < 6; i += 1) tone(58, { type: 'sine', dur: 0.16, gain: 0.16, at: i * 0.17, slide: 8 }); },
  doorOpen: () => { tone(96, { type: 'sawtooth', dur: 1.1, gain: 0.06, slide: 130 }); noise({ dur: 0.7, gain: 0.05, freq: 500, at: 0.15 }); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.65, gain: 0.16, at: i * 0.16 })),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.8, gain: 0.15, at: i * 0.3 })),
  // The music box: a small original waltz, bright and slightly wistful.
  musicBox: () => {
    const notes = [1046, 784, 880, 1046, 1174, 1046, 880, 784, 659, 784, 880, 1046, 1318, 1174, 1046];
    notes.forEach((f, i) => {
      tone(f, { type: 'sine', dur: 0.55, gain: 0.13, at: i * 0.27 });
      tone(f * 3, { type: 'sine', dur: 0.2, gain: 0.028, at: i * 0.27 });
    });
  },
};
