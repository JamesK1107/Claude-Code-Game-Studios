import * as THREE from 'three';
import { art, type Sprite } from '../presentation/art';
import { ease, stage, type View } from '../presentation/stage';
import { INK } from '../shaders/materials';
import { mapOf, type GameState } from '../core/game';
import { regionDef, type Terrain } from '../core/config';
import type { WorldMap } from '../core/world';

const ORDER: Terrain[] = ['plain', 'road', 'forest', 'hill', 'river', 'mountain'];
const RISE: Record<Terrain, number> = { plain: 0, road: 0, forest: 0.05, hill: 0.3, river: -0.16, mountain: 0.75 };
/** Which fishing village stands after each answer to scene 14. */
const FEUD: Record<string, string> = { son: 'village_dike', thuy: 'village_wharf', both: 'village_both' };
const hash = (x: number, y: number, k = 0): number => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Upright picture facing the fixed camera. Color and visibility come from the land mask at its tile. */
function boardMaterial(s: Sprite, mask: THREE.Texture, n: number, always = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: s.tex }, mask: { value: mask }, n: { value: n }, time: { value: 0 }, always: { value: always ? 1 : 0 }, sway: { value: 0 } },
    vertexShader: `uniform sampler2D mask; uniform float n,time,always,sway; varying vec2 vUv; varying vec2 vM;
    void main(){ vUv=uv; vec4 base=instanceMatrix*vec4(0.,0.,0.,1.); vec2 m=texture2D(mask,(base.xz+.5)/n).rg; vM=max(m.rg,vec2(always)); vec4 w=instanceMatrix*vec4(position,1.); w.x+=sin(time*1.6+base.x*2.+base.z)*sway*max(position.y,0.); w.z-=(w.y-base.y)*.32; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec2 vM; ${INK}
    void main(){ if(vM.y<.5) discard; vec4 c=texture2D(map,vUv); if(c.a<.42) discard; gl_FragColor=vec4(mix(inkLook(c.rgb),c.rgb,smoothstep(0.,1.,vM.x)),1.);
      #include <colorspace_fragment>
    }` });
}
function boardGeo(s: Sprite): THREE.BufferGeometry { const g = new THREE.PlaneGeometry(s.aspect, 1); g.translate(s.aspect * (0.5 - s.px), s.py - 0.5, 0); g.scale(s.k, s.k, 1); return g; }

export class WorldScene implements View {
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 80);
  target = new THREE.Vector3(); private look = new THREE.Vector3(); zoom = 0.86; follow = true; walking = false; moving = false;
  private m: WorldMap; private n: number; private mask: THREE.DataTexture; private cur: Float32Array; private goal: Float32Array; private wait: Float32Array; private busy = true; private tiles: THREE.DataTexture | null = null;
  private ground!: THREE.Mesh; private mats: THREE.ShaderMaterial[] = []; private texs: THREE.Texture[] = []; private geos: THREE.BufferGeometry[] = []; private corner: Float32Array; private heir: THREE.InstancedMesh | null = null; private heirS: Partial<Record<'front' | 'back', { tex: THREE.Texture; geo: THREE.BufferGeometry }>> = {}; heirPos = new THREE.Vector3(); private roam = new Map<number, { mesh: THREE.InstancedMesh; pos: THREE.Vector3; to: THREE.Vector3; k: number }>(); private path = new THREE.Group(); private dead = false; private leads = new Map<string, Promise<Sprite>>(); ready = false;
  constructor(private s: GameState, public region = s.region) {
    this.m = mapOf(s, region); const n = (this.n = this.m.size); const pal = regionDef(region).palette; this.scene.background = new THREE.Color(pal.fog).lerp(new THREE.Color('#ffffff'), 0.25);
    this.cur = new Float32Array(n * n * 2); this.goal = new Float32Array(n * n * 2); this.wait = new Float32Array(n * n);
    this.mask = new THREE.DataTexture(new Uint8Array(n * n * 4), n, n); this.mask.minFilter = this.mask.magFilter = THREE.LinearFilter; this.corner = new Float32Array((n + 1) * (n + 1));
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { let h = 0, c = 0; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < n && Y < n) { h += RISE[this.m.tiles[Y * n + X]]; c++; } } this.corner[y * (n + 1) + x] = h / c; }
    this.sync(true); const R = s.regions[region]; this.heirPos.copy(this.at(R.x, R.y)); this.target.copy(this.heirPos); this.look.copy(this.target); this.scene.add(this.path);
  }
  /** World position of a tile's middle. */
  at(x: number, y: number): THREE.Vector3 { const n = this.n + 1, X = Math.max(0, Math.min(this.n - 1, x)), Y = Math.max(0, Math.min(this.n - 1, y)), c = this.corner; return new THREE.Vector3(x, (c[Y * n + X] + c[Y * n + X + 1] + c[(Y + 1) * n + X] + c[(Y + 1) * n + X + 1]) / 4, y); }
  async load(): Promise<void> {
    const n = this.n, r = this.region, pal = regionDef(r).palette, tex = await Promise.all(ORDER.map((t) => art.sprite(`map/${r}/terrain/${t}`))); if (this.dead) { tex.forEach((t) => art.release(t.tex)); return; }
    this.texs.push(...tex.map((t) => t.tex)); for (const t of tex) { t.tex.wrapS = t.tex.wrapT = THREE.RepeatWrapping; t.tex.needsUpdate = true; }
    const tiles = new THREE.DataTexture(new Uint8Array(n * n * 4), n, n); this.m.tiles.forEach((t, i) => { (tiles.image.data as Uint8Array)[i * 4] = ORDER.indexOf(t); }); tiles.needsUpdate = true; this.tiles = tiles;
    const g = new THREE.PlaneGeometry(n, n, n, n); g.rotateX(-Math.PI / 2); g.translate(n / 2 - 0.5, 0, n / 2 - 0.5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, this.corner[i]); g.computeVertexNormals(); this.geos.push(g);
    const mat = new THREE.ShaderMaterial({ uniforms: { t0: { value: tex[0].tex }, t1: { value: tex[1].tex }, t2: { value: tex[2].tex }, t3: { value: tex[3].tex }, t4: { value: tex[4].tex }, t5: { value: tex[5].tex }, tiles: { value: tiles }, mask: { value: this.mask }, n: { value: n }, time: { value: 0 }, fog: { value: (this.scene.background as THREE.Color).clone() }, sky: { value: new THREE.Color(pal.sky) } },
      vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D t0,t1,t2,t3,t4,t5,tiles,mask; uniform float n,time; uniform vec3 fog,sky; varying vec3 vP; varying vec3 vN; ${INK}
      float kind(vec2 p){ return floor(texture2D(tiles,clamp((floor(p+.5)+.5)/n,0.,1.)).r*255.+.5); }
      void main(){ vec2 p=vP.xz; vec2 j=vec2(vnoise(p*2.3),vnoise(p*2.3+31.))-.5; vec2 q=p+j*.52; float k=kind(q); vec2 u=p*.5;
        vec3 a0=texture2D(t0,u).rgb,a1=texture2D(t1,u).rgb,a2=texture2D(t2,u).rgb,a3=texture2D(t3,u).rgb,a4=texture2D(t4,u+vec2(time*.018,sin(time*.5)*.012)).rgb,a5=texture2D(t5,u).rgb;
        vec3 c=k<.5?a0:k<1.5?a1:k<2.5?a2:k<3.5?a3:k<4.5?a4:a5;
        float e=.055; float ed=step(.5,abs(kind(q+vec2(e,0.))-k))+step(.5,abs(kind(q+vec2(0.,e))-k)); if(ed>0.&&(k>3.5||kind(q+vec2(e,0.))>3.5||kind(q+vec2(0.,e))>3.5)) c*=.42; else if(ed>0.) c*=.84;
        float l=dot(normalize(vN),normalize(vec3(-.55,.8,.25))); c*=l<.62?.74:l<.74?.9:1.06; vec2 m=texture2D(mask,(p+.5)/n).rg; float w=vnoise(p*3.1)*.36-.18; float col=smoothstep(.38,.62,m.r+w*step(.02,m.r)*step(m.r,.98));
        vec3 g=mix(inkLook(c),c,col); g+=vec3(1.,.82,.4)*smoothstep(.14,.0,abs(m.r+w-.5))*step(.03,m.r)*step(m.r,.97)*.5;
        float s=smoothstep(.3,.75,m.g+(vnoise(p*1.7)-.5)*.35); vec2 cp=p*.8+vec2(time*.05,0.); float cn=vnoise(cp)+.5*vnoise(cp*2.3); vec3 cl=fog-.06*step(.72,cn)-.05*step(.95,cn); gl_FragColor=vec4(mix(cl,g,s),1.);
        #include <colorspace_fragment>
      }` }); this.ground = new THREE.Mesh(g, mat); this.mats.push(mat); this.scene.add(this.ground);
    await Promise.all([this.props(), this.sites(), this.hero()]); if (this.dead) return; this.syncRoam(); this.ready = true;
  }
  private async board(key: string, list: { x: number; y: number; s: number; dx?: number; dy?: number }[], sway = 0): Promise<void> {
    if (!list.length) return; const s = await art.sprite(key); if (this.dead) { art.release(s.tex); return; } this.texs.push(s.tex); const g = boardGeo(s), mat = boardMaterial(s, this.mask, this.n); mat.uniforms.sway.value = sway; this.geos.push(g); this.mats.push(mat);
    const mesh = new THREE.InstancedMesh(g, mat, list.length), M = new THREE.Matrix4(); mesh.frustumCulled = false; list.forEach((q, i) => { const p = this.at(q.x, q.y); M.makeScale(q.s, q.s, q.s).setPosition(p.x + (q.dx ?? 0), p.y, p.z + (q.dy ?? 0)); mesh.setMatrixAt(i, M); }); this.scene.add(mesh);
  }
  private async props(): Promise<void> {
    const n = this.n, nail = this.m.sites.find((q) => q.id === 'nail')!, lush = this.region === 'phong_chau' && this.s.choices.wood === 'forest', out: Record<string, { x: number; y: number; s: number; dx: number; dy: number }[]> = {}, near = new Set(this.m.sites.map((q) => q.y * n + q.x));
    const add = (k: string, x: number, y: number, s: number, i: number): void => { (out[k] ??= []).push({ x, y, s: s * (0.85 + hash(x, y, i + 9) * 0.35), dx: (hash(x, y, i + 1) - 0.5) * 0.72, dy: (hash(x, y, i + 2) - 0.5) * 0.72 }); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (near.has(y * n + x)) continue; const t = this.m.tiles[y * n + x], q = hash(x, y);
      if (lush && Math.hypot(x - nail.x, y - nail.y) < 5 && ['plain', 'forest', 'hill'].includes(t)) { add('tree_a', x, y, 0.9, 20); if (q > 0.35) add('tree_b', x, y, 0.8, 24); }
      if (t === 'forest') { add(q < 0.6 ? 'tree_a' : 'tree_b', x, y, 0.95, 3); add(q < 0.3 ? 'tree_b' : 'tree_a', x, y, 0.8, 6); if (q > 0.5) add('bush', x, y, 0.45, 12); }
      else if (t === 'hill') { if (q < 0.4) add('bush', x, y, 0.5, 3); else if (q < 0.6) add('rock_a', x, y, 0.5, 3); else if (q < 0.75) add('tree_a', x, y, 0.75, 3); }
      else if (t === 'mountain') { add(q < 0.5 ? 'rock_a' : 'rock_b', x, y, 1.25, 3); if (q > 0.6) add('tree_a', x, y, 0.6, 7); }
      else if (t === 'river') { if (q < 0.06) add('boat', x, y, 0.6, 3); }
      else if (t === 'road') { if (q < 0.07) add('lantern', x, y, 0.55, 3); else if (q < 0.12) add('sign', x, y, 0.5, 3); }
      else if (q < 0.3) add('grass', x, y, 0.34, 3); else if (q < 0.42) add('flower', x, y, 0.34, 3); else if (q < 0.5) add('tree_b', x, y, 0.8, 3);
    }
    await Promise.all(Object.entries(out).map(([k, l]) => this.board(`map/${this.region}/props/${k}`, l, k.startsWith('tree') ? 0.03 : k === 'grass' ? 0.06 : 0)));
  }
  private async sites(): Promise<void> { const by: Record<string, { x: number; y: number; s: number }[]> = {}; for (const q of this.m.sites) if (q.type !== 'event' && q.type !== 'npc') (by[q.type === 'village' && this.region === 'hai_mon' ? FEUD[this.s.choices.feud] ?? q.type : q.type] ??= []).push({ x: q.x, y: q.y, s: q.type === 'nail' ? 2 : q.type === 'landmark' ? 1.7 : 1.35 }); 
    const near = (id: string): { x: number; y: number } => this.m.sites.find((q) => q.id === id)!, more: Promise<void>[] = [], v = near('village'), k = near('market');
    // What the player chose stays on the land: a new house, or a fox selling fish at the market.
    if (this.region === 'phong_chau' && this.s.choices.wood === 'house') more.push(this.board('map/phong_chau/sites/village', [{ x: v.x, y: v.y, s: 0.85, dx: -0.85, dy: 0.5 }]));
    if (this.region === 'long_bien' && this.s.choices.fox === 'spare') more.push(this.board('enemies/cao_con/idle', [{ x: k.x, y: k.y, s: 0.7, dx: 0.85, dy: 0.45 }]));
    await Promise.all([...more, ...Object.entries(by).map(([k, l]) => this.board(`map/${this.region}/sites/${k}`, l))]); }
  private async hero(): Promise<void> { const [a, b] = await Promise.all([art.sprite(`heir/${this.s.gender}/map_front`), art.sprite(`heir/${this.s.gender}/map_back`)]); if (this.dead) { art.release(a.tex); art.release(b.tex); return; } const g = boardGeo(a), gb = boardGeo(b), m = boardMaterial(a, this.mask, this.n, true); this.heirS = { front: { tex: a.tex, geo: g }, back: { tex: b.tex, geo: gb } }; this.texs.push(a.tex, b.tex); this.geos.push(g, gb); this.mats.push(m); this.heir = new THREE.InstancedMesh(g, m, 1); this.heir.frustumCulled = false; this.scene.add(this.heir); this.face('front', false); }
  private flip = false;
  /** The two pictures may differ in shape, so each brings its own board. */
  face(d: 'front' | 'back', flip: boolean): void { const s = this.heirS[d]; if (!this.heir || !s) return; this.heir.geometry = s.geo; (this.heir.material as THREE.ShaderMaterial).uniforms.map.value = s.tex; this.flip = flip; }
  /** Reads the land state from the save. A new bloom spreads out from its center. */
  sync(now = false, from?: { x: number; y: number }): void { const R = this.s.regions[this.region], n = this.n; for (let i = 0; i < n * n; i++) { const a = R.restored[i] === '1' ? 1 : 0, b = R.seen[i] === '1' ? 1 : 0; if (from && a !== this.goal[i * 2]) this.wait[i] = Math.hypot((i % n) - from.x, ((i / n) | 0) - from.y) * (n > 10 ? 0.14 : 0.1); this.goal[i * 2] = a; this.goal[i * 2 + 1] = b; if (now) { this.cur[i * 2] = a; this.cur[i * 2 + 1] = b; } } this.busy = true; }
  syncRoam(): void {
    const list = this.s.regions[this.region].roam, live = new Set(list.map((q) => q.id));
    for (const [id, o] of this.roam) if (!live.has(id)) { o.mesh.removeFromParent(); this.roam.delete(id); }
    for (const q of list) { const o = this.roam.get(q.id), p = this.at(q.x, q.y); if (o) { if (!o.to.equals(p)) { o.pos.copy(o.to); o.to.copy(p); o.k = 0; } continue; }
      if (!this.leads.has(q.lead)) this.leads.set(q.lead, art.sprite(`enemies/${q.lead}/idle`).then((s) => { if (this.dead) art.release(s.tex); else this.texs.push(s.tex); return s; }));
      void this.leads.get(q.lead)!.then((s) => { if (this.dead || this.roam.has(q.id) || !this.s.regions[this.region].roam.includes(q)) return; const g = boardGeo(s), m = boardMaterial(s, this.mask, this.n); this.geos.push(g); this.mats.push(m); const mesh = new THREE.InstancedMesh(g, m, 1); mesh.frustumCulled = false; this.scene.add(mesh); this.roam.set(q.id, { mesh, pos: this.at(q.x, q.y), to: this.at(q.x, q.y), k: 1 }); }); }
  }
  async walk(x: number, y: number): Promise<void> { const a = this.heirPos.clone(), b = this.at(x, y), dx = b.x - a.x, dz = b.z - a.z; this.face(dz < -0.1 ? 'back' : 'front', dx < -0.1); this.moving = true; this.follow = true; await stage.tween(0.2, (k) => { this.heirPos.lerpVectors(a, b, k); this.heirPos.y += Math.sin(k * Math.PI) * 0.12; }, ease.line); this.moving = false; }
  showPath(list: { x: number; y: number }[]): void { for (const c of [...this.path.children]) { c.removeFromParent(); } if (!list.length) return; const g = new THREE.CircleGeometry(0.13, 12); g.rotateX(-Math.PI / 2); const m = new THREE.MeshBasicMaterial({ color: '#E0392B' }), e = new THREE.MeshBasicMaterial({ color: '#F2B33D' }); this.geos.push(g); list.forEach((q, i) => { const o = new THREE.Mesh(g, i === list.length - 1 ? e : m); o.position.copy(this.at(q.x, q.y)); o.position.y += 0.1; if (i === list.length - 1) o.scale.setScalar(2); this.path.add(o); }); }
  private ray = new THREE.Raycaster();
  pick(nx: number, ny: number): { x: number; y: number } | null { if (!this.ground) return null; this.ray.setFromCamera(new THREE.Vector2(nx, ny), this.camera); const h = this.ray.intersectObject(this.ground)[0]; if (!h) return null; const x = Math.round(h.point.x), y = Math.round(h.point.z); return x < 0 || y < 0 || x >= this.n || y >= this.n ? null : { x, y }; }
  pan(dx: number, dy: number): void { this.follow = false; const k = 0.017 * this.zoom; this.target.x = Math.max(0, Math.min(this.n, this.target.x - dx * k)); this.target.z = Math.max(0, Math.min(this.n, this.target.z - dy * k * 1.3)); }
  lookAt(x: number, y: number): void { this.follow = false; this.target.copy(this.at(x, y)); }
  update(dt: number, t: number): void {
    if (this.busy) { let more = false; const d = this.mask.image.data as Uint8Array; for (let i = 0; i < this.n * this.n; i++) { for (const k of [0, 1]) { const j = i * 2 + k; if (k === 0 && this.wait[i] > 0) { this.wait[i] -= dt; more = true; } else if (this.cur[j] !== this.goal[j]) { const s = this.goal[j] - this.cur[j], v = dt * (k ? 3 : 1.5); this.cur[j] = Math.abs(s) <= v ? this.goal[j] : this.cur[j] + Math.sign(s) * v; more = true; } d[i * 4 + k] = this.cur[j] * 255; } d[i * 4 + 3] = 255; } this.mask.needsUpdate = true; this.busy = more; }
    for (const m of this.mats) m.uniforms.time.value = t;
    if (this.follow) this.target.lerp(this.heirPos, Math.min(1, dt * 6)); this.look.lerp(this.target, Math.min(1, dt * 8)); const z = this.zoom * this.fit; this.camera.position.set(this.look.x, this.look.y + 8.4 * z, this.look.z + 7 * z); this.camera.lookAt(this.look.x, this.look.y + 0.2, this.look.z);
    const M = new THREE.Matrix4(); if (this.heir) { const s = 1.25, b = this.moving ? 1 : 1 + Math.sin(t * 2.4) * 0.012; M.makeScale(this.flip ? -s : s, s * b, s).setPosition(this.heirPos.x, this.heirPos.y, this.heirPos.z + 0.12); this.heir.setMatrixAt(0, M); this.heir.instanceMatrix.needsUpdate = true; }
    for (const o of this.roam.values()) { o.k = Math.min(1, o.k + dt * 4); const p = o.pos.clone().lerp(o.to, o.k); M.makeScale(1.05, 1.05 * (1 + Math.sin(t * 2.2 + p.x) * 0.02), 1.05).setPosition(p.x, p.y + Math.sin(o.k * Math.PI) * 0.12, p.z); o.mesh.setMatrixAt(0, M); o.mesh.instanceMatrix.needsUpdate = true; }
    this.path.visible = this.path.children.length > 0;
  }
  private fit = 1;
  resize(w: number, h: number): void { this.fit = Math.max(1, 1.5 / (w / h)); }
  project(p: THREE.Vector3, w: number, h: number): { x: number; y: number; on: boolean } { const q = p.clone().project(this.camera); return { x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h, on: Math.abs(q.x) < 1.1 && Math.abs(q.y) < 1.1 && q.z < 1 }; }
  dispose(): void { this.dead = true; this.texs.forEach((t) => art.release(t)); this.geos.forEach((g) => g.dispose()); this.mats.forEach((m) => m.dispose()); this.mask.dispose(); this.tiles?.dispose(); }
}
