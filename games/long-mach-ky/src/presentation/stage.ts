import * as THREE from 'three';
export interface View { scene: THREE.Scene; camera: THREE.PerspectiveCamera; update(dt: number, t: number): void; resize(w: number, h: number): void; dispose(): void }
interface Tw { t: number; d: number; f: (k: number) => void; done: () => void }
export const ease = { out: (k: number): number => 1 - Math.pow(1 - k, 3), in: (k: number): number => k * k * k, inOut: (k: number): number => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), back: (k: number): number => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2), line: (k: number): number => k };

class Stage {
  renderer!: THREE.WebGLRenderer; view: View | null = null; speed = 1; reduced = false; private tw: Tw[] = []; private timer = new THREE.Timer(); private ratio = 2; private slow = 0; private fast = 0; frame = 0; ms = 16; private hold = 0;
  init(canvas: HTMLCanvasElement): void {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.ratio = Math.min(2, window.devicePixelRatio); this.renderer.setPixelRatio(this.ratio); this.renderer.setClearColor('#1B1A26');
    this.timer.connect(document); canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!);
    this.renderer.setAnimationLoop((t) => this.tick(t)); this.resize();
  }
  resize(): void { const p = this.renderer.domElement.parentElement!, w = Math.max(1, p.clientWidth), h = Math.max(1, p.clientHeight); this.renderer.setSize(w, h, false); if (this.view) { this.view.camera.aspect = w / h; this.view.resize(w, h); this.view.camera.updateProjectionMatrix(); } }
  show(v: View | null): void { const old = this.view; this.view = v; old?.dispose(); this.resize(); }
  private tick(now: number): void {
    this.timer.update(now); const raw = this.timer.getDelta(), dt = Math.min(raw, 0.1); this.frame++; this.ms += (raw * 1000 - this.ms) * 0.05; this.adapt(raw);
    if (this.hold > 0) this.hold -= dt; else { const d = dt * this.speed; for (const w of [...this.tw]) { w.t += d; const k = Math.min(1, w.t / w.d); w.f(k); if (k >= 1) { this.tw.splice(this.tw.indexOf(w), 1); w.done(); } } }
    if (this.view) { this.view.update(dt * this.speed, this.timer.getElapsed()); this.renderer.render(this.view.scene, this.view.camera); }
  }
  /** Lowers the drawing resolution when frames stay slow, and never raises it above the start value. */
  private adapt(raw: number): void { if (raw > 0.2) return; if (raw > 0.024) { this.slow++; this.fast = 0; } else { this.fast++; if (this.fast > 30) this.slow = 0; } if (this.slow > 90 && this.ratio > 0.8) { this.ratio = Math.max(0.8, this.ratio - 0.3); this.renderer.setPixelRatio(this.ratio); this.resize(); this.slow = 0; } }
  tween(d: number, f: (k: number) => void, e: (k: number) => number = ease.out): Promise<void> { return new Promise((done) => { f(e(0)); this.tw.push({ t: 0, d: Math.max(0.001, d), f: (k) => f(e(k)), done }); }); }
  wait(d: number): Promise<void> { return this.tween(d, () => undefined); }
  hitStop(s: number): void { if (!this.reduced) this.hold = Math.max(this.hold, s / this.speed); }
  finishAll(): void { for (const w of this.tw.splice(0)) { w.f(1); w.done(); } }
}
export const stage = new Stage();
