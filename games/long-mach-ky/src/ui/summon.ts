import * as G from '../core/game';
import { ECO } from '../core/config';
import { HEROES, heroDef } from '../core/content';
import { art, drawDrum } from '../presentation/art';
import { audio } from '../presentation/audio';
import { settings } from '../platform/storage';
import { app, dialog, flush, mount, tabs, toast, touch } from './app';
import { btn, costs, h, pic, type Kid } from './dom';
import { header } from './world';

const GLOW = { SSR: '#FFD34D', SR: '#C084FC', R: '#7CC7FF', N: '#E5E7EB' };
export function drumEl(cls = ''): HTMLElement { if (art.has('ui/drum')) return h('img', { src: art.url('ui/drum'), class: cls, alt: '' }); const c = h('canvas', { width: '420', height: '420', class: cls }); drawDrum(c.getContext('2d')!, 210, 210, 200); return c; }
export function showSummon(): void {
  const s = app.s, f = heroDef(s.summon.featured), free = !s.flags.freeTen, left = ECO.summon.pity - s.summon.pity;
  // The result is on disk before it is shown, so reloading cannot undo a pull. One pull at a time: saving takes a moment.
  let busy = false;
  const show = async (p: G.Pull[]): Promise<void> => { busy = true; await flush(); await reveal(p); showSummon(); };
  const pull = async (n: 1 | 10): Promise<void> => { if (busy) return; const c = G.summonCost(s, n); if (!c) { toast('Thiếu Linh Ngọc. Nhận thêm ở mục Nhiệm vụ hoặc khôi phục đất.'); return; } const p = G.summon(s, n); if (p) await show(p); };
  mount('page summon', null, h('div', { class: 'sbg', style: `background-image:url("${art.url('key/summon_scene')}")` }), header('Đài Trống'), h('div', { class: 'summonwrap' }, h('div', { class: 'feat', style: `--c:${f.color}` }, pic(`heroes/${f.id}/portrait`, 'big'), h('div', { class: 'featcap' }, h('span', { class: 'rar' }, 'SSR'), h('b', {}, f.name), h('small', {}, `Tỉ lệ cao: ${Math.round(ECO.summon.featuredShare * 100)}% khi ra SSR`))),
    h('div', { class: 'spanel panel' }, h('h2', {}, 'Gọi tên anh linh'), h('p', {}, 'Gõ trống để người xưa nghe thấy. Trùng tướng thì chiêu của tướng đó lên cấp.'), h('p', { class: 'note' }, s.summon.guaranteed ? h('b', {}, `SSR tới chắc chắn là ${f.name}. `) : '', `Còn tối đa ${left} lượt nữa chắc chắn có SSR.`),
      h('div', { class: 'row' }, h('div', { class: 'pullbox' }, btn('Gọi 1 lượt', () => void pull(1), 'ghost'), costs(G.summonCost(s, 1) ?? { ngoc: ECO.summon.cost }, s.bag)), h('div', { class: 'pullbox' }, btn(free ? 'Gọi 10 lượt miễn phí' : 'Gọi 10 lượt', () => void pull(10), `big ${free ? 'pulse' : ''}`), free ? h('small', { class: 'ok' }, 'Chỉ một lần') : costs(G.summonCost(s, 10) ?? { ngoc: ECO.summon.cost * 10 }, s.bag))),
      h('div', { class: 'row' }, btn('Đổi SSR tỉ lệ cao', () => void pickFeatured(), 'ghost sm'), btn('Tỉ lệ và luật', () => void rates(), 'ghost sm'), btn('Lịch sử', () => void history(), 'ghost sm')),
      h('div', { class: 'box row' }, h('span', {}, 'Gọi thường (chỉ ra tướng N)'), costs({ coins: ECO.summon.commonCost }, s.bag), btn('Gọi', () => { if (busy) return; const p = G.commonSummon(s); if (!p) { toast('Thiếu Đồng Tiền'); return; } void show([p]); }, 'ghost sm')))));
}
async function pickFeatured(): Promise<void> { await dialog('Chọn SSR tỉ lệ cao', (c) => h('div', { class: 'grid small' }, HEROES.filter((x) => x.rarity === 'SSR').map((x) => h('button', { class: `hcard r-SSR ${x.id === app.s.summon.featured ? 'on' : ''}`, click: () => { app.s.summon.featured = x.id; touch(); c(); showSummon(); } }, pic(`heroes/${x.id}/portrait`, 'por'), h('span', { class: 'nm' }, x.name)))), { cls: 'wide' }); }
function rates(): Promise<unknown> { const r = ECO.summon.rates, p = (n: number): string => `${(n * 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',')}%`; const n = (k: string): number => HEROES.filter((x) => x.rarity === k).length;
  return dialog('Tỉ lệ và luật', () => tabs([{ id: 'l', name: 'Luật', body: (): Kid => h('ul', { class: 'tips' }, h('li', {}, `Tỉ lệ mỗi lượt: SSR ${p(r.SSR)}, SR ${p(r.SR)}, R ${p(r.R)}.`), h('li', {}, `Nếu ${ECO.summon.pity - 1} lượt liền không ra SSR, lượt thứ ${ECO.summon.pity} chắc chắn là SSR.`), h('li', {}, `Khi ra SSR, ${Math.round(ECO.summon.featuredShare * 100)}% là tướng tỉ lệ cao. Nếu trật, SSR kế tiếp chắc chắn là tướng đó.`), h('li', {}, 'Gọi 10 lượt luôn có ít nhất một SR.'), h('li', {}, 'Bản demo không bán gì bằng tiền thật.')) }, { id: 'h', name: 'Từng tướng', body: (): Kid => h('div', { class: 'stats' }, HEROES.filter((x) => x.rarity !== 'N').map((x) => { const k = x.rarity as 'R' | 'SR' | 'SSR', q = k !== 'SSR' ? r[k] / n(k) : x.id === app.s.summon.featured ? r.SSR * ECO.summon.featuredShare : (r.SSR * (1 - ECO.summon.featuredShare)) / (n('SSR') - 1); return h('div', {}, h('span', {}, `${x.rarity} ${x.name}`), h('b', {}, p(q))); })) }])); }
function history(): Promise<unknown> { const l = app.s.summon.history; return dialog('Lịch sử gọi', () => (l.length ? h('div', { class: 'stats one' }, l.map((x) => h('div', {}, h('span', { style: `color:${x.r === 'SSR' ? '#B7791F' : x.r === 'SR' ? '#7C3AED' : 'inherit'}` }, `${x.r} ${heroDef(x.id).name}`), h('b', {}, `Ngày ${x.at}`)))) : h('p', { class: 'muted' }, 'Chưa gọi lần nào.'))); }

/** Strike the drum, then meet each spirit. Every step can be skipped. */
function reveal(pulls: G.Pull[]): Promise<void> {
  return new Promise((done) => {
    const top = pulls.some((p) => p.r === 'SSR') ? 'SSR' : pulls.some((p) => p.r === 'SR') ? 'SR' : pulls[0].r; let hits = 0, finished = false, gen = 0; const stageEl = h('div', { class: 'rstage' }), box = h('div', { class: 'reveal', role: 'dialog', 'aria-label': 'Gọi anh linh', style: `--g:${GLOW[top]}` }, h('div', { class: 'sbg', style: `background-image:url("${art.url('key/summon_scene')}")` }), stageEl), skip = btn('Bỏ qua', () => grid(), 'ghost skip'); box.append(skip); document.getElementById('overlay')!.append(box);
    const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, settings.reduced ? ms / 3 : ms));
    const drum = h('button', { class: 'drumbtn', 'aria-label': 'Gõ trống', click: () => { hits++; audio.fx('drum'); drum.style.setProperty('--h', String(hits)); drum.classList.remove('bang'); void drum.offsetWidth; drum.classList.add('bang'); if (hits >= 3) { void one(); } } }, drumEl(), h('span', {}, 'Gõ trống!')); stageEl.append(drum); drum.focus();
    const one = async (): Promise<void> => {
      const my = ++gen; box.classList.add('burst'); await wait(500);
      for (const p of pulls) {
        if (finished || my !== gen) return; const d = heroDef(p.id); audio.fx(p.r === 'SSR' ? 'ssr' : 'reveal'); const el = h('div', { class: `rone r-${p.r}`, style: `--c:${d.color};--g:${GLOW[p.r]}` }, h('div', { class: 'rays' }), pic(`heroes/${p.id}/portrait`, 'big'), h('div', { class: 'rcap' }, h('span', { class: 'rar' }, p.r), h('b', {}, d.name), h('small', {}, d.role), p.r === 'SSR' && h('p', { class: 'quote' }, `“${d.voice[0]}”`), h('span', { class: 'tag' }, p.note))); stageEl.replaceChildren(el);
        await new Promise<void>((r) => { const t = setTimeout(r, p.r === 'SSR' ? 3400 : p.r === 'SR' ? 1500 : 850); el.addEventListener('click', () => { clearTimeout(t); r(); }, { once: true }); });
      }
      if (!finished && my === gen) grid();
    };
    const grid = (): void => { if (finished) return; finished = true; skip.remove(); box.classList.add('burst'); if (hits < 3) audio.fx(top === 'SSR' ? 'ssr' : 'reveal'); stageEl.replaceChildren(h('div', { class: 'rgrid' }, pulls.map((p, i) => h('div', { class: `hcard r-${p.r}`, style: `animation-delay:${i * 45}ms` }, pic(`heroes/${p.id}/portrait`, 'por'), h('span', { class: 'rar' }, p.r), p.fresh && h('span', { class: 'badge' }, 'MỚI'), h('span', { class: 'nm' }, heroDef(p.id).name, h('small', {}, p.note))))), btn('Xong', () => { box.remove(); done(); }, 'big')); (stageEl.lastElementChild as HTMLElement).focus(); };
  });
}
