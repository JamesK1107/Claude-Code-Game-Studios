import * as THREE from 'three';
import { art, artScale, type Sprite } from '../presentation/art';
import { ease, stage, type View } from '../presentation/stage';
import { FX, fxKey } from '../presentation/fx';
import { groundMaterial, spriteMaterial, type SpriteUniforms } from '../shaders/materials';
import { REGIONS } from '../core/config';
import type { FxId } from '../core/types';
import type { Unit } from '../core/battle/battle';

const POSES = ['idle', 'ready', 'attack', 'cast', 'hit', 'down'] as const;
export type Pose = (typeof POSES)[number];
export const UNIT_H = 3.05;
/** Width and height of a picture in battle space, for a character of this size. */
export const drawn = (s: { k: number; aspect: number }, size: number): [number, number] => { const h = UNIT_H * size * s.k; return [h * s.aspect, h]; };
const PLANE = new THREE.PlaneGeometry(1, 1);
const SHADOW = new THREE.MeshBasicMaterial({ color: '#0d0c14', transparent: true, opacity: 0.3, depthWrite: false });
/** Soft glow behind a figure whose last tier has no battle pictures of its own. */
const auraMaterial = (color: string): THREE.ShaderMaterial => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(color) }, t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float t; uniform float a; void main(){ float r=length(v*vec2(1.,.92)); float w=.04*sin(atan(v.y,v.x)*7.+t*1.6)*smoothstep(.3,.8,r); float g=smoothstep(1.,.25,r+w); gl_FragColor=vec4(mix(c,vec3(1.),.35),g*g*.6*a); }' });
const DISC = new THREE.CircleGeometry(1, 28);

export class UnitView {
  group = new THREE.Group(); mesh: THREE.Mesh; u: SpriteUniforms; shadow: THREE.Mesh; ring: THREE.Mesh; home = new THREE.Vector3(); aura: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> | null = null; poses: Partial<Record<Pose, Sprite>> = {}; pose: Pose = 'idle'; dead = false; artKey: string; private off = Math.random() * 6; gone = false; hidden = false;
  constructor(public unit: Unit, private side: 1 | -1) {
    const m = spriteMaterial(); this.u = m.uniforms; this.mesh = new THREE.Mesh(PLANE, m); this.mesh.frustumCulled = false; this.artKey = unit.art;
    this.shadow = new THREE.Mesh(DISC, SHADOW); this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.02;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 40), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.03;
    if (unit.aura) { this.aura = new THREE.Mesh(PLANE, auraMaterial(unit.color)); this.aura.position.z = -0.05; this.group.add(this.aura); }
    this.fit(); this.group.add(this.shadow, this.ring, this.mesh);
  }
  get size(): number { return (this.unit.scale ?? 1) * artScale(this.artKey); }
  /** Sizes the shadow and turn ring to the current picture. */
  private fit(): void { const s = this.size; this.shadow.scale.set(0.85 * s, 0.34 * s, 1); this.ring.scale.set(1.05 * s, 0.45 * s, 1); if (this.aura) { this.aura.scale.set(2.9 * s, 3.9 * s, 1); this.aura.position.y = 1.35 * s; } }
  get height(): number { return UNIT_H * 0.86 * this.size; }
  async load(): Promise<void> { const key = this.artKey; const idle = await art.sprite(`${key}/idle`); if (this.gone || key !== this.artKey) { art.release(idle.tex); return; } this.poses.idle = idle; this.setPose(this.pose); void Promise.all(POSES.slice(1).map(async (p) => { const s = await art.sprite(`${key}/${p}`); if (this.gone || key !== this.artKey) art.release(s.tex); else { this.poses[p] = s; if (this.pose === p) this.setPose(p); } })); }
  async morph(key: string): Promise<void> { const old = Object.values(this.poses); this.artKey = key; this.poses = {}; this.fit(); await this.load(); old.forEach((s) => art.release(s.tex)); }
  setPose(p: Pose): void {
    this.pose = p; const s = this.poses[p] ?? this.poses.idle; if (!s) return; const [w, h] = drawn(s, this.size);
    const natural = s.real ? s.face ?? (/^(enemies|bosses)/.test(this.artKey) ? 'left' : 'right') : 'right', want = this.side === 1 ? 'right' : 'left';
    this.u.map.value = s.tex; this.u.pivot.value.set(s.px, s.py); this.u.dim.value.set(w * (natural === want ? 1 : -1), h); const im = s.tex.image as { width: number; height: number }; this.u.texel.value.set(1 / im.width, 1 / im.height);
  }
  update(dt: number, t: number): void { this.u.time.value = t + this.off; const f = this.unit.motion === 'floating' && !this.dead; this.mesh.position.y = f ? 0.22 + Math.sin(t * 1.7 + this.off) * 0.08 : 0; this.u.flash.value = Math.max(0, this.u.flash.value - dt * 5); this.u.sway.value *= Math.exp(-dt * 7); if (this.aura) { const q = this.aura.material.uniforms; this.aura.renderOrder = this.mesh.renderOrder - 1; q.a.value = this.dead ? 0 : this.u.alpha.value; if (!stage.reduced) q.t.value = t + this.off; } }
  dispose(): void { this.gone = true; Object.values(this.poses).forEach((s) => art.release(s.tex)); (this.mesh.material as THREE.Material).dispose(); (this.ring.material as THREE.Material).dispose(); this.aura?.material.dispose(); this.ring.geometry.dispose(); this.group.removeFromParent(); }
}

/** Small additive particles, one draw call for the whole battle. */
class Sparks {
  n = 420; pts: THREE.Points; private p: Float32Array; private c: Float32Array; private s: Float32Array; private v: Float32Array; private life: Float32Array; private i = 0;
  constructor() { const g = new THREE.BufferGeometry(); this.p = new Float32Array(this.n * 3).fill(-99); this.c = new Float32Array(this.n * 3); this.s = new Float32Array(this.n); this.v = new Float32Array(this.n * 4); this.life = new Float32Array(this.n); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1));
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, uniforms: { px: { value: 1 } }, vertexShader: 'attribute float size; varying vec3 vC; uniform float px; void main(){ vC=color; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=size*px*300./-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec3 vC; void main(){ vec2 q=abs(gl_PointCoord-.5); if(q.x+q.y>.5) discard; gl_FragColor=vec4(vC,1.); }' })); this.pts.frustumCulled = false; this.pts.renderOrder = 50; }
  burst(at: THREE.Vector3, color: string, n: number, power = 3, size = 0.13, up = 1.5, g = 6): void { const c = new THREE.Color(color); for (let k = 0; k < (stage.reduced ? n / 3 : n); k++) { const i = this.i++ % this.n, a = Math.random() * 6.283, r = power * (0.3 + Math.random() * 0.7); this.p.set([at.x + (Math.random() - 0.5) * 0.4, at.y + (Math.random() - 0.5) * 0.5, at.z + 0.2], i * 3); this.v.set([Math.cos(a) * r, Math.sin(a) * r * 0.8 + up, Math.sin(a) * 0.6, g], i * 4); const w = Math.random() * 0.5; this.c.set([c.r + (1 - c.r) * w, c.g + (1 - c.g) * w, c.b + (1 - c.b) * w], i * 3); this.life[i] = 0.4 + Math.random() * 0.45; this.s[i] = size * (0.5 + Math.random()); } }
  update(dt: number): void { for (let i = 0; i < this.n; i++) { if (this.life[i] <= 0) continue; this.life[i] -= dt; if (this.life[i] <= 0) { this.p[i * 3 + 1] = -99; continue; } this.v[i * 4 + 1] -= this.v[i * 4 + 3] * dt; for (let k = 0; k < 3; k++) this.p[i * 3 + k] += this.v[i * 4 + k] * dt; this.s[i] *= Math.exp(-dt * 1.8); } for (const a of ['position', 'color', 'size']) this.pts.geometry.attributes[a].needsUpdate = true; }
  dispose(): void { this.pts.geometry.dispose(); (this.pts.material as THREE.Material).dispose(); }
}

/** Hand-drawn effect pictures. Boards are kept and used again, so a blow on five targets makes nothing new. */
class FxPool {
  private tex = new Map<FxId, Sprite>(); private idle: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = []; made = 0; private gone = false; group = new THREE.Group();
  async load(): Promise<void> { await Promise.all(FX.filter((f) => art.has(fxKey(f))).map(async (f) => { const s = await art.sprite(fxKey(f)); if (this.gone) art.release(s.tex); else this.tex.set(f, s); })); }
  has(f: FxId | null): boolean { return !!f && this.tex.has(f); }
  /** Shows one picture, tinted. dir -1 mirrors it for the enemy side. */
  play(f: FxId, at: THREE.Vector3, dir: number, size: number, color: string): void {
    const s = this.tex.get(f); if (!s) return; let m = this.idle.pop(); if (!m) { m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = 62; this.made++; this.group.add(m); }
    const o = m, q = o.material, flat = stage.reduced || f === 'shield', turn = flat || f === 'heal' || f === 'fire' ? 0 : (Math.random() - 0.5) * 0.5; if (q.map !== s.tex) { q.map = s.tex; q.needsUpdate = true; } q.color.set(color); o.visible = true; o.position.copy(at); o.position.z += 0.5; o.rotation.z = turn;
    const soft = f === 'shield' || f === 'heal'; void stage.tween(soft ? 0.5 : 0.32, (k) => { const z = size * (stage.reduced ? 1 : 0.7 + 0.45 * ease.out(k)); o.scale.set(z * s.aspect * dir, z, 1); q.opacity = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55; }, ease.line).then(() => { o.visible = false; if (this.gone) q.dispose(); else this.idle.push(o); });
  }
  dispose(): void { this.gone = true; this.tex.forEach((s) => art.release(s.tex)); this.idle.forEach((m) => m.material.dispose()); this.group.removeFromParent(); }
}

export class BattleScene implements View {
  fx = new FxPool();
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100); units = new Map<number, UnitView>(); sparks = new Sparks(); restore = 0.15; private shown = 0.15; private layers: { m: THREE.Mesh; u: SpriteUniforms; s: Sprite; z: number }[] = []; private ground: THREE.Mesh | null = null; private groundTex: THREE.Texture | null = null; private cam = { x: 0, y: 5.3, z: 18.9, shake: 0, focus: 0, fx: 0 }; private dead = false;
  constructor(public region: string) { this.scene.background = new THREE.Color('#cfd4da'); this.scene.add(this.sparks.pts, this.fx.group); }
  async load(): Promise<void> {
    void this.fx.load(); const r = this.region, terrainRegion = REGIONS.some((x) => x.id === r) ? r : 'long_bien';
    const [g, far, mid, near] = await Promise.all([art.sprite(`map/${terrainRegion}/terrain/plain`), art.sprite(`battle_bg/${r}/far`), art.sprite(`battle_bg/${r}/mid`), art.sprite(`battle_bg/${r}/near`)]);
    if (this.dead) { [g, far, mid, near].forEach((s) => art.release(s.tex)); return; }
    const p = REGIONS.find((x) => x.id === r)?.palette ?? { ground: '#8C7CB0', fog: '#CDBFE8' }; this.groundTex = g.tex; g.tex.wrapS = g.tex.wrapT = THREE.RepeatWrapping; g.tex.needsUpdate = true;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 26), groundMaterial(g.tex, p.ground, p.fog)); this.ground.rotation.x = -Math.PI / 2; this.ground.position.set(0, 0, 3.9); this.scene.add(this.ground);
    for (const [s, z, order] of [[far, -13, -20], [mid, -8.6, -19], [near, 5.4, 60]] as const) { const m = spriteMaterial(); m.uniforms.map.value = s.tex; m.uniforms.breathe.value = 0; m.depthTest = order < 0; const mesh = new THREE.Mesh(PLANE, m); mesh.frustumCulled = false; mesh.renderOrder = order; mesh.position.z = z; this.layers.push({ m: mesh, u: m.uniforms, s, z }); this.scene.add(mesh); }
    stage.resize();
  }
  spot(u: Unit): THREE.Vector3 {
    const ally = [[-2.4, 2.2], [-1.8, -2.2], [-5, 3.3], [-4.5, 0.3], [-4.4, -3.6], [-7, -2]], foe = [[2.4, 2.2], [1.8, -2.2], [5, 3.3], [4.5, 0.3], [4.4, -3.6], [7.2, 1]], boss = [[5.2, -0.4], [2.3, 2.7], [2.6, -2.4], [7.3, 3.0], [7.5, -3], [4.4, 3.8]];
    if (u.heir) return new THREE.Vector3(-7.7, 0, 0.6); if (u.boss && (u.scale ?? 1) > 1.2) return new THREE.Vector3(5.2, 0, -0.4);
    const has = u.boss || [...this.units.values()].some((v) => v.unit.boss && v.unit.side === 'enemy'), a = u.side === 'ally' ? ally : has ? boss : foe, q = a[u.slot % a.length]; return new THREE.Vector3(q[0], 0, q[1]);
  }
  async add(u: Unit, enter = true): Promise<void> {
    const v = new UnitView(u, u.side === 'ally' ? 1 : -1); this.units.set(u.uid, v); v.home = this.spot(u); v.group.position.copy(v.home); v.mesh.renderOrder = Math.round(v.home.z * 4) + 20; this.scene.add(v.group); await v.load();
    if (enter) { v.u.alpha.value = 0; const from = v.home.x + (u.side === 'ally' ? -3 : 3); await stage.tween(0.4, (k) => { v.u.alpha.value = k; v.group.position.x = from + (v.home.x - from) * k; }); }
  }
  remove(uid: number): void { this.units.get(uid)?.dispose(); this.units.delete(uid); }
  clearEnemies(): void { for (const [k, v] of this.units) if (v.unit.side === 'enemy') this.remove(k); }
  rearrange(): void { for (const v of this.units.values()) { const to = this.spot(v.unit), a = v.group.position.clone(); v.home = to; v.mesh.renderOrder = Math.round(to.z * 4) + 20; void stage.tween(0.35, (k) => v.group.position.lerpVectors(a, to, k)); } }
  center(uid: number, h = 0.55): THREE.Vector3 { const v = this.units.get(uid); return v ? v.group.position.clone().add(new THREE.Vector3(0, v.height * h, 0)) : new THREE.Vector3(); }
  shake(n: number): void { if (!stage.reduced) this.cam.shake = Math.max(this.cam.shake, n); }
  focus(x: number, amt: number): void { this.cam.fx = x; this.cam.focus = stage.reduced ? 0 : amt; }
  turnRing(uid: number): void { for (const [k, v] of this.units) (v.ring.material as THREE.MeshBasicMaterial).opacity = k === uid ? 0.95 : 0; }

  // ---------- motions ----------
  /** Moves the attacker in, shows the attack pose, calls hit at contact, and comes back. `drawn`: a picture replaces the coded slash. */
  async strike(src: number, targets: number[], anim: 'melee' | 'ranged' | 'cast' | 'smash', hit: () => Promise<void>, drawn = false): Promise<void> {
    const v = this.units.get(src); if (!v) { await hit(); return; } const dir = v.unit.side === 'ally' ? 1 : -1, t = this.units.get(targets[0]), home = v.home.clone(), ord = v.mesh.renderOrder;
    v.setPose('ready'); await stage.tween(anim === 'smash' ? 0.26 : 0.15, (k) => { v.u.squash.value = 0.09 * k; v.group.position.x = home.x - dir * 0.22 * k; });
    if ((anim === 'melee' || anim === 'smash') && t && t !== v) {
      const to = t.group.position.clone(); to.x -= dir * (1.15 + t.size * 0.55); to.z += 0.15; const from = v.group.position.clone(); v.mesh.renderOrder = 58; if (anim === 'smash') this.focus(to.x, 1);
      v.setPose('attack'); v.u.squash.value = -0.05; const lift = anim === 'smash' ? 1.7 : 0.45; await stage.tween(anim === 'smash' ? 0.3 : 0.2, (k) => { v.group.position.lerpVectors(from, to, k); v.mesh.position.y = Math.sin(k * Math.PI) * lift; }, ease.in);
      v.u.squash.value = 0.1; if (!drawn) this.slash(this.center(targets[0]), dir, anim === 'smash' ? 1.7 : 1.05, v.unit.color); await hit(); await stage.wait(anim === 'smash' ? 0.2 : 0.09); v.setPose('idle'); const back = v.group.position.clone(); await stage.tween(0.24, (k) => { v.group.position.lerpVectors(back, home, k); v.u.squash.value = 0.1 * (1 - k); }, ease.inOut);
    } else if (anim === 'ranged') { v.setPose('attack'); v.u.squash.value = -0.03; await Promise.all(targets.map((q) => this.shot(this.center(src, 0.62), this.center(q), v.unit.color))); await hit(); await stage.wait(0.1); v.setPose('idle'); }
    else { v.setPose('cast'); v.u.squash.value = -0.04; this.sparks.burst(this.center(src, 0.4), v.unit.color, 22, 1.6, 0.12, 3.2, 1); await stage.wait(0.24); await hit(); await stage.wait(0.14); v.setPose('idle'); }
    await stage.tween(0.1, (k) => { v.u.squash.value *= 1 - k; v.group.position.x += (home.x - v.group.position.x) * k; }); v.group.position.copy(home); v.mesh.renderOrder = ord; this.focus(0, 0); if (v.dead) v.setPose('down');
  }
  private async shot(a: THREE.Vector3, b: THREE.Vector3, color: string): Promise<void> { const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: false })); m.scale.set(0.95, 0.12, 1); m.renderOrder = 61; m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); this.scene.add(m); await stage.tween(0.2, (k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * 0.45; }, ease.line); m.removeFromParent(); (m.material as THREE.Material).dispose(); }
  slash(at: THREE.Vector3, dir: number, size: number, color: string): void { const m = new THREE.Mesh(PLANE, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(color) } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float k; uniform vec3 c; void main(){ float r=length(v-vec2(-.35,0.)); float a=atan(v.y,v.x+.35); float w=.26*(1.-k)*cos(a*.9); float e=smoothstep(w,w*.35,abs(r-.86))*step(abs(a),1.45); if(e<.02) discard; gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.5,1.,e)),e*(1.-k*k)); }' })); m.position.copy(at); m.position.z += 0.5; m.scale.set(3 * size * dir, 3 * size, 1); m.rotation.z = (Math.random() - 0.5) * 1.1; m.renderOrder = 62; this.scene.add(m); void stage.tween(0.28, (k) => { (m.material as THREE.ShaderMaterial).uniforms.k.value = k; }).then(() => { m.removeFromParent(); (m.material as THREE.Material).dispose(); }); }
  /** Plays a picture on a unit, in the color of whoever caused it. */
  effect(f: FxId, uid: number, src: number | undefined): void { const v = this.units.get(uid); if (!v) return; const by = (src !== undefined && this.units.get(src)) || v; this.fx.play(f, this.center(uid), by.unit.side === 'ally' ? 1 : -1, UNIT_H * (f === 'smash' ? 1.25 : f === 'shield' ? 1.1 : 0.95) * Math.max(0.8, v.size), by.unit.color); }
  hurt(uid: number, crit: boolean, color = '#ffffff'): void { const v = this.units.get(uid); if (!v) return; v.u.flashColor.value.set(color); v.u.flash.value = 0.85; const d = v.unit.side === 'ally' ? -1 : 1; v.u.sway.value = d * (crit ? 0.075 : 0.045); this.sparks.burst(this.center(uid), crit ? '#FFD34D' : '#ffffff', crit ? 26 : 11, crit ? 5 : 3.2); if (!v.dead) { v.setPose('hit'); void stage.tween(crit ? 0.3 : 0.2, (k) => { v.group.position.x = v.home.x + d * Math.sin(k * Math.PI) * (crit ? 0.42 : 0.2); }).then(() => { if (!v.dead && v.pose === 'hit') v.setPose('idle'); }); } if (crit) this.shake(0.22); }
  buff(uid: number, color: string): void { const v = this.units.get(uid); if (v) { v.u.flashColor.value.set(color); v.u.flash.value = 0.5; this.sparks.burst(this.center(uid, 0.25), color, 13, 1.1, 0.11, 2.6, 0.6); } }
  async die(uid: number): Promise<void> { const v = this.units.get(uid); if (!v) return; v.dead = true; v.setPose('down'); v.u.breathe.value = 0; this.sparks.burst(this.center(uid, 0.3), '#F2B33D', 24, 1.6, 0.13, 3, -1); await stage.wait(0.16); await stage.tween(0.5, (k) => { v.u.dissolve.value = k; v.shadow.scale.setScalar(0.85 * v.size * (1 - k)); }, ease.line); v.group.visible = false; }
  async revive(uid: number): Promise<void> { const v = this.units.get(uid); if (!v) return; v.dead = false; v.group.visible = true; v.setPose('idle'); v.u.breathe.value = 1; v.shadow.scale.set(0.85 * v.size, 0.34 * v.size, 1); this.buff(uid, '#F2B33D'); await stage.tween(0.5, (k) => { v.u.dissolve.value = 1 - k; }); }
  async vanish(uid: number, on: boolean, to?: number): Promise<void> { const v = this.units.get(uid); if (!v) return; v.hidden = on; const a = v.group.position.clone(), b = on && to ? this.units.get(to)!.group.position.clone() : v.home.clone(); v.group.visible = true; await stage.tween(0.4, (k) => { v.group.position.lerpVectors(a, b, k); v.group.scale.setScalar(on ? 1 - 0.85 * k : 0.15 + 0.85 * k); }); v.group.visible = !on; }
  async win(): Promise<void> { this.restore = 1; for (const v of this.units.values()) if (v.unit.side === 'ally' && !v.dead) { v.setPose('cast'); this.buff(v.unit.uid, '#F2B33D'); void stage.tween(0.6, (k) => { v.group.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.3; }); } await stage.wait(1.1); }

  update(dt: number, t: number): void {
    this.shown += (this.restore - this.shown) * Math.min(1, dt * 1.6); for (const l of this.layers) l.u.restore.value = this.shown; if (this.ground) (this.ground.material as THREE.ShaderMaterial).uniforms.restore.value = this.shown;
    for (const v of this.units.values()) v.update(dt, t); this.sparks.update(dt);
    const c = this.cam; c.shake *= Math.exp(-dt * 9); c.x += (c.fx * 0.3 * c.focus - c.x) * Math.min(1, dt * 7); const z = this.baseZ - 2.6 * c.focus; c.z += (z - c.z) * Math.min(1, dt * 7);
    this.camera.position.set(c.x + Math.sin(t * 0.25) * 0.14 + (Math.random() - 0.5) * c.shake, c.y + (Math.random() - 0.5) * c.shake, c.z); this.camera.lookAt(c.x * 0.8, 1.5, 0);
    for (const l of this.layers) l.m.position.x = -c.x * (l.z < 0 ? 0.12 : -0.2);
  }
  private baseZ = 18.9;
  resize(w: number, h: number): void {
    const a = w / h; this.baseZ = a >= 1.75 ? 18.9 : 18.9 * (1.75 / a); this.cam.z = this.baseZ; const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    // Each layer covers the view at its own depth, so nothing shows past the edges from 16:9 to 21:9.
    for (const l of this.layers) { const d = this.baseZ - l.z, H = 2 * d * tan, W = Math.max(H * a * 1.12, H * l.s.aspect * (l.z > 0 ? 0.6 : 0.95)), hh = W / l.s.aspect; l.u.dim.value.set(W, hh); l.u.pivot.value.set(0.5, 1); l.m.position.y = l.z > 0 ? -1.35 : l.z < -10 ? -hh * 0.24 : -hh * 0.16; }
    (this.sparks.pts.material as THREE.ShaderMaterial).uniforms.px.value = h / 700;
  }
  /** Screen position in CSS pixels, for HTML bars and numbers. */
  project(p: THREE.Vector3, w: number, h: number): { x: number; y: number } { const q = p.clone().project(this.camera); return { x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h }; }
  dispose(): void { this.dead = true; for (const k of [...this.units.keys()]) this.remove(k); for (const l of this.layers) { art.release(l.s.tex); (l.m.material as THREE.Material).dispose(); } if (this.ground) { this.ground.geometry.dispose(); (this.ground.material as THREE.Material).dispose(); } if (this.groundTex) art.release(this.groundTex); this.sparks.dispose(); this.fx.dispose(); }
}
