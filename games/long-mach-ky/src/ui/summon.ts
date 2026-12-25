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
  const s = app.s, st = s.summon.divine, f = heroDef(st.featured), open = G.divineOpen(s), c = ECO.summon.common, d = ECO.summon.divine;
  // The result is on disk before it is shown, so reloading cannot undo a pull. One pull at a time: saving takes a moment.
  let busy = false;
  const show = async (p: G.Pull[]): Promise<void> => { busy = true; await flush(); await reveal(p); showSummon(); };
  const pull = (p: () => G.Pull[] | null, why: string): void => { if (busy) return; const r = p(); if (r) void show(r); else toast(why); };
  const get = (e: string | null): void => { if (e) { toast(e); return; } audio.fx('coin'); touch(); showSummon(); };
  const calls = s.bag.calls ?? 0, many = Math.min(10, Math.max(2, calls)), left = G.callsLeft(s), free = G.heirRealm(s) < c.monthlyUntil;
  const small = (t: string): HTMLElement => h('small', { class: 'muted' }, t);
  mount('page summon', null, h('div', { class: 'sbg', style: `background-image:url("${art.url('key/summon_scene')}")` }), header('Đài Trống'), h('div', { class: 'summonwrap' }, h('div', { class: `feat ${open ? '' : 'locked'}`, style: `--c:${f.color}` }, pic(`heroes/${f.id}/card`, 'big'), h('div', { class: 'featcap' }, h('span', { class: 'rar' }, 'SSR'), h('b', {}, f.name), h('small', {}, `Gọi Thần: ${Math.round(d.featuredShare * 100)}% khi ra SSR`))),
    h('div', { class: 'spanel panel' }, h('p', {}, 'Gõ trống để người xưa nghe thấy. Trùng tướng thì nhận di vật của tướng đó.'),
      h('section', { class: 'box call common' }, h('h3', {}, 'Gọi Thường'), h('p', { class: 'note' }, `Ra tướng N và R. Còn tối đa ${c.pity - s.summon.common} lượt nữa chắc chắn có R.`), h('div', { class: 'row' }, costs({ calls: 1 }, s.bag), btn('Gọi 1 lượt', () => pull(() => G.summonCommon(s, 1), 'Hết lượt Gọi Thường'), calls ? (s.flags.called ? '' : 'pulse') : 'off'), calls > 1 && btn(`Gọi ${many} lượt`, () => pull(() => G.summonCommon(s, many), 'Hết lượt Gọi Thường'), 'big')),
        h('div', { class: 'row' }, costs({ coins: c.coins }, s.bag), btn('Mua 1 lượt', () => get(G.buyCall(s)), left ? 'ghost sm' : 'ghost sm off'), small(`Còn mua được ${left} lượt trong tháng.${free ? ` Mỗi tháng tặng ${c.monthly} lượt.` : ''}`))),
      h('section', { class: `box call divine ${open ? '' : 'locked'}` }, h('h3', {}, 'Gọi Thần', !open && ' 🔒'), open ? h('p', { class: 'note' }, st.guaranteed ? h('b', {}, `SSR tới chắc chắn là ${f.name}. `) : '', `Ra tướng SR và SSR. Còn tối đa ${d.pity - st.pity} lượt nữa chắc chắn có SSR.`) : h('p', { class: 'note' }, `Mở khi hạ được bóng Cao Biền ở Đại La, tặng ${d.gift} vé. Vé và Linh Ngọc gom từ bây giờ vẫn giữ nguyên.`),
        h('div', { class: 'row' }, costs({ tokens: 1 }, s.bag), open && btn('Gọi 1 lượt', () => pull(() => G.summonDivine(s, 1), 'Thiếu Vé Thần')), open && btn('Gọi 10 lượt', () => pull(() => G.summonDivine(s, 10), 'Cần 10 Vé Thần'), 'big'), costs({ ngoc: d.ngoc }, s.bag), btn('Đổi 1 vé', () => get(G.exchangeTicket(s)), 'ghost sm')),
        open && h('div', { class: 'row' }, btn('Chọn trước SSR', () => void pickFeatured(), 'ghost sm'))),
      h('div', { class: 'row' }, btn('Tỉ lệ và luật', () => void rates(), 'ghost sm'), btn('Lịch sử', () => void history(), 'ghost sm')))));
}
async function pickFeatured(): Promise<void> { await dialog('Chọn trước một SSR', (c) => h('div', { class: 'grid small' }, HEROES.filter((x) => x.rarity === 'SSR').map((x) => h('button', { class: `hcard r-SSR ${x.id === app.s.summon.divine.featured ? 'on' : ''}`, click: () => { app.s.summon.divine.featured = x.id; touch(); c(); showSummon(); } }, pic(`heroes/${x.id}/card`, 'por'), h('span', { class: 'nm' }, x.name)))), { cls: 'wide' }); }
/** Every number here is read from the data the calls use. */
function rates(): Promise<unknown> {
  const c = ECO.summon.common, d = ECO.summon.divine, p = (n: number): string => `${(n * 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',')}%`, of = (k: string): typeof HEROES => HEROES.filter((x) => x.rarity === k);
  const each = (l: [string, (id: string) => number][]): Kid => h('div', { class: 'stats' }, l.flatMap(([k, f]) => of(k).map((x) => h('div', {}, h('span', {}, `${x.rarity} ${x.name}`), h('b', {}, p(f(x.id)))))));
  const even = (k: string, r: number) => (): number => r / of(k).length, chosen = app.s.summon.divine.featured, ssr = d.rates.SSR, others = of('SSR').length - 1;
  return dialog('Tỉ lệ và luật', () => tabs([
    { id: 'c', name: 'Gọi Thường', body: (): Kid => [h('ul', { class: 'tips' }, h('li', {}, `Mỗi lượt: N ${p(c.rates.N)}, R ${p(c.rates.R)}.`), h('li', {}, `${c.pity - 1} lượt liền không ra R thì lượt thứ ${c.pity} chắc chắn là R.`)), each([['R', even('R', c.rates.R)], ['N', even('N', c.rates.N)]])] },
    { id: 'd', name: 'Gọi Thần', body: (): Kid => [h('ul', { class: 'tips' }, h('li', {}, `Mỗi lượt: SR ${p(d.rates.SR)}, SSR ${p(ssr)}.`), h('li', {}, `${d.pity - 1} lượt liền không ra SSR thì lượt thứ ${d.pity} chắc chắn là SSR.`), h('li', {}, `Khi ra SSR, ${p(d.featuredShare)} là người đã chọn trước. Nếu trượt, SSR kế tiếp chắc chắn là người đó.`)), each([['SSR', (id) => (id === chosen ? ssr * d.featuredShare : (ssr * (1 - d.featuredShare)) / others)], ['SR', even('SR', d.rates.SR)]])] },
    { id: 'l', name: 'Trùng tướng', body: (): Kid => h('ul', { class: 'tips' }, Object.entries(ECO.summon.dupShards).map(([k, n]) => h('li', {}, `${k}: ${n} di vật của tướng đó.`)), h('li', {}, 'Game không bán gì bằng tiền thật.')) }]));
}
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
        if (finished || my !== gen) return; const d = heroDef(p.id); audio.fx(p.r === 'SSR' ? 'ssr' : 'reveal'); const el = h('div', { class: `rone r-${p.r}`, style: `--c:${d.color};--g:${GLOW[p.r]}` }, h('div', { class: 'rays' }), pic(`heroes/${p.id}/card`, 'big'), h('div', { class: 'rcap' }, h('span', { class: 'rar' }, p.r), h('b', {}, d.name), h('small', {}, d.role), p.r === 'SSR' && h('p', { class: 'quote' }, `“${d.voice[0]}”`), h('span', { class: 'tag' }, p.note))); stageEl.replaceChildren(el);
        await new Promise<void>((r) => { const t = setTimeout(r, p.r === 'SSR' ? 3400 : p.r === 'SR' ? 1500 : 850); el.addEventListener('click', () => { clearTimeout(t); r(); }, { once: true }); });
      }
      if (!finished && my === gen) grid();
    };
    const grid = (): void => { if (finished) return; finished = true; skip.remove(); box.classList.add('burst'); if (hits < 3) audio.fx(top === 'SSR' ? 'ssr' : 'reveal'); stageEl.replaceChildren(h('div', { class: 'rgrid' }, pulls.map((p, i) => h('div', { class: `hcard r-${p.r}`, style: `animation-delay:${i * 45}ms` }, pic(`heroes/${p.id}/card`, 'por'), h('span', { class: 'rar' }, p.r), p.fresh && h('span', { class: 'badge' }, 'MỚI'), h('span', { class: 'nm' }, heroDef(p.id).name, h('small', {}, p.note))))), btn('Xong', () => { box.remove(); done(); }, 'big')); (stageEl.lastElementChild as HTMLElement).focus(); };
  });
}
