// PROTOTYPE - NOT FOR PRODUCTION
import { TALK } from '../sim/index.js';

const $ = (id) => document.getElementById(id);
const LEVELS = { strong: 'Mạnh', medium: 'Vừa', off: 'Tắt' };
const KEY = 'ghvd.shake';

/** Chữ và thanh máu trên màn hình, nút chỉnh rung. */
export function createHud(cfg) {
  let bannerLeft = 0;
  let hurt = 0;
  let skillLeft = 0;
  let last = {};
  let level = 'strong';
  try { level = LEVELS[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : 'strong'; } catch { /* trình duyệt chặn lưu thì dùng mặc định */ }

  const button = $('shake');
  const label = () => { button.textContent = `Rung: ${LEVELS[level]}`; };
  button.onmousedown = (e) => e.preventDefault(); // không giành phím Space
  button.onclick = () => {
    const names = Object.keys(LEVELS);
    level = names[(names.indexOf(level) + 1) % names.length];
    try { localStorage.setItem(KEY, level); } catch { /* như trên */ }
    label();
  };
  label();

  // Chỉ chạm vào trang khi giá trị đổi.
  const set = (key, value, apply) => { if (last[key] !== value) { last[key] = value; apply(value); } };

  return {
    shakeFactor: () => (level === 'off' ? 0 : cfg.shake[level].value),
    portrait(image) { $('portrait').replaceChildren(image); },
    screen(title, text = '', kind = '', stats = '') {
      $('screen').hidden = !title;
      $('screen').className = kind;
      $('screen').firstElementChild.textContent = title ?? '';
      $('hint').textContent = text;
      $('stats').textContent = stats;
    },
    banner(text) { $('banner').textContent = text; bannerLeft = cfg.view.bannerTime.value; },
    skillName() { skillLeft = cfg.view.skillNameTime.value; },
    /** Bấm Q mà hết khí: chấm khí nháy. */
    empty() {
      const el = $('energy');
      el.classList.remove('empty');
      void el.offsetWidth;
      el.classList.add('empty');
    },
    hurt() { hurt = 1; },
    reset() { last = {}; hurt = 0; bannerLeft = 0; skillLeft = 0; },
    update(s, dt) {
      $('hud').hidden = false;
      const hp = Math.max(0, s.player.hp / cfg.player.hp.value);
      set('hp', hp, (v) => {
        $('hpFill').style.transform = $('hpLag').style.transform = `scaleX(${Math.min(1, v)})`;
        $('hpText').textContent = Math.ceil(s.player.hp);
      });
      const live = s.enemies.reduce((n, e) => n + (e.mode !== 'dead'), 0);
      set('intro', s.phase === 'intro', (v) => { $('intro').hidden = !v; });
      set('bossOn', !!s.boss, (v) => { $('boss').hidden = !v; $('wave').hidden = v; });
      if (s.boss) {
        set('bossHp', Math.max(0, s.boss.hp / cfg.boss.hp.value), (v) => { $('bossFill').style.transform = $('bossLag').style.transform = `scaleX(${Math.min(1, v)})`; });
        set('bossLow', cfg.boss.lowAt.value, (v) => { $('boss').querySelector('u').style.left = `${v * 100}%`; });
      }
      set('wave', s.wave ? `Đợt ${s.wave} / ${cfg.waves.list.length} · còn ${live}` : '', (v) => { $('wave').textContent = v; });
      set('counter', s.player.counter > 0, (v) => $('counterReady').classList.toggle('on', v));
      set('combo', s.combo, (v) => {
        const el = $('combo');
        el.classList.toggle('on', v > 1);
        if (v <= 1) return;
        el.firstElementChild.textContent = v;
        el.classList.remove('pop');
        void el.offsetWidth; // chạy lại hoạt cảnh
        el.classList.add('pop');
      });
      const p = s.player;
      set('skill', p.skill, (v) => { $('energy').hidden = !v; });
      set('dots', `${p.dots}/${cfg.energy.maxDots.value}`, () => {
        $('dots').replaceChildren(...Array.from({ length: cfg.energy.maxDots.value }, (_, i) => {
          const dot = document.createElement('i');
          dot.className = i < p.dots ? 'on' : '';
          return dot;
        }));
      });
      set('force', p.force / cfg.energy.perDot.value, (v) => { $('forceFill').style.transform = `scaleX(${Math.min(1, v)})`; });
      set('talk', s.phase === 'talk' ? s.line : -1, (v) => {
        $('talk').hidden = v < 0;
        $('hud').lastElementChild.hidden = v >= 0;
        if (v < 0) return;
        $('talk').className = TALK[v].who ? '' : 'learned';
        $('talk').children[0].textContent = TALK[v].who && `${TALK[v].who}:`;
        $('talk').children[1].textContent = TALK[v].text;
      });
      skillLeft = Math.max(0, skillLeft - dt);
      set('skillName', Math.min(1, skillLeft * 5).toFixed(2), (v) => { $('skillName').style.opacity = v; });
      bannerLeft = Math.max(0, bannerLeft - dt);
      hurt = Math.max(0, hurt - dt * 3);
      set('banner', Math.min(1, bannerLeft * 4).toFixed(2), (v) => { $('banner').style.opacity = v; });
      set('hurt', hurt.toFixed(2), (v) => { $('hurt').style.opacity = v; });
    },
  };
}
