import { ENEMIES, HEROES } from '../core/content';
import { enemySetup, heirSetup, heroSetup, newGame } from '../core/game';
import { art, artScale, type Look } from '../presentation/art';
import { FX, fxKey } from '../presentation/fx';
import { drawn, UNIT_H } from '../scenes/battleScene';
import { btn, h } from './dom';

// Opened with ?art while `npm run dev` runs. main.ts drops this file from the build.
const POSES = [['idle', 'Đứng'], ['ready', 'Lấy đà'], ['attack', 'Đánh'], ['cast', 'Tung chiêu'], ['hit', 'Trúng đòn'], ['down', 'Ngã']] as const;
const NAME: Record<string, string> = { ...Object.fromEntries(POSES), portrait: 'Chân dung', icon: 'Icon', card: 'Thẻ', map_front: 'Bản đồ' };
const U = 46; // pixels for one unit of battle space
interface Row { base: string; name: string; scale: number; foe: boolean }

const CSS = `.av{position:absolute;inset:0;overflow:auto;background:#eef0ea;color:#1b1a26;user-select:text}.av header{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:.6rem 1.2rem;align-items:center;padding:.7rem 1rem;background:#1b1a26;color:#fff}.av h1{font-size:1.2rem}
.avrow{border-bottom:2px solid #1b1a26;padding:.6rem 1rem 0;width:max-content;min-width:100%}.avrow h2{font-size:1rem;position:sticky;left:1rem;width:max-content}.avrow h2 small{font-weight:400;opacity:.75;margin-left:.6rem}.avline{display:flex;align-items:flex-end}
.avcell{position:relative;flex:none}.avstage{position:relative;border-bottom:3px solid #6b7a4a;background:linear-gradient(transparent 60%,#6b7a4a22)}.avstage img,.avstage svg{position:absolute;max-width:none}.avshadow{position:absolute;border-radius:50%;background:#0d0c144d;transform:translate(-50%,50%)}
.avcap{height:3.4rem;padding:.25rem .2rem;font-size:.8rem;text-align:center;line-height:1.35}.avtag{display:inline-block;padding:0 .4rem;font-weight:700;color:#fff}.avtag.real{background:#15803d}.avtag.borrow{background:#b45309}.avtag.temp{background:#6b7280}
.avpic{flex:none;margin-left:14px}.avpic div:first-child{border:2px solid #1b1a26;background:repeating-conic-gradient(#cfd3cc 0 25%,#fff 0 50%) 0 0/16px 16px;overflow:hidden}.avpic img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}.avpic .avfx{position:relative;border:0;background:none}.avfx i{position:absolute;inset:0;mix-blend-mode:multiply}`;

const tag = (l: Look): HTMLElement => l.from === null ? h('span', { class: 'avtag temp' }, 'Hình tạm') : l.from === l.key ? h('span', { class: 'avtag real' }, 'Ảnh thật') : h('span', { class: 'avtag borrow', title: l.from }, `Mượn ${borrowed(l)}`);
/** What a borrowed picture shows, and whose it is when it comes from another folder. */
function borrowed(l: Look): string { const dir = (k: string): string => k.slice(0, k.lastIndexOf('/')), last = l.from!.split('/').pop()!, other = dir(l.from!) !== dir(l.key); return `${(NAME[last] ?? last).toLowerCase()}${other ? ` (${dir(l.from!).split('/').pop()})` : ''}`; }

function rows(): Row[] {
  const s = newGame(1), out: Row[] = [{ base: 'heir/male', name: 'Long Hoàng', scale: heirSetup(s).scale ?? 1, foe: false }], hero = heroSetup(s, 'thach_sanh').scale ?? 1;
  for (const d of HEROES) { out.push({ base: `heroes/${d.id}`, name: d.name, scale: hero, foe: false }); const up: Row = { base: `heroes/${d.id}_awakened`, name: `${d.awaken.name} (thức tỉnh)`, scale: hero, foe: false }; if (d.awaken.art === 'full' || real(up)) out.push(up); }
  for (const d of ENEMIES) { const e = enemySetup(d.id, 1); out.push({ base: e.art, name: d.name, scale: e.scale ?? 1, foe: true }); }
  return out;
}
const FX_NAME: Record<string, string> = { slash: 'Chém', smash: 'Đập mạnh', shot: 'Trúng đòn xa', stab: 'Đâm', fire: 'Lửa', shield: 'Khiên', heal: 'Hồi máu' };
/** The seven effect pictures, white as delivered and tinted as in battle. */
function effects(): HTMLElement {
  const tint = '#e53e3e';
  return h('section', { class: 'avrow', 'data-base': 'fx' }, h('h2', {}, 'Hiệu ứng', h('small', {}, 'fx · ảnh gốc và khi tô màu')), h('div', { class: 'avline' }, FX.map((f) => { const k = fxKey(f), ok = art.has(k), box = (c: string): HTMLElement => h('div', { class: 'avfx', style: 'width:120px;height:120px' }, ok && h('img', { src: art.url(k), alt: FX_NAME[f] }), ok && c && h('i', { style: `background:${c};-webkit-mask:url("${art.url(k)}") center/contain no-repeat` })); return h('div', { class: 'avpic', 'data-key': k }, h('div', { style: 'display:flex' }, box(''), box(tint)), h('div', { class: 'avcap' }, FX_NAME[f], h('br'), h('span', { class: `avtag ${ok ? 'real' : 'temp'}` }, ok ? 'Ảnh thật' : 'Đang dùng hiệu ứng bằng code'))); })));
}
const real = (r: Row): boolean => Object.keys(art.index).some((k) => k.startsWith(`${r.base}/`));

/** One figure standing on the ground line, drawn with the same size and pivot as in battle. */
function figure(l: Look, size: number, foe: boolean, w: number, H: number, name: string): HTMLElement {
  const [iw, ih] = drawn(l, size).map((n) => n * U), natural = l.from === null ? 'right' : l.face ?? (foe ? 'left' : 'right'), flip = natural !== (foe ? 'left' : 'right');
  const img = h('img', { src: l.url, alt: name, draggable: 'false', style: `width:${iw}px;height:${ih}px;left:${w / 2 - l.px * iw}px;top:${H - l.py * ih}px;transform-origin:${l.px * 100}% 50%;${flip ? 'transform:scaleX(-1)' : ''}` });
  return h('div', { class: 'avstage', style: `width:${w}px;height:${H}px` }, h('i', { class: 'avshadow', style: `left:50%;bottom:0;width:${1.7 * size * U}px;height:${0.34 * size * U}px` }), img);
}
/** A plain person exactly one unit of size tall, to compare against. */
function model(H: number): HTMLElement {
  const t = UNIT_H * 0.86 * U, e = h('div', { class: 'avstage', style: `width:90px;height:${H}px` });
  e.innerHTML = `<svg viewBox="0 0 40 100" preserveAspectRatio="none" style="left:${45 - t * 0.2}px;top:${H - t}px;width:${t * 0.4}px;height:${t}px" fill="#94a3b8"><circle cx="20" cy="9" r="9"/><path d="M9 21H31L34 58H28L27 100H21.5V62H18.5V100H13L12 58H6Z"/></svg>`;
  return h('div', { class: 'avcell' }, e, h('div', { class: 'avcap' }, 'Người mẫu', h('br'), 'cỡ 1'));
}
function fill(e: HTMLElement, r: Row): void {
  const size = r.scale * artScale(r.base), H = Math.ceil(UNIT_H * Math.max(1, size) * U) + 6, w = Math.max(104, UNIT_H * size * U * 0.86);
  const flat = (key: string, W: number, hh: number): HTMLElement => { const l = art.look(`${r.base}/${key}`); return h('div', { class: 'avpic', 'data-key': l.key }, h('div', { style: `width:${W}px;height:${hh}px` }, h('img', { src: l.url, alt: NAME[key] })), h('div', { class: 'avcap' }, NAME[key], h('br'), tag(l))); };
  e.replaceChildren(h('div', { class: 'avline' }, model(H), ...POSES.map(([p, name]) => { const l = art.look(`${r.base}/${p}`); return h('div', { class: 'avcell', 'data-key': l.key }, figure(l, size, r.foe, w, H, name), h('div', { class: 'avcap' }, name, h('br'), tag(l))); }), flat('card', 100, 150), flat('portrait', 100, 150), flat('icon', 72, 72)));
}
export function showArt(): void {
  document.head.append(h('style', {}, CSS)); const all = rows(), have = all.filter(real).length, list = h('div', {});
  // Rows fill in as they scroll into view: drawing every stand-in at once takes seconds.
  const io = new IntersectionObserver((es) => { for (const x of es) if (x.isIntersecting) { io.unobserve(x.target); fill(x.target as HTMLElement, all[Number((x.target as HTMLElement).dataset.i)]); } }, { rootMargin: '400px' });
  let only = false; const draw = (): void => { io.disconnect(); list.replaceChildren(...all.flatMap((r, i) => { if (only && !real(r)) return []; const body = h('div', { 'data-i': i, style: 'min-height:200px' }); io.observe(body); return [h('section', { class: 'avrow', 'data-base': r.base }, h('h2', {}, r.name, h('small', {}, `${r.base} · cỡ ${artScale(r.base)}`)), body)]; })); if (!list.children.length) list.append(h('p', { style: 'padding:2rem' }, 'Chưa có nhân vật nào có ảnh thật.')); };
  const b = btn('Chỉ hiện nhân vật đã có ảnh thật', () => { only = !only; b.setAttribute('aria-pressed', String(only)); b.textContent = only ? 'Hiện tất cả' : 'Chỉ hiện nhân vật đã có ảnh thật'; draw(); });
  document.getElementById('ui')!.replaceChildren(h('main', { class: 'av' }, h('header', {}, h('h1', {}, 'Xem ảnh nhân vật'), h('span', {}, `${have}/${all.length} nhân vật có ảnh thật`), b, h('small', {}, 'Cỡ sửa ở data/art_scale.json. Ảnh mới thả vào assets/art/ thì trang tự tải lại.')), effects(), list)); draw();
}
