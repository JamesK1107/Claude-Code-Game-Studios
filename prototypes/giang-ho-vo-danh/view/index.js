// PROTOTYPE - NOT FOR PRODUCTION
// Vẽ trạng thái luật chơi. Chỉ đọc state, không sửa.
import * as THREE from 'three';
import { loadArt, loadImage } from './art.js';
import { buildSprites, drawDragonHead, drawFireBlade } from './sprites.js';
import { Figure, tick } from './figures.js';
import { idleFrame, runFrame, strikeFrame } from './clips.js';
import { createImpact } from './impact.js';
import { createBreaks } from './breaks.js';
import { createInk } from './ink.js';
import { createFx } from './fx.js';
import { createWater } from './water.js';
import { buildMap, buildSky } from './scene.js';
import { KINDS, armOf, artOf, maxHp, strokeOf } from '../sim/kinds.js';
import { FORM, isLow } from '../sim/boss.js';
import { skillCfg } from '../sim/skills.js';
import { AURA, ELEMENTS, GEAR, iconSrc, LOOKS as WEAR } from '../data/items.js';
import { MOVES, drawStroke } from './arms.js';
import { MAPS } from '../data/maps.js';
import { NAMES } from '../data/story.js';
import { COLORS, ShapePool } from './shapes.js';
import { createEffects } from './effects.js';
import { createNumbers } from './numbers.js';
import { Dragon } from './dragon.js';

const RAD = Math.PI / 180;
const HERO = 'nguoi-choi';
const LOOKS = KINDS;
const CHIEFS = { dao: 'dau-linh-cuop', kiem: 'dau-linh-kiem' }; // có hình riêng thì dùng, chưa có thì lấy hình lính phóng to
const tone = (element) => ELEMENTS[element]?.color ?? COLORS.counter;
/** Mỗi chiêu của trùm: tư thế lúc báo và lúc ra đòn. */
const BOSS_POSES = {
  hoaDiemDao: { tell: 'da', act: 'danh', clip: 'danh' },
  batNha: { tell: 'da', act: 'dap', clip: 'dap' },
  kimCuong: { tell: 'da', act: 'dam', clip: 'dam' },
  lienTram: { tell: 'goi', act: 'goi', clip: 'goi' },
  kieuQuyen: { tell: 'da', act: 'danh', clip: 'danh' },
  kieuQuet: { tell: 'da', act: 'danh', clip: 'danh-2' },
  kieuLong: { tell: 'da', act: 'danh', clip: 'danh' },
};
const REST_SHOW = 0.35; // giây thu đòn còn nhìn thấy ở trùm

/** Biểu tượng đồ rơi, vẽ lại thành texture 96 điểm ảnh. */
async function loadIcons() {
  const out = {};
  await Promise.all(['bac', 'sat', 'thao-duoc', 'tan-trang', 'ngu-hanh-thach', 'binh-thuoc', ...Object.entries(GEAR).flatMap(([t, g]) => g.names.map((_, q) => `${t}-${q}`)), 'thai-to', 'ngu-ho'].map(async (id) => {
    const img = await loadImage(iconSrc(id));
    if (!img) return;
    const el = document.createElement('canvas');
    el.width = el.height = 96;
    el.getContext('2d').drawImage(img, 0, 0, 96, 96);
    out[id] = new THREE.CanvasTexture(el);
    out[id].colorSpace = THREE.SRGBColorSpace;
  }));
  return out;
}

/** Vầng sáng lạnh dưới chân người chơi, để luôn tìm thấy mình giữa đám đông. */
function heroHalo(scene) {
  const el = document.createElement('canvas');
  el.width = el.height = 128;
  const c = el.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#cfe6f2ff');
  g.addColorStop(0.5, '#a9cbdc80');
  g.addColorStop(1, '#8fb4c800');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(el), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  m.renderOrder = 0.5;
  scene.add(m);
  return m;
}

/** Cột sáng: đậm ở chân, tan dần lên trên. */
function beamTexture() {
  const el = document.createElement('canvas');
  el.width = 64; el.height = 256;
  const c = el.getContext('2d');
  const p = c.createImageData(64, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const s = Math.max(0, 1 - Math.abs(x - 31.5) / 31.5); const i = (y * 64 + x) * 4; p.data[i] = p.data[i + 1] = p.data[i + 2] = 255; p.data[i + 3] = 255 * (s ** 3 * 0.75 + s ** 14 * 0.6) * (y / 255) ** 1.4; }
  c.putImageData(p, 0, 0);
  return new THREE.CanvasTexture(el);
}

/** Dấu hỏi nổi trên chỗ có chuyện lạ. */
function questionMark() {
  const el = document.createElement('canvas');
  el.width = el.height = 128;
  const c = el.getContext('2d');
  c.translate(64, 64);
  c.rotate(-0.06);
  c.fillStyle = '#a8321f'; // con dấu son, mép sứt nhẹ như dấu đóng tay
  c.beginPath();
  c.moveTo(-46, -48); c.lineTo(20, -50); c.lineTo(49, -46); c.lineTo(47, 12); c.lineTo(50, 47); c.lineTo(-10, 49); c.lineTo(-48, 46); c.lineTo(-50, -8);
  c.fill();
  c.strokeStyle = '#f3e4c4'; c.lineWidth = 4; c.strokeRect(-39, -39, 78, 78);
  c.fillStyle = '#f3e4c4'; c.font = 'bold 72px "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 4);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  m.renderOrder = 4;
  return m;
}

/** `onProgress` nhận 0 tới 1 trong lúc tải. */
export async function createView(canvas, cfg, hud, audio, onProgress = () => {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, cfg.view.pixelRatio.value));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(cfg.camera.fov.value, 1, 0.5, 80);
  const focus = new THREE.Vector3();
  const art = await loadArt((k) => onProgress(k * 0.8));
  await audio.load(art.audio);
  const updateSky = buildSky(scene, cfg);
  const maps = {}; // dựng một lần rồi giữ lại, đi lại không bị giật
  let map = null;
  function setMap(id) {
    if (map) map.group.visible = false;
    if (!maps[id]) { maps[id] = buildMap(cfg, art.objects, MAPS[id], NAMES); scene.add(maps[id].group); }
    map = maps[id];
    map.group.visible = true;
  }
  setMap('vo-tich');
  const sprites = buildSprites(art, cfg);
  const water = createWater(scene, cfg);
  const shapes = new ShapePool(scene);
  const numbers = createNumbers(scene, cfg, renderer);
  const dragon = new Dragon(scene, cfg, art.illustrations['dau-rong'] ?? { texture: drawDragonHead(), width: 3.3, height: 2.6 });
  const guest = new Figure(scene, sprites);
  guest.hide();
  let guestWalk = 0;
  const people = []; // người trong map và đồng đội
  const icons = await loadIcons();
  onProgress(0.85);
  const loot = [];
  const beams = []; // cột sáng trên đồ rơi: món càng quý càng cao và sáng
  const beamMap = beamTexture();
  const strange = questionMark();
  strange.visible = false;
  scene.add(strange);
  let dim = 0;
  let counters = 0; // đã hiện chữ PHẢN KÍCH mấy lần
  hud.portrait(sprites[LOOKS.boss].portrait());
  const fireArt = art.effects['dao-lua'];
  const fireAspect = fireArt ? fireArt.width / fireArt.height : 2;
  const fireSize = () => fireArt?.width ?? cfg.view.fireBladeSize.value;
  const fireCard = new THREE.PlaneGeometry(1, 1);
  const fireMaterial = new THREE.MeshBasicMaterial({ map: fireArt?.texture ?? drawFireBlade(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const fires = []; // đao lửa đang bay hoặc đang bổ xuống
  const arrows = [];
  const arrowGeometry = new THREE.BoxGeometry(1, 0.06, 0.06);
  const arrowMaterial = new THREE.MeshBasicMaterial({ color: '#ffe9d2' });

  const hero = new Figure(scene, sprites);
  const halo = heroHalo(scene);
  const heroAt = { x: 0, z: 0 }; // chữ trên đầu bám theo chỗ này
  const enemies = new Map();
  const ghosts = Array.from({ length: 6 }, () => ({ figure: new Figure(scene, sprites, true), left: 0 }));
  let ghostTimer = 0;
  let clock = 0;
  let shake = 0;
  let punch = 0; // máy quay chồm tới, giảm dần về 0
  const kick = { x: 0, z: 0 }; // máy quay giật theo hướng đòn
  const lead = { x: 0, z: 0 }; // máy quay nhìn trước
  const fx = createFx(scene, camera, Object.fromEntries(Object.entries(art.effects).filter(([id]) => art.raw.effects[id]?.count).map(([id, o]) => [id, { ...art.raw.effects[id], texture: o.texture }])));
  const HEAT = ['#ffffff', '#ffd27a', '#ff9d3c', '#ff5a2c'];
  let aura = null; // quầng khí khi giữ chuột
  const ink = createInk(scene, cfg, camera, art.effects.muc && { ...art.raw.effects.muc, texture: art.effects.muc.texture });

  const impact = createImpact(scene, cfg);
  const breaks = createBreaks(scene, cfg, art.objects);
  let roam = 0;
  let opening = 0; // còn bao nhiêu phần của cú máy mở cảnh
  let shown = null;
  let pull = 0; // vận sức thì máy quay thu lại gần, ra đòn là bật ra
  /** Lá, cánh hoa, bụi vàng: mỗi nơi một màu. */
  const LEAF = { 'vo-tich': '#9aa587', 'duong-nui': '#8a8f6a', 'rung-hanh': '#e8bccb', 'tu-hien-trang': '#a8683f', 'thieu-that': '#8fae7c', 'thieu-lam': '#c98a3c' };
  let leaf = LEAF['vo-tich'];
  const wreck = (x, z, dir, power, size, tone) => { impact.crack(x, z, size, tone); impact.rocks(x, z, dir, power); impact.leaves(x, z, dir, power, leaf); };

  function placeCamera() {
    const c = cfg.camera;
    if (camera.fov !== c.fov.value) { camera.fov = c.fov.value; camera.updateProjectionMatrix(); }
    const o = opening * opening * (3 - 2 * opening);
    const low = Math.max(o, roam * cfg.impact.roamLow.value);
    const at = MAPS[shown]?.landmark ?? [0, -7];
    const x = focus.x + (at[0] - focus.x) * o; const z = focus.z - roam * 0.7 * (1 - o) + (at[1] - focus.z) * o;
    camera.position.set(x + c.x.value, c.y.value * (1 - cfg.impact.openLow.value * low), z + c.z.value * (1 + 0.25 * low));
    camera.lookAt(x, 1.6 * low, z);
    const back = roam * cfg.impact.roam.value * (1 - o) + cfg.impact.openBack.value * o;
    if (back > 0.001) camera.translateZ(back * c.y.value);
    const away = Math.hypot(c.y.value, c.z.value); // sương lùi theo máy quay, không thì nâng góc là mờ cả sân
    scene.fog.near = away + 0.6 + back * c.y.value; scene.fog.far = away + 13.6 + back * c.y.value * 1.6;
    if (punch + pull > 0.001) camera.translateZ(-(punch + pull) * camera.position.y);
    camera.position.x += kick.x;
    camera.position.z += kick.z;
    const f = clock * cfg.shake.frequency.value;
    const a = shake * hud.shakeFactor();
    camera.position.x += Math.sin(f * 6.1) * a;
    camera.position.y += Math.sin(f * 7.7 + 1) * a;
    camera.updateMatrixWorld();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  placeCamera();

  // Đưa sẵn mọi hình và shader lên card đồ hoạ khi còn ở màn hình tải.
  for (const { poses, low, clips } of Object.values(sprites)) {
    for (const c of Object.values(clips ?? {})) renderer.initTexture(c.map);
    for (const p of [...Object.values(poses), ...Object.values(low ?? {})]) for (const t of [p.map, ...Object.values(p.lit ?? {})]) renderer.initTexture(t);
  }
  renderer.initTexture(fireMaterial.map);
  tick(0, 0, () => null, cfg.view);
  hero.show({ kind: HERO, pose: 'dung', x: 0, z: 0, dir: 0, tilt: 0, star: { color: 'gold', size: 1 }, fire: 1 });
  shapes.begin();
  shapes.fan({ x: 0, y: 0.05, z: 0, dir: 0, range: 1, arc: 90, k: 0, color: COLORS.danger });
  shapes.line({ x: 0, y: 0.05, z: 0, dir: 0, length: 1, width: 0.1, k: 0, color: COLORS.danger });
  numbers.add(0, 0, 10, '#fff6e2', 0.6);
  numbers.update(0);
  for (const v of [cfg.palm.damage, cfg.palm.wallDamage]) numbers.prepare(v.value, COLORS.counter);
  for (const b of cfg.attack.beats) {
    numbers.prepare(b.damage.value, '#fff6e2');
    numbers.prepare(b.damage.value * cfg.counter.multiplier.value, COLORS.counter);
  }
  numbers.prepare('Né!', COLORS.dodge);
  numbers.prepare('PHẢN KÍCH', COLORS.counter);
  for (const [t, c] of [['Đao', '#f1ead9'], ['Quyền', '#f1ead9']]) numbers.prepare(t, c);
  dragon.fire(0, 0, 0);
  dragon.update(0.01, camera);
  for (const o of Object.values(art.effects)) renderer.initTexture(o.texture);
  fx.play('no-don', { x: 0, z: 0, size: 1 });
  fx.update(0.02);
  ink.stroke('chem', { x: 0, z: 0, size: 1 });
  ink.hit(0, 0, 0, '#ffffff');
  ink.update(0.02);
  let steps = 0;
  const effects = await createEffects(renderer, scene, camera, () => onProgress(0.85 + 0.03 * ++steps));
  numbers.clear();
  dragon.clear();
  ink.clear();
  fx.clear();
  wreck(0, 0, 0, 1, 1, '#fff'); impact.shatter('vo-ruou', 0, 0, 0); impact.update(0.02, 0, focus); impact.clear();

  const bump = (amount) => { shake = Math.max(shake, amount.value); };
  /** Đòn đánh đẩy máy quay về hướng `dir`; `heavy` thì đẩy mạnh và chồm lại gần. */
  const jolt = (dir, heavy) => {
    const k = (heavy ? cfg.weight.kickHeavy : cfg.weight.kick).value * hud.shakeFactor();
    if (Math.hypot(kick.x, kick.z) > k) return;
    kick.x = Math.cos(dir) * k; kick.z = Math.sin(dir) * k;
    if (heavy) punch = cfg.weight.punch.value * hud.shakeFactor();
  };
  /** Chỗ (x) nằm bên trái hay bên phải màn hình, để tiếng lệch theo. */
  const side = (x) => (x - focus.x) / 8;
  const flash = (figure) => { if (figure) figure.flash = 1; };
  const SLASH = '#d8f3ea'; // màu mực khi vũ khí chưa có hệ
  /** Vòng mực lan trên mặt đất. */
  const ring = (x, z, range, color, delay = 0) => ink.stroke('vong', { x, y: 0.06, z, dir: Math.random() * 6, size: range, color, delay, under: true, reveal: 1.6 });
  const ahead = (e, r, a = 0) => ({ x: e.x + Math.cos(e.dir + a) * r, z: e.z + Math.sin(e.dir + a) * r });

  const on = {
    swing(e, s) {
      const art = e.art && artOf(s, cfg)?.[e.held ? 'hold' : 'third']; // lấy theo sự kiện: người chơi có thể đã lướt ngắt đòn trong cùng khung hình
      const arm = armOf(s, cfg);
      const weapon = s.combat?.weapon ?? { type: 'dao', element: null };
      const { type, element } = weapon;
      audio.play(`${type}-vung${e.beat === 2 || e.counter ? '-manh' : ''}`);
      const color = element ? tone(element) : SLASH;
      const range = arm.range.value + cfg.player.radius.value;
      const from = ahead(e, arm.lunge.value * 0.7);
      const contact = (e.held ? cfg.hold : arm.beats[e.beat]).contact.value;
      const delay = Math.max(0, contact - 0.03); // nét quét ra đúng lúc đòn chạm
      if (e.counter) {
        if (counters++ < cfg.view.counterTexts.value) numbers.say(heroAt, 'PHẢN KÍCH', COLORS.counter, cfg.view.counterTextSize.value, cfg.view.counterTextTime.value);
        ink.stroke('vong', { ...from, dir: e.dir, size: cfg.counter.radius.value, color: COLORS.counter, delay, reveal: 1.3, under: true, y: 0.5 });
        ink.stroke('chem', { ...from, dir: e.dir, size: cfg.counter.radius.value * 0.95, color: COLORS.counter, delay });
      } else if (weapon.id && (art || e.beat < 2)) {
        drawStroke(ink, weapon, e, { at: from, range, delay, art, color });
        if (e.held) { const at = ahead(e, range * 0.7); wreck(at.x, at.z, e.dir, 1.5, cfg.impact.crackPalm.value * 0.85, color); audio.play(`${type}-vung-manh`, { delay: 0.07 }); if (art?.radius || weapon.quality === 2) audio.play('quake', { delay: contact, gain: 0.7 }); bump(cfg.shake.slam); jolt(e.dir, true); }
      } else if (type === 'quyen') ink.stroke('chuong', { ...from, y: 1.15, dir: e.dir, size: range * (e.beat === 2 ? 1.05 : 0.8), color, delay, lie: 'face', flip: e.beat === 1 });
      else if (e.beat === 0) ink.stroke('chem', { ...from, dir: e.dir, size: range, color, delay, roll: 0.12 });
      else if (e.beat === 1) ink.stroke('chem-len', { ...from, dir: e.dir, size: range * 1.05, color, delay, roll: 0.45 });
      else ink.stroke('vong', { ...from, dir: e.dir, size: range, color, delay, roll: 0.1, reveal: 1.3 });
    },
    charge(e, s) {
      audio.play('tell', { gain: 0.5 });
      const w = s.combat?.weapon;
      fx.stop(aura);
      aura = fx.play('van-suc', { x: e.x, z: e.z, y: 0.06, size: 3.4, time: 0.8, lie: 'up', foot: [0.5, 0.21], color: w?.element ? tone(w.element) : AURA[w?.quality ?? 0], dye: 0.85, alpha: 0.7, light: 0.8, loop: true, follow: () => heroAt });
    },
    charged(e, s) { audio.play('dot'); const w = s.combat?.weapon; ring(e.x, e.z, 1.5, w?.element ? tone(w.element) : AURA[w?.quality ?? 0]); },
    palmStart(e, s) {
      audio.play(`${e.id}-tu`);
      const k = s.player.palm?.skill;
      for (let i = 0; i < (k?.tier ?? 1); i++) ring(e.x, e.z, 0.9 + i * 0.45, i === 2 ? '#fff1c8' : tone(k?.element), i * 0.05); // tầng càng cao càng nhiều vòng
    },
    palm(e, s) {
      const c = skillCfg(cfg, e.id);
      const color = tone(e.element);
      if (e.id === 'khang-long') for (const [i, r] of [0.18, 0.45, 0.72].entries()) { const at = ahead(e, Math.min(c.length.value * e.wide, toWall(e.x, e.z, e.dir)) * r); wreck(at.x, at.z, e.dir, 1.1, cfg.impact.crackPalm.value * (1.15 - i * 0.15), color); }
      else if (e.id !== 'thai-to' || e.beat === 0) { const at = ahead(e, (c.range ?? c.length).value * 0.45); if (e.id === 'ngu-ho') wreck(at.x, at.z, e.dir, 1.3, cfg.impact.crackPalm.value, color); else impact.leaves(at.x, at.z, e.id === 'cam-long' ? e.dir + Math.PI : e.dir, 1.2, leaf); }
      if (e.beat === 0) hud.skillName(NAMES[e.id] ?? '', e.id, color);
      const tier = s?.player.palm?.skill.tier ?? 1;
      if (tier > 1 && e.beat === 0) { ink.splatter(e.x, 0.8, e.z, e.dir, color, 8 * tier); if (tier > 2) ring(e.x, e.z, 2.4, '#fff1c8', 0.04); }
      if (e.id === 'khang-long') {
        audio.play('khang-long-ra'); audio.duck(cfg.audio.duckHold.value); dragon.fire(e.x, e.z, e.dir); dim = 1; bump(cfg.shake.palm); jolt(e.dir, true);
        fx.play('khang-long', { x: e.x, z: e.z, y: 1.1, dir: e.dir, size: 8 * e.wide, time: 0.8, color, light: 1.6, foot: [0.06, 0.5] }) ?? ink.stroke('chuong', { ...ahead(e, 0.3), y: 1.1, dir: e.dir, size: 2.6, color, lie: 'face' });
        ink.dust(e.x, e.z, e.dir, 1.4);
        return;
      }
      audio.play(`${e.id}-ra`);
      jolt(e.id === 'cam-long' ? e.dir + Math.PI : e.dir, e.id !== 'thai-to');
      bump(e.id === 'thai-to' ? cfg.shake.heavy : cfg.shake.slam);
      const far = (c.range ?? c.length).value * e.wide;
      if (e.id === 'ly-suong') {
        const half = (c.arc.value / 2) * RAD;
        const frozen = fx.play('ly-suong', { x: e.x, z: e.z, y: 0.15, dir: e.dir, size: far * 0.95, time: 0.85, color: '#8fd0ff', light: 0.7, gain: 1, alpha: 0.9, foot: [0.12, 0.16] });
        for (const [r, a, size] of [[0.28, 0, 1], [0.52, -0.55, 1.3], [0.55, 0.5, 1.3], [0.85, -0.2, 1.7], [0.82, 0.75, 1.4], [0.8, -0.85, 1.4]]) {
          const at = ahead(e, far * r, a * half);
          if (!frozen) ink.stroke('bang', { ...at, y: 0.02, dir: Math.random() * 6, size, color: '#8fd0ff', lie: 'stand', delay: r * 0.12, reveal: 1.4, fade: 1.6 });
          ink.splatter(at.x, 0.4, at.z, e.dir, '#bfe6ff', 3);
        }
      } else if (e.id === 'cam-long') { // nét mũi nhọn chạy ngược về tay
        const pulled = fx.play('cam-long', { x: e.x, z: e.z, y: 1, dir: e.dir, size: far * 1.05, time: 0.7, color: '#dfe6ff', dye: 0.45, light: 0.8, foot: [0.1, 0.5] });
        if (!pulled) for (const a of [-0.22, 0, 0.22]) ink.stroke('dam', { ...ahead(e, far * 0.95, a), y: 0.9, dir: e.dir + a + Math.PI, size: far * 0.8, color, delay: Math.abs(a) * 0.15, reveal: 1.5 });
      } else if (e.id === 'thai-to') fx.play('thai-to', { x: e.x, z: e.z, y: 1.15, dir: e.dir + (e.beat % 2 ? 0.22 : -0.22), size: far * 1.25, time: 0.42, color, light: 0.8, foot: [0.16, 0.5], flip: e.beat % 2 === 1 }) ?? ink.stroke('chuong', { ...ahead(e, 0.4), y: 1.15, dir: e.dir + (e.beat % 2 ? 0.25 : -0.25), size: far * 0.8, color, lie: 'face', flip: e.beat % 2 === 1 });
      else if (!fx.play('ngu-ho', { x: e.x, z: e.z, y: 1, dir: e.dir, size: far * 1.9, time: 0.75, color, light: 1.5, foot: [0.14, 0.5] })) {
        ink.stroke('chem', { x: e.x, z: e.z, dir: e.dir, size: far, color, roll: 0.15 });
        ink.stroke('chem-len', { x: e.x, z: e.z, dir: e.dir, size: far, color, roll: -0.35, delay: 0.06 });
      }
    },
    /** Chiêu trúng ít nhất một người. */
    skillHit(e) { audio.play(`${e.id}-trung`, { gain: Math.min(1.25, 0.9 + e.n * 0.08) }); },
    allyPalm(e) { audio.play('khang-long-ra', { gain: 0.45, pan: side(e.x) }); if (!fx.play('khang-long', { x: e.x, z: e.z, y: 1.2, dir: e.dir, size: 5, time: 0.6, color: COLORS.counter, light: 1, gain: 1.1, foot: [0.06, 0.5] })) ink.stroke('chuong', { ...ahead(e, 0.5), y: 1.2, dir: e.dir, size: 2.4, color: COLORS.counter, lie: 'face' }); },
    armor(e) { ink.hit(e.x, e.z, 0, '#cfd6dc', 0.5); return 'chop-kiem'; },
    break(e) { audio.play('slam'); bump(cfg.shake.slam); numbers.say(e, 'Phá thế!', COLORS.counter, 0.48, 0.8); ink.hit(e.x, e.z, 0, COLORS.counter, 1.6); },
    turn(e) { ink.dust(e.x, e.z, e.dir, 0.8); },
    burn(e) { flash(enemies.get(e.id)); numbers.add(e.x, e.z, e.damage, '#ff9a5a', 0.5, { key: `lua${e.id}` }); },
    heal(e) { audio.play('dot'); effects.play('Cure1', e.x, 0.05, e.z, 0.35, null, true); if (e.amount >= 1) numbers.add(e.x, e.z, e.amount, '#9be58f', 0.7); },
    level(e) { audio.play('win'); fx.play('van-suc', { x: e.x, z: e.z, y: 0.06, size: 4.6, time: 1.1, lie: 'up', foot: [0.5, 0.21], color: '#ffe08a', dye: 0.8, light: 1.6, follow: () => heroAt }); ring(e.x, e.z, 2, '#ffe08a'); ring(e.x, e.z, 1.2, '#ffe08a', 0.1); hud.banner(e.level ? `Lên cấp ${e.level}` : 'Lên cấp!'); },
    pick() { audio.play('dot'); },
    swap(e) { audio.play(`${e.weapon}-vung`); numbers.say(heroAt, e.weapon === 'dao' ? 'Đao' : 'Quyền', '#f1ead9', 0.5, 0.7); },
    smash(e) { audio.play('slam', { gain: 0.55, pan: side(e.x) }); impact.shatter(e.id, e.x, e.z, e.dir); bump(cfg.shake.hit); },
    lastKill(e) { punch = Math.max(punch, cfg.weight.punch.value * 1.3 * hud.shakeFactor()); impact.leaves(e.x, e.z, Math.random() * 6, 1.6, leaf, 3.1); },
    slam(e) { impact.rocks(e.x, e.z, Math.atan2(-e.z, -e.x), 1.1); flash(enemies.get(e.id)); numbers.add(e.x, e.z, e.damage, COLORS.counter, 0.7, { key: e.id }); bump(cfg.shake.slam); ink.hit(e.x, e.z, 0, COLORS.counter, 1.2); ink.dust(e.x, e.z, 0, 1.2); return 'slam'; },
    empty() { audio.play('empty'); hud.empty(); },
    dot() { audio.play('dot'); },
    talk() { audio.play('talk'); guestWalk = 1; },
    learned(e) { audio.play('dot'); if (e.x != null) ring(e.x, e.z, 1.6, COLORS.counter); },
    intro() { audio.play('gong'); },
    tell() { audio.play('tell'); },
    bossHit(e, s) {
      const shape = FORM[e.move];
      const monk = s.boss?.kind === 'boss';
      const color = monk ? COLORS.fire : COLORS.counter;
      const dir = e.dir ?? s.boss?.dir ?? 0;
      if (e.move === 'hoaDiemDao') audio.play('blade');
      if (e.move === 'kieuLong') { audio.play('khang-long-ra'); audio.duck(cfg.audio.duckHold.value); dragon.fire(e.x, e.z, dir); bump(cfg.shake.palm); }
      if (shape === 'circle' || shape === 'lunge') { audio.play('quake'); bump(cfg.shake.boss); }
      if (shape === 'circle') { wreck(e.x, e.z, 0, 2, cfg[e.move].radius.value * 1.5, color); ring(e.x, e.z, cfg[e.move].radius.value, color); ink.hit(e.x, e.z, 0, color, 1.3); ink.dust(e.x, e.z, 0, 1.6); ink.dust(e.x, e.z, Math.PI, 1.6); }
      if (shape === 'lunge') { impact.rocks(e.x, e.z, dir, 1.2); impact.leaves(e.x, e.z, dir, 1.3, leaf); ink.stroke('dam', { x: e.x, z: e.z, y: 1, dir, size: cfg[e.move].length.value, color, reveal: 2 }); ink.dust(e.x, e.z, dir, 1.4); }
    },
    circleFall(e) { impact.crack(e.x, e.z, e.r * 1.7, COLORS.fire); impact.rocks(e.x, e.z, 0, 0.8, 3.1); audio.play('quake'); bump(cfg.shake.boss); ring(e.x, e.z, e.r, COLORS.fire); ink.hit(e.x, e.z, 0, COLORS.fire, 1.1); },
    guideHit(e) { audio.play('hurt', { gain: 0.5, pan: side(e.x) }); },
    bark(e) { numbers.speak(e.who, e.text, { size: cfg.barks.size.value, time: cfg.barks.time.value, height: cfg.barks.height.value }); },
    heat(e) {
      audio.play('dot', { rate: 1 + e.tier * 0.12 });
      hud.heat(e.tier);
      fx.play('van-suc', { x: e.x, z: e.z, y: 0.06, size: 3.6, time: 0.7, lie: 'up', foot: [0.5, 0.21], color: HEAT[e.tier] ?? HEAT[3], dye: 0.9, light: 1.1, follow: () => heroAt });
    },
    rage(e) { audio.play('gong'); dim = 1; bump(cfg.shake.palm); ink.hit(e.x, e.z, 0, COLORS.fire, 2.2); fx.play('no-don', { x: e.x, z: e.z, y: 1.2, size: 6, time: 0.7, lie: 'up', foot: [0.5, 0.5], color: COLORS.fire, dye: 0.8, light: 1.4 }); },
    bossDead(e) { audio.play('gong'); dim = 1; bump(cfg.shake.palm); ink.hit(e.x, e.z, 0, COLORS.fire, 2.4); },
    cancel() { ink.cancel(); },

    hit(e, s) {
      const f = enemies.get(e.id);
      flash(f);
      const from = e.ally && s.ally ? s.ally : s.player;
      const away = Math.atan2(e.z - from.z, e.x - from.x);
      if (f) { f.hitAt = clock; f.hitDir = away; f.heavy = !!(e.counter || e.palm || e.held || e.crit); f.fly = !!e.killed && !e.boss; }
      if (!e.ally && !e.palm) jolt(away, e.counter || e.beat === 2 || e.killed);
      const element = e.palm ? e.element : s.combat?.weapon.element;
      const color = e.counter ? COLORS.counter : element ? tone(element) : SLASH;
      const force = e.counter || e.crit || e.held ? 1.35 : e.beat === 2 || e.palm ? 1.1 : 0.8;
      if (fx.play('no-don', { x: e.x, z: e.z, y: 1, dir: away, size: 2.7 * force, time: 0.26 + 0.1 * force, lie: 'up', foot: [0.5, 0.5], color, dye: 0.75, light: e.palm ? 0 : 0.3 * force, gain: e.palm ? 0.8 : 1.35, alpha: e.palm ? 0.75 : 1, flip: Math.random() < 0.5, over: 6.3 })) ink.splatter(e.x, 0.9, e.z, away, color);
      else ink.hit(e.x, e.z, away, color, force);
      if (!e.ally && !e.palm && (e.beat === 2 || e.counter || e.killed)) { impact.rocks(e.x, e.z, away, 0.45 * force); impact.leaves(e.x, e.z, away, 0.5 * force, leaf); }
      const foe = s.enemies.find((o) => o.id === e.id)?.element;
      const tail = e.ally ? '' : ELEMENTS[element]?.counters === foe && foe ? ' ▴' : ELEMENTS[foe]?.counters === element && element ? ' ▾' : '';
      const same = { key: e.ally ? `ban${e.id}` : e.id, tail };
      if (e.ally) { numbers.add(e.x + 0.7, e.z, e.damage, '#bcd3e6', 0.45, same); return 'quyen-trung'; }
      if (e.palm) {
        numbers.add(e.x, e.z, e.damage, tone(e.element), e.crit ? 0.95 : 0.75, same);
        return null;
      }
      numbers.add(e.x, e.z, e.damage, e.counter ? COLORS.counter : e.crit ? '#ffb35e' : '#fff6e2', e.counter || e.crit ? 0.95 : e.beat === 2 ? 0.8 : 0.62, same);
      bump(e.counter ? cfg.shake.counter : e.beat === 2 ? cfg.shake.heavy : cfg.shake.hit);
      return e.counter ? 'counter' : `${s.combat?.weapon.type ?? 'dao'}-trung${e.beat === 2 || e.killed ? '-manh' : ''}`;
    },
    dodge(e) {
      audio.play('dodge');
      flash(hero);
      ring(e.x, e.z, cfg.view.dodgeRing.value * 0.6, COLORS.dodge);
      numbers.say(heroAt, 'Né!', COLORS.dodge, cfg.view.dodgeTextSize.value, cfg.view.dodgeTextTime.value);
    },
    dash(e, s) {
      audio.play('dash');
      ghostTimer = 0;
      const dir = Math.atan2(s.player.dirZ, s.player.dirX);
      ink.dust(e.x, e.z, dir, 1.2);
      water.wake(e.x, e.z, dir, Math.min(cfg.dash.distance.value, toWall(e.x, e.z, dir)));
    },
    arrow(e) { audio.play('arrow', { pan: e.x == null ? 0 : side(e.x) }); },
    chop(e) {
      const staff = e.kind === 'gay' || e.kind === 'tang';
      audio.play(`chop-${staff ? 'gay' : e.kind}`, { pan: side(e.x) });
      const f = enemies.get(e.id);
      if (f) f.struck = clock; // đòn nhiều nhịp: giữ khung chạm thêm một chút
      const o = { x: e.x, z: e.z, dir: e.dir, size: cfg[e.kind].reach.value, color: '#ffb7a6', alpha: 0.9 };
      if (e.kind === 'kiem') ink.stroke('dam', { ...o, y: 1.05 });
      else ink.stroke(staff ? 'vong' : 'chem', o);
    },
    playerHit(e) { audio.play('hurt'); flash(hero); hero.hitAt = clock; hero.hitDir = e.dir ?? 0; bump(cfg.shake.hurt); if (e.damage <= 0) return; ink.hit(e.x, e.z, Math.random() * 6, '#ff6a55', 0.8); hud.hurt(); numbers.add(e.x, e.z, e.damage, '#ff8f7a', 0.7); },
    wave(e) { hud.banner(e.name ?? `Đợt ${e.wave}`); },
    sparWin() { audio.play('gong'); hud.banner('Dừng tay!'); },
    sparLose() { audio.play('gong'); hud.banner('Dừng tay!'); },
    win() { audio.play('win'); },
    lose() { audio.play('lose'); },
  };

  /** Đổi các sự kiện của luật chơi thành hình và tiếng. */
  function consume(s) {
    const loud = new Map(); // một nhát trúng nhiều người chỉ kêu một lần
    for (const e of s.events.splice(0)) {
      const sound = on[e.type]?.(e, s);
      if (sound && !loud.has(sound)) loud.set(sound, e.x == null ? 0 : side(e.x));
    }
    for (const [name, pan] of loud) audio.play(name, { pan });
  }

  const heroPose = (p) => {
    if (p.mode === 'dead' || p.mode === 'hurt') return 'trung';
    if (p.mode === 'dash') return 'chay';
    if (p.mode === 'palm') return p.palm.out ? 'chuong' : 'da';
    if (p.mode === 'charge') return 'da';
    if (p.mode === 'attack') return !p.attack.landed ? 'da' : p.attack.beat === 1 ? 'danh-2' : 'danh';
    return 'dung';
  };
  function bossPose(e) {
    if (e.mode === 'dead') return 'trung';
    if (e.mode === 'tell') return BOSS_POSES[e.move].tell;
    return e.mode === 'act' || (e.mode === 'rest' && e.last && e.t < 0.3) ? BOSS_POSES[e.last].act : 'dung';
  }
  const enemyPose = (e) => ({ windup: 'da', recover: 'danh', stun: 'trung', dead: 'trung' })[e.mode] ?? 'dung';

  /**
   * Hình lúc chạy của một nhân vật: đổi khung theo quãng đường thật, nước bắn mỗi bước. Chỉ có tấm tĩnh thì nhún và nghiêng sẵn.
   * Đứng yên thì trả về null. Lúc khựng hình thì giữ nguyên dáng chạy.
   */
  function running(f, kind, o, moving, s, dt, hop, name = 'chay') {
    const dx = o.x - o.px;
    const dz = o.z - o.pz;
    const speed = Math.hypot(dx, dz) * 60; // luật chơi chạy bước 1/60 giây
    f.running = moving && (s.hitstop > 0 ? f.running : speed > cfg.view.runFrom.value);
    if (!f.running) { f.steps = 0; return null; }
    if (speed > 0) f.runDir = Math.atan2(dz, dx);
    const step = f.stride(kind, s.hitstop > 0 ? 0 : speed * dt, cfg.view.stepLength.value);
    if (step.landed) water.splash(o.x, o.z, f.runDir);
    const clip = sprites[kind].clips?.[name];
    return { pose: step.pose, bob: step.hop * hop.value, still: cfg.view.runLean.value, dir: f.runDir, vx: o.vx ?? 0, clip: name, frame: clip ? runFrame(clip, f.steps) : 0 };
  }
  const breathing = (f, kind, name = 'dung') => { const c = sprites[kind].clips?.[name]; return { clip: name, frame: c ? idleFrame(c, clock + f.phase, cfg.view.idleFrame.value) : 0 }; };
  const striking = (kind, name, ...timing) => { const c = sprites[kind].clips?.[name]; return { clip: name, frame: c ? strikeFrame(c, ...timing) : 0, quick: true }; };

  /** Đoạn hoạt hình của người chơi, luôn theo vũ khí đang cầm. */
  function heroClip(s, p) {
    const w = s.combat?.weapon.type ?? 'dao';
    if (p.mode === 'dead' || p.mode === 'hurt') { // có tấm ngã thật thì diễn, chưa có thì xoay cả hình
      const real = p.mode === 'dead' && sprites[HERO].clips?.[`nga-${w}`];
      const c = real || sprites[HERO].clips?.[`trung-${w}`];
      const t = p.mode === 'dead' ? clock - (hero.deadAt ?? clock) : p.t;
      return { clip: `${real ? 'nga' : 'trung'}-${w}`, frame: Math.min((c?.count ?? 1) - 1, Math.floor(t / cfg.view.fallFrame.value)), quick: true };
    }
    if (p.mode === 'dash') return { clip: `luot-${w}`, frame: 0, quick: true };
    const own = MOVES[s.combat?.weapon.id];
    if (p.mode === 'charge') return own ? { clip: own.ready[0], frame: own.ready[1], quick: true } : breathing(hero, HERO, `dung-${w}`);
    if (p.mode === 'attack') {
      const b = strokeOf(s, cfg, p.attack);
      const m = p.attack.art && own?.[p.attack.held ? 'hold' : 'third'];
      if (m) {
        const act = striking(HERO, m.clip, p.t, b.contact.value, b.duration.value, p.attack.landed);
        const turn = m.spin && p.t < b.contact.value * 1.8 ? Math.floor((p.t / (b.contact.value * 1.8)) * m.spin * 4) : 0; // xoay người: đổi mặt liên tiếp
        if (turn % 2) act.side = Math.cos(p.attack.dir) < 0 ? 1 : -1;
        return act;
      }
      return striking(HERO, `danh-${w}-${p.attack.beat + 1}`, p.t, b.contact.value, b.duration.value, p.attack.landed);
    }
    if (p.mode === 'palm') {
      const c = skillCfg(cfg, p.palm.id);
      const ready = c.windup.value;
      if (c.beats && p.palm.out) { // nhiều nhịp: mỗi nhịp một thế khác
        const n = Math.max(0, p.palm.beat - 1);
        const start = ready + n * c.gap.value;
        const last = p.palm.beat >= c.beats.value;
        return striking(HERO, `danh-${w}-${(n % 3) + 1}`, p.t, start, start + (last ? c.recover.value : c.gap.value), true);
      }
      return striking(HERO, p.palm.id === 'ngu-ho' ? `danh-${w}-3` : `chuong-${w}`, p.t, ready, ready + c.recover.value, p.palm.out);
    }
    return breathing(hero, HERO, `dung-${w}`);
  }

  function drawHero(s, at, dt, tilt) {
    const p = s.player;
    const go = running(hero, HERO, p, p.moving && p.mode === 'free', s, dt, cfg.view.hopHero, `chay-${s.combat?.weapon.type ?? 'dao'}`);
    const calm = talking && p.mode !== 'dead'; // đang trò chuyện thì thu thế, quay về phía người nói
    const facing = calm ? speakerAt(s) || lastSpeaker : null;
    if (facing && facing !== p) lastSpeaker = facing;
    const act = calm ? breathing(hero, HERO, `dung-${s.combat?.weapon.type ?? 'dao'}`) : go ?? heroClip(s, p);
    if (p.mode !== 'dead') hero.deadAt = null;
    const fall = p.mode === 'dead' && !act.clip?.startsWith('nga') ? falling(hero, clock - (hero.deadAt ??= clock), 99, false) : null;
    const hurt = struck(hero, s);
    const ready = p.counter > 0 || p.attack?.counter; // đang có phản kích trong tay
    const o = {
      kind: HERO, pose: calm ? 'dung' : heroPose(p), ...act, tilt, x: at(p, 'x') + hurt.shake, z: at(p, 'z'), wear: outfit(s), down: fall?.down ?? 0,
      // đang chạy thì nhìn theo hướng chạy; ra đòn thì theo chuột
      dir: calm ? (lastSpeaker ? Math.atan2(lastSpeaker.z - p.z, lastSpeaker.x - p.x) : p.facing) : p.mode === 'dash' ? Math.atan2(p.dirZ, p.dirX) : p.attack?.dir ?? p.palm?.dir ?? go?.dir ?? p.facing,
      vx: p.mode === 'free' ? p.vx : 0,
      lean: fall ? fall.lean : p.mode === 'hurt' ? hurt.lean : p.mode === 'dash' && !sprites[HERO].clips?.[act.clip] ? -0.42 : 0,
      bob: fall ? fall.bob : go?.bob ?? hurt.hop,
      glow: p.mode === 'charge' ? (p.charged ? 0.16 + 0.1 * Math.sin(clock * 22) : 0.12 * Math.min(1, p.t / cfg.hold.time.value)) : p.mode === 'palm' && !p.palm.out ? 0.06 + 0.22 * Math.min(1, p.t / skillCfg(cfg, p.palm.id).windup.value) : ready ? cfg.view.counterGlow.value : 0,
      star: ready ? { color: 'gold', size: cfg.view.glintSize.value * (0.85 + 0.25 * Math.sin(clock * 16)) } : null,
    };
    hero.show(o);
    halo.position.set(o.x, 0.03, o.z);
    halo.material.opacity = cfg.view.heroLight.value;
    Object.assign(heroAt, { x: o.x, z: o.z });
    if (p.counter > 0) { // đồng hồ: vòng vàng thu nhỏ dần tới khi hết giờ
      const [small, big] = [cfg.view.feetRingMin.value, cfg.view.feetRingMax.value];
      const range = small + (big - small) * Math.min(1, p.counter / cfg.counter.window.value);
      shapes.fan({ x: o.x, y: 0.07, z: o.z, dir: 0, range, arc: 360, mode: 3, k: range, color: COLORS.counter });
    }
    if (p.mode === 'charge' && p.t > cfg.hold.grace.value) { // vùng tuyệt kỹ sẽ đánh tới, đầy dần theo sức đang vận
      const a = artOf(s, cfg).hold;
      const w = s.combat.weapon;
      const c = { x: o.x, y: 0.04, z: o.z, dir: p.facing, k: Math.min(1, p.t / cfg.hold.time.value), color: w.element ? tone(w.element) : AURA[w.quality], alpha: p.charged ? 0.5 : 0.32 };
      if (a.length) shapes.line({ ...c, length: Math.min(a.length.value, toWall(o.x, o.z, p.facing)), width: a.width.value });
      else shapes.fan({ ...c, range: (a.range ?? a.radius).value, arc: a.arc?.value ?? 360 });
    }
    if (p.mode === 'palm' && !p.palm.out) { // vạch vàng cho thấy chưởng sẽ đi đâu
      const c = skillCfg(cfg, p.palm.id);
      const wide = p.palm.skill.wide ?? 1;
      const color = tone(p.palm.skill.element);
      if (c.arc) shapes.fan({ x: o.x, y: 0.04, z: o.z, dir: p.palm.dir, range: c.range.value * wide, arc: c.arc.value, k: p.t / c.windup.value, color, alpha: 0.7 });
      else shapes.line({ x: o.x, y: 0.04, z: o.z, dir: p.palm.dir, length: Math.min(c.length.value * wide, toWall(o.x, o.z, p.palm.dir)), width: c.width.value * wide, k: p.t / c.windup.value, color, alpha: 0.7 });
    }
    ghostTimer -= dt;
    if (p.mode === 'dash' && ghostTimer <= 0 && cfg.view.ghostTime.value > 0) {
      ghostTimer = cfg.view.ghostEvery.value;
      const g = ghosts.reduce((a, b) => (b.left < a.left ? b : a));
      g.left = 1;
      g.o = { ...o, side: hero.side, ghost: true, glow: 0.85, star: null };
    }
    for (const g of ghosts) {
      if (g.left <= 0) { g.figure.hide(); continue; }
      g.figure.show({ ...g.o, alpha: g.left * 0.5 });
      g.left -= dt / cfg.view.ghostTime.value;
    }
  }

  /** Từ (x, z) đi theo hướng dir thì bao xa nữa chạm tường. */
  function toWall(x, z, dir) {
    const reach = (p, d, half) => (Math.abs(d) < 1e-6 ? Infinity : (Math.sign(d) * half - p) / d);
    return Math.min(reach(x, Math.cos(dir), cfg.arena.width.value / 2), reach(z, Math.sin(dir), cfg.arena.depth.value / 2));
  }

  /** Vũ khí lóe trắng ngay trước lúc đòn chạm, `left` là số giây còn lại. */
  const glint = (left) => (left <= cfg.view.bladeFlash.value ? { color: 'white', size: cfg.view.glintSize.value } : null);

  /** Ngã xuống theo hướng bị đánh: khựng, đổ, nảy nhẹ, nằm yên. Thân giữ nguyên dáng, chỉ xoay cả người. */
  function falling(f, t, end, fly) {
    const c = cfg.fall;
    const side = f.side < 0 ? -1 : 1;
    const back = Math.cos(f.hitDir ?? (side > 0 ? Math.PI : 0)) * side <= 0 ? 1 : -1; // bị đánh từ trước thì ngửa, từ sau thì sấp
    const k = Math.min(1, Math.max(0, (t - c.stand.value) / c.drop.value));
    const b = Math.min(1, Math.max(0, (t - c.stand.value - c.drop.value) / c.settle.value));
    const down = k * k;
    const lean = 0.16 + ((back > 0 ? c.lean : c.front).value - 0.16) * down - (b > 0 && b < 1 ? 0.16 * Math.sin(b * Math.PI) : 0);
    return { lean: back * lean, down, bob: down * c.lift.value + (fly ? c.flyUp.value : 0.12) * Math.sin(Math.PI * Math.min(1, k)) + (b > 0 && b < 1 ? 0.1 * Math.sin(b * Math.PI) : 0), alpha: Math.min(1, Math.max(0, (end - t) / c.fade.value)), landed: k >= 1 };
  }
  /** Màu áo, khăn, vũ khí của người chơi theo đồ đang mang. */
  function outfit(s) {
    const c = s.combat;
    if (!c?.weapon.id) return null;
    const w = c.weapon;
    const strong = Math.min(1, w.quality * 0.38 + w.plus * 0.07);
    const charge = s.player.mode === 'charge' ? Math.min(1, s.player.t / cfg.hold.time.value) * 0.6 : 0;
    return { ...WEAR[`giap-${c.armor?.quality ?? 0}`], arm: WEAR[w.id], aura: w.element ? tone(w.element) : AURA[w.quality], power: Math.min(1, strong * (0.88 + 0.12 * Math.sin(clock * 3.5)) + charge) };
  }

  /** Vừa trúng đòn: rung người khi khựng hình, ngửa ra sau rồi đứng lại. */
  function struck(f, s) {
    const t = clock - (f.hitAt ?? -9);
    const back = Math.cos(f.hitDir ?? 0) * (f.side < 0 ? -1 : 1) <= 0 ? 1 : -1;
    const ease = t < 0.32 ? (1 - t / 0.32) ** 2 : 0;
    return { hop: ease > 0 ? cfg.fall.hop.value * Math.sin(Math.PI * Math.min(1, t / 0.2)) : 0, shake: s.hitstop > 0 && t < 0.3 ? Math.sin(clock * 95) * cfg.weight.shiver.value : 0, lean: back * ease * Math.max(cfg.fall.flinch.value, cfg.weight.recoil.value) * (f.heavy ? 1.4 : 1) };
  }

  /** Bị đánh ngã lăn rồi bật dậy trong lúc còn choáng. */
  function tumble(f, e) {
    const o = falling(f, e.t, 99, true);
    const left = Math.min(1, Math.max(0, (e.stun - e.t) / 0.22)); // đoạn cuối: đứng lên
    return { ...o, lean: o.lean * left, bob: o.bob * left, down: o.down * left, alpha: 1 };
  }

  function drawEnemies(s, at, dt, tilt) {
    const seen = new Set();
    for (const e of s.enemies) {
      seen.add(e.id);
      if (!enemies.has(e.id)) enemies.set(e.id, new Figure(scene, sprites));
      const f = enemies.get(e.id);
      if (e.boss) { drawBoss(s, e, f, at, dt, tilt); continue; }
      const dead = e.mode === 'dead' ? Math.min(1, e.t / cfg.enemies.deathTime.value) : 0;
      const drop = e.mode === 'dead' ? falling(f, e.t, cfg.enemies.deathTime.value, f.fly)
        : e.mode === 'stun' && e.stun >= cfg.fall.knock.value && f.heavy ? tumble(f, e) : null;
      if (drop?.landed && !f.down) { if (f.fly) { impact.crack(e.x, e.z, cfg.impact.crackHeavy.value, '#7a5a3c'); impact.rocks(e.x, e.z, f.hitDir ?? 0, 0.4, 1.6); } ink.dust(e.x, e.z, f.hitDir ?? 0, 0.9); audio.play('dash', { gain: 0.35, pan: side(e.x) }); }
      f.down = !!drop?.landed;
      const hurt = struck(f, s);
      const x = at(e, 'x') + hurt.shake;
      const z = at(e, 'z');
      const face = e.look ?? CHIEFS[e.kind];
      const own = e.chief && sprites[face];
      const kind = own ? face : LOOKS[e.kind];
      const c = cfg[e.kind];
      const go = running(f, kind, e, e.mode === 'move', s, dt, cfg.view.hopEnemy);
      const held = e.beat > 0 && e.mode === 'windup' && clock - (f.struck ?? -9) < 0.12;
      const act = go ?? (held ? striking(kind, 'danh', 0, 0, 1, true)
        : e.mode === 'windup' ? striking(kind, 'danh', e.t, c.windup.value, 0, false)
          : e.mode === 'recover' ? striking(kind, 'danh', e.t, 0, c.recover.value, true)
            : e.mode === 'move' ? breathing(f, kind) : {});
      const fall = dead && sprites[kind].clips?.nga; // có tấm ngã thật thì diễn, chưa có thì nghiêng cả hình
      if (fall) Object.assign(act, { clip: 'nga', frame: Math.min(fall.count - 1, Math.floor(e.t / cfg.view.fallFrame.value)), quick: true });
      else if (e.mode === 'stun' && sprites[kind].clips?.trung) Object.assign(act, { clip: 'trung', frame: Math.min(sprites[kind].clips.trung.count - 1, Math.floor(e.t / cfg.view.fallFrame.value)), quick: true });
      f.show({
        kind, pose: enemyPose(e), ...act, x, z, mute: cfg.view.enemyMute.value, dir: go?.dir ?? e.dir, tilt, vx: go ? e.vx : 0,
        star: e.kind !== 'cung' && e.mode === 'windup' ? glint(cfg[e.kind].windup.value - e.t) : null,
        tint: '#8fd0ff', glow: e.frozen > 0 ? 0.7 : e.slow > 0 ? 0.35 : 0,
        grow: e.chief && !own ? cfg.view.chiefSize.value : 1,
        lean: fall ? 0 : drop ? drop.lean : hurt.lean, alpha: drop?.alpha ?? 1, down: drop?.down ?? 0,
        bob: drop && !fall ? drop.bob : go?.bob ?? hurt.hop, // nằm thì nâng lên để mặt đất không cắt mất nửa người
      });
      if (e.chief && !dead) { // đầu lĩnh: vòng thế dưới chân, cạn vòng là bị phá thế
        shapes.fan({ x, y: 0.04, z, dir: -Math.PI / 2, range: cfg.view.chiefRing.value, arc: 360 * Math.max(0.01, e.poise / e.maxPoise), mode: 3, k: cfg.view.chiefRing.value, color: '#cfd6dc', alpha: 0.75 });
      }
      if (e.hp < e.maxHp && !dead) { // thanh máu nhỏ dưới chân
        shapes.line({ x: x - 0.55, y: 0.05, z: z + 0.42, dir: 0, length: 1.1, width: 0.13, k: 1, color: '#05080b', alpha: 0.8, rim: -1 });
        shapes.line({ x: x - 0.55, y: 0.06, z: z + 0.42, dir: 0, length: 1.1 * Math.max(0.01, e.hp / e.maxHp), width: 0.1, k: 1, color: ELEMENTS[e.element]?.color ?? '#e8dcc0', rim: -1 });
      }
      if (e.mode !== 'windup') continue;
      const k = Math.min(1, e.t / c.windup.value);
      if (e.kind !== 'cung') shapes.fan({ x, y: 0.05, z, dir: e.dir, range: c.reach.value, arc: c.arc.value, k, color: COLORS.danger });
      else {
        const locked = e.t >= c.windup.value - c.aimLock.value;
        shapes.line({ x, y: 0.05, z, dir: e.dir, length: Math.min(c.arrowRange.value, toWall(x, z, e.dir)), width: locked ? 0.34 : 0.16, k, color: COLORS.danger, alpha: locked ? 1 : 0.65 });
      }
    }
    for (const [id, f] of enemies) if (!seen.has(id)) { f.dispose(); enemies.delete(id); }
  }

  function drawBoss(s, e, f, at, dt, tilt) {
    const x = at(e, 'x') + struck(f, s).shake;
    const z = at(e, 'z');
    const dead = e.mode === 'dead' ? Math.min(1, clock - (f.deadAt ??= clock)) : 0;
    const hurt = struck(f, s);
    const drop = dead ? falling(f, (clock - f.deadAt) * 0.7, 99, false) : null; // trùm đổ chậm hơn lính
    const monk = e.kind === 'boss';
    const kind = LOOKS[e.kind];
    const low = monk && isLow(cfg, e);
    const go = running(f, kind, e, e.mode === 'walk', s, dt, cfg.view.hopBoss);
    // Hình thật đã vẽ sẵn lửa ở tay; lúc nổi giận mới thêm lửa.
    const fire = low ? cfg.view.handFireLow.value : sprites[kind].real ? 0 : cfg.view.handFire.value;
    const move = BOSS_POSES[e.mode === 'tell' ? e.move : e.last ?? e.move];
    const act = go ?? (e.mode === 'tell' ? striking(kind, move.clip, e.t, cfg[e.move].tell.value, 1, false)
      : e.mode === 'act' ? striking(kind, move.clip, 0, 0, 1, true)
        : e.mode === 'rest' && e.last && e.t < REST_SHOW ? striking(kind, move.clip, e.t, 0, REST_SHOW, true)
          : e.mode === 'dead' ? {} : breathing(f, kind));
    f.show({
      kind, pose: bossPose(e), ...act, x, z, dir: go?.dir ?? e.dir, tilt, vx: go ? e.vx : 0, low,
      fire: e.mode === 'dead' || !monk ? 0 : fire * cfg.view.bossSize.value,
      star: e.mode === 'tell' ? glint(cfg[e.move].tell.value - e.t) : null, size: monk ? cfg.view.bossSize.value : 1.18,
      lean: drop ? drop.lean : hurt.lean * 0.6, bob: drop ? drop.bob * 1.25 : go?.bob ?? 0, down: drop?.down ?? 0,
    });
    if (e.mode === 'tell' && e.move !== 'lienTram') {
      const c = cfg[e.move];
      const k = Math.min(1, e.t / c.tell.value);
      if (FORM[e.move] === 'circle') shapes.fan({ x, y: 0.05, z, dir: 0, range: c.radius.value, arc: 360, k, color: COLORS.danger, rim: 1 });
      else shapes.line({ x, y: 0.05, z, dir: e.dir, length: Math.min(c.length.value, toWall(x, z, e.dir)), width: c.width?.value ?? c.radius.value * 2, k, color: COLORS.danger, rim: 1 });
    }
  }

  /** Đao lửa: đao đang bay ra rồi vòng về, và năm đao bổ từ trên trời xuống. */
  function drawFires(s, at) {
    let used = 0;
    const fire = (x, y, z, size) => {
      if (used === fires.length) {
        const m = new THREE.Mesh(fireCard, fireMaterial);
        m.renderOrder = 7;
        scene.add(m);
        fires.push(m);
      }
      const m = fires[used++];
      m.visible = true;
      m.position.set(x, y, z);
      m.scale.set(size, size / fireAspect, 1);
      return m;
    };
    const flicker = 1 + 0.08 * Math.sin(clock * 40);
    for (const r of s.blades) {
      const c = cfg.hoaDiemDao;
      const m = fire(at(r, 'x'), 1, at(r, 'z'), fireSize() * flicker);
      m.rotation.set(-Math.PI / 2, 0, -r.dir + (r.back ? Math.PI : 0)); // nằm ngang, mũi theo hướng bay
      // Còn quay về nên vạch báo vẫn nằm đó cho tới khi đao về tay trùm.
      shapes.line({ x: s.boss.x, y: 0.05, z: s.boss.z, dir: r.dir, length: Math.min(c.length.value, toWall(s.boss.x, s.boss.z, r.dir)), width: c.radius.value * 2, k: 1, color: COLORS.danger, alpha: 0.5, rim: 1 });
    }
    for (const c of s.circles) {
      shapes.fan({ x: c.x, y: 0.05, z: c.z, dir: 0, range: c.r, arc: 360, k: Math.min(1, c.t / c.fall), color: COLORS.danger, rim: 1 });
      const left = c.fall - c.t;
      if (left >= 0.3) continue;
      const m = fire(c.x, fireSize() / 2 + left * 14, c.z, fireSize() * flicker);
      m.quaternion.copy(camera.quaternion);
      m.rotateZ(-Math.PI / 2); // mũi chúc xuống
    }
    for (let i = used; i < fires.length; i++) fires[i].visible = false;
  }

  /** Người đứng trong map, Kiều Phong kề vai, đồ rơi, chỗ có chuyện lạ. */
  function drawWorld(s, at, dt, tilt) {
    let used = 0;
    const person = (o) => { while (people.length <= used) people.push(new Figure(scene, sprites)); const f = people[used++]; o.draw(f); };
    for (const n of s.npcs ?? []) person({ draw: (f) => f.show({ kind: n.id, pose: n.pose ?? 'dung', ...(n.pose ? {} : breathing(f, n.id)), size: 1, mute: n.crowd ? cfg.view.enemyMute.value * 1.5 : 0, tilt, x: n.x, z: n.z, dir: Math.atan2(0, s.player.x - n.x) }) });
    const quiet = !s.enemies.length && !s.boss;
    for (const w of quiet ? MAPS[s.map]?.strollers ?? [] : []) { // khách qua đường, chỉ để nhìn
      if (s.guide?.id === w.id || s.npcs?.some((n) => n.id === w.unless || n.id === w.id)) continue;
      const long = Math.max(0.01, Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]));
      const stop = 6; const half = long / w.speed + stop;
      const t = (clock + w.a[0] * 3 + 60) % (half * 2);
      const back = t >= half; const go = (back ? t - half : t) * w.speed; const k = Math.min(1, go / long);
      const [from, to] = back ? [w.b, w.a] : [w.a, w.b];
      const [vx, vz] = [((to[0] - from[0]) / long) * w.speed, ((to[1] - from[1]) / long) * w.speed];
      const o = { x: from[0] + (to[0] - from[0]) * k, z: from[1] + (to[1] - from[1]) * k };
      Object.assign(o, { px: o.x - vx / 60, pz: o.z - vz / 60, vx });
      person({ draw: (f) => { const run = k < 1 ? running(f, w.id, o, true, s, dt, cfg.view.hopEnemy) : null; f.show({ kind: w.id, pose: 'dung', ...(run ?? breathing(f, w.id)), size: 1, mute: cfg.view.enemyMute.value * 1.5, tilt, x: o.x, z: o.z, dir: Math.atan2(vz, vx), vx: run ? vx : 0 }); } });
    }
    breaks.show(s.breaks ?? [], tilt);
    const a = s.ally;
    if (a) {
      person({ draw: (f) => {
        const go = running(f, 'kieu-phong', a, a.mode === 'move', s, dt, cfg.view.hopHero);
        const c = cfg.ally;
        const act = go ?? (a.mode === 'move' ? breathing(f, 'kieu-phong') : striking('kieu-phong', 'danh', a.t, a.mode === 'windup' ? c.windup.value : 0, c.recover.value, a.mode === 'strike'));
        f.show({ kind: 'kieu-phong', pose: { windup: 'da', strike: 'danh' }[a.mode] ?? 'dung', ...act, size: 1.18, tilt, x: at(a, 'x'), z: at(a, 'z'), dir: go?.dir ?? a.dir, vx: go ? a.vx : 0 });
      } });
    }
    const g = s.guide;
    if (g) {
      const [x, z] = [at(g, 'x'), at(g, 'z')];
      person({ draw: (f) => {
        const go = running(f, g.id, g, g.mode === 'move', s, dt, cfg.view.hopHero);
        const act = go ?? (g.mode === 'move' ? breathing(f, g.id) : { clip: 'danh', frame: Math.min(2, Math.floor(g.t / cfg.view.fallFrame.value)), quick: true }); // khung 9-11 là ngồi ôm đầu
        f.show({ kind: g.id, pose: 'dung', ...act, size: 1, tilt, x, z, dir: go?.dir ?? g.dir, vx: go ? g.vx : 0, glow: g.guard > 0 ? 0.35 : 0, tint: '#ff8a70' });
      } });
      const left = g.mode === 'down' ? 0 : g.blows / cfg.escort.blows.value;
      shapes.line({ x: x - 0.55, y: 0.05, z: z + 0.42, dir: 0, length: 1.1, width: 0.13, k: 1, color: '#05080b', alpha: 0.8, rim: -1 });
      if (left) shapes.line({ x: x - 0.55, y: 0.06, z: z + 0.42, dir: 0, length: 1.1 * left, width: 0.1, k: 1, color: '#8fd6b0', rim: -1 });
    }
    for (let i = used; i < people.length; i++) people[i].hide();
    const drops = [...(s.drops ?? []), ...(s.basket ? [{ ...s.basket, type: 'manual', id: 'thao-duoc', t: 9 }] : [])];
    while (loot.length < drops.length) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })); m.renderOrder = 4; scene.add(m); loot.push(m); }
    loot.forEach((m, i) => {
      const d = drops[i];
      m.visible = !!d;
      const special = d && (d.gear || d.type === 'manual');
      if (special && !beams[i]) { beams[i] = new THREE.Sprite(new THREE.SpriteMaterial({ map: beamMap, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beams[i].center.set(0.5, 0); beams[i].renderOrder = 3.5; scene.add(beams[i]); }
      if (beams[i]) {
        beams[i].visible = !!special && !d.pull;
        if (special) {
          const q = d.gear ? d.gear.quality : 2;
          beams[i].position.set(d.x, 0.02, d.z);
          beams[i].scale.set(0.7 + q * 0.35, 1.3 + q * 1.5, 1);
          beams[i].material.color.set(d.gear ? AURA[q] : '#d9a2ff');
          beams[i].material.opacity = (0.35 + q * 0.3) * (0.88 + 0.12 * Math.sin(clock * 4 + i));
        }
      }
      if (!d) return;
      m.material.map = icons[d.gear ? `${d.gear.type}-${d.gear.quality}` : d.id] ?? icons['tan-trang'];
      const hop = Math.max(0, 1 - d.t * 3);
      m.position.set(d.x, (d.pull ? 0.9 : 0.5) + hop * (1 - hop) * 4 + Math.sin(clock * 3 + i) * 0.06, d.z);
      m.scale.setScalar(d.gear || d.type === 'manual' ? 0.95 : 0.65);
      if (!d.pull) shapes.fan({ x: d.x, y: 0.05, z: d.z, dir: 0, range: d.gear || d.type === 'manual' ? 0.8 : 0.45, arc: 360, mode: 3, k: 0.6, color: d.gear ? AURA[d.gear.quality] : COLORS.counter, alpha: 0.7 });
    });
    if (s.hidden && !s.boss) {
      strange.position.set(s.hidden.x, 1.1 + 0.12 * Math.sin(clock * 3), s.hidden.z);
      strange.scale.setScalar(0.72);
      strange.material.opacity = Math.min(1, Math.max(0.35, 1.9 - Math.hypot(s.hidden.x - s.player.x, s.hidden.z - s.player.z) / 8));
    }
    strange.visible = !!s.hidden && !s.boss && !talking;
  }

  /** Địch đang đuổi mà ở ngoài màn hình thì có mũi tên ở rìa. */
  const ndc = new THREE.Vector3();
  function markers(s) {
    const list = [];
    if (s.phase === 'fight') {
      for (const e of s.enemies) {
        if (e.mode === 'dead' || e.idle) continue;
        ndc.set(e.x, 1, e.z).project(camera);
        if (Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1) continue;
        const k = Math.max(Math.abs(ndc.x) / 0.94, Math.abs(ndc.y) / 0.9);
        list.push({ x: (ndc.x / k + 1) / 2, y: (1 - ndc.y / k) / 2, angle: Math.atan2(-ndc.y * innerHeight, ndc.x * innerWidth), hot: e.mode === 'windup' });
      }
    }
    hud.markers(list);
  }

  function drawArrows(s, at) {
    while (arrows.length < s.arrows.length) {
      const m = new THREE.Mesh(arrowGeometry, arrowMaterial);
      scene.add(m);
      arrows.push(m);
    }
    arrows.forEach((m, i) => {
      const a = s.arrows[i];
      m.visible = !!a;
      if (!a) return;
      m.position.set(at(a, 'x'), 1.1, at(a, 'z'));
      m.rotation.y = -a.dir;
      // vệt đỏ dưới đất cho thấy tên đang ở đâu
      shapes.line({ x: m.position.x - Math.cos(a.dir) * 1.3, y: 0.06, z: m.position.z - Math.sin(a.dir) * 1.3, dir: a.dir, length: 1.5, width: 0.22, k: 1, color: COLORS.danger });
    });
  }

  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const point = new THREE.Vector3();

  // Lúc thoại: máy quay lia tới người đang nói, đứng giữa người đó và người chơi
  let watched = null;
  let talking = false;
  let lastSpeaker = null; // người vừa nói gần nhất, để người chơi cứ nhìn về đó
  function speakerAt(s) {
    if (watched === 'nguoi-choi') return s.player;
    const o = s.npcs?.find((n) => n.id === watched) ?? (watched === 'kieu-phong' ? s.ally ?? s.guest : null) ?? (watched && s.boss) ?? null;
    return o || null;
  }

  return {
    renderer,
    art,
    /** `id` người đang nói (null là lời kể), `on` có đang thoại không. */
    watch(id, on) {
      if (on && !talking) { numbers.clear(); hud.quiet(); fx.clear(); } // vào thoại thì dọn chữ và hiệu ứng của trận vừa xong
      if (!on) lastSpeaker = null; if (id || !on) watched = id;
      talking = on;
    },
    /** Điểm chuột (toạ độ màn hình) chiếu xuống sân. */
    aimAt(clientX, clientY) {
      mouse.set((clientX / innerWidth) * 2 - 1, 1 - (clientY / innerHeight) * 2);
      ray.setFromCamera(mouse, camera);
      ground.constant = -cfg.camera.aimHeight.value;
      return ray.ray.intersectPlane(ground, point) ?? point;
    },
    /** Dọn sạch hình của trận cũ. */
    reset(s) {
      if (s.map) setMap(s.map);
      for (const f of enemies.values()) f.dispose();
      enemies.clear();
      hero.flash = 0;
      ghosts.forEach((g) => { g.left = 0; });
      hero.side = 0;
      Object.assign(lead, { x: 0, z: 0 });
      ink.clear();
      impact.clear();
      leaf = LEAF[s.map] ?? leaf;
      if (s.map && s.map !== shown) { opening = cfg.impact.openTime.value > 0 && hud.shakeFactor() > 0 ? 1 : 0; roam = 1; }
      shown = s.map;
      pull = 0;
      shake = 0;
      dim = 0;
      dragon.clear();
      guest.hide();
      water.clear();
      numbers.clear();
      fx.clear();
      effects.stopAll();
      focus.set(s.player.x, 0, s.player.z);
      hud.markers([]);
    },
    /** Vẽ một khung hình. `alpha` là vị trí giữa hai bước luật chơi. */
    render(s, alpha, dt) {
      const at = (o, axis) => { const prev = o[`p${axis}`]; return prev + (o[axis] - prev) * alpha; };
      clock += dt;
      consume(s);
      tick(clock, dt, (x, z) => map.lamp(x, z, clock), cfg.view);
      water.update(clock);
      shapes.begin();
      const tilt = cfg.view.tilt.value * RAD;
      drawHero(s, at, dt, tilt);
      drawEnemies(s, at, dt, tilt);
      numbers.origin(s.player);
      drawArrows(s, at);
      if (s.guest) {
        const before = guestWalk;
        guestWalk = Math.max(0, guestWalk - dt * 1.6); // bước ra từ phía quán
        const step = guest.stride('kieu-phong', (before - guestWalk) * 4, cfg.view.stepLength.value);
        const walking = guestWalk > 0;
        guest.runDir = Math.PI / 2;
        if (walking && step.landed) water.splash(s.guest.x, s.guest.z - guestWalk * 4, guest.runDir);
        guest.show({
          kind: 'kieu-phong', pose: walking ? step.pose : 'dung', size: 1.18,
          ...(walking ? { clip: 'chay', frame: sprites['kieu-phong'].clips?.chay ? runFrame(sprites['kieu-phong'].clips.chay, guest.steps) : 0 } : breathing(guest, 'kieu-phong')),
          tilt, x: s.guest.x, z: s.guest.z - guestWalk * 4,
          dir: s.player.x < s.guest.x ? Math.PI : 0, alpha: 1 - guestWalk, bob: walking ? step.hop * cfg.view.hopHero.value : 0, still: walking ? cfg.view.runLean.value : 0,
        });
      } else guest.hide();
      drawFires(s, at);
      drawWorld(s, at, dt, tilt);
      shapes.end();
      for (const f of [hero, ...enemies.values()]) f.flash = Math.max(0, f.flash - dt / cfg.view.flash.value);
      const follow = 1 - Math.exp(-cfg.camera.follow.value * dt);
      const p = s.player;
      const ease = 1 - Math.exp(-cfg.camera.leadEase.value * dt);
      const aimed = p.mode === 'dead' || s.phase !== 'fight' ? 0 : cfg.camera.leadAim.value;
      lead.x += (p.vx * cfg.camera.leadMove.value + Math.cos(p.facing) * aimed - lead.x) * ease;
      lead.z += (p.vz * cfg.camera.leadMove.value + Math.sin(p.facing) * aimed - lead.z) * ease;
      const who = talking && speakerAt(s);
      if (talking) {
        const c = cfg.camera;
        // chia khung hình cho hai người, nhưng người nói không bao giờ cách tâm quá talkFar
        const k = who ? Math.max(c.talkNear.value, 1 - c.talkFar.value / Math.max(0.01, Math.hypot(who.x - p.x, who.z - p.z))) : 0;
        const slow = 1 - Math.exp(-c.talkEase.value * dt);
        focus.x += (p.x + ((who?.x ?? p.x) - p.x) * k - focus.x) * slow;
        focus.z += (p.z + ((who?.z ?? p.z) - p.z) * k + c.talkDrop.value - focus.z) * slow;
      } else {
        focus.x += (at(p, 'x') + lead.x - focus.x) * follow;
        focus.z += (at(p, 'z') + lead.z - cfg.camera.north.value - focus.z) * follow;
      }
      shake *= Math.exp(-cfg.shake.decay.value * dt);
      const calmer = Math.exp(-cfg.weight.kickEase.value * dt);
      kick.x *= calmer; kick.z *= calmer; punch *= calmer;
      const drawn = p.mode === 'charge' ? Math.min(1, p.t / cfg.hold.time.value) : p.mode === 'palm' && !p.palm.out ? 1 : 0;
      const foes = s.boss || s.waves || s.enemies.some((e) => !e.idle && e.mode !== 'dead');
      roam += ((foes || talking ? 0 : 1) - roam) * (1 - Math.exp(-cfg.impact.roamEase.value * dt));
      if (opening > 0) opening = Math.max(0, opening - (dt / cfg.impact.openTime.value) * (talking || foes ? 2.5 : 1));
      pull += (drawn * cfg.impact.drawIn.value * hud.shakeFactor() - pull) * (1 - Math.exp(-cfg.impact.drawEase.value * (drawn ? 1 : 4) * dt));
      placeCamera();
      impact.update(s.hitstop > 0 ? 0 : dt * (s.slowmo > 0 ? cfg.weight.lastRate.value : 1), clock, focus, !foes);
      numbers.update(dt, camera, hud.freeTop);
      dragon.update(dt, camera);
      dim = cfg.view.dimTime.value > 0 ? Math.max(0, dim - dt / cfg.view.dimTime.value) : 0;
      ink.update(dt);
      if (aura?.live && !s.player.attack) fx.stop(aura);
      fx.update(dt);
      updateSky(clock, focus.x, focus.z, map.mood);
      map.see(at(p, 'x'), at(p, 'z'));
      map.breathe(clock);
      map.dim(1 - (1 - cfg.view.dimLevel.value) * Math.min(1, dim * 4));
      map.exits(!!s.npcs && !s.scripted && !s.boss);
      markers(s);
      effects.render(dt);
    },
  };
}
