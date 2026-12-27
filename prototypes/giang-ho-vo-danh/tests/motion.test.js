// PROTOTYPE - NOT FOR PRODUCTION
// Đà chạy, quay đầu, nhịp khung hình của đòn đánh, và đường đi trên bản đồ nhỏ.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../config.js';
import { NO_INPUT, STEP, createState, step } from '../sim/index.js';
import { idleFrame, runFrame, strikeFrame } from '../view/clips.js';
import { nextExit } from '../data/maps.js';

const start = () => { const cfg = structuredClone(globalThis.CONFIG); const s = createState(cfg); s.scripted = false; return { cfg, s, p: s.player }; };
const go = (moveX, moveZ = 0) => ({ ...NO_INPUT, aimX: 100, moveX, moveZ });
/** Số giây tới khi `done()` đúng. */
const until = (s, cfg, input, done) => { let n = 0; while (!done() && n < 200) { step(s, cfg, input); n++; } return n * STEP; };

test('đứng yên tới hết tốc độ trong khoảng 0.09 giây, và tăng dần chứ không giật', () => {
  const { cfg, s, p } = start();
  const top = cfg.player.speed.value;
  const speeds = [];
  const time = until(s, cfg, go(1), () => { speeds.push(p.vx); return p.vx >= top - 1e-6; });
  assert.ok(Math.abs(time - cfg.motion.accel.value) <= STEP, `${time}`);
  assert.ok(speeds.every((v, i) => !i || v > speeds[i - 1]) && speeds[1] < top / 2);
});

test('buông phím thì đứng hẳn trong khoảng 0.12 giây', () => {
  const { cfg, s, p } = start();
  until(s, cfg, go(1), () => p.vx >= cfg.player.speed.value - 1e-6);
  const x = p.x;
  assert.ok(Math.abs(until(s, cfg, go(0), () => p.vx === 0) - cfg.motion.stop.value) <= STEP);
  assert.ok(p.x > x && p.x - x < 0.5);
});

test('quay đầu: hãm trước, bụi một lần, chưa hãm hết thì chưa lùi', () => {
  const { cfg, s, p } = start();
  until(s, cfg, go(1), () => p.vx >= cfg.player.speed.value - 1e-6);
  s.events.length = 0;
  const speeds = [];
  const time = until(s, cfg, go(-1), () => { speeds.push(p.vx); return p.vx < 0; });
  assert.ok(time <= cfg.motion.brake.value + 2 * STEP, `${time}`);
  assert.ok(speeds.slice(0, -1).every((v) => v >= 0));
  until(s, cfg, go(-1), () => p.vx <= -cfg.player.speed.value + 1e-6);
  assert.equal(s.events.filter((e) => e.type === 'turn').length, 1);
});

test('đi chéo không nhanh hơn; lướt ăn ngay và ra khỏi cú lướt thì chạy tiếp', () => {
  const { cfg, s, p } = start();
  for (let i = 0; i < 30; i++) step(s, cfg, go(1, 1));
  assert.ok(Math.abs(Math.hypot(p.vx, p.vz) - cfg.player.speed.value) < 1e-6);
  const x = p.x;
  step(s, cfg, { ...go(1), dash: true });
  assert.ok(p.x - x > cfg.player.speed.value * STEP);
  until(s, cfg, go(1), () => p.mode === 'free');
  assert.ok(Math.abs(p.vx - cfg.player.speed.value) < 1e-6);
});

test('khung chạm hiện đúng lúc đòn chạm, khung trước lấp lấy đà, khung sau lấp thu đòn', () => {
  const clip = { count: 4, hit: 2 };
  const { cfg } = start();
  for (const arm of [cfg.attack, cfg.fist]) {
    for (const b of arm.beats) {
      const [contact, total] = [b.contact.value, b.duration.value];
      const before = [];
      for (let t = 0; t < contact; t += STEP / 2) before.push(strikeFrame(clip, t, contact, total, false));
      assert.deepEqual([...new Set(before)], [0, 1]);
      assert.equal(strikeFrame(clip, contact, contact, total, true), 2);
      assert.equal(strikeFrame(clip, total - 1e-3, contact, total, true), 3);
      assert.equal(strikeFrame(clip, total + 1, contact, total, true), 3);
    }
  }
});

test('chạy: 8 khung cho 2 bước; đứng: đi tới rồi đi lui', () => {
  const frames = Array.from({ length: 9 }, (_, i) => runFrame({ count: 8 }, i / 4));
  assert.deepEqual(frames, [0, 1, 2, 3, 4, 5, 6, 7, 0]);
  assert.deepEqual(Array.from({ length: 8 }, (_, i) => idleFrame({ count: 4 }, i + 0.5, 1)), [0, 1, 2, 3, 2, 1, 0, 1]);
});

test('bản đồ nhỏ chỉ đúng cổng phải ra', () => {
  assert.equal(nextExit('vo-tich', 2), 'duong-nui');
  assert.equal(nextExit('duong-nui', 2), 'rung-hanh');
  assert.equal(nextExit('rung-hanh', 4), 'duong-nui');
  assert.equal(nextExit('tu-hien-trang', 5), null);
  assert.equal(nextExit('vo-tich', 6), null);
});
