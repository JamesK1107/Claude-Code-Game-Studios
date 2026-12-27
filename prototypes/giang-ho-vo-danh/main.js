// PROTOTYPE - NOT FOR PRODUCTION
// Nối luật chơi, phần nhập vai, bảng thoại, hình, tiếng và phím bấm; màn mở đầu, lưu và nạp.
import { MAPS } from './data/maps.js';
import './config.js';
import { spawn, STEP } from './sim/index.js';
import { createWorld } from './sim/world.js';
import { createView } from './view/index.js';
import { createHud } from './view/hud.js';
import { createAudio } from './view/audio.js';
import { createRpg } from './rpg/index.js';
import { createUi } from './ui/index.js';

const cfg = globalThis.CONFIG;
const MAX_FRAME = 0.1; // máy khựng lâu hơn thì bỏ bớt thời gian, không chạy bù
const SAVE = 'ghvd.save';
const TAB = 'ghvd.tab'; // tab vào chơi sau cùng
const tab = `${Date.now()}-${Math.random()}`;
const SLOTS = ['KeyQ', 'KeyR', 'KeyF', 'KeyC']; // E dành cho nói chuyện và qua cổng
const $ = (id) => document.getElementById(id);

const hud = createHud(cfg);
const audio = createAudio(cfg);

const keys = new Set(); // ghi cả khi đang mở bảng, để đóng bảng là chạy tiếp được ngay
const mouse = { x: innerWidth / 2 + 100, y: innerHeight / 2 };
const noPress = () => ({ dash: false, attack: false, slot: null, next: false, any: false });
let pressed = noPress();
let held = false; // chuột trái còn đang giữ
let view;
let world = null;
let rpg = null;
let ui = null;
let panel = null; // 'lose' | 'end': bảng lớn đang che màn hình
let panelAt = 0; // lúc bảng lớn hiện ra
let acc = 0;
let last = 0;

const loadSave = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };
/** Tự lưu. Đã mở game ở một tab khác sau tab này thì thôi, để tab cũ không ghi đè bản mới. */
function keep() {
  if (!world) return;
  try { if (localStorage.getItem(TAB) !== tab) return; } catch { return; }
  rpg.save();
}
const fade = (dark) => {
  $('fade').style.transitionDuration = `${cfg.world.fade.value}s`;
  $('fade').style.opacity = dark ? 1 : 0;
  return new Promise((done) => setTimeout(done, cfg.world.fade.value * 1000 + 30));
};
function picture(id) {
  const o = id && view.art.raw?.illustrations?.[id];
  $('picture').hidden = !o?.ready;
  if (o?.ready) $('picture').style.backgroundImage = `url("${o.src}")`;
}
function closePanel() {
  panel = null;
  hud.screen(null);
  if (ui) ui.enabled = true;
}

/** Vào chơi: bản lưu cũ hoặc nhân vật mới. */
function play(save) {
  if (!view || world) return;
  audio.unlock();
  try { rpg = createRpg({ seed: cfg.seed, save }); } catch (error) { // bản lưu hỏng thì chơi mới
    console.warn('Không đọc được bản lưu', error);
    rpg = createRpg({ seed: cfg.seed });
  }
  ui = createUi({ rpg, art: view.art.raw, onClose: () => { pressed = noPress(); world?.refresh(); keep(); } });
  try { localStorage.setItem(TAB, tab); } catch { /* như dưới */ }
  rpg.on((type, data) => {
    if (type === 'level' || type === 'learn') queueMicrotask(keep);
    if (type !== 'save') return;
    try { localStorage.setItem(SAVE, JSON.stringify(data)); } catch { /* trình duyệt chặn lưu thì vẫn chơi được */ }
  });
  world = createWorld({
    cfg, rpg, ui,
    stage: {
      fade,
      picture,
      map(id, state) { acc = 0; pressed = noPress(); hud.reset(); view.reset(state); },
      lost(boss) {
        panel = 'lose';
        ui.enabled = false;
        hud.screen('Bại', boss ? 'R đánh lại trùm · T về Trấn Vô Tích' : 'Bấm R để về Trấn Vô Tích', 'lose');
      },
      ended({ time, maxCombo, counters }, memories = []) {
        panel = 'end';
        panelAt = performance.now();
        ui.enabled = false;
        hud.quiet();
        hud.screen('Hết hồi 1', `Hạ Cưu Ma Trí trong ${time.toFixed(1)} giây · Liên trảm cao nhất ${maxCombo} · Phản kích ${counters} lần\nBấm Space để đi tiếp trong giang hồ`, 'win', [...memories, 'Phía bắc, gió Nhạn Môn Quan đã nổi.'].join('\n'));
      },
    },
  });
  $('title').hidden = true;
  return world.start();
}

function title() {
  const save = loadSave();
  const art = view.art.raw?.illustrations?.bia;
  if (art?.ready) $('title').style.backgroundImage = `url("${art.src}")`;
  $('loading').hidden = true;
  $('menu').hidden = false;
  $('continue').hidden = !save;
  $('continue').onclick = () => play(save);
  let sure = !save;
  $('new').onclick = () => {
    if (sure) { play(null); return; }
    sure = true;
    $('new').textContent = 'Xóa bản lưu cũ và chơi mới?';
  };
  (save ? $('continue') : $('new')).focus();
}

/**
 * Nhạc người chơi tự bỏ vào thư mục nhac-rieng/ thì dùng thay bài có sẵn. Tên file bắt đầu bằng
 * em, danh, trum hoặc tên map (vo-tich, thieu-lam...). Máy chủ không cho xem thư mục thì thôi.
 */
async function ownSongs() {
  try {
    const page = await (await fetch('nhac-rieng/', { cache: 'no-store' })).text();
    const files = [...page.matchAll(/href="([^"?/]+\.(?:mp3|ogg|m4a|wav|flac))"/gi)].map((m) => m[1]).sort();
    const mine = {};
    for (const name of ['em', 'danh', 'trum', ...Object.keys(MAPS)]) { const f = files.find((o) => decodeURIComponent(o).toLowerCase().startsWith(name)); if (f) mine[name] = `nhac-rieng/${f}`; }
    return mine;
  } catch { return {}; }
}

function readInput() {
  const aim = view.aimAt(mouse.x, mouse.y);
  const axis = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0);
  const input = { moveX: axis('KeyD', 'KeyA'), moveZ: axis('KeyS', 'KeyW'), aimX: aim.x, aimZ: aim.z, skill: false, hold: held, ...pressed };
  pressed = noPress();
  return input;
}
const halted = () => !world || !!panel && panel !== 'lose' || world.busy || ui.isOpen;

function draw(alpha, dt) {
  if (!world) return;
  document.body.classList.toggle('talking', ui.talking);
  view.watch(ui.speaker, ui.talking);
  view.render(world.state, alpha, dt);
  hud.update(world.state, dt, world, rpg);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(MAX_FRAME, Math.max(0, (now - last) / 1000));
  last = now;
  audio.music(world?.state.boss && world.state.boss.mode !== 'dead' ? 'trum' : world?.fighting ? 'danh' : audio.has(world?.map) ? world.map : 'em', dt);
  if (halted()) { acc = 0; pressed = noPress(); draw(1, dt); return; }
  const s = world.state;
  if (s.slowmo > 0) s.slowmo -= dt; // hạ người cuối cùng: cả sân chậm lại một thoáng
  acc += dt * (s.phase === 'finish' ? cfg.boss.slowRate.value : s.slowmo > 0 ? cfg.weight.lastRate.value : 1);
  // Vừa bấm lướt thì khung này chắc chắn chạy một bước và vẽ đúng vị trí mới, không chờ nội suy.
  const rush = pressed.dash;
  if (rush) acc = Math.max(acc, STEP);
  while (acc >= STEP && !halted()) { world.tick(readInput()); acc -= STEP; }
  if (rush) acc = STEP * 0.999;
  draw(halted() ? 1 : Math.min(1, acc / STEP), dt);
}

function mute() { $('mute').textContent = `Tiếng: ${audio.mute() ? 'Tắt' : 'Bật'}`; }
$('mute').textContent = `Tiếng: ${audio.muted ? 'Tắt' : 'Bật'}`;
$('mute').onmousedown = (e) => e.preventDefault();
$('mute').onclick = mute;
$('sheet').onmousedown = (e) => e.preventDefault();
$('sheet').onclick = () => { if (!halted()) ui.openMenu(); };

addEventListener('keydown', (e) => { if (e.target.tagName !== 'INPUT') keys.add(e.code); }, true);
addEventListener('keydown', (e) => {
  if (e.code === 'Space' && world) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return;
  if (e.code === 'KeyM') mute();
  if (e.code === 'KeyN') hud.toggleMap();
  if (!world) return;
  if (panel === 'lose') {
    if (e.code === 'KeyR' || (e.code === 'KeyT' && world.state.boss)) {
      const boss = e.code === 'KeyR' && !!world.state.boss;
      closePanel();
      world.retry(boss);
    }
    return;
  }
  if (panel === 'end') { if (performance.now() - panelAt > 1000 && (e.code === 'Space' || e.code === 'Enter')) closePanel(); return; }
  pressed.any = true;
  if (e.code === 'Space') pressed.dash = true;
  if (SLOTS.includes(e.code)) pressed.slot = SLOTS.indexOf(e.code);
  if (halted()) return;
  if (e.code === 'KeyE') world.interact();
  if (e.code === 'KeyX') world.swap();
  if (e.code === 'Digit1') world.potion();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); held = false; });
addEventListener('pagehide', keep);
document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('contextmenu', (e) => e.preventDefault());
$('game').addEventListener('mousedown', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (e.button !== 0) return;
  audio.unlock();
  pressed.attack = pressed.any = held = true;
});
addEventListener('mouseup', (e) => { if (e.button === 0) held = false; });

/** Cho Boss chạy thử trong console. */
globalThis.game = {
  cfg,
  get state() { return world?.state; },
  get world() { return world; },
  get rpg() { return rpg; },
  get ui() { return ui; },
  play,
  /** Chạy tới thêm dt giây rồi vẽ lại. */
  step(dt = STEP) {
    const count = Math.max(1, Math.round(dt / STEP));
    for (let i = 0; i < count; i++) { world.tick(readInput()); draw(1, STEP); }
  },
  /** kind: 'dao', 'cung', 'gay' hoặc 'kiem'. */
  spawn(kind, n = 1) { spawn(world.state, cfg, kind, n); },
};

try {
  audio.songs({ em: 'assets/audio/nhac-em.ogg', danh: 'assets/audio/nhac-danh.ogg', trum: 'assets/audio/nhac-trum.ogg' });
  ownSongs().then((mine) => audio.songs(mine));
  view = await createView($('game'), cfg, hud, audio, (k) => { $('loading').textContent = `Đang tải… ${Math.round(k * 100)}%`; });
  title();
  last = performance.now();
  requestAnimationFrame(frame);
} catch (error) {
  console.error(error);
  $('loading').textContent = `Không mở được game: ${error.message}`;
}
