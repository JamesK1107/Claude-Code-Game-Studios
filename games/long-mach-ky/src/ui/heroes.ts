import * as G from '../core/game';
import { CULTIVATION, ECO, REALMS } from '../core/config';
import { FLOORS, realmOf, stepName, stepShort } from '../core/realm';
import { HEROES, SEALS, enemyDef, heroDef, sealSet } from '../core/content';
import { audio } from '../presentation/audio';
import { app, confirmBox, dialog, mount, toast, touch } from './app';
import { btn, costs, gives, h, icon, num, pic, put, type Kid } from './dom';
import { STAT, effectsText, passiveText, skillText, statVal } from './text';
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
  return h('div', { class: 'teampick' }, h('p', { class: 'muted' }, n === 1 ? 'Chọn một tướng đi cùng Long Hoàng.' : `Chọn ${n} tướng đi cùng Long Hoàng.`), grid);
}
export async function prepare(f: G.FightCtx): Promise<boolean> {
  return !!(await dialog<boolean>(f.title, (c) => { const pw = h('b', {}), upd = (): void => { pw.textContent = num(G.teamPower(app.s, f.team)); }; const pick = f.picks ? soloPicker(f, upd) : teamPicker(upd); upd(); const ids = [...new Set(f.waves.flat())];
    return [h('div', { class: 'prep' }, h('div', {}, h('p', {}, `Địch: ${stepName(f.level)}`, f.waves.length > 1 && `, ${f.waves.length} đợt`), h('div', { class: 'foes' }, ids.map((id) => h('span', { class: 'foe' }, pic(`${enemyDef(id).boss ? 'bosses' : 'enemies'}/${id}/idle`, 'crop'), enemyDef(id).name)))), h('p', {}, 'Lực chiến đội: ', pw)), f.hint && h('p', { class: 'note' }, f.hint), pick, h('div', { class: 'row end sticky' }, btn('Để sau', () => c(false), 'ghost'), btn('Vào trận', () => c(true), 'big'))]; }, { cls: 'wide' }));
}

// ---------- list and detail ----------
export function showHeroes(): void {
  let rar = 'all'; const grid = h('div', { class: 'grid' }), draw = (): void => { grid.replaceChildren(...owned().filter((id) => rar === 'all' || G.rarityOf(app.s, id) === rar).map((id) => heroCard(id, { click: () => showHero(id), badge: app.s.team.includes(id) ? '⚔️' : null }))); };
  const bar = h('div', { class: 'chips' }, ['all', 'SSR', 'SR', 'R', 'N'].map((r) => h('button', { class: `chip ${r === rar ? 'on' : ''}`, click: (e: MouseEvent) => { rar = r; bar.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === e.currentTarget)); draw(); } }, r === 'all' ? 'Tất cả' : r)), h('button', { class: 'chip', click: () => void dialog('Đội hình', () => teamPicker(() => undefined), { cls: 'wide' }).then(draw) }, 'Đổi đội hình'), h('button', { class: 'chip', click: () => showSeals() }, 'Túi Linh Ấn'));
  draw(); mount('page', null, header('Tướng'), h('div', { class: 'scroll' }, bar, grid));
}
/** The three awakening tiers: what each gives, its price, and the button for the next one. */
function awakenPanel(id: string, up: () => void): Kid {
  const s = app.s, d = heroDef(id), a = d.awaken, x = s.heroes[id], pct = (t: number): string => `+${Math.round(ECO.awaken.bonus[t] * 100)}% máu, công, giáp`, lv = (t: number): string => `Chiêu cấp ${ECO.awaken.skillLv[t]}.`;
  const own = a.stats ? ` Thêm ${Object.entries(a.stats).map(([k, v]) => `+${k === 'spd' ? v : `${Math.round(v * 100)}%`} ${STAT[k as keyof typeof STAT]}`).join(', ')}.` : '';
  const twist = [...(a.passive ?? []).map(passiveText), ...Object.entries(a.skill ?? {}).filter(([k]) => x.awaken < 3 || k !== a.ultimate?.id).map(([k, e]) => `Chiêu ${k} thêm: ${effectsText(e)}`)].join(' ');
  const text: Kid[] = [`${pct(1)}. ${lv(1)}${own}`, `${pct(2)}. ${lv(2)} ${twist}`, [`${pct(3)}. ${lv(3)} Tên mới: ${a.name}.${a.rarity ? ` Độ hiếm thành ${a.rarity}.` : ''} `, a.ultimate && [h('b', {}, `${a.ultimate.name}: `), skillText(a.ultimate)]]];
  return text.map((t, i) => { const n = i + 1, c = G.awakenCost(n), have = s.shards[id] ?? 0; return h('div', { class: `box tier ${x.awaken >= n ? 'got' : ''}` }, h('b', {}, `Bậc ${n}`), x.awaken >= n && h('span', { class: 'ok' }, ' Đã đạt'), h('p', {}, t), x.awaken < n && h('div', { class: 'row' }, costs(c.mats, s.bag), c.relics > 0 && h('div', { class: 'gives' }, h('span', { class: `give ${have < c.relics ? 'neg' : ''}` }, '🧩', `${have}/${c.relics}`, h('small', {}, `Di vật ${d.name}`))), x.awaken === i && btn('Thức tỉnh', up))); });
}
export function showHero(id: string, tab = 0): void {
  const s = app.s, d = heroDef(id), x = s.heroes[id], list = owned(), rar = G.rarityOf(s, id), kit = G.heroSetup(s, id).skills, skLv = ECO.awaken.skillLv[x.awaken], st = G.heroStats(s, x), cap = G.stepCap(s), need = G.xpNeed(id, x.step), go = (n: number): void => showHero(list[(list.indexOf(id) + n + list.length) % list.length], tab);
  const act = (e: string | null, ok = 'level'): void => { if (e) { toast(e); return; } audio.fx(ok as 'level'); touch(); showHero(id, tab); };
  const upMany = (): void => { let n = 0, e: string | null = null; while (n < 5 && !(e = G.levelUp(s, id))) n++; if (n) { audio.fx('level'); touch(); showHero(id, tab); } else toast(e ?? ''); };
  const rows: [string, string][] = [['Máu', num(st.hp)], ['Công', num(st.atk)], ['Giáp', num(st.def)], ['Tốc', String(st.spd)], ['Tỉ lệ bạo', statVal('crit', st.crit)], ['Sát thương bạo', statVal('critDmg', st.critDmg)], ['Chính xác', statVal('hit', st.hit)], ['Kháng', statVal('res', st.res)]];
  const panels: { name: string; body: () => Kid }[] = [
    { name: 'Chỉ số', body: () => [h('div', { class: 'stats' }, rows.map(([a, b]) => h('div', {}, h('span', {}, a), h('b', {}, b)))), h('div', { class: 'box' }, h('b', {}, `Tu vi: ${stepName(x.step)}`), h('div', { class: 'track' }, h('i', { class: 'hp gold', style: `transform:scaleX(${x.step >= cap ? 1 : x.xp / need})` })), x.step >= cap ? h('p', { class: 'muted' }, `Đã chạm trần. Tướng chỉ được hơn Long Hoàng ${CULTIVATION.lead} cảnh giới: Long Hoàng ở ${REALMS[realmOf(s.heir.step)].name} thì tối đa ${REALMS[realmOf(cap)].name} tầng ${FLOORS}.`) : h('div', { class: 'row' }, costs({ coins: G.levelCost(x.step) }, s.bag), btn('Lên tầng', () => act(G.levelUp(s, id))), btn('+5', upMany, 'ghost')))] },
    { name: 'Chiêu', body: () => [kit.map((k) => h('div', { class: 'box skill' }, icon(skillKey({ ref: id }, k, kit), skillGlyph(k, d.glyph), 'ski'), h('div', {}, h('b', {}, k.name), h('span', { class: 'tag' }, k.effects ? ((k.cost ?? 0) ? `${k.cost} Linh Hỏa` : 'Đòn thường') : 'Nội tại'), h('span', { class: 'tag' }, `Cấp ${skLv}`), h('p', {}, skillText(k))))), h('p', { class: 'muted' }, 'Cấp chiêu tăng theo bậc thức tỉnh.')] },
    { name: 'Linh Ấn', body: () => { const b = G.sealBonus(s, x); return [h('div', { class: 'seal6' }, x.seals.map((u, i) => { const q = s.seals.find((z) => z.uid === u); return h('button', { class: 'slot', click: () => void pickSeal(id, i + 1).then(() => showHero(id, 2)) }, q ? sealChip(q) : h('span', { class: 'none' }, `Ô ${i + 1}`)); })), h('div', { class: 'row' }, btn('Gắn nhanh', () => { const n = G.autoEquip(s, id); touch(); toast(n ? `Đã đổi ${n} ấn` : 'Không có ấn nào tốt hơn'); showHero(id, 2); }), btn('Túi Linh Ấn', () => showSeals(), 'ghost')), b.sets.filter((q) => q.n >= 2).map((q) => { const z = sealSet(q.id); return h('p', { class: 'note' }, h('b', {}, `${z.glyph} ${z.name} (${q.n}) `), z.two_text, q.n >= 4 && `. ${z.four_text}`); })]; } },
    { name: 'Thức tỉnh', body: () => awakenPanel(id, () => act(G.awaken(s, id), 'bloom')) },
    { name: 'Tích truyện', body: () => [h('div', { class: 'box' }, h('span', { class: 'tag' }, d.lore.mark), h('p', {}, d.lore.text), h('small', { class: 'muted' }, `Nguồn gợi ý: ${d.lore.src}`)), d.voice.map((v) => h('p', { class: 'quote' }, `“${v}”`))] }];
  const body = h('div', { class: 'tabbody' }), bar = h('nav', { class: 'tabs', role: 'tablist' }, panels.map((p, i) => h('button', { role: 'tab', class: i === tab ? 'on' : '', 'aria-selected': String(i === tab), click: () => showHero(id, i) }, p.name))); put(body, panels[tab].body());
  mount('page hero', null, header(G.nameOf(s, id), showHeroes), h('div', { class: 'herowrap' }, h('div', { class: `herofig r-${rar}`, style: `--c:${d.color}` }, pic(`heroes/${artId(id)}/card`, 'big'), h('button', { class: 'arrow l', 'aria-label': 'Tướng trước', click: () => go(-1) }, '‹'), h('button', { class: 'arrow r', 'aria-label': 'Tướng sau', click: () => go(1) }, '›'), h('div', { class: 'figcap' }, h('span', { class: 'rar' }, rar), h('small', {}, d.role), h('b', {}, `Lực chiến ${num(G.power(st))}`))), h('div', { class: 'tabwrap' }, bar, body)));
}

// ---------- seals ----------
export function sealChip(x: G.Seal, o: { click?: () => void; owner?: boolean } = {}): HTMLElement { const d = sealSet(x.set), w = o.owner ? G.sealOwner(app.s, x.uid) : undefined; return h(o.click ? 'button' : 'span', { class: 'sealc', style: `--c:${d.color}`, click: o.click }, icon(`icons/seals/${x.set}`, d.glyph, 'ski'), h('span', {}, h('b', {}, `${d.name} +${x.lv}`), h('small', {}, `Ô ${x.slot} · ${STAT[x.main]} ${statVal(x.main, G.sealMain(x))}`), w && h('small', { class: 'own' }, heroDef(w.id).name))); }
function sealInfo(x: G.Seal): Kid { const d = sealSet(x.set); return [sealChip(x), h('div', { class: 'stats' }, x.subs.map((q) => h('div', {}, h('span', {}, STAT[q.s]), h('b', {}, `+${statVal(q.s, q.v)}`)))), h('p', { class: 'note' }, h('b', {}, '2 ấn: '), d.two_text, h('br'), h('b', {}, '4 ấn: '), d.four_text)]; }
async function sealDialog(x: G.Seal, hero?: string): Promise<void> {
  const s = app.s; await dialog('Linh Ấn', (c) => { const box = h('div', {}), draw = (): void => { const max = x.lv >= SEALS.maxLevel, up = (n: number): void => { let e: string | null = null; for (let i = 0; i < n && !e; i++) e = G.upgradeSeal(s, x.uid); if (e) toast(e); else audio.fx('level'); touch(); draw(); }; const own = G.sealOwner(s, x.uid);
    box.replaceChildren(); put(box, sealInfo(x), !max && h('div', { class: 'row' }, costs({ coins: G.sealCost(x) }, s.bag), btn('Cường hóa', () => up(1)), btn('Tới mốc +3', () => up(3 - (x.lv % 3)), 'ghost')), h('div', { class: 'row end' }, h('button', { class: 'btn ghost', click: () => { x.lock = !x.lock; touch(); draw(); } }, x.lock ? '🔒 Đang khóa' : 'Khóa lại'), own && btn('Tháo ra', () => { G.unequip(s, own.id, x.slot); touch(); c(); }, 'ghost'), hero && own?.id !== hero && btn('Gắn', () => { G.equip(s, hero, x.uid); touch(); audio.fx('shield'); c(); }))); }; draw(); return box; });
}
async function pickSeal(hero: string, slot: number): Promise<void> { await dialog(`Chọn ấn cho ô ${slot}`, (c) => { const l = app.s.seals.filter((x) => x.slot === slot).sort((a, b) => b.lv - a.lv); return l.length ? h('div', { class: 'sealgrid' }, l.map((x) => sealChip(x, { owner: true, click: () => void sealDialog(x, hero).then(() => c()) }))) : h('p', { class: 'muted' }, 'Chưa có ấn cho ô này. Đánh hang, hoặc vào Động Khắc Ấn ở mục Thí Luyện.'); }, { cls: 'wide' }); }
export function showSeals(): void {
  const s = app.s; let slot = 0; const grid = h('div', { class: 'sealgrid' }), draw = (): void => { const l = s.seals.filter((x) => !slot || x.slot === slot).sort((a, b) => b.lv - a.lv || a.set.localeCompare(b.set)); grid.replaceChildren(...(l.length ? l.map((x) => sealChip(x, { owner: true, click: () => void sealDialog(x).then(draw) })) : [h('p', { class: 'muted' }, 'Chưa có Linh Ấn nào.')])); };
  const chips = h('div', { class: 'chips' }, [0, 1, 2, 3, 4, 5, 6].map((n) => h('button', { class: `chip ${n === 0 ? 'on' : ''}`, click: (e: MouseEvent) => { slot = n; chips.querySelectorAll('.chip').forEach((q) => q.classList.toggle('on', q === e.currentTarget)); draw(); } }, n ? `Ô ${n}` : 'Tất cả')), btn('Phân giải ấn +0', () => { const l = s.seals.filter((x) => x.lv === 0 && !x.lock && !G.sealOwner(s, x.uid)); if (!l.length) { toast('Không có ấn +0 nào đang rảnh'); return; } void confirmBox('Phân giải Linh Ấn', `Phân giải ${l.length} ấn +0 không ai đeo và không khóa để lấy Đồng Tiền?`, 'Phân giải').then((y) => { if (y) { const n = G.salvage(s, l.map((x) => x.uid)); toast(gives({ coins: n })); touch(); showSeals(); } }); }, 'ghost sm'));
  draw(); mount('page', null, header('Túi Linh Ấn', showHeroes), h('div', { class: 'scroll' }, chips, grid));
}
export function showCodex(): void {
  const s = app.s, have = Object.keys(s.heroes).length;
  mount('page', null, header('Danh Lục'), h('div', { class: 'scroll' }, h('p', { class: 'muted' }, `Đã nhớ ${have}/${HEROES.length} cái tên.`), h('div', { class: 'grid' }, [...HEROES].sort((a, b) => RANK[b.rarity] - RANK[a.rarity]).map((d) => heroCard(d.id, { locked: !s.heroes[d.id], badge: s.shards[d.id] ? `🧩${s.shards[d.id]}` : null, click: () => { if (s.heroes[d.id]) { showHero(d.id, 4); return; } void dialog(d.name, (c) => [h('span', { class: 'tag' }, d.rarity), h('span', { class: 'tag' }, d.role), h('p', {}, d.lore.text), h('p', { class: 'muted' }, `Di vật: ${s.shards[d.id] ?? 0}/${ECO.summon.shardsToOwn}`), (s.shards[d.id] ?? 0) >= ECO.summon.shardsToOwn && btn('Ghép tướng', () => { G.redeemShards(s, d.id); audio.fx('ssr'); touch(); c(); showCodex(); })]); } })))));
}
