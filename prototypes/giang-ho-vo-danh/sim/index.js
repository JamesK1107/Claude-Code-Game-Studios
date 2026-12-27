// PROTOTYPE - NOT FOR PRODUCTION
import { EPS } from './geometry.js';
import { rememberInput, stepPlayer } from './player.js';
import { stepEnemies } from './enemies.js';
import { createState, spawn } from './state.js';
import { startLesson, stepLesson } from './lesson.js';
import { stepAlly } from './ally.js';
import { stepEscort } from './escort.js';
import { maxHp } from './kinds.js';
import { spawnBoss, stepBoss } from './boss.js';

export { createState, spawn } from './state.js';
export { attackers } from './enemies.js';

/** Luật chơi luôn chạy bước cố định này. */
export const STEP = 1 / 60;

/** Không bấm gì. `aimX`, `aimZ` là điểm chuột trên sân. */
export const NO_INPUT = Object.freeze({ moveX: 0, moveZ: 0, aimX: 0, aimZ: 0, dash: false, attack: false, hold: false, skill: false, slot: null, next: false, any: false });

/** Lời Kiều Phong. Luật chơi dừng, bấm Space đi tiếp. */
export const TALK = [
  { who: 'Kiều Phong', text: 'Một mình giữa vòng vây mà không lùi nửa bước. Khá lắm! Cạn bát này, ta dạy ngươi một chưởng.' },
  { who: '', text: 'Học được: Giáng Long Thập Bát Chưởng, Kháng Long Hữu Hối (Q)' },
];

function startTalk(s, cfg) {
  const p = s.player;
  s.phase = 'talk';
  s.line = 0;
  s.arrows = [];
  s.enemies = [];
  Object.assign(p, { mode: 'free', attack: null, t: 0, moving: false });
  s.guest = { x: p.x + (p.x > cfg.arena.width.value / 4 ? -2.4 : 2.4), z: p.z };
  s.events.push({ type: 'talk' });
}

function stepTalk(s, cfg, input) {
  if (s.world || !input.next || ++s.line < TALK.length) return; // có phần truyện thì thoại do bảng thoại lo
  endTalk(s, cfg);
}

/** Kiều Phong truyền chưởng xong, trận đánh chạy tiếp. */
export function endTalk(s, cfg) {
  const p = s.player;
  p.skill = true;
  p.dots = Math.min(cfg.energy.maxDots.value, p.dots + cfg.energy.gift.value);
  p.dashAge = p.attackAge = p.skillAge = null;
  s.guest = null;
  s.phase = 'fight';
  s.events.push({ type: 'learned' });
}

function stepWaves(s, cfg, dt) {
  if (!s.scripted || s.phase !== 'fight' || s.enemies.some((e) => e.mode !== 'dead')) return;
  if (!s.player.skill && s.wave === cfg.story.kieuPhongAfterWave.value) {
    startTalk(s, cfg);
    return;
  }
  if (s.wave >= s.limit) { s.scripted = false; s.events.push({ type: 'cleared' }); return; }
  const next = cfg.waves.list[s.wave];
  s.waveTimer -= dt;
  if (s.waveTimer > EPS) return;
  if (!next) {
    s.arrows = [];
    s.player.hp = maxHp(s, cfg);
    spawnBoss(s, cfg);
    s.phase = 'intro';
    s.phaseTimer = cfg.boss.introTime.value;
    s.events.push({ type: 'intro' });
    return;
  }
  const teach = s.teach && next.dao.value > 0;
  s.teach = false;
  if (teach) startLesson(s, cfg, next.dao.value - 1);
  else spawn(s, cfg, 'dao', next.dao.value, !!next.oneSide?.value);
  spawn(s, cfg, 'cung', next.cung.value);
  s.wave++;
  s.waveTimer = cfg.waves.gap.value;
  s.events.push({ type: 'wave', wave: s.wave });
}

/** Vào thẳng trận trùm: đầy máu, đã học chưởng, có sẵn chấm khí. */
export function createBossState(cfg, seed = cfg.seed) {
  const s = createState(cfg, seed);
  s.wave = cfg.waves.list.length;
  s.player.skill = true;
  s.player.dots = cfg.boss.retryDots.value;
  s.player.x = s.player.px = -cfg.boss.enterDistance.value / 2;
  spawnBoss(s, cfg);
  return s;
}

/** Tiến luật chơi đúng một bước STEP. */
export function step(s, cfg, input = NO_INPUT) {
  for (const o of [s.player, ...s.enemies, ...s.arrows, ...s.blades, ...(s.ally ? [s.ally] : []), ...(s.guide ? [s.guide] : [])]) { o.px = o.x; o.pz = o.z; }
  if (s.phase === 'talk') { stepTalk(s, cfg, input); return; }
  if (s.phase === 'intro') {
    s.phaseTimer -= STEP;
    if (input.any || s.phaseTimer <= EPS) { s.phase = 'fight'; s.events.push({ type: 'bossStart' }); }
    return;
  }
  if (s.boss && s.phase === 'fight') s.stats.time += STEP;
  if (s.hitstop > EPS) {
    s.hitstop -= STEP;
    rememberInput(s.player, input);
    return;
  }
  s.hitstop = 0;
  s.time += STEP;
  s.comboTimer = Math.max(0, s.comboTimer - STEP);
  if (s.comboTimer <= EPS) s.combo = 0;
  stepPlayer(s, cfg, input, STEP);
  if (s.chain && (s.chain.left -= STEP) <= EPS) s.chain = null;
  stepEnemies(s, cfg, STEP);
  stepAlly(s, cfg, STEP);
  stepEscort(s, cfg, STEP);
  stepBoss(s, cfg, STEP);
  stepLesson(s, cfg);
  stepWaves(s, cfg, STEP);
  if (s.phase === 'finish' && (s.phaseTimer -= STEP) <= EPS) {
    s.phase = 'win';
    s.events.push({ type: 'win' });
  }
}
