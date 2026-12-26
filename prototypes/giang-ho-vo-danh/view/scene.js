// PROTOTYPE - NOT FOR PRODUCTION
// Sân quán rượu đêm mưa. Hình tạm, dựng hoàn toàn bằng code.
import * as THREE from 'three';
import { createRng } from '../sim/rng.js';

function paint(w, h, fn) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  fn(el.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const stones = (rng) => paint(2048, 1504, (c, w, h) => {
  c.fillStyle = '#3f5059';
  c.fillRect(0, 0, w, h);
  const s = 94;
  for (let y = 0, row = 0; y < h; y += s, row++) {
    for (let x = row % 2 ? -s * 0.7 : 0; x < w;) {
      const len = s * (1.1 + rng() * 0.8);
      c.fillStyle = `hsl(${198 + rng() * 10} ${14 + rng() * 6}% ${35 + rng() * 7}%)`;
      c.beginPath();
      c.roundRect(x + 3, y + 3, len - 6, s - 6, 9);
      c.fill();
      c.strokeStyle = '#a9c4cc1c';
      c.lineWidth = 2;
      c.stroke();
      x += len;
    }
  }
  // vũng nước hắt ánh đèn
  for (let i = 0; i < 17; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 55 + rng() * 120;
    c.save();
    c.translate(x, y);
    c.scale(1, 0.46);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, y < h * 0.45 ? '#d79b4f50' : '#a3cbd848');
    g.addColorStop(0.75, '#8fb4c22e');
    g.addColorStop(1, '#8fb4c200');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  const warm = c.createRadialGradient(w / 2, 0, 0, w / 2, 0, h * 0.75);
  warm.addColorStop(0, '#e59a4555');
  warm.addColorStop(1, '#e59a4500');
  c.fillStyle = warm;
  c.fillRect(0, 0, w, h);
});

function box(scene, w, h, d, x, y, z, color, extra = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...extra }));
  m.position.set(x, y, z);
  scene.add(m);
  return m;
}

function roof(scene, w, h, d, x, y, z, color) {
  const s = new THREE.Shape().moveTo(-d / 2, 0).quadraticCurveTo(-d / 6, h * 0.25, 0, h).quadraticCurveTo(d / 6, h * 0.25, d / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y, z);
  scene.add(m);
}

function rain(cfg, rng) {
  const count = cfg.view.rain.value;
  const pos = new Float32Array(count * 6);
  const seed = new Float32Array(count * 2);
  const end = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = (rng() - 0.5) * 40;
    const z = (rng() - 0.5) * 32;
    pos.set([x, 0, z, x, 0, z], i * 6);
    seed.fill(rng(), i * 2, i * 2 + 2);
    end[i * 2 + 1] = 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  g.setAttribute('end', new THREE.BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 }, center: { value: new THREE.Vector2() } },
    vertexShader: `attribute float seed, end; uniform float time; uniform vec2 center; varying float a;
      void main(){ vec3 p = position; float h = fract(seed * 7.0 - time * (1.3 + seed * 0.5));
        p.xz += center; p.y = h * 13.0 + end * 0.6; p.x += p.y * 0.1; a = end;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(0.72, 0.85, 0.92, 0.10 + 0.22 * a); }',
  });
  const lines = new THREE.LineSegments(g, m);
  lines.frustumCulled = false;
  lines.renderOrder = 8;
  return lines;
}

/** Dựng sân, trả về hàm cập nhật mỗi khung hình. */
export function buildScene(scene, cfg) {
  const rng = createRng(cfg.seed);
  const w = cfg.arena.width.value;
  const d = cfg.arena.depth.value;
  scene.background = new THREE.Color('#121b23');
  scene.fog = new THREE.Fog('#121b23', 24, 42);
  scene.add(new THREE.HemisphereLight('#a9c3d6', '#2c2a2a', 2.2));
  const moon = new THREE.DirectionalLight('#b9d2e6', 1.1);
  moon.position.set(-6, 14, 8);
  scene.add(moon);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.6, d + 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: stones(rng) }));
  scene.add(ground);
  const mud = new THREE.Mesh(new THREE.PlaneGeometry(90, 80).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1a252c' }));
  mud.position.y = -0.05;
  scene.add(mud);

  // tường bao: phía bắc lùi ra để không cắt vào hình người đang ngả
  const wall = '#6d6a63';
  const cap = '#2b3a44';
  const north = -d / 2 - 1.5;
  for (const [ww, dd, x, z, h] of [
    [w + 3, 0.5, 0, north, 1.3], [w + 2.6, 0.5, 0, d / 2 + 0.8, 0.6],
    [0.5, d + 2.4, -w / 2 - 1, -0.3, 1], [0.5, d + 2.4, w / 2 + 1, -0.3, 1],
  ]) {
    box(scene, ww, h, dd, x, h / 2, z, wall);
    box(scene, ww + 0.3, 0.16, dd + 0.3, x, h + 0.08, z, cap);
  }

  // quán rượu sau tường bắc
  const z = north - 3.4;
  box(scene, 17, 3.4, 4, 0, 1.7, z, '#5a4434');
  roof(scene, 19, 2.3, 6.4, 0, 3.4, z, '#30434f');
  for (let i = -3; i <= 3; i++) {
    box(scene, 0.28, 3.4, 0.28, i * 2.6, 1.7, z + 2.1, '#3a2a20');
    if (i < 3) box(scene, 1.6, 1.5, 0.1, i * 2.6 + 1.3, 1.9, z + 2.05, '#000000', { emissive: '#e8a14c', emissiveIntensity: 0.9 });
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: paint(512, 128, (c) => {
    c.fillStyle = '#2a1b12'; c.fillRect(0, 0, 512, 128);
    c.strokeStyle = '#c99a50'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 116);
    c.fillStyle = '#f3cf8a'; c.font = 'bold 70px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Quán Rượu', 256, 68);
  }) }));
  sign.position.set(0, 3.5, z + 3.3);
  sign.rotation.x = -0.35;
  scene.add(sign);

  // đèn lồng, chum rượu ngoài sân
  const lantern = new THREE.CapsuleGeometry(0.26, 0.2, 4, 12);
  const lanterns = [];
  for (const [x, zz] of [[-9, north + 0.1], [-3.4, north + 0.1], [3.4, north + 0.1], [9, north + 0.1], [-w / 2 - 1, 3], [w / 2 + 1, 3]]) {
    box(scene, 0.12, 2.6, 0.12, x, 1.3, zz, '#33241a');
    const m = new THREE.Mesh(lantern, new THREE.MeshBasicMaterial({ color: '#ffb968' }));
    m.position.set(x, 2.5, zz + 0.3);
    scene.add(m);
    lanterns.push(m);
  }
  const jar = new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.48, 0.35], [0.42, 0.7], [0.2, 0.86], [0.24, 0.96]].map((p) => new THREE.Vector2(...p)), 14);
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(jar, new THREE.MeshLambertMaterial({ color: i % 2 ? '#7a4a30' : '#5d4a3f' }));
    m.position.set((i < 5 ? -1 : 1) * (10.6 + (i % 5) * 0.85), 0, north + 0.75 + (i % 2) * 0.2);
    scene.add(m);
  }

  const drops = rain(cfg, rng);
  scene.add(drops);
  const base = new THREE.Color('#ffffff');
  const lit = [ground.material, mud.material].map((m) => ({ m, color: m.color.clone() }));
  const lights = scene.children.filter((o) => o.isLight).map((l) => ({ l, power: l.intensity }));
  let shade = 1;
  /** bright: 1 là sáng thường, thấp hơn thì nền tối đi, nhân vật giữ nguyên. */
  return (time, x, zz, bright = 1) => {
    if (bright !== shade) {
      shade = bright;
      base.setScalar(bright);
      for (const { m, color } of lit) m.color.copy(color).multiply(base);
      for (const { l, power } of lights) l.intensity = power * bright;
    }
    drops.material.uniforms.time.value = time;
    drops.material.uniforms.center.value.set(x, zz);
    lanterns.forEach((m, i) => { m.rotation.z = Math.sin(time * 1.6 + i) * 0.12; });
  };
}
