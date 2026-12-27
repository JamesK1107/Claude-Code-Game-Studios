// PROTOTYPE - NOT FOR PRODUCTION
// Ai nói câu gì giữa trận. Chỉ đọc sự kiện, không đụng tới luật đánh hay bộ số ngẫu nhiên.
import { BARKS, FOE_LINES } from '../data/barks.js';
import { maxHp } from './kinds.js';

export function createBarks(cfg) {
  const turn = {}; // mỗi nhóm câu đã tới câu thứ mấy
  let quiet = 0;
  let from = null; // trận đang theo dõi
  let seen = 0; // số địch đã đông nhất trong trận này
  const next = (key, lines) => { if (!lines) return null; turn[key] = (turn[key] ?? -1) + 1; return lines[turn[key] % lines.length]; };

  return {
    /** Trả về { x, z của người nói (vật sống), text } hoặc null. `events` là sự kiện của bước này. */
    step(s, events, dt) {
      if (from !== s) { from = s; seen = 0; quiet = Math.min(quiet, cfg.barks.first.value); }
      quiet -= dt;
      const friend = s.ally ?? (s.boss && !s.spar ? s.npcs?.find((n) => n.id === 'kieu-phong') : null);
      const foes = s.enemies.filter((e) => e.mode !== 'dead' && !e.idle && !e.boss);
      seen = foes.length ? Math.max(seen, foes.length) : 0;
      const has = (type, ok = () => true) => events.some((e) => e.type === type && ok(e));
      const say = (who, group, set, at) => { const text = who && next(group + at, set[at]); return text ? { who, text } : null; };
      const lord = s.boss && s.boss.mode !== 'dead' ? s.boss : null;
      const own = s.spar ? BARKS.spar : BARKS.boss;
      if (has('rage')) { quiet = cfg.barks.every.value; return say(lord, own === BARKS.spar ? 'spar' : 'boss', own, 'rage'); }
      if (quiet > 0 || s.phase !== 'fight') return null;
      const low = has('playerHit', (e) => e.damage > 0) && s.player.hp < maxHp(s, cfg) * cfg.barks.lowHp.value;
      const beat = has('counter') ? 'counter' : low ? 'hurt' : has('heat') ? 'heat' : null;
      let line = null;
      if (beat && lord && (!friend || turn.side)) { line = say(lord, s.spar ? 'spar' : 'boss', own, beat); turn.side = false; } // trùm và bạn thay nhau nói
      else if (beat && friend) { line = say(friend, 'kieu', BARKS.kieu, beat); turn.side = true; }
      const chief = foes.find((e) => e.chief);
      if (!line && friend) line = has('skillHit', (e) => e.id === 'khang-long') ? say(friend, 'kieu', BARKS.kieu, 'skill') : has('allyPalm') ? say(friend, 'kieu', BARKS.kieu, 'palm') : chief && has('chop', (e) => e.id === chief.id) ? say(friend, 'kieu', BARKS.kieu, 'chief') : null;
      if (!line && foes.length) {
        const e = chief ?? foes[0];
        const set = FOE_LINES[e.kind] ?? BARKS.foe;
        if (has('kill') && seen >= cfg.barks.crowd.value && foes.length <= 2 && !chief) line = say(e, e.kind in FOE_LINES ? e.kind : 'foe', set, 'few');
        else if (has('windup')) line = say(e, e.kind in FOE_LINES ? e.kind : 'foe', set, chief ? 'chief' : 'see');
      }
      if (line) quiet = cfg.barks.every.value;
      return line;
    },
  };
}
