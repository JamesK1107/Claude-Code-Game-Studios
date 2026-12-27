// PROTOTYPE - NOT FOR PRODUCTION
// Dựng cảnh của một map theo data/maps.js. Hình thật lấy từ art.json (objects), thiếu thì dùng khối tạm.
import * as THREE from 'three';
import { createRng } from '../sim/rng.js';
import { DECOR, FIELD, FRONTS, MOON, floorAt, groundField, scatter, solids } from '../data/decor.js';
import { MAPS } from '../data/maps.js';
import { CAST } from './figures.js';

const NIGHT = '#0b1015';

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

/** Nền tạm: đá lát lệch hàng, pha theo màu của map. */
const stones = (rng, color) => paint(1024, 1024, (c, w, h) => {
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  const s = 102.4;
  for (let y = 0; y < h; y += s) {
    for (let x = 0; x < w; x += s * 1.6) {
      c.fillStyle = `rgba(${rng() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rng() * 0.09})`;
      c.beginPath();
      c.roundRect(x + 3, y + 3, s * 1.6 - 6, s - 6, 9);
      c.fill();
    }
  }
});

const SWAYS = new Set(['cay-hanh', 'cay-hanh-co', 'cay-lieu', 'bui-truc', 'bui-co', 'thong-da', 'den-long']);

function box(scene, w, h, d, x, y, z, color, extra = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...extra }));
  m.position.set(x, y, z);
  scene.add(m);
}
function cone(scene, r, h, x, y, z, color) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y + h / 2, z);
  scene.add(m);
}
/** Khối tạm cho từng loại vật khi chưa có hình. */
const BLOCKS = {
  'quan-ruou': (g) => { box(g, 17, 3.4, 4, 0, 1.7, -2, '#5a4434'); box(g, 19, 0.5, 5, 0, 3.6, -2, '#30434f'); },
  'cong-trang': (g) => { for (const x of [-5, 5]) box(g, 1, 4.5, 1, x, 2.2, 0, '#6b2f22'); box(g, 13, 0.8, 1.6, 0, 4.7, 0, '#30434f'); },
  'den-long': (g) => { box(g, 0.12, 2.2, 0.12, 0, 1.1, 0, '#33241a'); box(g, 0.5, 0.6, 0.5, 0, 2.3, 0, '#000000', { emissive: '#ffb968' }); },
  'vo-ruou': (g) => { for (const x of [-0.4, 0.4]) box(g, 0.6, 0.8, 0.6, x, 0.4, 0, '#7a4a30'); },
  'ban-ghe': (g) => { box(g, 1.3, 0.1, 0.8, 0, 0.75, 0, '#7a5636'); for (const x of [-1, 0, 1]) box(g, 0.4, 0.4, 0.4, x, 0.2, 0, '#5d402a'); },
  'cay-hanh': (g) => { box(g, 0.4, 2, 0.4, 0, 1, 0, '#4a3222'); cone(g, 1.8, 3, 0, 1.6, 0, '#b98a94'); },
  'thong-da': (g) => { box(g, 0.4, 1.4, 0.4, 0, 0.7, 0, '#4a3222'); cone(g, 1.5, 3.4, 0, 1, 0, '#2f4a40'); },
};

const wind = { value: 0 };
/** Cho tấm hình đung đưa: chân đứng yên, càng lên cao càng lệch. */
function swaying(material, amount, phase) {
  material.onBeforeCompile = (s) => {
    s.uniforms.wind = wind;
    s.uniforms.amount = amount;
    s.uniforms.phase = { value: phase };
    s.vertexShader = `uniform float wind, amount, phase;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed.x += (sin(wind * 1.1 + phase) + 0.45 * sin(wind * 2.7 + phase * 2.3)) * amount * position.y * position.y;`);
  };
}

/** Tấm hình dựng đứng, hơi ngả về phía máy quay, điểm chân ở (x, 0, z). */
function flatCard(scene, o, x, z, tilt, scale) {
  const [fx, fy] = o.foot;
  const g = new THREE.PlaneGeometry(o.width, o.height).translate(o.width * (0.5 - fx), o.height * (fy - 0.5), 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: o.texture, transparent: true, alphaTest: 0.05 }));
  m.position.set(x, 0, z);
  m.rotation.x = -tilt;
  m.scale.setScalar(scale);
  scene.add(m);
  return m;
}

/** Ngọn lửa trại: tấm lửa cháy bập bùng, vẽ bằng code. */
const flame = (x) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: wind, at: { value: x } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float time, at; varying vec2 vUv; void main(){ float y = vUv.y; float t = time * 1.0 + at; float x = (vUv.x - 0.5) * 2.0 + (sin(y * 7.0 - t * 9.0) * 0.22 + sin(y * 15.0 - t * 17.0) * 0.12) * y;
    float w = 0.8 * sqrt(y + 0.03) * (1.0 - y) * (0.9 + 0.1 * sin(t * 13.0)); float d = abs(x) / max(w, 0.001); if (d > 1.0) discard;
    vec3 c = mix(vec3(1.0, 0.75, 0.3), vec3(0.95, 0.24, 0.03), smoothstep(0.1, 0.8, d + y * 0.5)); gl_FragColor = vec4(c, smoothstep(1.0, 0.6, d) * 0.95);
    #include <colorspace_fragment>
  }` });

function rain(cfg, rng) {
  const count = cfg.view.rain.value;
  const pos = new Float32Array(count * 6);
  const seed = new Float32Array(count * 2);
  const end = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = (rng() - 0.5) * 34;
    const z = (rng() - 0.5) * 26;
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
    uniforms: { much: { value: 1 }, time: { value: 0 }, center: { value: new THREE.Vector2() } },
    vertexShader: `attribute float seed, end; uniform float time; uniform vec2 center; varying float a;
      void main(){ vec3 p = position; float h = fract(seed * 7.0 - time * (1.3 + seed * 0.5));
        p.xz += center; p.y = h * 9.0 + end * 0.5; p.x += p.y * 0.1; a = end;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'varying float a; uniform float much; void main(){ gl_FragColor = vec4(0.72, 0.85, 0.92, (0.08 + 0.18 * a) * much); }',
  });
  const lines = new THREE.LineSegments(g, m);
  lines.frustumCulled = false;
  lines.renderOrder = 8;
  return lines;
}

/** Cánh hoa, lá khô hay tàn giấy bay chéo qua sân. */
function petals([color, count], rng) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = rng();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: wind, color: { value: new THREE.Color(color) } },
    vertexShader: `uniform float time; varying float a; void main(){ vec3 s = position; float h = fract(s.y - time * (0.07 + 0.05 * s.x));
      vec3 p = vec3((fract(s.x + time * 0.025) - 0.5) * 36.0 + sin(time * 1.7 + s.z * 40.0) * 0.5, h * 6.0, (s.z - 0.5) * 28.0 + cos(time * 1.3 + s.x * 30.0) * 0.4);
      a = time * 3.0 + s.x * 50.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = (50.0 + 45.0 * s.z) / gl_Position.w; }`,
    fragmentShader: 'uniform vec3 color; varying float a; void main(){ vec2 p = gl_PointCoord - 0.5; p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; if (length(p * vec2(1.0, 2.1)) > 0.45) discard; gl_FragColor = vec4(color, 0.8);\n#include <colorspace_fragment>\n }',
  }));
  m.frustumCulled = false;
  m.renderOrder = 7;
  return m;
}

const haze = () => paint(256, 128, (c) => {
  c.scale(1, 0.5);
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#c4d2dcff');
  g.addColorStop(0.5, '#b4c4d066');
  g.addColorStop(1, '#a4b4c000');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
});

/** Mưa, đèn trời, sương: chung cho mọi map. */
export function buildSky(stage, cfg) {
  stage.background = new THREE.Color(NIGHT);
  stage.fog = new THREE.Fog(NIGHT, 14, 27);
  stage.add(new THREE.HemisphereLight('#a9c3d6', '#2c2a2a', 2.2));
  const moon = new THREE.DirectionalLight('#b9d2e6', 1.1);
  moon.position.set(-6, 14, 8);
  stage.add(moon);
  const drops = rain(cfg, createRng(cfg.seed));
  stage.add(drops);
  let last = null;
  return (time, x, z, mood) => {
    if (mood.night !== last) { last = mood.night; stage.background.set(mood.night); stage.fog.color.set(mood.night); }
    drops.visible = mood.rain > 0;
    drops.material.uniforms.much.value = mood.rain;
    wind.value = time;
    drops.material.uniforms.time.value = time;
    drops.material.uniforms.center.value.set(x, z);
  };
}

/** Quầng sáng ấm dưới đất và bóng tối ngoài rìa sân. */
const glow = () => paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffb45ab0');
  g.addColorStop(0.45, '#ff9a3c4a');
  g.addColorStop(1, '#ff9a3c00');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
const SHADE = `varying vec2 at; uniform vec2 half_; uniform vec3 night;
  void main(){ vec2 d = max(abs(at) - half_, 0.0); gl_FragColor = vec4(night, smoothstep(0.0, 5.5, length(d)) * 0.97);
    #include <colorspace_fragment>
  }`;

function label(text) {
  const t = paint(512, 96, (c) => {
    c.font = 'bold 52px "Palatino Linotype", Georgia, "Times New Roman", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = Math.min(500, c.measureText(text).width + 90); // dải mực sau chữ, hai đầu loang dần
    const g = c.createLinearGradient(256 - w / 2, 0, 256 + w / 2, 0);
    g.addColorStop(0, '#12100e00'); g.addColorStop(0.18, '#12100ed0'); g.addColorStop(0.82, '#12100ed0'); g.addColorStop(1, '#12100e00');
    c.fillStyle = g; c.fillRect(256 - w / 2, 14, w, 68); c.fillStyle = '#f3e4c4'; c.fillText(text, 256, 50);
  });
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false }));
  m.scale.set(3.4, 0.64, 1);
  m.renderOrder = 9;
  return m;
}
const arrow = () => paint(128, 128, (c) => {
  c.strokeStyle = '#ffe3a1'; c.lineWidth = 14; c.lineCap = c.lineJoin = 'round';
  for (const x of [28, 66]) { c.globalAlpha = x > 40 ? 0.95 : 0.5; c.beginPath(); c.moveTo(x, 28); c.lineTo(x + 34, 64); c.lineTo(x, 100); c.stroke(); }
});

// ---- Nền ----
const LAMPS = 10; // số đèn tối đa mà nền và khối nhận
const HASH = `float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float grain(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`;

/** Nền: ảnh gốc, thêm mảng nền thứ hai, lối mòn, vũng nước soi trời và đèn, mảng sáng tối. Không thêm lần vẽ nào. */
function groundMaterial(cfg, art, id, floor, texture, lamps) {
  const d = DECOR[id];
  const field = new THREE.DataTexture(groundField(id), FIELD.cols, FIELD.rows);
  field.magFilter = field.minFilter = THREE.LinearFilter;
  field.needsUpdate = true;
  const layer = ({ id: other, size, tint, k }) => {
    const map = art[other]?.texture ?? texture;
    if (map.wrapS !== THREE.RepeatWrapping) { map.wrapS = map.wrapT = THREE.RepeatWrapping; map.needsUpdate = true; }
    return { map: { value: map }, look: { value: new THREE.Vector4(...tint, k) }, size: { value: size } };
  };
  const trail = layer(d.trail);
  const patch = layer(d.patch);
  const m = new THREE.MeshBasicMaterial({ map: texture });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      field: { value: field }, trailMap: trail.map, trailLook: trail.look, trailSize: trail.size, patchMap: patch.map, patchLook: patch.look, patchSize: patch.size,
      floorSize: { value: floor?.width ?? 9 }, extent: { value: new THREE.Vector2(FIELD.w, FIELD.d) }, lamps: { value: lamps }, wind,
      moodK: { value: new THREE.Vector4(...d.mood.ground, d.mood.sat) },
      toneK: cfg.view.groundTone, trailK: cfg.view.groundTrail, puddleK: cfg.view.puddle, ringK: cfg.view.rainRing,
    });
    s.vertexShader = `varying vec2 at;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n at = position.xz;');
    s.fragmentShader = `varying vec2 at; uniform sampler2D field, trailMap, patchMap; uniform vec4 trailLook, patchLook, moodK; uniform vec2 extent, lamps[${LAMPS}];
      uniform float trailSize, patchSize, floorSize, wind, toneK, trailK, puddleK, ringK; ${HASH}
      float bright(vec3 c){ return sqrt(dot(c, vec3(0.3, 0.59, 0.11))); }
      ${s.fragmentShader}`.replace('#include <map_fragment>', `
      vec4 f = texture2D(field, at / extent + 0.5);
      float rough = grain(at * 3.1) * 0.6 + grain(at * 9.7) * 0.4 - 0.5;
      vec3 base = texture2D(map, vec2(at.x, -at.y) / floorSize).rgb;
      float ink = bright(base); // nét mực và kẽ đá của ảnh gốc làm mép loang tự nhiên
      vec3 other = texture2D(patchMap, vec2(at.x, -at.y) / patchSize + 0.37).rgb * patchLook.rgb;
      base = mix(base, other, trailK * patchLook.a * smoothstep(0.3, 0.7, f.a + rough * 0.7 + (0.25 - ink) * 0.8));
      vec3 mud = texture2D(trailMap, vec2(at.y, at.x) / trailSize).rgb * trailLook.rgb;
      float worn = smoothstep(0.28, 0.72, f.g + rough * 0.75 + (0.25 - ink) * 0.9);
      base = mix(base, mud, trailK * trailLook.a * worn);
      base *= mix(1.0, 0.3 + 1.4 * f.r, toneK) * (1.0 - 0.25 * trailK * smoothstep(0.1, 0.45, f.g) * smoothstep(0.8, 0.45, f.g));
      base = max(mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, moodK.a), 0.0) * moodK.rgb;
      float wet = f.b + rough * 0.42 + (0.25 - ink) * 0.7; // nước đọng ở chỗ trũng nên mép theo kẽ đá
      float pool = smoothstep(0.42, 0.6, wet) * puddleK;
      base *= 1.0 - 0.4 * smoothstep(0.2, 0.42, wet) * puddleK;
      if (pool > 0.0) {
        vec3 shine = vec3(0.007, 0.012, 0.017) + vec3(0.032, 0.046, 0.056) * smoothstep(0.45, 0.85, grain(at * vec2(0.45, 1.6) + vec2(wind * 0.03, 0.0)));
        for (int i = 0; i < ${LAMPS}; i++) { // đèn soi xuống nước: vệt dọc về phía máy quay
          vec2 q = at - mix(lamps[i], cameraPosition.xz, 2.1 / (2.1 + cameraPosition.y)); q.x += sin(at.y * 9.0 + wind * 2.0) * 0.06;
          shine += vec3(0.9, 0.36, 0.1) * exp(-q.x * q.x * 5.0 - q.y * q.y * 0.45);
        }
        for (int i = 0; i < 2; i++) { // vòng mưa: mỗi ô một giọt, lệch nhịp nhau
          vec2 g = at * 1.25 + float(i) * 7.37; vec2 cell = floor(g); float h = hash(cell); float t = wind * 0.55 + h * 9.0; float n = floor(t); t -= n;
          vec2 mid = 0.35 + 0.3 * vec2(hash(cell + n), hash(cell + n + 3.7)); float rr = length((g - cell - mid) * vec2(1.0, 1.15));
          shine += vec3(0.3, 0.38, 0.44) * ringK * (1.0 - t) * (1.0 - t) * smoothstep(0.03, 0.0, abs(rr - t * 0.33));
        }
        base = mix(base, shine + base * 0.4, pool);
        base += vec3(0.02, 0.027, 0.032) * puddleK * smoothstep(0.47, 0.5, wet) * smoothstep(0.55, 0.51, wet); // mép nước hắt sáng mảnh
      }
      diffuseColor.rgb *= base;`);
  };
  return m;
}

// ---- Cỏ, sỏi, rơm, lá: một ảnh 4 x 4 ô vẽ bằng code, gộp thành một lần vẽ ----
const KINDS = { co: [0, 1, 2], soi: [3, 4], rom: [5, 6], canh: [7, 8], la: [9, 10], re: [11, 12], nut: [13, 14], giay: [15] };
const litter = () => paint(1024, 1024, (c) => {
  const rng = createRng(77);
  const R = (a, b) => a + (b - a) * rng();
  const pick = (list) => list[Math.floor(rng() * list.length)];
  const stroke = (color, width, pts) => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const blob = (x, y, rx, ry, turn, fill, line = '#0c1013') => { c.beginPath(); for (let i = 0; i <= 9; i++) { const a = (i / 9) * 6.283; const k = i % 9 ? R(0.82, 1.12) : 1; const p = [x + Math.cos(a) * rx * k * Math.cos(turn) - Math.sin(a) * ry * k * Math.sin(turn), y + Math.cos(a) * rx * k * Math.sin(turn) + Math.sin(a) * ry * k * Math.cos(turn)]; if (i) c.lineTo(...p); else c.moveTo(...p); } c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 3; c.stroke(); } };
  const leaf = (x, y, l, w, turn, fill) => { c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w, l, 0); c.quadraticCurveTo(0, w, -l, 0); c.fillStyle = fill; c.fill(); c.strokeStyle = '#0d0f10'; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(-l, 0); c.lineTo(l * 0.8, 0); c.lineWidth = 1.5; c.stroke(); c.restore(); };
  const cells = {
    co() { for (let i = 0; i < 26; i++) { const x = R(85, 171); const lean = (x - 128) * R(0.6, 1.5) + R(-16, 16); const h = R(50, 150); const color = pick(['#20281f', '#2b3528', '#39432f', '#161c18', '#485036']); c.fillStyle = color; c.beginPath(); c.moveTo(x - 3, 212 + R(-8, 8)); c.quadraticCurveTo(x + lean * 0.2, 212 - h * 0.6, x + lean, 212 - h); c.quadraticCurveTo(x + lean * 0.3 + 5, 212 - h * 0.5, x + 4, 214); c.fill(); } },
    soi() { for (let i = 0; i < 9; i++) { const x = R(50, 206); const y = R(60, 196); const q = R(6, 21); c.globalAlpha = 0.5; blob(x + 4, y + 6, q * 1.1, q * 0.8, 0, '#080b0d', null); c.globalAlpha = 1; const g = R(70, 105); blob(x, y, q, q * 0.72, R(-0.5, 0.5), `rgb(${g},${g + 3},${g + 5})`); blob(x - q * 0.2, y - q * 0.22, q * 0.55, q * 0.28, 0, `rgb(${g + 26},${g + 29},${g + 30})`, null); } },
    rom() { for (let i = 0; i < 34; i++) { const x = R(70, 186); const y = R(80, 176); const a = R(-1, 1) + (rng() < 0.3 ? 1.5 : 0); const l = R(18, 52); const p = [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + R(-4, 4), y + R(-4, 4)], [x + Math.cos(a) * l, y + Math.sin(a) * l]]; stroke('#14110c', 6, p); stroke(pick(['#6b6048', '#575040', '#7a6e54', '#463f33']), 3, p); } },
    canh() { for (let i = 0; i < 9; i++) blob(R(35, 221), R(35, 221), R(8, 12), R(5, 8), R(0, 6), pick(['#b98e96', '#a57a84', '#c9a4a8', '#8d6a74']), '#3a2a30'); },
    la() { for (let i = 0; i < 6; i++) leaf(R(50, 206), R(50, 206), R(15, 26), R(9, 17), R(0, 6), pick(['#5b4630', '#6d4f30', '#4a4232', '#74603c', '#3e3a30'])); },
    re() { for (let k = 0; k < 3; k++) { const pts = []; let y = 128 + R(-34, 34); for (let x = 14; x <= 242; x += 19) { y += R(-13, 13); pts.push([x, y]); } for (let i = 1; i < pts.length; i++) { const w = 7 * Math.sin((i / pts.length) * 3.1) + 2; stroke('#0b0d0d80', w + 5, [pts[i - 1], pts[i]]); } for (let i = 1; i < pts.length; i++) { const w = 7 * Math.sin((i / pts.length) * 3.1) + 2; stroke('#2c2823', w, [pts[i - 1], pts[i]]); stroke('#463f37', w * 0.25, [[pts[i - 1][0], pts[i - 1][1] - w * 0.2], [pts[i][0], pts[i][1] - w * 0.2]]); } } },
    nut() { const go = (x, y, a, n, w) => { const pts = [[x, y]]; for (let i = 0; i < n; i++) { a += R(-0.6, 0.6); x += Math.cos(a) * 17; y += Math.sin(a) * 17; pts.push([x, y]); if (w > 2 && rng() < 0.35) go(x, y, a + pick([-1, 1]) * R(0.5, 1.1), Math.ceil(n / 2), w * 0.6); } stroke('#8b959a40', w, pts.map(([p, q]) => [p + 2, q + 2.5])); stroke('#07090bdd', w, pts); }; go(128, 128, R(0, 6), 6, 4); go(128, 128, R(2, 4), 5, 3.5); },
    giay() { c.save(); c.translate(128, 128); c.fillStyle = '#080b0d80'; c.fillRect(-62, -44, 132, 100); c.beginPath(); [[-66, -48], [40, -52], [64, -30], [58, 44], [10, 40], [-8, 50], [-60, 46]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = '#77736a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1a1a'; c.stroke(); for (let k = 0; k < 5; k++) for (let y = -34; y < 30; y += 13) stroke('#24262a', 4, [[-46 + k * 20, y], [-46 + k * 20 + R(-5, 5), y + 7]]); c.restore(); },
  };
  for (const [kind, list] of Object.entries(KINDS)) for (const i of list) { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 256); c.beginPath(); c.rect(4, 4, 248, 248); c.clip(); cells[kind](); c.restore(); }
});

/** Dựng hình học từ các mảng số. */
function geometry(parts, index) {
  const g = new THREE.BufferGeometry();
  for (const [name, [list, size]] of Object.entries(parts)) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  g.setIndex(index);
  return g;
}
const QUAD = [[0, 0], [1, 0], [1, 1], [0, 1]];

function litterMesh(cfg, id) {
  const position = []; const uv = []; const color = []; const index = [];
  for (const o of scatter(id, cfg.view.scatter.value)) {
    const cell = KINDS[o.kind][Math.floor(o.pick * KINDS[o.kind].length)];
    const c = Math.cos(o.turn) * o.size; const s = Math.sin(o.turn) * o.size;
    const at = position.length / 3;
    for (const [i, j] of QUAD) {
      const x = i - 0.5; const z = 0.5 - j;
      position.push(o.x + x * c + z * s, 0, o.z - x * s + z * c);
      uv.push(((cell % 4) + (o.flip ? 1 - i : i)) / 4, 1 - (Math.floor(cell / 4) + 1 - j) / 4);
      color.push(o.shade, o.shade, o.shade);
    }
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const m = new THREE.Mesh(geometry({ position: [position, 3], uv: [uv, 2], color: [color, 3] }, index), new THREE.MeshBasicMaterial({ map: litter(), vertexColors: true, transparent: true, depthWrite: false, opacity: cfg.view.scatterDark.value }));
  m.position.y = 0.006;
  m.renderOrder = -3; // dưới lớp tối ngoài rìa và quầng đèn
  return m;
}

/** Khối đứng che người chơi thì thủng lưới chấm quanh người, để lúc nào cũng thấy mình. */
const SEE = `uniform vec3 hero; void see(vec3 p){ float k = (hero.z - cameraPosition.z) / min(p.z - cameraPosition.z, -0.01); if (k < 1.0) return;
    vec3 h = cameraPosition + (p - cameraPosition) * k; float d = length((h.xy - hero.xy - vec2(0.0, 0.95)) / vec2(0.85, 1.25)); // chỗ tia nhìn cắt mặt phẳng của người
    vec2 g = mod(floor(gl_FragCoord.xy), 2.0); float dots = (g.x + g.y * 2.0) / 4.0; if (dots + 0.12 < 1.05 * smoothstep(1.15, 0.7, d)) discard; }`;

// ---- Khối đá gỗ ở rìa: một lần vẽ cho thân, một lần cho viền mực ----
function solidMeshes(cfg, art, id, lamps, half) {
  const a = solids(id);
  const g = geometry({ position: [a.position, 3], normal: [a.normal, 3], color: [a.color, 3], face: [a.face, 4], out: [a.out, 3] }, a.index);
  const skin = art['nen-nui']?.texture ?? null;
  if (skin && skin.wrapS !== THREE.RepeatWrapping) { skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.needsUpdate = true; }
  const bright = { value: 1 };
  const hero = { value: new THREE.Vector3(0, 0, 999) };
  const night = { value: new THREE.Color(DECOR[id].mood.night) };
  const body = new THREE.ShaderMaterial({
    uniforms: { skin: { value: skin }, hasSkin: { value: skin ? 1 : 0 }, lamps: { value: lamps }, half_: { value: half }, night, bright, hero, wind, light: cfg.view.solidLight, warm: cfg.view.solidWarm },
    vertexShader: `attribute vec4 face; attribute vec3 color; varying vec4 vFace; varying vec3 at, n, tint; varying float away;
      void main(){ vFace = face; at = position; n = normal; tint = color; vec4 p = viewMatrix * vec4(position, 1.0); away = -p.z; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform sampler2D skin; uniform vec2 lamps[${LAMPS}], half_; uniform vec3 night; uniform float hasSkin, bright, wind, light, warm; varying vec4 vFace; varying vec3 at, n, tint; varying float away; ${HASH} ${SEE}
      void main(){ see(at); vec2 q = vFace.xy;
        float brush = mix(0.5, sqrt(dot(texture2D(skin, q * 0.23 + at.xz * 0.05).rgb, vec3(0.333))) * 1.9, hasSkin);
        brush = mix(brush, grain(q * vec2(5.0, 22.0)), 0.25) * (0.7 + 0.6 * grain(q * 1.7 + at.xz));
        vec3 c = pow(tint, vec3(1.7)) * (0.15 + 1.5 * brush * brush);
        float up = max(n.y, 0.0), front = max(n.z, 0.0), left = max(-n.x, 0.0), right = max(n.x, 0.0);
        vec3 lit = vec3(0.86, 0.94, 1.0) * (up * 0.62 + front * 0.2 + left * 0.27 + right * 0.1 + 0.02);
        for (int i = 0; i < ${LAMPS}; i++) { vec3 d = vec3(lamps[i].x, 2.1, lamps[i].y) - at; float l = length(d); if (l > 6.5) continue;
          float fall = 1.0 - l / 6.5; lit += vec3(1.0, 0.5, 0.2) * warm * fall * fall * (0.35 + 1.5 * max(dot(n, d / l), 0.0)) * (0.92 + 0.08 * sin(wind * 7.3 + lamps[i].x)); }
        c *= lit * light * mix(0.55, 1.0, smoothstep(0.0, 0.35, at.y)); // chân khối tối dần
        vec2 e = min(q, vFace.zw - q); float edge = min(e.x, e.y) + (grain(q * 14.0) - 0.5) * 0.02;
        c *= mix(0.22, 1.0, smoothstep(0.006, 0.034, edge)); c *= 1.0 + 0.4 * up * smoothstep(0.09, 0.04, edge) * smoothstep(0.03, 0.045, edge);
        c = mix(c * bright, night, smoothstep(0.0, 1.0, length(max(abs(at.xz) - half_, 0.0)) / 6.5) * 0.95);
        c = mix(c, night, smoothstep(14.0, 27.0, away));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const line = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { hero },
    vertexShader: 'attribute vec3 out_; varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + out_ * 0.035, 1.0); }',
    fragmentShader: `varying vec3 at; ${SEE} void main(){ see(at); gl_FragColor = vec4(0.004, 0.006, 0.009, 1.0); }`,
  });
  g.setAttribute('out_', g.getAttribute('out')); // "out" là từ khóa của GLSL
  g.deleteAttribute('out');
  return { bright, hero: hero.value, list: [new THREE.Mesh(g, body), new THREE.Mesh(g, line)] };
}

/** Tòa nhà gấp từ một tấm tranh: mặt tiền gần đứng, mái trước ngả lên nóc, mái sau và tường hông tối hơn. */
function building(o, spec, x, y, z, scale) {
  const w = o.width * spec.wide * scale;
  const position = []; const uv = []; const color = []; const index = [];
  const quad = (pts, uvs, tones) => {
    const at = position.length / 3;
    pts.forEach((p, i) => { position.push(...p); uv.push(...uvs[i]); color.push(tones[i], tones[i], tones[i]); });
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  };
  const X = (u) => (u - 0.5) * w;
  const { wall, lean, over, rise, run } = spec;
  const eave = 1 - spec.eave; const ridge = 1 - spec.ridge;
  const top = [wall + rise, over - lean - run]; // nóc: cao, sâu
  const low = [wall - 0.05, over - lean]; // mép mái trước
  const back = [wall + 0.2, top[1] - run];
  const [r1, r2] = spec.ridgeX; const [w1, w2] = spec.wallX;
  const slab = (a, b, ta, tb, va, vb) => quad([[X(0), ...a], [X(1), ...a], [X(1), ...b], [X(0), ...b]], [[0, va], [1, va], [1, vb], [0, vb]], [ta, ta, tb, tb]);
  quad([[X(1), ...back], [X(0), ...back], [X(r1), ...top], [X(r2), ...top]], [[0.8, eave + 0.08], [0.2, eave + 0.08], [r1, ridge - 0.08], [r2, ridge - 0.08]], [0.12, 0.12, 0.4, 0.4]);
  for (const u of [w1, w2]) quad([[X(u), 0, 0], [X(u), 0, -lean - run * 1.6], [X(u), wall, -lean - run * 1.6], [X(u), wall, -lean]], [[0.075, 0.2], [0.085, 0.2], [0.085, 0.45], [0.075, 0.45]], [0.4, 0.15, 0.1, 0.25]);
  const mid = (k) => [wall * k, -lean * k];
  slab(mid(0), mid(0.8), 1, 0.95, 0, eave * 0.8);
  slab(mid(0.8), mid(1), 0.95, 0.3, eave * 0.8, eave); // tối dưới mái
  slab(low, top, 1, 1.05, eave, ridge);
  quad([[X(r1), ...top], [X(r2), ...top], [X(r2), top[0] + 0.35, top[1]], [X(r1), top[0] + 0.35, top[1]]], [[r1, ridge], [r2, ridge], [r2, 1], [r1, 1]], [1, 1, 1, 1]);
  const m = new THREE.Mesh(geometry({ position: [position, 3], uv: [uv, 2], color: [color, 3] }, index), new THREE.MeshBasicMaterial({ map: o.texture, vertexColors: true, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }));
  m.position.set(x, y, z);
  return m;
}

/** Bóng dài của mọi vật cùng loại, gộp một lần vẽ. */
function propShadows(cfg, o, list, away, tilt) {
  const position = []; const uv = []; const index = [];
  const [fx, fy] = o.foot;
  for (const p of list) {
    const a = away(p.x, p.z);
    const l = Math.hypot(a.x, a.z); const long = cfg.view.castLength.value * a.long * Math.cos(tilt);
    const at = position.length / 3;
    for (const [i, j] of QUAD) {
      const u = (i - fx) * o.width * p.scale; const v = (j - 1 + fy) * o.height * p.scale * long;
      position.push(p.x + u + (a.x / l) * v, 0.012, p.z - 0.35 * (a.x / l) * u + (a.z / l) * v);
      uv.push(i, j);
    }
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const m = new THREE.Mesh(geometry({ position: [position, 3], uv: [uv, 2] }, index), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: o.texture }, dark: cfg.view.castShadow },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float dark; varying vec2 vUv; ${CAST} void main(){ gl_FragColor = vec4(0.012, 0.02, 0.03, dark * veil(map, vec4(0.0, 0.0, 1.0, 1.0), vUv)); }`,
  }));
  m.renderOrder = -1.5;
  return m;
}

/** Bóng đổ của các vật chắn trong sân: dải mềm chạy từ chân ra xa đèn, gộp một lần vẽ. */
function blockShadows(cfg, blocks, away) {
  const position = []; const uv = []; const index = [];
  for (const { x, z, r, draw: [kind, size, height] } of blocks) {
    const h = { cot: size, tru: size, gieng: 1, dong: 1.1, sap: 1.9, xe: 0.7, leu: 1.6, ban: 0.7, lua: 0.2, gay: 1.6, mo: 0.8, quan: 0.9, co: size, goc: size * 0.9, chong: size * 1.8 }[kind] ?? height;
    const a = away(x, z); const l = Math.hypot(a.x, a.z); const [dx, dz] = [a.x / l, a.z / l];
    const long = r + h * cfg.view.castLength.value * a.long; const wide = r * 1.12;
    const at = position.length / 3;
    for (const [i, j] of QUAD) { const s = (i * 2 - 1) * wide; const t = j * long; position.push(x - dz * s + dx * t, 0.013, z + dx * s + dz * t); uv.push(i, j); }
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const m = new THREE.Mesh(geometry({ position: [position, 3], uv: [uv, 2] }, index), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { dark: cfg.view.castShadow },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float dark; varying vec2 vUv; void main(){ float soft = 0.08 + 0.3 * vUv.y; float side = 1.0 - abs(vUv.x * 2.0 - 1.0); gl_FragColor = vec4(0.012, 0.02, 0.03, min(1.0, dark * 1.25) * smoothstep(0.0, soft * 2.0, side) * smoothstep(1.0, 0.6, vUv.y)); }',
  }));
  m.renderOrder = -1.5;
  return m;
}

// ---- Lớp xa sau mép bắc và bóng tối sát máy quay ----
const FAR = [[-17, -1.6, 7], [-21.5, -3.4, 8], [-28, -5, 10]]; // sâu, đỉnh, cao (m)
/** Ba dải thung lũng chìm trong sương: núi, ngọn cây hoặc mái nhà. */
function farLayer(cfg, kind, seed) {
  const map = paint(1024, 768, (c) => {
    const rng = createRng(seed * 13);
    for (let k = 0; k < 3; k++) {
      c.save(); c.translate(0, k * 256); c.beginPath(); c.rect(0, 2, 1024, 252); c.clip();
      const ink = c.createLinearGradient(0, 20, 0, 230);
      const tone = ['#0c1217', '#10171d', '#141d24'][k];
      ink.addColorStop(0, tone); ink.addColorStop(0.45, ['#111a20', '#152027', '#1a262e'][k]); ink.addColorStop(1, '#22303a');
      c.fillStyle = ink; c.strokeStyle = '#090e12'; c.lineWidth = 1.2; c.lineJoin = 'round';
      const trace = (pts) => { c.beginPath(); c.moveTo(pts[0][0], 262); for (const p of pts) c.lineTo(...p); c.lineTo(pts.at(-1)[0], 262); c.closePath(); c.fill(); c.stroke(); };
      if (kind === 'nui') {
        for (let r = 0; r < 2; r++) { const pts = []; const f = [rng() * 6, rng() * 6]; for (let x = -10; x <= 1034; x += 12) pts.push([x, 62 + r * 38 - 34 * Math.abs(Math.sin(x * 0.008 + f[0])) - 14 * Math.abs(Math.sin(x * 0.027 + f[1])) + rng() * 7]); trace(pts);
          for (let x = 5; x < 1024; x += 26) { const p = pts[Math.floor((x + 10) / 12)]; c.globalAlpha = 0.3; c.beginPath(); c.moveTo(p[0], p[1] + 5); c.lineTo(p[0] + rng() * 24 - 12, p[1] + 40 + rng() * 40); c.stroke(); c.globalAlpha = 1; } }
      } else if (kind === 'cay') {
        for (let i = 0; i < 70; i++) { const x = rng() * 1060 - 18; const y = 40 + (i / 70) * 60 + rng() * 22; const s = 26 + rng() * 26; const pts = []; for (let a = 0; a <= 12; a++) { const q = Math.PI + (a / 12) * Math.PI; const e = s * (0.85 + rng() * 0.3); pts.push([x + Math.cos(q) * e, y + 26 + Math.sin(q) * e]); } trace(pts); }
      } else {
        for (let i = 0; i < 15; i++) { const x = ((i * 0.618) % 1) * 1000 + 10; const y = 40 + (i / 15) * 62; const s = 56 + rng() * 40; const h = 24 + rng() * 10;
          c.fillRect(x - s * 0.8, y + h, s * 1.6, 200); if (rng() < 0.6) { c.save(); c.fillStyle = '#5e4024'; c.fillRect(x - s * 0.3, y + h + 12, 7, 8); c.fillRect(x + s * 0.18, y + h + 12, 7, 8); c.restore(); }
          c.beginPath(); c.moveTo(x - s, y + h - 4); c.quadraticCurveTo(x - s * 0.7, y + h * 0.5, x - s * 0.55, y); c.lineTo(x + s * 0.55, y); c.quadraticCurveTo(x + s * 0.7, y + h * 0.5, x + s, y + h - 4); c.lineTo(x + s * 0.85, y + h + 4); c.lineTo(x - s * 0.85, y + h + 4); c.closePath(); c.fill(); c.stroke();
          c.globalAlpha = 0.35; for (let t = -0.5; t <= 0.5; t += 0.12) { c.beginPath(); c.moveTo(x + s * t, y + 3); c.lineTo(x + s * t * 1.6, y + h); c.stroke(); } c.globalAlpha = 1; }
      }
      c.restore();
    }
  });
  const position = []; const uv = []; const index = [];
  [...FAR].reverse().forEach(([z, y, h], r) => {
    const k = 2 - r; const at = position.length / 3;
    for (const [i, j] of QUAD) { position.push((i - 0.5) * (62 + k * 8), y - h * (1 - j), z); uv.push(i, 1 - (k + 1 - j) / 3); }
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  });
  const m = new THREE.Mesh(geometry({ position: [position, 3], uv: [uv, 2] }, index), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, opacity: cfg.view.farMist.value }));
  m.renderOrder = -4;
  return m;
}

/** Cành lá, đèn nhòe tối ở sát máy quay: chỉ lọt vào mép khung hình khi đứng gần mép nam hoặc hai bên. */
function nearLayer(cfg, o, list, tilt) {
  const { image } = o.texture;
  const map = paint(384, Math.round((384 * o.height) / o.width), (c, w, h) => {
    c.filter = 'blur(5px)'; c.drawImage(image, 8, 8, w - 16, h - 16); c.filter = 'none';
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#05080bf0'; c.fillRect(0, 0, w, h);
  });
  const position = []; const uv = []; const index = [];
  for (const [, x, z, s] of list) {
    const at = position.length / 3;
    for (const [i, j] of QUAD) { const v = j * o.height * s; position.push(x + (i - o.foot[0]) * o.width * s, v * Math.cos(tilt), z - v * Math.sin(tilt)); uv.push(i, j); }
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const m = new THREE.Mesh(geometry({ position: [position, 3], uv: [uv, 2] }, index), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: cfg.view.nearDark.value }));
  m.renderOrder = 7.6;
  return m;
}

/** Dựng một map. Trả về { group, dim(bright), exits(open) }. `names`: tên map để ghi ở cổng. */
export function buildMap(cfg, art, map, names) {
  const scene = new THREE.Group();
  const id = Object.keys(MAPS).find((k) => MAPS[k] === map);
  const decor = DECOR[id];
  const tilt = (cfg.view.propTilt.value * Math.PI) / 180;
  const w = cfg.arena.width.value;
  const d = cfg.arena.depth.value;
  const rng = createRng(cfg.seed);
  const cards = [];
  const lamps = [];
  const sway = cfg.view.sway;

  const [gw, gd] = [w + 26, d + 26];
  const floor = art[map.ground];
  const texture = floor?.texture ?? stones(rng, map.color);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(gw / (floor?.width ?? 9), gd / (floor?.height ?? 9));
  const lampSpots = [...(decor.fires ?? []).map(([x, z]) => ({ x, z })), ...map.props.filter((p) => p.id === 'den-long')].slice(0, LAMPS).map((p) => new THREE.Vector2(p.x, p.z));
  while (lampSpots.length < LAMPS) lampSpots.push(new THREE.Vector2(999, 999));
  const half = new THREE.Vector2(w / 2 + 0.4, d / 2 + 0.4);
  const north = d / 2 + 3.4; // nền dừng ở đây, phía sau là lớp xa thấp hơn
  const sheet = (width, south) => new THREE.PlaneGeometry(width, south + north).rotateX(-Math.PI / 2).translate(0, 0, (south - north) / 2);
  const ground = new THREE.Mesh(sheet(gw, gd / 2), groundMaterial(cfg, art, id, floor, texture, lampSpots));
  const shade = new THREE.Mesh(sheet(gw + 60, gd / 2 + 30), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { half_: { value: half }, night: { value: new THREE.Color(decor.mood.night) } },
    vertexShader: 'varying vec2 at; void main(){ at = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SHADE,
  }));
  shade.position.y = 0.01;
  shade.renderOrder = -2;
  const stone = solidMeshes(cfg, art, id, lampSpots, half);
  const litter_ = litterMesh(cfg, id);
  scene.add(ground, shade, litter_, farLayer(cfg, decor.far, decor.seed), ...stone.list);
  /** Hướng bóng đổ ở (x, z): trăng cộng mọi đèn trong tầm, nên đi lại thì bóng xoay dần chứ không nhảy. */
  const reach = cfg.view.lampReach.value;
  const away = (x, z) => {
    const a = { x: MOON.x * 0.5, z: MOON.z * 0.5, k: 0, long: 1 };
    for (const l of lampSpots) {
      const gap = Math.hypot(x - l.x, z - l.y);
      if (gap > reach || gap < 0.05) continue; // chính cây đèn đó
      const k = 1 - gap / reach;
      a.x += ((x - l.x) / Math.max(gap, 0.8)) * k * 1.8; a.z += ((z - l.y) / Math.max(gap, 0.8)) * k * 1.8;
      a.k = Math.max(a.k, k);
    }
    a.long = 1 + a.k * 0.45;
    return a;
  };

  const drawn = (map.blocks ?? []).filter((b) => b.draw[0] !== 'an');
  if (drawn.length) scene.add(blockShadows(cfg, drawn, away));
  const pool = new THREE.MeshBasicMaterial({ map: glow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const props = [...map.props, ...decor.props.filter((p) => art[p.id])]; // vật tranh vẽ thêm: có ảnh là hiện
  for (const id_ of new Set(props.map((p) => p.id))) if (art[id_] && !FRONTS[id_]) scene.add(propShadows(cfg, art[id_], props.filter((p) => p.id === id_ && !floorAt(id, p.x, p.z)), away, tilt));
  for (const id_ of new Set(decor.near.map(([k]) => k))) if (art[id_]) scene.add(nearLayer(cfg, art[id_], decor.near.filter(([k]) => k === id_), tilt));
  for (const p of props) {
    const y = floorAt(id, p.x, p.z);
    if (art[p.id] && FRONTS[p.id]) {
      const m = building(art[p.id], FRONTS[p.id], p.x, y, p.z, p.scale);
      scene.add(m);
      cards.push(m);
    } else if (art[p.id]) {
      const m = flatCard(scene, art[p.id], p.x, p.z, tilt, p.scale);
      m.position.y = y;
      cards.push(m);
      if (SWAYS.has(p.id)) swaying(m.material, sway, p.x * 1.7 + p.z);
    }
    else {
      const g = new THREE.Group();
      BLOCKS[p.id]?.(g);
      g.position.set(p.x, 0, p.z);
      scene.add(g);
    }
    if (p.id !== 'den-long') continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 7).rotateX(-Math.PI / 2), pool.clone());
    lamps.push({ x: p.x, z: p.z, m });
    m.position.set(p.x, 0.02, p.z + 0.6);
    m.renderOrder = -1;
    scene.add(m);
  }

  for (const [x, z] of decor.fires ?? []) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5).translate(0, 0.75, 0), flame(x));
    f.position.set(x, 0.12, z); f.rotation.x = -tilt; f.renderOrder = 5 + (z + 40) / 100;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 8).rotateX(-Math.PI / 2), pool.clone());
    m.position.set(x, 0.02, z); m.renderOrder = -1;
    lamps.push({ x, z, m });
    scene.add(f, m);
  }
  if (decor.mood.drift && cfg.view.petals.value) scene.add(petals(decor.mood.drift, rng));
  const mists = [];
  const haze_ = haze();
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: haze_, transparent: true, depthWrite: false, fog: false }));
    m.position.y = 0.15;
    m.renderOrder = 2.8;
    mists.push({ m, x: rng() * 50, z: (rng() - 0.5) * 24, v: 0.35 + rng() * 0.4, a: rng() * 6 });
    scene.add(m);
  }
  const flicker = (l, time) => 0.86 + 0.09 * Math.sin(time * 7.3 + l.x) + 0.05 * Math.sin(time * 17.1 + l.z * 3);

  const gates = new THREE.Group();
  const mark = new THREE.MeshBasicMaterial({ map: arrow(), transparent: true, depthWrite: false, fog: false });
  for (const e of map.exits) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), mark);
    m.position.set(e.x, 0.04, e.z);
    m.rotation.y = Math.abs(e.x) > Math.abs(e.z) ? (e.x > 0 ? 0 : Math.PI) : e.z > 0 ? -Math.PI / 2 : Math.PI / 2;
    m.renderOrder = 1;
    const t = label(names[e.to] ?? e.to);
    t.position.set(e.x - Math.sign(Math.round(e.x / 10)) * 0.8, 1.7, e.z);
    gates.add(m, t);
  }
  scene.add(gates);

  const lit = [ground, litter_, ...cards].map((m) => m.material);
  let last = 1;
  return {
    group: scene,
    mood: decor.mood,
    /** 1 là sáng thường, thấp hơn thì nền tối đi, nhân vật giữ nguyên. */
    dim(bright) { if (bright !== last) { last = bright; for (const m of lit) m.color.setScalar(bright); stone.bright.value = bright; } },
    exits(open) { gates.visible = open; },
    /** Người chơi đang ở đâu, để khối che người thì nhìn xuyên được. */
    see(x, z) { stone.hero.set(x, 0, z); },
    /** Đèn bập bùng, sương trôi. */
    breathe(time) {
      for (const l of lamps) l.m.material.opacity = flicker(l, time);
      for (const o of mists) {
        o.m.position.x = ((o.x + time * o.v) % 50) - 25;
        o.m.position.z = o.z + Math.sin(time * 0.13 + o.a) * 1.5;
        o.m.material.opacity = cfg.view.mist.value * (0.7 + 0.3 * Math.sin(time * 0.3 + o.a));
      }
    },
    /** Ánh đèn ở (x, z): { k: đèn gần nhất sáng bao nhiêu, dir: hướng bóng đổ, long: bóng dài gấp mấy }. */
    lamp(x, z, time) {
      const a = away(x, z);
      return { k: a.k * (0.95 + 0.05 * Math.sin(time * 7.3)), dir: Math.atan2(a.z, a.x), long: a.long };
    },
  };
}
