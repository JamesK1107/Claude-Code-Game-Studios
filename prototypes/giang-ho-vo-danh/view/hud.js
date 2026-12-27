// PROTOTYPE - NOT FOR PRODUCTION
import { TALK } from '../sim/index.js';
import { maxHp, skillsOf } from '../sim/kinds.js';
import { ARTS, ELEMENTS, iconSrc } from '../data/items.js';
import { createMinimap } from './minimap.js';
import { NAMES } from '../data/story.js';
import { expNeed } from '../rpg/index.js';

const $ = (id) => document.getElementById(id);
const LEVELS = { strong: 'Mạnh', medium: 'Vừa', off: 'Tắt' };
const KEY = 'ghvd.shake';

/** Câu nhắc trong phần dạy phản kích ở đợt 1. */
function lessonText(s) {
  if (!s.lesson || s.phase !== 'fight') return '';
  if (s.player.counter > 0) return 'Đánh ngay!';
  return s.enemies.some((e) => e.id === s.lesson.id && e.mode === 'windup') ? 'Đao sắp chém: bấm Space!' : 'Chờ lưỡi đao lóe sáng rồi bấm Space';
}

/** Chữ và thanh máu trên màn hình, nút chỉnh rung. */
export function createHud(cfg) {
  let bannerLeft = 0;
  let waiting = []; // chữ lớn chờ tới lượt, mỗi lúc chỉ hiện một dòng
  let hurt = 0;
  let skillLeft = 0;
  let last = {};
  let tops = [];
  const minimap = createMinimap(cfg);
  let measured = -1e9;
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
    /** Mép dưới của các ô trên cùng màn hình trong khoảng ngang [left, right], tính bằng điểm ảnh. */
    freeTop(left, right) {
      if (performance.now() - measured > 300) {
        measured = performance.now();
        tops = [...document.querySelectorAll('#health, #energy, #level, #wave, #boss, #map, #rpg-ui .tracker')].map((el) => el.getBoundingClientRect()).filter((r) => r.height);
      }
      return tops.reduce((y, r) => (left < r.right + 6 && right > r.left - 6 ? Math.max(y, r.bottom + 6) : y), 0);
    },
    toggleMap: () => minimap.toggle(),
    portrait(image) { $('portrait').replaceChildren(image); },
    screen(title, text = '', kind = '', stats = '') {
      $('screen').hidden = !title;
      $('screen').className = kind;
      $('screen').firstElementChild.textContent = title ?? '';
      $('hint').textContent = text;
      $('stats').textContent = stats;
    },
    banner(text) {
      if (bannerLeft > 0 || skillLeft > 0) { if (waiting.length < 3) waiting.push(text); return; }
      $('banner').textContent = text;
      bannerLeft = cfg.view.bannerTime.value;
    },
    skillName(text, id, color) {
      $('skillName').textContent = text;
      $('skillName').style.color = color;
      skillLeft = cfg.view.skillNameTime.value;
      if (bannerLeft > 0) { if (bannerLeft > cfg.view.bannerTime.value / 2) waiting.unshift($('banner').textContent); bannerLeft = 0; } // tên chiêu được ưu tiên
    },
    /** Mũi tên ở rìa màn hình cho địch ngoài khung: [{ x, y (0 tới 1), angle, hot }]. */
    markers(list) {
      const box = $('markers');
      while (box.children.length < list.length) box.append(document.createElement('i'));
      [...box.children].forEach((el, i) => {
        const m = list[i];
        el.hidden = !m;
        if (!m) return;
        el.className = m.hot ? 'hot' : '';
        el.style.transform = `translate(${m.x * innerWidth}px, ${m.y * innerHeight}px) rotate(${m.angle}rad)`;
      });
    },
    /** Khí thế lên bậc: số liên trảm đổi màu. */
    heat(tier) { this.banner(['', 'Khí thế!', 'Khí thế ngút trời!', 'Vạn phu mạc địch!'][tier] ?? ''); },
    /** Bấm Q mà hết khí: chấm khí nháy. */
    empty() {
      const el = $('energy');
      el.classList.remove('empty');
      void el.offsetWidth;
      el.classList.add('empty');
    },
    hurt() { hurt = 1; },
    /** Bỏ các chữ lớn đang hiện và đang chờ. */
    quiet() { waiting = []; bannerLeft = 0; skillLeft = 0; },
    reset() { last = {}; hurt = 0; waiting = []; bannerLeft = 0; skillLeft = 0; },
    /** `world`, `rpg` không bắt buộc: có thì hiện thêm cấp, ô chiêu, bình thuốc, lời nhắc phím E. */
    update(s, dt, world = null, rpg = null) {
      $('hud').hidden = false;
      const hp = Math.max(0, s.player.hp / maxHp(s, cfg));
      set('hp', hp, (v) => {
        $('hpFill').style.transform = $('hpLag').style.transform = `scaleX(${Math.min(1, v)})`;
        $('hpText').textContent = `${Math.ceil(s.player.hp)} / ${Math.round(maxHp(s, cfg))}`;
      });
      const live = s.enemies.reduce((n, e) => n + (e.mode !== 'dead'), 0);
      set('intro', s.phase === 'intro', (v) => { $('intro').hidden = !v; });
      set('bossOn', !!s.boss, (v) => { $('boss').hidden = !v; $('wave').hidden = v; });
      set('bossKind', s.boss?.kind, (v) => { if (v) $('bossName').textContent = v === 'kieu' ? 'Kiều Phong' : 'Cưu Ma Trí'; });
      if (s.boss) {
        set('bossHp', Math.max(0, s.boss.hp / s.boss.maxHp), (v) => { $('bossFill').style.transform = $('bossLag').style.transform = `scaleX(${Math.min(1, v)})`; });
        set('bossLow', s.spar ? cfg.kieu.stopAt.value : cfg.boss.lowAt.value, (v) => { $('boss').querySelector('u').style.left = `${v * 100}%`; });
      }
      set('wave', s.world && !s.scripted && !(s.waves && s.wave) ? NAMES[s.map] : s.wave && (live || s.scripted) ? `Đợt ${s.wave} / ${s.waves || cfg.waves.list.length} · còn ${live}` : NAMES[s.map] ?? '', (v) => { $('wave').textContent = v; });
      set('lesson', lessonText(s), (v) => { $('lesson').textContent = v; $('lesson').hidden = !v; });
      set('combo', s.combo, (v) => {
        const el = $('combo');
        el.classList.toggle('on', v > 1);
        el.dataset.heat = Math.min(cfg.heat.max.value, Math.floor(v / cfg.heat.every.value));
        if (v <= 1) return;
        el.firstElementChild.textContent = v;
        el.classList.remove('pop');
        void el.offsetWidth; // chạy lại hoạt cảnh
        el.classList.add('pop');
      });
      const p = s.player;
      if (rpg) {
        minimap.update(s, dt, rpg.state.step, rpg.state.flags);
        const { level: lv, exp, res, potions } = rpg.state;
        set('level', `${lv}/${exp}/${res.bac}`, () => { $('level').textContent = `Cấp ${lv} · Kinh nghiệm ${exp}/${expNeed(lv)} · Bạc ${res.bac}`; });
        set('points', rpg.points(), (v) => { $('sheet').innerHTML = `Nhân vật <kbd>Tab</kbd>${v ? `<b>${v} điểm</b>` : ''}`; $('sheet').hidden = false; });
        const skills = skillsOf(s, cfg);
        const arm = s.combat?.weapon ?? { type: 'dao', quality: 0, plus: 0 };
        const arts = ARTS[arm.id];
        const power = p.dots + p.force / cfg.energy.perDot.value + 1e-6;
        set('slots', [arm.id, arm.plus, arm.element, potions, ...skills.map((k) => (k ? `${k.id}${k.tier}${power >= k.cost}` : '-'))].join(), () => {
          const cell = (key, icon, note, color, off, glow = '') => `<div class="${off ? 'off' : ''} ${glow}" style="--c:${color}">${icon ? `<img src="${iconSrc(icon)}" alt="">` : ''}<b>${key}</b><span>${note}</span></div>`;
          $('slots').innerHTML = cell('X', arm.id ?? arm.type, arm.plus ? `+${arm.plus}` : '', ELEMENTS[arm.element]?.color ?? '#e8dcc0', false, `q${arm.quality} ${arm.plus >= 3 ? 'keen' : ''}`)
            + (arts ? `<p><b>Giữ chuột</b>${arts.hold[0]}</p>` : '') + skills.map((k, i) => (k ? cell('QRFC'[i], k.id, k.cost === 1 ? '' : '½', ELEMENTS[k.element]?.color ?? '#ffcf5a', power < k.cost, `t${k.tier} ${k.cost >= 1 ? 'great' : ''}`) : '')).join('')
            + cell('1', 'binh-thuoc', potions, '#9be58f', !potions);
        });
        const near = world.near();
        set('prompt', near ? `${near.type}/${near.id}` : '', (v) => {
          $('prompt').hidden = !v;
          if (v) $('prompt').textContent = near.type === 'exit' ? `E  Đi tới ${NAMES[near.id]}` : near.type === 'npc' ? `E  Nói chuyện với ${NAMES[near.id]}` : near.type === 'basket' ? 'E  Lấy giỏ thuốc' : 'E  Xem có chuyện gì';
        });
      }
      set('skill', p.skill, (v) => { $('energy').hidden = !v; });
      set('dots', `${p.dots}/${cfg.energy.maxDots.value}`, () => {
        $('dots').replaceChildren(...Array.from({ length: cfg.energy.maxDots.value }, (_, i) => {
          const dot = document.createElement('i');
          dot.className = i < p.dots ? 'on' : '';
          return dot;
        }));
      });
      set('force', p.force / cfg.energy.perDot.value, (v) => { $('forceFill').style.transform = `scaleX(${Math.min(1, v)})`; });
      set('talk', s.phase === 'talk' && !s.world ? s.line : -1, (v) => {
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
      if (waiting.length && !bannerLeft && !skillLeft) this.banner(waiting.shift());
      hurt = Math.max(0, hurt - dt * 3);
      set('banner', Math.min(1, bannerLeft * 4).toFixed(2), (v) => { $('banner').style.opacity = v; });
      set('hurt', hurt.toFixed(2), (v) => { $('hurt').style.opacity = v; });
    },
  };
}
