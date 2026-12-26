// PROTOTYPE - NOT FOR PRODUCTION
import { EPS } from './geometry.js';
import { rememberInput, stepPlayer } from './player.js';
import { stepEnemies } from './enemies.js';
import { spawn } from './state.js';

export { createState, spawn } from './state.js';
export { attackers } from './enemies.js';

/** Luật chơi luôn chạy bước cố định này. */
export const STEP = 1 / 60;

/** Không bấm gì. `aimX`, `aimZ` là điểm chuột trên sân. */
export const NO_INPUT = Object.freeze({ moveX: 0, moveZ: 0, aimX: 0, aimZ: 0, dash: false, attack: false });

function stepWaves(s, cfg, dt) {
  if (s.phase !== 'fight' || s.enemies.some((e) => e.mode !== 'dead')) return;
  const next = cfg.waves.list[s.wave];
  if (!next) {
    s.phase = 'win';
    s.events.push({ type: 'win' });
    return;
  }
  s.waveTimer -= dt;
  if (s.waveTimer > EPS) return;
  spawn(s, cfg, 'dao', next.dao.value);
  spawn(s, cfg, 'cung', next.cung.value);
  s.wave++;
  s.waveTimer = cfg.waves.gap.value;
  s.events.push({ type: 'wave', wave: s.wave });
}

/** Tiến luật chơi đúng một bước STEP. */
export function step(s, cfg, input = NO_INPUT) {
  for (const o of [s.player, ...s.enemies, ...s.arrows]) { o.px = o.x; o.pz = o.z; }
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
  stepEnemies(s, cfg, STEP);
  stepWaves(s, cfg, STEP);
}
