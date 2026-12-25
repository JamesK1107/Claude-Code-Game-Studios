import * as G from '../core/game';
import { regionDef } from '../core/config';
import { HEIR } from '../core/content';
import { stepName } from '../core/realm';
import { art } from '../presentation/art';
import { audio } from '../presentation/audio';
import { stage } from '../presentation/stage';
import { SLOTS, askPersist, exportText, importText, load, persistent, remove, settings, type Settings, type SlotLoad } from '../platform/storage';
import { app, applySettings, confirmBox, dialog, flush, mount, toast, touch } from './app';
import { btn, h, pic, type Kid } from './dom';
import { OPENING } from '../core/story';
import { fight, playDue } from './flow';
import { playStory } from './story';
import { showWorld } from './world';
import { drumEl } from './summon';

export function showTitle(): void {
  stage.show(null); audio.play('title');
  mount('title', null, h('div', { class: 'sbg', style: `background-image:url("${art.url('key/title')}")` }), h('div', { class: 'titlebox' }, art.has('ui/logo') ? h('img', { class: 'logo', src: art.url('ui/logo'), alt: 'Long Mạch Ký' }) : h('h1', { class: 'logotext' }, h('span', {}, 'Long'), h('span', {}, 'Mạch'), h('span', {}, 'Ký')), h('p', { class: 'tagline' }, 'Gõ trống. Gọi tên. Trả màu cho đất.'), h('button', { class: 'startbtn pulse', click: () => { audio.unlock(); audio.fx('drum'); askPersist(); void slots(); } }, drumEl(), h('b', {}, 'Chạm để bắt đầu'))), h('small', { class: 'ver' }, `Bản demo 0.1 · ${Object.keys(art.index).length ? `${Object.keys(art.index).length} ảnh art` : 'đang dùng hình tạm'}`));
}
async function slots(): Promise<void> {
  const list = await Promise.all(SLOTS.map(async (k) => ({ k, r: await load(k) })));
  await dialog('Chọn hành trình', (c) => [!persistent && h('p', { class: 'note' }, 'Trình duyệt đang chặn bộ nhớ, tiến trình sẽ mất khi đóng trang.'), h('div', { class: 'cards3' }, list.map(({ k, r }) => h('div', { class: 'card' }, r.kind === 'broken' || r.kind === 'unreadable' ? brokenCard(k, r, c) : r.kind === 'ok' ? [pic(`heir/${r.s.gender}/icon`, 'ava'), h('b', {}, r.s.name), h('small', {}, `${stepName(r.s.heir.step)} · ${regionDef(r.s.region).name}`), h('small', { class: 'muted' }, `${Object.keys(r.s.heroes).length} tướng · ${Math.floor(r.s.playMs / 60000)} phút${r.restored ? ' · khôi phục từ bản dự phòng' : ''}`), btn('Chơi tiếp', () => { c(); start(k, r.s); }), btn('Xóa', () => void confirmBox('Xóa hành trình', `Xóa hẳn hành trình của ${r.s.name}? Không lấy lại được.`, 'Xóa', 'danger').then(async (y) => { if (y) { await remove(k); c(); void slots(); } }), 'ghost sm'), r.bad.length > 0 && btn('Tải bản hỏng', () => download(r.bad, `long-mach-ky-${k}-hong.json`), 'ghost sm')] : [h('div', { class: 'ski' }, '＋'), h('b', {}, `Ô ${k}`), btn('Bắt đầu mới', () => { c(); void create(k); }), btn('Nhập file save', () => void importFile(k).then((y) => { if (y) { c(); void slots(); } }), 'ghost sm')])))], { cls: 'wide' });
}
/** A slot that holds something we cannot open. It never offers a new game, so nothing gets written over it. */
function brokenCard(k: string, r: Extract<SlotLoad, { kind: 'broken' | 'unreadable' }>, c: () => void): Kid[] {
  const head = [h('div', { class: 'ski' }, '⚠️'), h('b', {}, `Ô ${k}`)];
  if (r.kind === 'unreadable') return [...head, h('small', {}, 'Chưa đọc được ô này. Dữ liệu vẫn được giữ nguyên.'), btn('Thử lại', () => { c(); void slots(); })];
  const demo = r.why === 'demo';
  return [demo ? h('div', { class: 'ski' }, '📜') : head[0], h('b', {}, demo ? 'Hành trình của bản demo' : `Ô ${k}`), h('small', {}, demo ? 'Luật chơi đã đổi nên không chơi tiếp được. Save cũ vẫn được giữ nguyên.' : r.why === 'newer' ? 'Save từ bản game mới hơn. Hãy tải lại trang để cập nhật game.' : 'Save bị hỏng, không mở được. Dữ liệu vẫn được giữ nguyên.'),
    btn('Tải file gốc', () => download(r.files, `long-mach-ky-${k}-goc.json`)),
    btn('Xóa', () => void confirmBox('Xóa save', `Xóa hẳn save ở ô ${k}? Hãy tải file gốc trước nếu còn muốn cứu. Không lấy lại được.`, 'Xóa', 'danger').then(async (y) => { if (y) { await remove(k); c(); void slots(); } }), 'ghost sm')];
}
/** Downloads saved records as they are; a single one keeps the normal save format, so it can be imported again. */
function download(files: unknown[], name: string): void { const u = URL.createObjectURL(new Blob([JSON.stringify(files.length === 1 ? files[0] : files)], { type: 'application/json' })); h('a', { href: u, download: name }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
function start(slot: string, s: G.GameState): void { app.slot = slot; app.s = s; if (!s.flags.prologue) void prologue(); else { showWorld(); void playDue(); } }
async function create(slot: string): Promise<void> {
  let g = HEIR.genders[0]; const name = h('input', { type: 'text', maxlength: '14', value: G.HEIR_NAME, 'aria-label': 'Tên Hoàng tử', autocomplete: 'off' });
  const ok = await dialog<boolean>('Người con út', (c) => { const pick = h('div', { class: 'cards2' }, HEIR.genders.map((x) => h('button', { class: `card choice ${x === g ? 'on' : ''}`, click: (e: MouseEvent) => { g = x; pick.querySelectorAll('.card').forEach((q) => q.classList.toggle('on', q === e.currentTarget)); } }, pic(`heir/${x}/icon`, 'ava'), h('b', {}, x === 'male' ? 'Hoàng tử' : 'Công chúa')))); return [HEIR.genders.length > 1 && pick, h('label', { class: 'field' }, 'Tên', name), h('div', { class: 'row end' }, btn('Bắt đầu', () => c(true), 'big'))]; });
  if (!ok) return; app.slot = slot; app.s = G.newGame((Math.random() * 2 ** 31) | 0, name.value.trim().slice(0, 14) || G.HEIR_NAME, g); await flush(); await prologue();
}
async function prologue(): Promise<void> { mount('dark', null); for (const id of OPENING) await playStory(id); await fight(G.PROLOGUE, { tutorial: true }); await playDue(); touch(); showWorld(); }

function importFile(slot: string): Promise<boolean> { return new Promise((done) => { const i = h('input', { type: 'file', accept: '.json,application/json' }); i.addEventListener('change', async () => { try { const s = importText(await i.files![0].text()); const old = [app.slot, app.s] as const; app.slot = slot; app.s = s; const r = await flush(); [app.slot, app.s] = old; if (r === 'ok') toast('Đã nhập save'); done(true); } catch (e) { toast((e as Error).message); done(false); } }); i.addEventListener('cancel', () => done(false)); i.click(); }); }
export async function showSettings(): Promise<void> {
  const range = (n: string, k: 'music' | 'sfx'): HTMLElement => h('label', { class: 'field' }, n, h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(settings[k]), on: { input: (e: Event) => { settings[k] = Number((e.target as HTMLInputElement).value); applySettings(); }, change: () => audio.fx('tap') } }));
  const check = (n: string, k: 'reduced' | 'numbers' | 'big'): HTMLElement => h('label', { class: 'field' }, n, h('input', { type: 'checkbox', checked: settings[k], on: { change: (e: Event) => { settings[k] = (e.target as HTMLInputElement).checked; applySettings(); } } }));
  await dialog('Cài đặt', (c) => [range('Nhạc', 'music'), range('Âm thanh', 'sfx'), h('label', { class: 'field' }, 'Cảnh ra chiêu', h('select', { on: { change: (e: Event) => { settings.cutin = (e.target as HTMLSelectElement).value as Settings['cutin']; applySettings(); } } }, ([['full', 'Đầy đủ'], ['short', 'Ngắn'], ['off', 'Tắt']] as const).map(([v, t]) => h('option', { value: v, selected: settings.cutin === v }, t)))), check('Hiện số sát thương', 'numbers'), check('Giảm chuyển động', 'reduced'), check('Chữ lớn hơn', 'big'),
    h('div', { class: 'row' }, btn('Toàn màn hình', () => { if (document.fullscreenElement) void document.exitFullscreen(); else if (document.documentElement.requestFullscreen) void document.documentElement.requestFullscreen().catch(() => toast('Trình duyệt không cho phép')); else toast('Trên iPhone: bấm Chia sẻ rồi chọn Thêm vào MH chính'); }, 'ghost'), btn('Xuất file save', () => download([JSON.parse(exportText(app.s))], `long-mach-ky-${app.slot}.json`), 'ghost'), btn('Về màn hình đầu', () => { c(); void flush().then(showTitle); }, 'ghost')), h('p', { class: 'muted' }, 'Game tự lưu sau mỗi việc bạn làm.')]);
}
