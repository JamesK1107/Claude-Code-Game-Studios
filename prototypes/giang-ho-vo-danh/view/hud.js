// PROTOTYPE - NOT FOR PRODUCTION
const $ = (id) => document.getElementById(id);
const LEVELS = { strong: 'Mạnh', medium: 'Vừa', off: 'Tắt' };
const KEY = 'ghvd.shake';

/** Chữ và thanh máu trên màn hình, nút chỉnh rung. */
export function createHud(cfg) {
  let bannerLeft = 0;
  let hurt = 0;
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
    screen(title, text = '', kind = '') {
      $('screen').hidden = !title;
      $('screen').className = kind;
      $('screen').firstElementChild.textContent = title ?? '';
      $('screen').lastElementChild.textContent = text;
    },
    banner(text) { $('banner').textContent = text; bannerLeft = cfg.view.bannerTime.value; },
    hurt() { hurt = 1; },
    reset() { last = {}; hurt = 0; bannerLeft = 0; },
    update(s, dt) {
      $('hud').hidden = false;
      const hp = Math.max(0, s.player.hp / cfg.player.hp.value);
      set('hp', hp, (v) => {
        $('hpFill').style.transform = $('hpLag').style.transform = `scaleX(${Math.min(1, v)})`;
        $('hpText').textContent = Math.ceil(s.player.hp);
      });
      const live = s.enemies.reduce((n, e) => n + (e.mode !== 'dead'), 0);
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
      bannerLeft = Math.max(0, bannerLeft - dt);
      hurt = Math.max(0, hurt - dt * 3);
      set('banner', Math.min(1, bannerLeft * 4).toFixed(2), (v) => { $('banner').style.opacity = v; });
      set('hurt', hurt.toFixed(2), (v) => { $('hurt').style.opacity = v; });
    },
  };
}
