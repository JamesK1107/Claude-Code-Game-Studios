// PROTOTYPE - NOT FOR PRODUCTION
// Bản đồ nhỏ góc phải, vẽ kiểu mực: lối ra, người, địch, trùm và chỗ cần tới. Phím N bật tắt.
import { NAMES } from '../data/story.js';
import { nextExit } from '../data/maps.js';

const KEY = 'ghvd.map';
const PAD = 12;

export function createMinimap(cfg) {
  const el = document.getElementById('map');
  const c = el.getContext('2d');
  const k = Math.min(2, devicePixelRatio || 1) * 1;
  const w = cfg.view.mapWidth.value;
  const h = Math.round(((w - PAD * 2) * cfg.arena.depth.value) / cfg.arena.width.value + PAD * 2);
  el.width = w * k; el.height = h * k;
  el.style.width = `${w}px`; el.style.height = `${h}px`;
  const scale = (w - PAD * 2) / cfg.arena.width.value;
  let shown = true;
  try { shown = localStorage.getItem(KEY) !== '0'; } catch { /* trình duyệt chặn lưu */ }
  const layout = () => { el.hidden = !shown; document.documentElement.style.setProperty('--tracker-top', shown ? `${18 + h + 12}px` : '18px'); };
  layout();
  const px = (o) => [w / 2 + o.x * scale, h / 2 + o.z * scale];
  const dot = (o, r, color) => { const [x, y] = px(o); c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  let clock = 0;
  let wait = 0;

  return {
    toggle() { shown = !shown; try { localStorage.setItem(KEY, shown ? '1' : '0'); } catch { /* như trên */ } layout(); },
    update(s, dt, step, flags) {
      clock += dt;
      if (!shown || (wait -= dt) > 0) return;
      wait = 1 / 30;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#0c1116f4';
      c.strokeStyle = '#e8dcc0';
      // mép khung vẽ hơi run như nét bút
      const path = (off) => {
        c.beginPath();
        const at = (x, y, i) => c[i ? 'lineTo' : 'moveTo'](x + Math.sin(i * 12.9 + off) * 1.4, y + Math.sin(i * 7.3 + off * 2) * 1.4);
        let i = 0;
        for (const [x0, y0, x1, y1] of [[6, 6, w - 6, 6], [w - 6, 6, w - 6, h - 6], [w - 6, h - 6, 6, h - 6], [6, h - 6, 6, 6]]) for (let t = 0; t < 1; t += 0.125) at(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, i++);
        c.closePath();
      };
      path(0); c.fill();
      c.globalAlpha = 0.75; c.lineWidth = 2; c.stroke();
      path(4); c.globalAlpha = 0.3; c.lineWidth = 1; c.stroke();
      c.globalAlpha = 1;
      const goal = nextExit(s.map, step, flags);
      const pulse = 1 + 0.35 * Math.sin(clock * 5);
      c.font = '12px "Palatino Linotype", Georgia, serif';
      c.lineWidth = 3; c.strokeStyle = '#0c1116'; c.textBaseline = 'middle';
      for (const e of s.exits ?? []) {
        const [x, y] = px(e);
        const gold = e.to === goal;
        c.fillStyle = gold ? '#ffcf5a' : '#e8dcc0';
        const a = Math.abs(e.x) > Math.abs(e.z) ? (e.x > 0 ? 0 : Math.PI) : e.z > 0 ? Math.PI / 2 : -Math.PI / 2;
        c.save(); c.translate(x, y); c.rotate(a); if (gold) c.scale(pulse, pulse);
        c.beginPath(); c.moveTo(6, 0); c.lineTo(-3, -5); c.lineTo(-3, 5); c.fill(); c.restore();
        c.textAlign = a === 0 ? 'right' : a === Math.PI ? 'left' : 'center';
        const tx = a === 0 ? x + 5 : a === Math.PI ? x - 5 : x;
        // lối tây ghi phía trên mũi tên, lối đông ghi phía dưới, để hai tên không đè nhau
        const ty = a === Math.PI / 2 ? y - 13 : a === -Math.PI / 2 ? y + 13 : a === 0 ? y + 13 : y - 13;
        c.strokeText(NAMES[e.to], tx, ty); c.fillText(NAMES[e.to], tx, ty);
      }
      for (const b of cfg.blocks ?? []) dot(b, Math.max(1.6, b.r * scale), '#5b6670');
      for (const n of s.npcs ?? []) if (!n.crowd) dot(n, 3, n.quest || n.pose === 'quy' || (step === 3 || step === 5) && n.id === 'kieu-phong' ? '#ffcf5a' : '#8fd6b0');
      if (s.hidden && !s.boss) { const [x, y] = px(s.hidden); c.fillStyle = '#d9c2ff'; c.textAlign = 'center'; c.fillText('?', x, y); }
      for (const e of s.enemies) if (e.mode !== 'dead') dot(e, e.boss ? 5.5 : 2.6, '#ff5340');
      if (s.basket) dot(s.basket, 3, '#ffcf5a');
      if (s.guide) dot(s.guide, 3.4, '#8fd6b0');
      if (s.ally) dot(s.ally, 3.6, '#6fb8ff');
      const p = s.player;
      const [x, y] = px(p);
      c.save(); c.translate(x, y); c.rotate(p.moving ? Math.atan2(p.vz, p.vx) : p.facing);
      c.fillStyle = '#fffaf0'; c.strokeStyle = '#0c1116'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, -4.5); c.lineTo(-2.5, 0); c.lineTo(-5, 4.5); c.closePath(); c.stroke(); c.fill(); c.restore();
    },
  };
}
