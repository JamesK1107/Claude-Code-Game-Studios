// PROTOTYPE - NOT FOR PRODUCTION
// Nét mực cho đòn đánh: quét ra rất nhanh, rồi tan theo vân nhiễu. Hình lấy từ một tờ 8 ô (art.json, effects.muc).
import * as THREE from 'three';

const RAD = Math.PI / 180;
// Nét trong tờ hình đều hướng sang phải. foot: điểm đặt trong ô; wipe: 0 dọc theo x, 1 từ trên xuống, 2 xoay vòng, 3 từ tâm ra, 4 từ dưới lên.
const CELLS = {
  chem: { foot: [0.22, 0.5], reach: 0.65, wipe: 1 },
  'chem-len': { foot: [0.18, 0.4], reach: 0.72, wipe: 0 },
  vong: { foot: [0.5, 0.5], reach: 0.4, wipe: 2 },
  dam: { foot: [0.05, 0.53], reach: 0.9, wipe: 0 },
  no: { foot: [0.42, 0.48], reach: 0.5, wipe: 3 },
  chuong: { foot: [0.2, 0.5], reach: 0.72, wipe: 0 },
  bang: { foot: [0.5, 0.05], reach: 0.9, wipe: 4 },
  bui: { foot: [0.9, 0.03], reach: 0.9, wipe: 0 },
};
const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const card = new THREE.PlaneGeometry(1, 1);

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const fragmentShader = `uniform sampler2D map; uniform vec4 rect; uniform vec3 color; uniform vec2 foot; uniform float wipe, reveal, fade, seed, alpha, glow; varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + seed) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  void main(){
    vec4 c = texture2D(map, rect.xy + clamp(vUv, 0.004, 0.996) * rect.zw);
    vec2 p = vUv - vec2(0.5);
    float w = wipe < 0.5 ? vUv.x : wipe < 1.5 ? 1.0 - vUv.y : wipe < 2.5 ? fract(0.62 - atan(p.y, p.x) / 6.2832) : wipe < 3.5 ? length(vUv - foot) * 1.7 : vUv.y;
    float n = noise(vUv * 9.0) * 0.65 + noise(vUv * 23.0) * 0.35;
    float o = c.a * smoothstep(w - 0.02, w + 0.12, reveal * 1.14) * smoothstep(fade * 1.25 - 0.25, fade * 1.25, n + 0.02);
    vec2 edge = smoothstep(vec2(0.0), vec2(0.12), vUv) * smoothstep(vec2(0.0), vec2(0.12), 1.0 - vUv);
    vec2 q = rect.xy + clamp(vUv, 0.06, 0.94) * rect.zw;
    float halo = glow * (texture2D(map, q, 3.6).a * 0.6 + texture2D(map, q, 4.8).a * 0.5) * edge.x * edge.y * smoothstep(w - 0.15, w + 0.2, reveal * 1.2) * (1.0 - fade) * (1.0 - fade);
    if ((o + halo) * alpha < 0.012) discard;
    float light = dot(c.rgb, vec3(0.333));
    vec3 ink = mix(color * (0.35 + 0.95 * light), vec3(1.0, 0.99, 0.95), smoothstep(0.62, 0.95, light) * 0.9 * (1.0 - fade * 0.7));
    gl_FragColor = vec4(mix(color, ink, step(0.004, o)), 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * (o + halo * 0.85) * alpha, (o * mix(1.0, 0.72, glow) + halo * 0.12) * alpha); // nhân sẵn độ trong, quầng thì cộng sáng
  }`;

/** Tờ mực tạm khi chưa có hình: mỗi ô một nét đơn giản. */
function drawn() {
  const el = document.createElement('canvas');
  el.width = 1024; el.height = 512;
  const c = el.getContext('2d');
  const cell = (i, fn) => { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 256); c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round'; fn(); c.restore(); };
  const arc = (x, y, r, a, b, w) => { for (let k = 0; k < 1; k += 0.02) { c.lineWidth = 2 + w * Math.sin(k * Math.PI); c.beginPath(); c.arc(x, y, r, a + (b - a) * k, a + (b - a) * (k + 0.03)); c.stroke(); } };
  const rays = (x, y, n, r) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; c.beginPath(); c.moveTo(x + Math.cos(a - 0.2) * 14, y + Math.sin(a - 0.2) * 14); c.lineTo(x + Math.cos(a) * r * (0.6 + 0.4 * ((i * 7) % 5) / 4), y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + 0.2) * 14, y + Math.sin(a + 0.2) * 14); c.fill(); } };
  cell(0, () => arc(120, 128, 100, -1.5, 1.6, 34));
  cell(1, () => arc(0, 10, 230, 1.35, 0.1, 30));
  cell(2, () => arc(128, 128, 92, -3.6, 1.8, 30));
  cell(3, () => { c.beginPath(); c.moveTo(20, 110); c.lineTo(250, 122); c.lineTo(20, 134); c.fill(); });
  cell(4, () => rays(108, 128, 9, 110));
  cell(5, () => { for (const k of [40, 70, 100]) arc(100, 128, k, -1.1, 1.1, 18); });
  cell(6, () => { for (const [x, h] of [[70, 90], [110, 190], [150, 120], [185, 70]]) { c.beginPath(); c.moveTo(x - 18, 250); c.lineTo(x, 250 - h); c.lineTo(x + 18, 250); c.fill(); } });
  cell(7, () => { c.globalAlpha = 0.7; for (const [x, r] of [[60, 20], [110, 32], [170, 48], [215, 34]]) { c.beginPath(); c.arc(x, 250 - r, r, 0, 7); c.fill(); } });
  const map = new THREE.CanvasTexture(el);
  map.colorSpace = THREE.SRGBColorSpace;
  return { texture: map, cols: 4, rows: 2, cells: { chem: 0, 'chem-len': 1, vong: 2, dam: 3, no: 4, chuong: 5, bang: 6, bui: 7 } };
}

const MAX_DROPS = 240;

/** `sheet`: { texture, cols, rows, cells } hoặc null. */
export function createInk(scene, cfg, camera, sheet) {
  const art = sheet?.texture && sheet.cells ? sheet : drawn();
  const pool = [];
  const drops = Array.from({ length: MAX_DROPS }, () => ({ left: 0 }));
  const pos = new Float32Array(MAX_DROPS * 3);
  const col = new Float32Array(MAX_DROPS * 4);
  const dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 tone; varying vec4 v; void main(){ v = tone; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = (30.0 + 70.0 * fract(tone.a * 7.3)) / gl_Position.w * step(0.01, tone.a); }',
    fragmentShader: 'varying vec4 v; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(v.rgb, min(1.0, v.a * 2.0)); \n#include <colorspace_fragment>\n }',
  }));
  dots.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dots.geometry.setAttribute('tone', new THREE.BufferAttribute(col, 4));
  dots.frustumCulled = false;
  dots.renderOrder = 6.5;
  scene.add(dots);
  const tint = new THREE.Color();
  const between = (a, b) => a + Math.random() * (b - a);

  const ink = {
    /**
     * Vẽ một nét. x, y, z: chỗ đặt điểm gốc của nét; size: tầm với (mét); dir: hướng trong sân.
     * vel: nét bay đi (m/giây).
     * lie: 'flat' nằm theo mặt chém, 'face' quay về máy quay nhưng xoay theo hướng, 'stand' đứng thẳng.
     */
    stroke(cell, { x, y = 0.9, z, dir = 0, size, color = '#ffffff', lie = 'flat', roll = 0, flip = false, delay = 0, reveal = 1, fade = 1, alpha = 1, under = false, jitter = 1, vel = null, glow = 1 }) {
      let m = pool.find((o) => !o.live);
      if (!m) {
        m = new THREE.Mesh(card, new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader, fragmentShader, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
          uniforms: { map: { value: art.texture }, rect: { value: new THREE.Vector4() }, color: { value: new THREE.Color() }, foot: { value: new THREE.Vector2() }, wipe: { value: 0 }, reveal: { value: 0 }, fade: { value: 0 }, seed: { value: 0 }, alpha: { value: 1 }, glow: { value: 1 } },
        }));
        scene.add(m);
        pool.push(m);
      }
      const c = CELLS[cell];
      const u = m.material.uniforms;
      const i = art.cells[cell] ?? 0;
      u.rect.value.set((i % art.cols) / art.cols, 1 - (Math.floor(i / art.cols) + 1) / art.rows, 1 / art.cols, 1 / art.rows);
      u.color.value.set(color);
      u.foot.value.set(...c.foot);
      u.wipe.value = c.wipe;
      u.seed.value = Math.random() * 10;
      u.alpha.value = alpha;
      u.glow.value = glow;
      const s = (size / c.reach) * (1 + between(-0.06, 0.06) * jitter);
      const turn = between(-0.12, 0.12) * jitter;
      const [ox, oy] = [(0.5 - c.foot[0]) * s, (0.5 - c.foot[1]) * s];
      m.geometry = lie === 'flat' ? flat : card;
      m.rotation.set(0, 0, 0);
      m.scale.set(s, s, s);
      if (lie === 'flat') { // trục x của nét theo hướng đánh, `roll` nghiêng mặt chém
        m.rotation.order = 'YXZ';
        m.rotation.set(roll, -dir + turn, 0);
        if (flip) m.scale.z = -s;
        m.position.set(ox, 0, flip ? oy : -oy).applyEuler(m.rotation);
      } else {
        let angle = roll + turn;
        let left = Math.cos(dir) < 0;
        if (lie === 'face') { m.quaternion.copy(camera.quaternion); angle += Math.atan2(-Math.sin(dir) * 0.78, Math.cos(dir)); left = false; } else { m.rotation.x = -cfg.view.tilt.value * RAD; if (left) m.scale.x = -s; }
        m.rotateZ(angle);
        m.position.set(left ? -ox : ox, flip ? -oy : oy, 0).applyQuaternion(m.quaternion);
        if (flip) m.scale.y = -s;
      }
      m.position.x += x; m.position.y += y; m.position.z += z;
      m.renderOrder = under ? 2.6 : lie === 'flat' ? 5 + Math.min(0.89, Math.max(0, (z + Math.sin(dir) * 0.5 + 40) / 100)) : 6;
      m.live = { t: -delay, reveal: cfg.view.inkReveal.value * reveal, fade: cfg.view.inkFade.value * fade, vel };
      m.visible = false;
      return m;
    },
    /** Giọt mực văng từ (x, y, z), chủ yếu theo hướng `dir`. */
    splatter(x, y, z, dir, color, n = cfg.view.inkDrops.value) {
      const count = Math.round(n * between(0.7, 1.3));
      for (let i = 0; i < count; i++) {
        const d = drops.find((o) => o.left <= 0);
        if (!d) return;
        const a = dir + between(-0.9, 0.9);
        const v = between(1.5, 5);
        tint.set(color).lerp(new THREE.Color('#fffaf0'), Math.random() * 0.6);
        Object.assign(d, { left: 1, life: between(0.2, 0.38), x, y, z, vx: Math.cos(a) * v, vy: between(1, 4), vz: Math.sin(a) * v, r: tint.r, g: tint.g, b: tint.b });
      }
    },
    /** Trúng đòn: vết nổ và mực văng. */
    hit(x, z, dir, color, size = 1) {
      const y = cfg.view.hitHeight.value * 0.85;
      ink.stroke('no', { x, y, z: z + 0.05, size: (cfg.view.inkHit.value / 2) * size, color, lie: 'face', roll: between(-3, 3), dir });
      ink.splatter(x, y, z, dir, color, cfg.view.inkDrops.value * Math.sqrt(size));
    },
    /** Bụi nước đá ra phía sau hướng `dir`. */
    dust(x, z, dir, size = 1) { ink.stroke('bui', { x, y: 0.02, z: z + 0.1, dir, size: cfg.view.dust.value * size, color: '#aebac0', lie: 'stand', glow: 0, alpha: 0.55, fade: 1.3, jitter: 0.6 }); },
    cancel() { for (const m of pool) if (m.live?.t < 0) m.live = null; }, // nét chưa kịp hiện thì bỏ
    clear() { for (const m of pool) { m.live = null; m.visible = false; } for (const d of drops) d.left = 0; },
    count: () => pool.filter((m) => m.live).length,
    update(dt) {
      for (const m of pool) {
        if (!m.live) { m.visible = false; continue; }
        const o = m.live;
        o.t += dt;
        m.visible = o.t >= 0;
        if (o.vel && o.t > 0) { m.position.x += o.vel[0] * dt; m.position.z += o.vel[1] * dt; }
        const fade = (o.t - o.reveal) / o.fade;
        if (fade >= 1) { m.live = null; m.visible = false; continue; }
        m.material.uniforms.reveal.value = Math.min(1, Math.max(0.25, o.t / o.reveal));
        m.material.uniforms.fade.value = Math.max(0, fade);
      }
      drops.forEach((d, i) => {
        if (d.left > 0) {
          d.left -= dt / d.life;
          d.vy -= 16 * dt;
          d.x += d.vx * dt; d.y = Math.max(0.03, d.y + d.vy * dt); d.z += d.vz * dt;
        }
        pos.set([d.x ?? 0, d.y ?? 0, d.z ?? 0], i * 3);
        col.set([d.r ?? 0, d.g ?? 0, d.b ?? 0, Math.max(0, d.left)], i * 4);
      });
      dots.geometry.attributes.position.needsUpdate = dots.geometry.attributes.tone.needsUpdate = true;
    },
  };
  return ink;
}
