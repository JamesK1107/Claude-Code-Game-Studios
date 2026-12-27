// PROTOTYPE - NOT FOR PRODUCTION
// Dạy phản kích đầu đợt 1 (docs/SEN.md, phần 3B): một lính tập, tung được một lần phản kích
// hoặc hụt đủ số lần thì thả nốt lính của đợt.
import { EPS } from './geometry.js';
import { spawn } from './state.js';

/** Thả lính tập; `rest` là số đao khách còn lại của đợt, chờ dạy xong mới ra. */
export function startLesson(s, cfg, rest) {
  spawn(s, cfg, 'dao', 1);
  const e = s.enemies.at(-1);
  e.trainee = true;
  s.lesson = { id: e.id, rest, misses: 0, ready: false, done: false };
}

/** Lính tập vừa chém xong. Không né xuyên đòn, mà cũng không còn phản kích trong tay, là một lần hụt. */
export function lessonBlow(s, result) {
  if (s.lesson && result !== 'dodge' && s.player.counter <= EPS) s.lesson.misses++;
}

/** Xem đã học được chưa. Có phản kích mà để hết giờ hoặc chém trượt cũng là một lần hụt. */
export function stepLesson(s, cfg) {
  const l = s.lesson;
  if (!l || s.phase !== 'fight') return;
  const ready = s.player.counter > EPS;
  if (l.ready && !ready && !l.done) l.misses++;
  l.ready = ready;
  const e = s.enemies.find((o) => o.id === l.id);
  if (e && e.mode !== 'dead' && !l.done && l.misses < cfg.lesson.misses.value) return;
  if (e) e.trainee = false;
  s.taught = l.done;
  s.lesson = null;
  spawn(s, cfg, 'dao', l.rest);
  s.events.push({ type: 'lessonOver', learned: l.done });
}
