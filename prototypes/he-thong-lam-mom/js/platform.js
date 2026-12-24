// PROTOTYPE - NOT FOR PRODUCTION
// The page: canvas, keys and pointer, sound.
'use strict';

// ---- Palette (art bible §4) ------------------------------------------------------------
const GLITCH = '#FF3DCB'; // the System's noise; every other colour is in RAMP

// ---- Screen ---------------------------------------------------------------------------
const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d');
let scaleK = 1;
function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H); scaleK = k;
  const r = k * (devicePixelRatio || 1);
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = Math.round(W * k) + 'px'; canvas.style.height = Math.round(H * k) + 'px';
  canvas.style.marginTop = Math.max(0, Math.floor((innerHeight - H * k) / 2)) + 'px';
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.imageSmoothingEnabled = true;
}
addEventListener('resize', fit); fit();
function wrap(s, maxW, size, font = PXF) {
  ctx.font = `${size}px ${font}`; const out = []; let line = '';
  for (const w of String(s).split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line); return out;
}

// ---- Input: keys by position, pointer as logical coordinates ---------------------------
const down = new Set(), hit = new Set();
const pressed = code => hit.has(code);
const clicks = [];
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
canvas.addEventListener('pointerdown', e => {
  startAudio();
  const r = canvas.getBoundingClientRect();
  clicks.push({ x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height });
});
addEventListener('blur', () => down.clear());
let ui = []; // clickable regions, rebuilt every draw; the last one drawn is on top
function region(x, y, w, h, fn) { ui.push({ x, y, w, h, fn }); }

// ---- Audio: placeholder sound made in Web Audio, after design/audio/audio-chuong-1.md ----
// Mực = acoustic-ish (sáo, đàn đáy pluck, trống đồng, mõ); Ánh sáng = synth blips and glitches.
let audio = null, muted = false;
function startAudio() {
  if (!audio) {
    const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
    const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination);
    const mus = ac.createGain(); mus.gain.value = 0.55; mus.connect(out);
    const sfx = ac.createGain(); sfx.gain.value = 0.9; sfx.connect(out);
    const len = ac.sampleRate * 0.5, nb = ac.createBuffer(1, len, ac.sampleRate), d = nb.getChannelData(0);
    let s = 12345; for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    audio = { ac, out, mus, sfx, noise: nb };
  }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function tone(freq, dur, type = 'triangle', vol = 0.2, bus = 'sfx', when = 0, slideTo = 0) {
  if (!audio || muted) return;
  const t = audio.ac.currentTime + when, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio[bus]); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.2, freq = 1200, bus = 'sfx', when = 0, type = 'lowpass') {
  if (!audio || muted) return;
  const t = audio.ac.currentTime + when, src = audio.ac.createBufferSource(), f = audio.ac.createBiquadFilter(), g = audio.ac.createGain();
  src.buffer = audio.noise; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(audio[bus]); src.start(t); src.stop(t + dur + 0.02);
}
function flute(freq, dur, vol = 0.07, when = 0) { // sáo trúc stand-in: sine with breath and vibrato
  if (!audio || muted) return;
  const t = audio.ac.currentTime + when, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  const lfo = audio.ac.createOscillator(), lg = audio.ac.createGain();
  o.type = 'sine'; o.frequency.value = freq; lfo.frequency.value = 5.2; lg.gain.value = freq * 0.012;
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08);
  g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.mus); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  noise(0.08, vol * 0.4, 3000, 'mus', when, 'bandpass');
}
function bau(freq, dur, vol = 0.08, when = 0, bend = 0.94) { // đàn bầu stand-in: one string, plucked, pulled into its note and left trembling
  if (!audio || muted) return;
  const t = audio.ac.currentTime + when, o = audio.ac.createOscillator(), g = audio.ac.createGain(), lfo = audio.ac.createOscillator(), lg = audio.ac.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(freq * bend, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.16); lfo.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * 0.018, t + dur * 0.6);
  lfo.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.mus); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
const SFX = {
  blip: () => tone(1500 + (state ? (state.t * 977 % 300) : 0), 0.035, 'square', 0.035),
  click: () => tone(900, 0.05, 'triangle', 0.12),
  mo: () => { tone(820, 0.07, 'sine', 0.25); noise(0.03, 0.15, 2500, 'sfx', 0, 'bandpass'); },        // mõ gỗ
  stamp: () => { tone(160, 0.25, 'sine', 0.5, 'sfx', 0, 60); tone(620, 0.08, 'sine', 0.3); noise(0.06, 0.35, 900); }, // cộp
  drum: () => { tone(110, 0.4, 'sine', 0.5, 'sfx', 0, 45); noise(0.12, 0.2, 400); },                  // trống đồng
  hit: () => { noise(0.14, 0.3, 1600); tone(180, 0.12, 'square', 0.08, 'sfx', 0, 90); },
  bigHit: () => { tone(90, 0.7, 'sine', 0.6, 'sfx', 0, 35); noise(0.4, 0.4, 500); },
  shield: () => { tone(660, 0.6, 'sine', 0.12); tone(990, 0.5, 'sine', 0.08); },
  heal: () => { tone(520, 0.45, 'triangle', 0.12, 'sfx', 0, 880); tone(780, 0.4, 'sine', 0.06, 'sfx', 0.08); },
  sweep: () => { tone(180, 0.9, 'sawtooth', 0.06, 'sfx', 0, 2400); tone(240, 0.9, 'square', 0.03, 'sfx', 0.1, 3000); },
  glitch: () => { for (let i = 0; i < 6; i++) tone(300 + i * 517 % 1400, 0.03, 'square', 0.05, 'sfx', i * 0.04); },
  scan: () => { tone(1200, 0.25, 'square', 0.05, 'sfx', 0, 2400); tone(2400, 0.2, 'square', 0.03, 'sfx', 0.2, 1200); },
  denied: () => { tone(220, 0.12, 'square', 0.06); tone(180, 0.16, 'square', 0.06, 'sfx', 0.1); },
  win: () => { [293.66, 349.23, 392, 440, 587.33].forEach((f, i) => flute(f, 0.5, 0.1, i * 0.14)); tone(110, 0.5, 'sine', 0.4, 'sfx', 0, 50); },
  lose: () => { [440, 392, 349.23, 293.66].forEach((f, i) => flute(f, 0.7, 0.08, i * 0.3)); },
  levelUp: () => { [587.33, 698.46, 880].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, 'sfx', i * 0.08)); },
  step: () => noise(0.05, 0.04, 700),
  mist: () => { noise(0.9, 0.16, 900, 'sfx', 0, 'bandpass'); noise(0.7, 0.1, 2400, 'sfx', 0.12, 'bandpass'); },
  lure: () => { tone(587, 0.9, 'sine', 0.14, 'sfx', 0, 440); tone(594, 0.9, 'sine', 0.1, 'sfx', 0.03, 446); tone(880, 0.6, 'sine', 0.05, 'sfx', 0.3, 622); },
  fox: () => { tone(740, 0.22, 'sawtooth', 0.14, 'sfx', 0, 1180); tone(1180, 0.34, 'sawtooth', 0.12, 'sfx', 0.2, 520); noise(0.3, 0.08, 2000, 'sfx', 0.18, 'bandpass'); },
  water: () => { for (let i = 0; i < 4; i++) noise(0.35, 0.24, 500 + i * 160, 'sfx', i * 0.32); },
  bau: () => { bau(440, 1.4, 0.14, 0, 0.9); bau(330, 1.8, 0.12, 0.8, 1.12); },
  gold: () => { [587.33, 698.46, 783.99, 880, 1046.5, 1174.66].forEach((f, i) => tone(f, 1.1, 'sine', 0.06, 'sfx', i * 0.22)); },
};
// Music: a sequencer on the fixed step. Pentatonic (Bắc: rê fa son la đô) for Văn Lang.
const PENTA = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99];
const OAN = [220, 277.18, 293.66, 329.63, 415.3, 440, 554.37, 587.33]; // hơi Oán, for the fox: the second and the sixth ache
const MUSIC = { // voice 'bau': the one-string đàn bầu, kept for the lake and the fox. deep: a quiet drum on these eighths
  town: { bpm: 84, mel: [3, -1, 4, 5, -1, 4, 3, 2, 3, -1, -1, -1, 5, 6, 5, 4, 3, -1, 2, 3, 0, -1, -1, -1, 2, 3, 5, -1, 4, 3, 2, -1, 0, -1, -1, -1], bass: 4, deep: 16 },
  night: { bpm: 66, mel: [0, -1, -1, 2, -1, 1, 0, -1, -1, -1, 3, 2, -1, 0, -1, -1], bass: 4, deep: 8 },
  lake: { bpm: 60, scale: OAN, voice: 'bau', mel: [5, -1, 4, -1, 5, -1, -1, -1, 3, -1, 2, 1, 0, -1, -1, -1, 2, -1, 3, -1, 5, 6, 5, -1, 4, -1, -1, -1], bass: 4, root: 110 },
  boss: { bpm: 100, scale: OAN, voice: 'bau', root: 110, mel: [5, -1, 4, 5, 3, -1, 1, 0, 2, -1, 3, 5, 4, -1, -1, -1, 6, 5, 4, -1, 5, -1, 3, -1, 1, 2, 1, 0, -1, -1, -1, -1], drums: [1, 0, 0.3, 0, 0.6, 0, 1, 0.3] },
  boss2: { bpm: 122, scale: OAN, voice: 'bau', root: 110, mel: [5, 6, 5, 4, 3, -1, 5, -1, 7, 6, 5, -1, 4, 3, 1, 0, 2, 3, 5, 6, 7, -1, 6, -1, 5, 4, 1, -1, 0, -1, -1, -1], drums: [1, 0.3, 0.6, 0.3, 1, 0.6, 1, 0.6] },
  ending: { bpm: 66, mel: [0, 2, 3, -1, 5, -1, 4, 3, 2, -1, -1, -1, 3, 4, 5, 6, 7, -1, 6, 5, 3, -1, -1, -1, 5, 4, 3, 2, 0, -1, -1, -1], bass: 4, deep: 16 },
  map: { bpm: 72, mel: [0, 2, 3, -1, 4, 3, 2, -1, 1, 2, 0, -1, -1, -1, 3, 4, 5, 4, -1, 3, 2, -1, 0, -1, -1, -1, -1, -1], bass: 4 },
  battle: { bpm: 112, mel: [5, -1, 4, 5, 3, -1, 2, 3, 0, -1, 2, -1, 3, 4, 5, -1, 6, 5, 4, -1, 3, -1, 2, -1], drums: [1, 0, 0.4, 0, 1, 0, 0.4, 0.6] },
  elite: { bpm: 124, mel: [0, 0, -1, 3, -1, 2, 1, -1, 0, -1, -1, 5, 4, -1, 3, -1], drums: [1, 0, 1, 0.4, 1, 0, 0.6, 0.6] },
};
let musicMode = 'none', musicStep = 0, musicTick = 0;
function setMusic(m) { if (m !== musicMode) { musicMode = m; musicStep = 0; musicTick = 0; } }
const lowTeam = () => { const l = allies(); return l.reduce((a, u) => a + u.hp, 0) < tune.musicLowTeam * l.reduce((a, u) => a + u.maxHp, 0); };
function musicUpdate(dt) {
  if (!audio || musicMode === 'none') return;
  const duck = sysTalking() ? Math.pow(10, tune.musicDuckDb / 20) : 1;
  audio.mus.gain.setTargetAtTime(0.55 * duck, audio.ac.currentTime, 0.08);
  const m = MUSIC[musicMode]; const eighth = 30 / m.bpm;
  musicTick += dt; if (musicTick < eighth) return; musicTick -= eighth;
  const i = musicStep++;
  if (m.drums) {
    const d = m.drums[i % m.drums.length];
    if (d >= 1) { tone(95, 0.35, 'sine', 0.28, 'mus', 0, 45); noise(0.08, 0.08, 300, 'mus'); }
    else if (d > 0) noise(0.05, 0.06 * d, 2200, 'mus', 0, 'bandpass');
  }
  const B = scene === 'battle' ? state.b : null, hush = B && B.phase === 'enemy' && !B.over, tense = B && !B.over && (enemies().some(e => !e.dead && e.intent && ['charge', 'lure'].includes(e.intent.type)) || lowTeam());
  if (tense && i % 2) noise(0.04, 0.05, 1500, 'mus', 0, 'bandpass'); // a big blow is coming, or the party is failing
  if (m.deep && i % m.deep === 0) tone(110, 0.9, 'sine', 0.12, 'mus', 0, 55);
  if (i % 2 === 0 && !hush) { const n = m.mel[(i / 2) % m.mel.length], S = m.scale || PENTA; if (n >= 0) { if (m.voice === 'bau') bau(S[n], eighth * 3.6, 0.075, 0, n & 1 ? 0.94 : 1.06); else flute(S[n], eighth * 2.6, 0.055); } } // the tune steps back on the enemy's turn
  if (m.bass && i % (m.bass * 2) === 0) { tone((m.root || 146.83) / (i % 16 === 0 ? 1 : 1.335), 1.6, 'triangle', 0.09, 'mus'); }
  if (!m.bass && i % 8 === 0) tone(m.root ? m.root / 2 : 73.42, 0.8, 'triangle', 0.08, 'mus');
}

for (const k in SFX) { const f = SFX[k]; SFX[k] = () => emit(f); }
