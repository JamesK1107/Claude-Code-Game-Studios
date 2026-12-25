import * as G from '../core/game';
import { CULTIVATION, ECO, REALMS } from '../core/config';
import { FLOORS, realmOf, stepName, stepShort } from '../core/realm';
import { HEROES, enemyDef, heroDef } from '../core/content';
import { audio } from '../presentation/audio';
import { app, dialog, mount, toast, touch } from './app';
import { lacks, xpFrom, type Lack } from '../core/guide';
import { btn, costs, h, icon, matName, num, pic, put, type Kid } from './dom';
import { STAT, effectsText, passiveText, skillText, statVal, weaponText } from './text';
import { skillGlyph, skillKey } from './battle';
import { header } from './world';
import { art } from '../presentation/art';

const RANK = { SSR: 4, SR: 3, R: 2, N: 1 };
export const artId = (id: string): string => G.lookOf(app.s, id);
export function heroCard(id: string, o: { click?: () => void; on?: boolean; locked?: boolean; badge?: Kid } = {}): HTMLElement {
  const x = app.s.heroes[id], rar = G.rarityOf(app.s, id), name = G.nameOf(app.s, id), fr = `ui/frame_${rar.toLowerCase()}`;
  return h('button', { class: `hcard r-${rar} ${o.on ? 'on' : ''} ${o.locked ? 'locked' : ''}`, click: o.click, 'aria-label': `${name}, ${rar}${x ? `, ${stepName(x.step)}` : ''}` }, pic(`heroes/${artId(id)}/card`, 'por'), art.has(fr) && h('img', { class: 'frame', src: art.url(fr), alt: '' }), h('span', { class: 'rar' }, rar), x && h('span', { class: 'lv' }, stepShort(x.step)), o.badge && h('span', { class: 'badge' }, o.badge), h('span', { class: 'nm' }, name));
}
const owned = (): string[] => Object.keys(app.s.heroes).sort((a, b) => RANK[G.rarityOf(app.s, b)] - RANK[G.rarityOf(app.s, a)] || app.s.heroes[b].step - app.s.heroes[a].step);

// ---------- team ----------
export function teamPicker(changed: () => void): HTMLElement {
  const s = app.s, box = h('div', { class: 'teampick' });
  const draw = (): void => { box.replaceChildren(h('div', { class: 'slots' }, ...Array.from({ length: 5 }, (_, i) => { const id = s.team[i]; return id ? heroCard(id, { click: () => { if (s.team.length > 1) { s.team.splice(i, 1); draw(); changed(); touch(); } else toast('Đội cần ít nhất một tướng'); } }) : h('div', { class: 'hcard empty' }, '+'); })), h('p', { class: 'muted' }, 'Chạm tướng bên dưới để thêm, chạm ô trong đội để bỏ ra. Hai ô đầu đứng hàng trước.'), h('div', { class: 'grid small' }, owned().filter((id) => !s.team.includes(id)).map((id) => heroCard(id, { click: () => { if (s.team.length < 5) { s.team.push(id); draw(); changed(); touch(); } else toast('Đội đã đủ năm người'); } })))); };
  draw(); return box;
}
/** Picks the few heroes a special fight allows. The normal team stays as it is. */
function soloPicker(f: G.FightCtx, changed: () => void): HTMLElement {
  const n = f.picks!, grid = h('div', { class: 'grid small' }); f.team = [app.s.team[0]];
  const draw = (): void => { grid.replaceChildren(...owned().map((id) => heroCard(id, { on: f.team!.includes(id), badge: f.team!.includes(id) ? '⚔️' : null, click: () => { f.team = [...f.team!.filter((x) => x !== id), id].slice(-n); draw(); changed(); } }))); }; draw();
  return h('div', { class: 'teampick' }, h('p', { class: 'muted' }, n === 1 ? `Chọn một tướng đi cùng ${G.heirTitle(app.s)}.` : `Chọn ${n} tướng đi cùng ${G.heirTitle(app.s)}.`), grid);
}
export async function prepare(f: G.FightCtx): Promise<boolean> {
  return !!(await dialog<boolean>(f.title, (c) => { const pw = h('b', {}), warn = h('p', { class: 'note danger', hidden: true }), upd = (): void => { pw.textContent = num(G.teamPower(app.s, f.team)); const d = G.dangerous(app.s, f); warn.hidden = !d; if (d) warn.textContent = `⚠️ Địch mạnh hơn trung bình đội ${Math.floor(f.level - G.teamStep(app.s, f.team))} tầng. Vẫn vào được, thắng thì thưởng nhân ${ECO.battle.danger.reward}.`; }; const pick = f.picks ? soloPicker(f, upd) : teamPicker(upd); upd(); const ids = [...new Set(f.waves.flat())];
    return [h('div', { class: 'prep' }, h('div', {}, h('p', {}, `Địch: ${stepName(f.level)}`, f.waves.length > 1 && `, ${f.waves.length} đợt`), h('div', { class: 'foes' }, ids.map((id) => h('span', { class: 'foe' }, pic(`${enemyDef(id).boss ? 'bosses' : 'enemies'}/${id}/idle`, 'crop'), enemyDef(id).name)))), h('p', {}, 'Lực chiến đội: ', pw)), warn, f.hint && h('p', { class: 'note' }, f.hint), pick, h('div', { class: 'row end sticky' }, btn('Để sau', () => c(false), 'ghost'), btn('Vào trận', () => c(true), 'big'))]; }, { cls: 'wide' }));
}

// ---------- list and detail ----------
export function showHeroes(): void {
  let rar = 'all'; const grid = h('div', { class: 'grid' }), draw = (): void => { grid.replaceChildren(...owned().filter((id) => rar === 'all' || G.rarityOf(app.s, id) === rar).map((id) => heroCard(id, { click: () => showHero(id), badge: app.s.team.includes(id) ? '⚔️' : null }))); };
  const bar = h('div', { class: 'chips' }, ['all', 'SSR', 'SR', 'R', 'N'].map((r) => h('button', { class: `chip ${r === rar ? 'on' : ''}`, click: (e: MouseEvent) => { rar = r; bar.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === e.currentTarget)); draw(); } }, r === 'all' ? 'Tất cả' : r)), h('button', { class: 'chip', click: () => void dialog('Đội hình', () => teamPicker(() => undefined), { cls: 'wide' }).then(draw) }, 'Đổi đội hình'));
  draw(); mount('page', null, header('Tướng'), h('div', { class: 'scroll' }, bar, grid));
}
/** The same four answers for every upgrade: where it stands, what comes next, what is missing and where to find it. */
function ladder(o: { now: string; next: Kid; lack: Lack[]; note?: string }): Kid {
  const row = (t: string, k: Kid, cls = ''): Kid => h('div', { class: `rung ${cls}` }, h('small', {}, t), h('span', {}, k));
  return h('div', { class: 'box ladder' }, row('Đang ở', o.now), row('Lên nữa', o.next), o.note ? row('Còn thiếu', o.note, 'bad') : o.lack.length ? o.lack.map((l) => [row('Còn thiếu', `${num(l.n)} ${l.id === 'xp' ? 'kinh nghiệm' : matName(l.id)}`, 'bad'), row('Kiếm ở', l.from)]) : row('Còn thiếu', 'Không thiếu gì, nâng được ngay.', 'ok'));
}
/** The three awakening tiers: what each gives, its price, and the button for the next one. */
function awakenPanel(id: string, up: () => void): Kid {
  const s = app.s, d = heroDef(id), a = d.awaken, x = s.heroes[id], pct = (t: number): string => `+${Math.round(ECO.awaken.bonus[t] * 100)}% máu, công, giáp`, lv = (t: number): string => `Chiêu cấp ${ECO.awaken.skillLv[t]}.`;
  const own = a.stats ? ` Thêm ${Object.entries(a.stats).map(([k, v]) => `+${k === 'spd' ? v : `${Math.round(v * 100)}%`} ${STAT[k as keyof typeof STAT]}`).join(', ')}.` : '';
  const twist = [...(a.passive ?? []).map(passiveText), ...Object.entries(a.skill ?? {}).filter(([k]) => x.awaken < 3 || k !== a.ultimate?.id).map(([k, e]) => `Chiêu ${k} thêm: ${effectsText(e)}`)].join(' ');
  const text: Kid[] = [`${pct(1)}. ${lv(1)}${own}`, `${pct(2)}. ${lv(2)} ${twist}`, [`${pct(3)}. ${lv(3)} Tên mới: ${a.name}.${a.rarity ? ` Độ hiếm thành ${a.rarity}.` : ''} `, a.ultimate && [h('b', {}, `${a.ultimate.name}: `), skillText(a.ultimate)]]];
  const nx = x.awaken + 1, price = nx <= 3 ? G.awakenCost(nx) : null;
  return [ladder({ now: x.awaken ? `Bậc ${x.awaken} trên 3` : 'Chưa thức tỉnh', next: price ? text[x.awaken] : 'Đã ở bậc cao nhất.', lack: price ? lacks(s, price.mats, price.relics, id) : [], note: price ? undefined : 'Không còn gì để nâng.' }), ...text.map((t, i) => { const n = i + 1, c = G.awakenCost(n), have = s.shards[id] ?? 0; return h('div', { class: `box tier ${x.awaken >= n ? 'got' : ''}` }, h('b', {}, `Bậc ${n}`), x.awaken >= n && h('span', { class: 'ok' }, ' Đã đạt'), h('p', {}, t), x.awaken < n && h('div', { class: 'row' }, costs(c.mats, s.bag), c.relics > 0 && h('div', { class: 'gives' }, h('span', { class: `give ${have < c.relics ? 'neg' : ''}` }, '🧩', `${have}/${c.relics}`, h('small', {}, `Di vật ${d.name}`))), x.awaken === i && btn('Thức tỉnh', up))); })];
}
export function showHero(id: string, tab = 0): void {
  const s = app.s, d = heroDef(id), x = s.heroes[id], list = owned(), rar = G.rarityOf(s, id), kit = G.heroSetup(s, id).skills, skLv = ECO.awaken.skillLv[x.awaken], st = G.heroStats(s, x), cap = G.stepCap(s), need = G.xpNeed(id, x.step), go = (n: number): void => showHero(list[(list.indexOf(id) + n + list.length) % list.length], tab);
  const act = (e: string | null, ok = 'level'): void => { if (e) { toast(e); return; } audio.fx(ok as 'level'); touch(); showHero(id, tab); };
  const upMany = (): void => { let n = 0, e: string | null = null; while (n < 5 && !(e = G.levelUp(s, id))) n++; if (n) { audio.fx('level'); touch(); showHero(id, tab); } else toast(e ?? ''); };
  const rows: [string, string][] = [['Máu', num(st.hp)], ['Công', num(st.atk)], ['Giáp', num(st.def)], ['Tốc', String(st.spd)], ['Tỉ lệ bạo', statVal('crit', st.crit)], ['Sát thương bạo', statVal('critDmg', st.critDmg)], ['Chính xác', statVal('hit', st.hit)], ['Kháng', statVal('res', st.res)]];
  const grow = Math.round((G.growth(x.step + 1) / G.growth(x.step) - 1) * 100);
  const cultivation = (): Kid => [ladder({ now: `${stepName(x.step)}${x.step < cap ? `, ${num(x.xp)}/${num(need)} kinh nghiệm` : ''}`, next: x.step >= cap && !G.nextTrial(s) ? 'Đã tới trần của chương này.' : `${stepName(x.step + 1)}: thêm khoảng ${grow}% máu, công, giáp.`, lack: x.step >= cap ? [] : [{ id: 'xp', n: need - x.xp, from: xpFrom }, ...lacks(s, { coins: G.levelCost(x.step) })], note: x.step >= cap ? (G.nextTrial(s) ? `Đã chạm trần, cần ${G.heirTitle(s)} đột phá.` : 'Không còn gì để nâng.') : undefined }), h('div', { class: 'box' }, h('b', {}, 'Tu vi'), h('div', { class: 'track' }, h('i', { class: 'hp gold', style: `transform:scaleX(${x.step >= cap ? 1 : x.xp / need})` })), x.step >= cap ? h('p', { class: 'muted' }, `Đã chạm trần. Tướng chỉ được hơn ${G.heirTitle(s)} ${CULTIVATION.lead} cảnh giới: ${G.heirTitle(s)} ở ${REALMS[realmOf(s.heir.step)].name} thì tối đa ${REALMS[realmOf(cap)].name} tầng ${FLOORS}.`) : h('div', { class: 'row' }, costs({ coins: G.levelCost(x.step) }, s.bag), btn('Lên tầng', () => act(G.levelUp(s, id))), btn('+5', upMany, 'ghost')))];
  const panels: { name: string; body: () => Kid }[] = [
    { name: 'Tu vi', body: () => [cultivation(), h('div', { class: 'stats' }, rows.map(([a, b]) => h('div', {}, h('span', {}, a), h('b', {}, b))))] },
    { name: 'Thức tỉnh', body: () => awakenPanel(id, () => act(G.awaken(s, id), 'bloom')) },
    { name: 'Vũ khí', body: () => weaponPanel(id, () => showHero(id, 2)) },
    { name: 'Chiêu', body: () => [kit.map((k) => h('div', { class: 'box skill' }, icon(skillKey({ ref: id }, k, kit), skillGlyph(k, d.glyph), 'ski'), h('div', {}, h('b', {}, k.name), h('span', { class: 'tag' }, k.effects ? ((k.cost ?? 0) ? `${k.cost} Linh Hỏa` : 'Đòn thường') : 'Nội tại'), h('span', { class: 'tag' }, `Cấp ${skLv}`), h('p', {}, skillText(k))))), h('p', { class: 'muted' }, 'Cấp chiêu tăng theo bậc thức tỉnh.')] },
    { name: 'Tích truyện', body: () => [h('div', { class: 'box' }, h('span', { class: 'tag' }, d.lore.mark), h('p', {}, d.lore.text), h('small', { class: 'muted' }, `Nguồn gợi ý: ${d.lore.src}`)), d.voice.map((v) => h('p', { class: 'quote' }, `“${v}”`))] }];
  const body = h('div', { class: 'tabbody' }), bar = h('nav', { class: 'tabs', role: 'tablist' }, panels.map((p, i) => h('button', { role: 'tab', class: i === tab ? 'on' : '', 'aria-selected': String(i === tab), click: () => showHero(id, i) }, p.name))); put(body, panels[tab].body());
  mount('page hero', null, header(G.nameOf(s, id), showHeroes), h('div', { class: 'herowrap' }, h('div', { class: `herofig r-${rar}`, style: `--c:${d.color}` }, pic(`heroes/${artId(id)}/card`, 'big'), h('button', { class: 'arrow l', 'aria-label': 'Tướng trước', click: () => go(-1) }, '‹'), h('button', { class: 'arrow r', 'aria-label': 'Tướng sau', click: () => go(1) }, '›'), h('div', { class: 'figcap' }, h('span', { class: 'rar' }, rar), h('small', {}, d.role), h('b', {}, `Lực chiến ${num(G.power(st))}`))), h('div', { class: 'tabwrap' }, bar, body)));
}

// ---------- weapon ----------
/** The weapon of a hero, or of the player for `heir`: level, bonus, effect and the upgrade button. `done` redraws the screen. */
export function weaponPanel(id: string, done: () => void): Kid {
  const s = app.s, lv = G.weaponLevel(s, id), max = lv >= G.WEAPON_MAX, open = ECO.weapon.open, pct = Math.round(lv * ECO.weapon.perLevel * 100);
  const up = (): void => { const e = G.upgradeWeapon(s, id); if (e) { toast(e); return; } audio.fx('level'); touch(); done(); };
  const line = (n: number): Kid => h('p', { class: lv >= n ? 'ok' : 'muted' }, h('b', {}, `+${n}: `), weaponText(G.weaponEffect(id, n)));
  const next = lv + 1 === open || lv + 1 === G.WEAPON_MAX ? ` Mở: ${weaponText(G.weaponEffect(id, lv + 1))}` : '';
  return [ladder({ now: `+${lv}`, next: max ? 'Đã ở cấp cao nhất.' : `+${lv + 1}: ${Math.round((lv + 1) * ECO.weapon.perLevel * 100)}% máu, công, giáp.${next}`, lack: max ? [] : lacks(s, ECO.weapon.cost[lv]), note: max ? 'Không còn gì để nâng.' : undefined }), h('div', { class: 'box weapon' }, icon(G.weaponIcon(s, id), '🗡️', 'ski'), h('div', {}, h('b', {}, `${G.weaponName(s, id)} +${lv}`), h('p', {}, `+${pct}% máu, công, giáp.`), line(open), line(G.WEAPON_MAX), max ? h('p', { class: 'ok' }, 'Đã ở cấp cao nhất.') : h('div', { class: 'row' }, costs(ECO.weapon.cost[lv], s.bag), btn('Nâng cấp', up))))];
}
export function showCodex(): void {
  const s = app.s, have = Object.keys(s.heroes).length;
  mount('page', null, header('Danh Lục'), h('div', { class: 'scroll' }, h('p', { class: 'muted' }, `Đã nhớ ${have}/${HEROES.length} cái tên.`), h('div', { class: 'grid' }, [...HEROES].sort((a, b) => RANK[b.rarity] - RANK[a.rarity]).map((d) => heroCard(d.id, { locked: !s.heroes[d.id], badge: s.shards[d.id] ? `🧩${s.shards[d.id]}` : null, click: () => { if (s.heroes[d.id]) { showHero(d.id, 4); return; } void dialog(d.name, () => [h('span', { class: 'tag' }, d.rarity), h('span', { class: 'tag' }, d.role), h('p', {}, d.lore.text)]); } })))));
}
