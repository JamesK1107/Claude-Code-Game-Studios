// PROTOTYPE - NOT FOR PRODUCTION
// Nối luật chơi, hình và phím bấm.
import './config.js';
import { createBossState, createState, spawn, step, STEP } from './sim/index.js';
import { createView } from './view/index.js';
import { createHud } from './view/hud.js';
import { createAudio } from './view/audio.js';

const cfg = globalThis.CONFIG;
const MAX_FRAME = 0.1; // máy khựng lâu hơn thì bỏ bớt thời gian, không chạy bù

const hud = createHud(cfg);
const audio = createAudio(cfg);
hud.screen('Giang Hồ Vô Danh', 'Đang tải…');

const keys = new Set();
const mouse = { x: innerWidth / 2 + 100, y: innerHeight / 2 };
const noPress = () => ({ dash: false, attack: false, skill: false, next: false, any: false });
let pressed = noPress();
let state = createState(cfg);
let started = false;
let ended = false;
let acc = 0;
let last = 0;
let view;

function begin() {
  if (started || !view) return;
  started = true;
  hud.screen(null);
}
/** fromBoss: vào thẳng trận trùm, không xem lại màn giới thiệu. */
function restart(fromBoss) {
  state = fromBoss ? createBossState(cfg) : createState(cfg);
  ended = false;
  acc = 0;
  pressed = noPress();
  hud.screen(null);
  hud.reset();
  view.reset(state);
}

function readInput() {
  const aim = view.aimAt(mouse.x, mouse.y);
  const axis = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0);
  const input = { moveX: axis('KeyD', 'KeyA'), moveZ: axis('KeyS', 'KeyW'), aimX: aim.x, aimZ: aim.z, ...pressed };
  pressed = noPress();
  return input;
}

function tick() {
  step(state, cfg, readInput());
  if (ended || (state.phase !== 'win' && state.phase !== 'lose')) return;
  ended = true;
  const again = state.boss ? 'R đánh lại trùm · T chơi lại từ đầu' : 'Bấm R để đánh lại';
  if (state.phase === 'lose') hud.screen('Bại', again, 'lose');
  else {
    const { time, maxCombo, counters } = state.stats;
    hud.screen('Thắng', again, 'win', `Hạ trùm trong ${time.toFixed(1)} giây · Liên trảm cao nhất ${maxCombo} · Phản kích ${counters} lần`);
  }
}

function draw(alpha, dt) {
  view.render(state, alpha, dt);
  if (started) hud.update(state, dt);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(MAX_FRAME, Math.max(0, (now - last) / 1000));
  last = now;
  if (started) {
    acc += dt * (state.phase === 'finish' ? cfg.boss.slowRate.value : 1);
    // Vừa bấm lướt thì khung này chắc chắn chạy một bước và vẽ đúng vị trí mới, không chờ nội suy.
    const rush = pressed.dash;
    if (rush) acc = Math.max(acc, STEP);
    while (acc >= STEP) { tick(); acc -= STEP; }
    if (rush) acc = STEP * 0.999;
  }
  draw(acc / STEP, dt);
}

addEventListener('keydown', (e) => {
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey) return;
  keys.add(e.code);
  if (!started) return;
  pressed.any = true;
  if (e.code === 'Space') pressed[state.phase === 'talk' ? 'next' : 'dash'] = true;
  if (e.code === 'KeyQ') pressed.skill = true;
  if (e.code === 'KeyR' && ended) restart(!!state.boss);
  if (e.code === 'KeyT' && ended && state.boss) restart(false);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('contextmenu', (e) => e.preventDefault());
document.getElementById('game').addEventListener('mousedown', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (e.button !== 0) return;
  audio.unlock();
  if (started) pressed.attack = pressed.any = true;
  else begin();
});

/** Cho Boss chạy thử trong console. */
globalThis.game = {
  cfg,
  get state() { return state; },
  /** Chạy tới thêm dt giây rồi vẽ lại. */
  step(dt = STEP) {
    begin();
    const count = Math.max(1, Math.round(dt / STEP));
    for (let i = 0; i < count; i++) { tick(); draw(1, STEP); }
  },
  /** Thả n lính: 'dao' hoặc 'cung'. */
  spawn(kind, n = 1) {
    begin();
    if (state.phase === 'win') { ended = false; hud.screen(null); }
    spawn(state, cfg, kind, n);
  },
};

try {
  view = await createView(document.getElementById('game'), cfg, hud, audio);
  hud.screen('Giang Hồ Vô Danh', 'Bấm chuột để vào trận');
  requestAnimationFrame((t) => { last = t; frame(t); });
} catch (error) {
  hud.screen('Không tải được', location.protocol === 'file:' ? 'Hãy mở qua máy chủ, xem docs/SEN.md' : String(error.message ?? error));
  throw error;
}
