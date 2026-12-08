'use strict';
// Retro handheld-style sound, synthesized live with the Web Audio API (no audio files).
// Voices: pulse waves (12.5% / 25% / 50% duty) for leads and blips, a triangle for bass, noise for drums.
// All music here is an original composition written for this game.
// Respect SOUND.muted / SOUND.musicOff (defined in game.js) and only start after a user tap (browser autoplay rules).

const AUDIO = { ctx: null, master: null, music: null, sfx: null, waves: {}, noiseBuf: null, song: null, timer: null };

function audioInit() {
  if (AUDIO.ctx) { if (AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = (AUDIO.ctx = new Ctx());
  AUDIO.master = ctx.createGain();
  AUDIO.master.connect(ctx.destination);
  AUDIO.music = ctx.createGain(); AUDIO.music.gain.value = 0.16; AUDIO.music.connect(AUDIO.master);
  AUDIO.sfx = ctx.createGain(); AUDIO.sfx.gain.value = 0.32; AUDIO.sfx.connect(AUDIO.master);
  // pulse waves with different duty cycles, like the old handheld sound chips
  for (const [name, duty] of [['p12', 0.125], ['p25', 0.25], ['p50', 0.5]]) {
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    AUDIO.waves[name] = ctx.createPeriodicWave(re, im);
  }
  const len = ctx.sampleRate * 0.5, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AUDIO.noiseBuf = buf;
  audioApplyMute();
}
function audioApplyMute() {
  if (!AUDIO.master) return;
  AUDIO.master.gain.setTargetAtTime(SOUND.muted ? 0 : 0.6, AUDIO.ctx.currentTime, 0.02);
  AUDIO.music.gain.setTargetAtTime(SOUND.musicOff ? 0 : 0.16, AUDIO.ctx.currentTime, 0.02); // music-only switch
}
function audioPause(paused) {
  if (!AUDIO.ctx) return;
  if (paused && AUDIO.ctx.state === 'running') AUDIO.ctx.suspend();
  if (!paused && AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume();
}

const NOTE_INDEX = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function freq(note) { // 'C5', 'F#3' ...
  const m = note.match(/^([A-G]#?)(\d)$/);
  return 440 * Math.pow(2, (NOTE_INDEX[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
}

// One note. wave: 'p12' | 'p25' | 'p50' | 'triangle' | 'sine'
function tone(f, dur, opt = {}) {
  const ctx = AUDIO.ctx; if (!ctx) return;
  const t = opt.at != null ? opt.at : ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (AUDIO.waves[opt.wave || 'p25']) o.setPeriodicWave(AUDIO.waves[opt.wave || 'p25']); else o.type = opt.wave;
  o.frequency.setValueAtTime(f, t);
  if (opt.slide) o.frequency.exponentialRampToValueAtTime(opt.slide, t + dur);
  const v = opt.vol != null ? opt.vol : 0.3;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.004);
  g.gain.setValueAtTime(v, t + Math.max(0.005, dur - 0.03));
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(opt.dest || AUDIO.sfx);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, opt = {}) {
  const ctx = AUDIO.ctx; if (!ctx) return;
  const t = opt.at != null ? opt.at : ctx.currentTime;
  const s = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  s.buffer = AUDIO.noiseBuf;
  fl.type = 'highpass'; fl.frequency.value = opt.hp || 1000;
  const v = opt.vol != null ? opt.vol : 0.2;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(opt.dest || AUDIO.sfx);
  s.start(t); s.stop(t + dur + 0.02);
}
function kick(at, dest) {
  const ctx = AUDIO.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(160, at); o.frequency.exponentialRampToValueAtTime(45, at + 0.12);
  g.gain.setValueAtTime(0.5, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.15);
  o.connect(g); g.connect(dest); o.start(at); o.stop(at + 0.17);
}
// play a little sequence of [note, seconds] (note null = rest)
function seq(notes, opt = {}) {
  if (!AUDIO.ctx) return;
  let t = AUDIO.ctx.currentTime + (opt.delay || 0);
  for (const [n, d] of notes) { if (n) tone(freq(n), d * 0.92, { ...opt, at: t }); t += d; }
}

// ---------------- Sound effects ----------------
const SFX = {
  blipT: 0,
  // typewriter blip while dialog text appears (pitch depends on who talks)
  text(who) {
    if (!AUDIO.ctx) return;
    const now = AUDIO.ctx.currentTime;
    if (now - SFX.blipT < 0.06) return;
    SFX.blipT = now;
    const f = who === 'Maike' ? 1320 : who === 'phone' || who === 'tip' ? 1568 : who === 'gift' ? 1760 : 990;
    tone(f, 0.025, { wave: 'p50', vol: 0.06 });
  },
  select() { seq([['E6', 0.045], ['A6', 0.07]], { wave: 'p25', vol: 0.18 }); },
  bump() { tone(98, 0.08, { wave: 'p50', vol: 0.22, slide: 70 }); },
  nope() { seq([['A3', 0.07], ['F3', 0.11]], { wave: 'p50', vol: 0.18 }); },
  stepDone() { seq([['C6', 0.05], ['E6', 0.05], ['G6', 0.09]], { wave: 'p25', vol: 0.2 }); },
  partial() { seq([['G5', 0.05], ['C6', 0.08]], { wave: 'p25', vol: 0.18 }); },
  questDone() {
    seq([['C5', 0.08], ['E5', 0.08], ['G5', 0.08], ['C6', 0.24]], { wave: 'p25', vol: 0.22 });
    seq([['C4', 0.16], ['G3', 0.08], ['C4', 0.24]], { wave: 'triangle', vol: 0.3 });
  },
  fail() { seq([['G4', 0.12], ['E4', 0.12], ['C4', 0.12]], { wave: 'p50', vol: 0.18 }); tone(freq('B3'), 0.35, { wave: 'p50', vol: 0.16, slide: 120, at: AUDIO.ctx && AUDIO.ctx.currentTime + 0.36 }); },
  questNew() { // phone ring
    if (!AUDIO.ctx) return;
    for (let i = 0; i < 3; i++) seq([['E6', 0.045], ['C6', 0.045]], { wave: 'p12', vol: 0.16, delay: i * 0.1 });
  },
  emergency() { // urgent two-tone alert
    seq([['A5', 0.1], ['D5', 0.1], ['A5', 0.1], ['D5', 0.14]], { wave: 'p50', vol: 0.17 });
  },
  stairs(up) {
    const run = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5'];
    seq((up ? run : run.slice().reverse()).map((n) => [n, 0.035]), { wave: 'p12', vol: 0.15 });
  },
  phone() { seq([['B5', 0.05], ['E6', 0.09]], { wave: 'p12', vol: 0.18 }); },
  secret() { seq([['C6', 0.06], ['E6', 0.06], ['G6', 0.06], ['C7', 0.06], ['E7', 0.06], ['G7', 0.16]], { wave: 'p12', vol: 0.14 }); },
  pause() { seq([['C6', 0.06], ['G5', 0.08]], { wave: 'p25', vol: 0.15 }); },
  resume() { seq([['G5', 0.06], ['C6', 0.08]], { wave: 'p25', vol: 0.15 }); },
  heartbeat() { tone(70, 0.09, { wave: 'sine', vol: 0.35 }); tone(62, 0.11, { wave: 'sine', vol: 0.3, at: AUDIO.ctx && AUDIO.ctx.currentTime + 0.16 }); },
  start() { seq([['G5', 0.07], ['C6', 0.07], ['E6', 0.07], ['G6', 0.18]], { wave: 'p25', vol: 0.2 }); },
};

// ---------------- Music ----------------
// Songs are written as [note, length in 16ths] for the lead, and chord roots per half bar for bass.
// "Office Morning" (original): bright, bouncy, C major, loops.
const SONGS = {
  day: {
    bpm: 128,
    lead: [
      // A
      ['E5', 2], ['G5', 2], ['C6', 2], ['B5', 2], ['A5', 2], ['G5', 2], ['E5', 2], ['G5', 2],
      ['F5', 2], ['A5', 2], ['G5', 2], ['E5', 2], ['D5', 4], [null, 2], ['G4', 2],
      // A'
      ['E5', 2], ['G5', 2], ['C6', 2], ['B5', 2], ['A5', 2], ['C6', 2], ['D6', 2], ['E6', 2],
      ['D6', 2], ['C6', 2], ['A5', 2], ['B5', 2], ['C6', 6], [null, 2],
      // B
      ['A5', 2], ['A5', 1], ['B5', 1], ['C6', 2], ['A5', 2], ['G5', 2], ['E5', 2], ['G5', 4],
      ['F5', 2], ['F5', 1], ['G5', 1], ['A5', 2], ['F5', 2], ['E5', 2], ['C5', 2], ['E5', 4],
      ['D5', 2], ['E5', 2], ['F5', 2], ['A5', 2], ['G5', 2], ['F5', 2], ['E5', 2], ['D5', 2],
      ['E5', 2], ['G5', 2], ['B5', 2], ['D6', 2], ['C6', 4], [null, 4],
    ],
    // two chord roots per bar (8 bars)
    bass: ['C3', 'C3', 'F2', 'G2', 'C3', 'A2', 'F2', 'G2', 'F2', 'G2', 'E2', 'A2', 'D3', 'G2', 'C3', 'C3'],
    drums: true,
  },
};
const JINGLES = {
  win: [['C5', 0.12], ['E5', 0.12], ['G5', 0.12], ['C6', 0.24], ['A5', 0.12], ['B5', 0.12], ['C6', 0.5]],
  lose: [['E5', 0.2], ['D#5', 0.2], ['D5', 0.2], ['C#5', 0.6]],
};

function musicStart(name = 'day') {
  if (!AUDIO.ctx) return;
  musicStop();
  const song = SONGS[name];
  const sixteenth = 60 / song.bpm / 4;
  // flatten the lead into a per-16th event list
  const events = []; let pos = 0;
  for (const [n, len] of song.lead) { events.push({ pos, n, len }); pos += len; }
  const total = Math.max(pos, song.bass.length * 8);
  AUDIO.song = { song, sixteenth, events, total, step: 0, next: AUDIO.ctx.currentTime + 0.1 };
  AUDIO.timer = setInterval(musicTick, 25);
}
function musicStop() {
  if (AUDIO.timer) clearInterval(AUDIO.timer);
  AUDIO.timer = null; AUDIO.song = null;
}
function musicTick() {
  const S_ = AUDIO.song, ctx = AUDIO.ctx;
  if (!S_ || !ctx || ctx.state !== 'running') return;
  while (S_.next < ctx.currentTime + 0.12) {
    const step = S_.step % S_.total, t = S_.next, dur = S_.sixteenth;
    // lead
    for (const e of S_.events) if (e.pos === step && e.n) tone(freq(e.n), e.len * dur * 0.9, { wave: 'p25', vol: 0.22, at: t, dest: AUDIO.music });
    // echo/harmony voice: the same lead an octave lower, very soft, on a thin pulse
    for (const e of S_.events) if (e.pos === step && e.n) tone(freq(e.n) / 2, e.len * dur * 0.6, { wave: 'p12', vol: 0.07, at: t + dur * 0.5, dest: AUDIO.music });
    // bass: bouncing octaves on 8th notes
    if (step % 2 === 0) {
      const root = S_.song.bass[Math.floor(step / 8) % S_.song.bass.length];
      const f = freq(root) * ((step / 2) % 2 ? 2 : 1);
      tone(f, dur * 1.7, { wave: 'triangle', vol: 0.42, at: t, dest: AUDIO.music });
    }
    // drums: kick on 1 and 3, snare on 2 and 4, soft hats on 8ths
    if (S_.song.drums) {
      const inBar = step % 16;
      if (inBar === 0 || inBar === 8) kick(t, AUDIO.music);
      if (inBar === 4 || inBar === 12) noise(0.09, { at: t, vol: 0.18, hp: 1800, dest: AUDIO.music });
      if (inBar % 2 === 0) noise(0.025, { at: t, vol: 0.06, hp: 7000, dest: AUDIO.music });
    }
    S_.step++; S_.next += dur;
  }
}
function jingle(name) {
  if (!AUDIO.ctx) return;
  musicStop();
  seq(JINGLES[name], { wave: 'p25', vol: 0.24, dest: AUDIO.music });
  const bass = name === 'win' ? [['C3', 0.36], ['F3', 0.24], ['G3', 0.24], ['C3', 0.5]] : [['A2', 0.4], ['G#2', 0.4], ['G2', 0.6]];
  seq(bass, { wave: 'triangle', vol: 0.4, dest: AUDIO.music });
}
