/** All sound is synthesized here. It is temporary audio: see assets/audio/ATTRIBUTION.md. */
type Theme = 'title' | 'phong_chau' | 'long_bien' | 'hai_mon' | 'battle' | 'boss';
const SCALES: Record<Theme, { root: number; notes: number[]; bpm: number }> = {
  title: { root: 196, notes: [0, 2, 5, 7, 9, 12], bpm: 66 }, phong_chau: { root: 220, notes: [0, 2, 4, 7, 9, 12], bpm: 76 }, long_bien: { root: 196, notes: [0, 3, 5, 7, 10, 12], bpm: 70 }, hai_mon: { root: 247, notes: [0, 2, 5, 7, 9, 12], bpm: 72 }, battle: { root: 220, notes: [0, 3, 5, 7, 10, 12], bpm: 124 }, boss: { root: 185, notes: [0, 1, 5, 7, 8, 12], bpm: 136 },
};
class AudioEngine {
  private ctx: AudioContext | null = null; private mus!: GainNode; private sfx!: GainNode; private noise!: AudioBuffer; private theme: Theme | null = null; private next = 0; private beat = 0; private timer = 0; layer = 1; private vol = { music: 0.6, sfx: 0.8 }; private seed = 5; private phrase: number[] = [];
  unlock(): void {
    if (this.ctx) { void this.ctx.resume(); return; }
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.connect(c.destination); this.mus = c.createGain(); this.sfx = c.createGain(); this.mus.connect(comp); this.sfx.connect(comp); this.volume(this.vol.music, this.vol.sfx);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.timer = window.setInterval(() => this.schedule(), 90); this.next = c.currentTime + 0.1;
    document.addEventListener('visibilitychange', () => { if (document.hidden) void c.suspend(); else { void c.resume(); this.next = c.currentTime + 0.1; } });
  }
  private quiet = false;
  /** Turns the music far down for a quiet scene, and back. */
  hush(on: boolean): void { this.quiet = on; this.volume(this.vol.music, this.vol.sfx); }
  volume(music: number, sfx: number): void { this.vol = { music, sfx }; if (this.ctx) { this.mus.gain.value = music * (this.quiet ? 0.1 : 0.5); this.sfx.gain.value = sfx * 0.8; } }
  play(t: Theme): void { if (t === this.theme) return; this.theme = t; this.beat = 0; if (this.ctx) this.next = this.ctx.currentTime + 0.15; }
  private r(): number { this.seed = (Math.imul(this.seed, 1103515245) + 12345) >>> 0; return this.seed / 4294967296; }
  private schedule(): void {
    if (!this.ctx || !this.theme || this.ctx.state !== 'running') return;
    const s = SCALES[this.theme], step = 60 / s.bpm / 2, fight = this.theme === 'battle' || this.theme === 'boss';
    if (this.next < this.ctx.currentTime) this.next = this.ctx.currentTime + 0.05;
    while (this.next < this.ctx.currentTime + 0.3) {
      const b = this.beat % 32, t = this.next;
      if (b === 0) { let n = 2; this.phrase = Array.from({ length: 16 }, () => { n = Math.max(0, Math.min(5, n + Math.round((this.r() - 0.5) * 3.4))); return this.r() < (fight ? 0.72 : 0.5) ? n : -1; }); }
      const n = this.phrase[b % 16]; if (n >= 0) this.pluck(s.root * Math.pow(2, s.notes[n] / 12), t, fight ? 0.16 : 0.2, this.mus, fight ? 0.5 : 1.3);
      if (b % 16 === 0) this.pad(s.root / 2, t, step * 16, 0.05); if (b % 16 === 8) this.pad((s.root / 2) * Math.pow(2, s.notes[3] / 12), t, step * 8, 0.04);
      if (this.layer > 0.4 && !fight && b % 8 === 4) this.pluck(s.root * 2 * Math.pow(2, s.notes[(b / 4) % 5] / 12), t, 0.08 * this.layer, this.mus, 0.9);
      if (fight) { if ([0, 6, 8, 11, 14].includes(b % 16)) this.drum(t, b % 8 === 0 ? 78 : 118, 0.34, this.mus); if (b % 2) this.hiss(t, 0.05, 5200, 0.05, this.mus); } else if (b % 16 === 0) this.drum(t, 70, 0.18, this.mus);
      this.next += step; this.beat++;
    }
  }
  private env(t: number, v: number, dur: number, out: AudioNode): GainNode { const g = this.ctx!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out); return g; }
  private pluck(f: number, t: number, v: number, out: AudioNode, dur = 1): void { const c = this.ctx!, g = this.env(t, v, dur, out), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + dur * 0.6); lp.connect(g); for (const [w, m, a] of [['triangle', 1, 1], ['sawtooth', 1.003, 0.25]] as const) { const o = c.createOscillator(), q = c.createGain(); o.type = w; q.gain.value = a; o.frequency.setValueAtTime(f * m * 1.02, t); o.frequency.exponentialRampToValueAtTime(f * m, t + 0.05); o.connect(q).connect(lp); o.start(t); o.stop(t + dur); } }
  private pad(f: number, t: number, dur: number, v: number): void { const c = this.ctx!, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.3); g.gain.linearRampToValueAtTime(0, t + dur * 1.1); g.connect(this.mus); for (const m of [1, 1.5, 2.005]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; o.connect(g); o.start(t); o.stop(t + dur * 1.15); } }
  private drum(t: number, f: number, v: number, out: AudioNode): void { const o = this.ctx!.createOscillator(), g = this.env(t, v, 0.42, out); o.frequency.setValueAtTime(f * 2.1, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); o.connect(g); o.start(t); o.stop(t + 0.45); }
  private hiss(t: number, dur: number, f: number, v: number, out: AudioNode): void { const c = this.ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 0.8; s.connect(b).connect(this.env(t, v, dur, out)); s.start(t, Math.random() * 0.5, dur + 0.02); }
  fx(n: 'tap' | 'hit' | 'crit' | 'skill' | 'heal' | 'shield' | 'debuff' | 'death' | 'fire' | 'drum' | 'win' | 'lose' | 'step' | 'bloom' | 'reveal' | 'ssr' | 'coin' | 'level'): void {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime + 0.005, o = this.sfx, seq = (f: number[], d: number, v = 0.2, l = 0.5): void => f.forEach((x, i) => this.pluck(x, t + i * d, v, o, l));
    switch (n) {
      case 'tap': this.pluck(520, t, 0.1, o, 0.1); break; case 'step': this.hiss(t, 0.07, 900, 0.1, o); break;
      case 'hit': this.drum(t, 120, 0.4, o); this.hiss(t, 0.12, 1800, 0.3, o); break; case 'crit': this.drum(t, 90, 0.6, o); this.hiss(t, 0.22, 2600, 0.45, o); this.pluck(880, t, 0.14, o, 0.3); break;
      case 'skill': this.hiss(t, 0.3, 1200, 0.22, o); this.drum(t + 0.05, 80, 0.45, o); break; case 'heal': seq([523, 659, 784], 0.07, 0.14); break; case 'shield': seq([392, 523], 0.05, 0.16, 0.4); break;
      case 'debuff': seq([311, 233], 0.08, 0.14, 0.35); break; case 'death': this.drum(t, 55, 0.5, o); seq([220, 185, 147], 0.1, 0.12); break; case 'fire': this.pluck(988, t, 0.09, o, 0.3); break;
      case 'drum': this.drum(t, 66, 0.9, o); this.hiss(t, 0.08, 500, 0.3, o); break; case 'coin': seq([988, 1319], 0.06, 0.1, 0.25); break; case 'level': seq([523, 659, 784, 1047], 0.06, 0.14, 0.4); break;
      case 'win': seq([392, 523, 659, 784, 1047], 0.12, 0.2, 0.9); this.drum(t, 70, 0.6, o); break; case 'lose': seq([392, 349, 294, 220], 0.2, 0.16, 0.9); break;
      case 'bloom': seq([262, 330, 392, 523, 659, 784, 1047], 0.1, 0.16, 1.6); this.drum(t, 60, 0.8, o); break; case 'reveal': seq([523, 784], 0.08, 0.16); break; case 'ssr': seq([392, 494, 587, 784, 988, 1175], 0.09, 0.2, 1.3); this.drum(t, 55, 0.9, o); this.drum(t + 0.3, 70, 0.7, o); break;
    }
  }
  stop(): void { clearInterval(this.timer); void this.ctx?.close(); this.ctx = null; }
}
export const audio = new AudioEngine();
