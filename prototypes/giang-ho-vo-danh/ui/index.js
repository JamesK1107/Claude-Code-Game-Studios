// PROTOTYPE - NOT FOR PRODUCTION
// Các bảng DOM hồi 1 theo docs/HOI-1.md. Chỉ đọc rpg.state và gọi hàm của rpg, không tự đổi luật.
import { BALANCE as B } from '../data/balance.js';
import { ELEMENTS, SKILLS, WEAPONS, QUALITY, GEAR, ARTS, RES, HELLO, ICONS, iconSrc, LOOKS, AURA } from '../data/items.js';

const BASE = new URL('../', import.meta.url).href;
const TABS = { 'nhan-vat': 'Nhân vật', 'vo-hoc': 'Võ học', 'kinh-mach': 'Kinh Mạch', 'nhiem-vu': 'Nhiệm vụ' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const lower = (s) => s[0].toLowerCase() + s.slice(1);
const pct = (x) => `${Math.round(x * 1000) / 10}%`.replace('.', ',');
const icon = (id, cls = '') => (ICONS.includes(id) ? `<img class="ic ${cls}" src="${BASE}${iconSrc(id)}" alt="">` : '');
const el = (e) => (e ? `<span class="el" style="--c:${ELEMENTS[e].color}">${icon(e)}${ELEMENTS[e].name}</span>` : '');
const cost = (c, have) => Object.entries(c).map(([r, n]) => `<span class="cost ${(have[r] ?? 0) < n ? 'low' : ''}">${icon(r)}${n} ${RES[r].toLowerCase()}</span>`).join('');
const btn = (act, text, o = {}) => `<button data-act="${act}" ${o.off ? 'disabled' : ''} class="${o.cls ?? ''}">${text}</button>`;
const gearName = (g) => `${GEAR[g.type].names[g.quality]}${g.plus ? ` +${g.plus}` : ''}`;
const idOf = (g) => `${g.type}-${g.quality}`;
const gearIcon = (g, cls = 'big') => icon(idOf(g), cls);
/** Món càng mạnh viền càng sáng: phẩm chất, rồi tới bậc rèn. */
const power = (g) => (g ? `q${g.quality} ${g.plus >= B.gear.maxPlus.value ? 'full' : g.plus >= 3 ? 'keen' : ''}` : '');
const TRAITS = { crit: ['chí mạng', 1], dash: ['chờ lướt', -1], energy: ['nạp Thế', 1], defense: ['sát thương phải nhận', -1], regen: ['Mệnh khi hạ địch', 1] };
const traits = (g) => Object.entries(B.model[idOf(g)] ?? {}).map(([k, v]) => `${TRAITS[k][1] > 0 ? '+' : '−'}${pct(v.value)} ${TRAITS[k][0]}`).join(', ');
/** Hai tuyệt kỹ của vũ khí. */
const artsHtml = (g) => { const a = ARTS[idOf(g)]; return a ? `<small class="art"><b>Đòn 3, ${a.third[0]}:</b> ${a.third[1]}</small><small class="art"><b>Giữ chuột, ${a.hold[0]}:</b> ${a.hold[1]}</small>` : ''; };
const gearNote = (g) => [...g.runes.map((r) => `Minh văn ${ELEMENTS[r].name}: ${lower(ELEMENTS[r].rune)}`), traits(g) && `Riêng: ${traits(g)}`].filter(Boolean).join('. ');
const gearHtml = (g) => `<span class="cell show ${power(g)}" ${g.element ? `style="--c:${ELEMENTS[g.element].color}"` : ''}>${gearIcon(g)}</span><div class="grow"><b class="q${g.quality}">${gearName(g)}</b><small>${WEAPONS[g.type]}, ${QUALITY[g.quality]} ${el(g.element)}</small><small class="lore">${GEAR[g.type].text[g.quality]}</small>${artsHtml(g)}${gearNote(g) ? `<small>${gearNote(g)}</small>` : ''}</div>`;

/** Hình đứng đã đổi màu theo đồ, giữ theo từng bộ để khỏi tô lại. */
const dyed = {};
const dressed = (el, url, cols) => { el.style.backgroundImage = `url('${url}')`; el.style.backgroundSize = `${cols * 100}% 100%`; el.style.setProperty('--y', '0%'); };
const linear = Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const toByte = (v) => 255 * (v <= 0.0031308 ? Math.max(0, v) * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
const rgb = (hex) => [1, 3, 5].map((i) => linear[parseInt(hex.slice(i, i + 2), 16)]);
/** Tô một hàng khung hình đúng công thức của view/figures.js, để người trong bảng giống người ngoài sân. */
async function dye(c, row, wear) {
  const load = async (src) => { const i = new Image(); i.src = new URL(src, BASE).href; await i.decode(); return i; };
  const [pic, mask] = await Promise.all([load(c.src), load(c.mask)]);
  const w = pic.width, h = Math.round(pic.height / c.rows), can = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = can.getContext('2d', { willReadFrequently: true });
  const read = (i) => { g.clearRect(0, 0, w, h); g.drawImage(i, 0, (row * i.height) / c.rows, i.width, i.height / c.rows, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
  const m = read(mask).data, out = read(pic), d = out.data;
  const parts = [[wear.cloth, 4.6], [wear.scarf, 2.1], [wear.arm, 1.9]].map(([hex, k]) => [hex && rgb(hex), k]);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3] || m[i] + m[i + 1] + m[i + 2] < 6) continue;
    const v = [linear[d[i]], linear[d[i + 1]], linear[d[i + 2]]], l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
    parts.forEach(([to, k], n) => { if (!to) return; const a = m[i + n] / 255; for (let j = 0; j < 3; j++) v[j] += (to[j] * l * k - v[j]) * a; });
    for (let j = 0; j < 3; j++) d[i + j] = toByte(v[j]);
  }
  g.putImageData(out, 0, 0);
  return can.toDataURL();
}

/** Tạo giao diện. `art`: nội dung assets/art.json (lấy tư thế 'chan-dung'), hoặc hàm (id) => đường dẫn ảnh. */
export function createUi({ rpg, root = document.body, art = null, onClose = () => {} }) {
  const S = rpg.state, { NAMES = {}, SCENES = {}, HIDDEN = [], QUESTS = [] } = rpg.story;
  if (!document.getElementById('rpg-ui-css')) document.head.append(Object.assign(document.createElement('link'), { id: 'rpg-ui-css', rel: 'stylesheet', href: `${BASE}ui/style.css` }));
  const box = document.createElement('div');
  box.id = 'rpg-ui';
  box.innerHTML = '<div class="tracker"></div><div class="toasts" role="status"></div><div class="shade" hidden></div>';
  root.append(box);
  const [track, toasts, shade] = box.children;
  // thiếu hình thì ẩn đi (sự kiện error không nổi bọt nên bắt ở pha capture)
  box.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);

  let view = null; // { kind: 'menu'|'npc'|'talk'|'name', … }
  let note = '', bad = false, chain = Promise.resolve(), waiting = 0;
  const name = (id) => rpg.say(NAMES[id] ?? id);
  const worn = (g) => rpg.isWorn(g.uid);
  /** `mood`: 'buon' | 'gian'. Chưa có hình nét mặt ấy thì phóng to mặt ở hình đứng (nghiêm, không cười). */
  const portrait = (id, mood) => {
    const c = art?.characters?.[id], a = typeof art === 'function' ? art(id) : c?.ready && (c.poses?.[`chan-dung-${mood}`] ?? c.poses?.['chan-dung'])?.src;
    const plain = mood && c?.ready && !c.poses?.[`chan-dung-${mood}`] && c.poses?.dung?.src;
    if (plain) return `<div class="face close" style="background-image:url('${new URL(plain, BASE).href}')"></div>`;
    return `<div class="face"><i>${esc(name(id)[0])}</i>${a ? `<img src="${new URL(a, BASE).href}" alt="">` : ''}</div>`;
  };
  const purse = () => `<div class="purse">${Object.keys(RES).map((r) => `<span>${icon(r)}<b>${S.res[r]}</b> ${RES[r]}</span>`).join('')}<span>${icon('binh-thuoc')}<b>${S.potions}</b> Bình thuốc</span></div>`;

  function show(v) { view = v; view.at = performance.now(); note = ''; bad = false; shade.hidden = false; toasts.hidden = true; for (const t of toasts.children) clearTimeout(t.timer); render(); }
  function close() {
    if (!view) return;
    view = null; shade.hidden = true; shade.innerHTML = '';
    tracker(); if (!waiting) onClose();
    setTimeout(showToasts, 150); // hết hẳn cảnh thoại mới hiện các dòng báo đã giữ lại
  }
  const expire = (t) => { clearTimeout(t.timer); t.timer = setTimeout(() => t.remove(), 3200); };
  function showToasts() { if (view || waiting || !toasts.hidden) return; toasts.hidden = false; [...toasts.children].forEach(expire); }
  function render() {
    const scroll = shade.querySelector('.body')?.scrollTop ?? 0;
    shade.className = `shade ${view.kind}`;
    shade.innerHTML = { menu, npc, talk: talkHtml, name: nameHtml }[view.kind]();
    const body = shade.querySelector('.body');
    if (body) body.scrollTop = view.keep ? scroll : 0;
    view.keep = true;
    if (view.kind === 'name') shade.querySelector('input').focus();
  }
  const frame = (head, body) => `<section class="panel" role="dialog"><header>${head}${btn('close', 'Đóng <kbd>Esc</kbd>', { cls: 'x' })}</header>${purse()}<div class="body">${body}</div><footer class="${bad ? 'bad' : ''}">${esc(note)}</footer></section>`;

  // Bốn thẻ của bảng nhân vật
  const menu = () => frame(`<nav>${Object.entries(TABS).map(([id, t]) => btn(`tab:${id}`, t, { cls: id === view.tab ? 'on' : '' })).join('')}</nav>`, { 'nhan-vat': sheet, 'vo-hoc': tabSkill, 'kinh-mach': tabMeridian, 'nhiem-vu': tabQuest }[view.tab]());

  // Thẻ Nhân vật: người thật đang cầm đúng vũ khí, ba ô đồ, chỉ số, chiêu, kinh mạch, và túi đồ có so sánh
  const held = () => S.bag.find((g) => g.uid === S.equip.weapon);
  const inSlot = (type) => (type === 'giap' ? S.bag.find((g) => g.uid === S.equip.armor) : rpg.ready(type));
  function figure() {
    const c = art?.characters?.['nguoi-choi']?.clips?.[`dung-${held().type}`];
    if (!c) return portrait('nguoi-choi');
    const w = held(), row = Math.floor(c.from / c.cols), worn = inSlot('giap');
    const key = `${idOf(w)} ${worn?.quality ?? 0}`;
    if (!dyed[key]) { dyed[key] = 'wait'; dye(c, row, { ...LOOKS[`giap-${worn?.quality ?? 0}`], arm: LOOKS[idOf(w)] }).then((url) => { dyed[key] = url; const el = shade.querySelector(`.doll[data-key="${key}"]`); if (el) dressed(el, url, c.cols); }, () => { dyed[key] = 'none'; }); }
    const done = dyed[key].length > 9, y = c.rows > 1 ? (row / (c.rows - 1)) * 100 : 0;
    const back = done ? `background-image:url('${dyed[key]}');background-size:${c.cols * 100}% 100%;--y:0%` : `background-image:url('${new URL(c.src, BASE).href}');background-size:${c.cols * 100}% ${c.rows * 100}%;--y:${y}%`;
    const shine = Math.min(1, w.quality * 0.38 + w.plus * 0.07);
    return `<div class="doll" data-key="${key}" style="${back};--glow:${shine ? `drop-shadow(0 0 ${Math.round(4 + shine * 14)}px ${w.element ? ELEMENTS[w.element].color : AURA[w.quality]})` : 'drop-shadow(0 0 0 #0000)'}"></div>`;
  }
  const STATS = [
    ['damage', 'Sát thương', pct, 1], ['hpMax', 'Mệnh', (x) => Math.round(x), 1], ['defense', 'Sát thương phải nhận', pct, -1], ['crit', 'Chí mạng', pct, 1],
    ['energyGain', 'Nạp Thế', pct, 1], ['dashCooldown', 'Chờ lướt', pct, -1], ['regenOnKill', 'Hồi Mệnh khi hạ địch', pct, 1],
  ];
  /** Khác biệt khi thay món đang ở ô bằng `g`: chỉ những chỉ số đổi. */
  function compare(g) {
    const now = inSlot(g.type), slot = g.type === 'giap' ? 'armor' : 'weapon';
    if (!now || now === g) return '';
    const a = rpg.combat({ [slot]: now.uid }), b = rpg.combat({ [slot]: g.uid });
    return STATS.filter(([k]) => Math.abs(b[k] - a[k]) > 1e-6).map(([k, label, f, good]) => `<span class="${(b[k] - a[k]) * good > 0 ? 'up' : 'down'}">${label} ${b[k] > a[k] ? '+' : '−'}${f(Math.abs(b[k] - a[k]))}</span>`).join('') || '<span>Chỉ số ngang nhau</span>';
  }
  const better = (g) => { const now = inSlot(g.type); return !!now && now !== g && (g.type === 'giap' ? rpg.combat({ armor: g.uid }).hpMax - rpg.combat({ armor: now.uid }).hpMax : rpg.strength(g) - rpg.strength(now)) > 1e-6; };
  function against(g) {
    if (!g.element) return '';
    const e = ELEMENTS[g.element], weak = Object.values(ELEMENTS).find((o) => o.counters === g.element);
    return `<small>Khắc ${ELEMENTS[e.counters].name} (+${pct(B.element.counter.value)}), bị ${weak.name} khắc (${pct(B.element.countered.value).replace('-', '−')})</small>`;
  }
  function sheet() {
    const c = rpg.combat(), left = rpg.points(), top = S.level >= B.exp.maxLevel.value, need = rpg.expNeed();
    const rank = (g) => (g.type === 'giap' ? 1 + B.gear.armorHp[g.quality].value / 100 + g.plus * 0.06 : rpg.strength(g));
    const all = S.bag.filter((g) => !rpg.isWorn(g.uid)), kind = view.kindOf ?? 'all';
    const list = all.filter((g) => kind === 'all' || g.type === kind).sort((a, b) => b.quality - a.quality || rank(b) - rank(a));
    const pick = S.bag.find((g) => g.uid === view.pick) ?? held();
    const used = rpg.isWorn(pick.uid), now = held();
    const slot = (type) => {
      const g = inSlot(type), on = type === 'giap' || g === now;
      return `<div class="gear"><button class="cell ${power(g)} ${g === pick ? 'on' : ''}" data-act="pick:${g?.uid}" title="${g ? gearName(g) : 'Trống'}" ${g ? '' : 'disabled'} ${g?.element ? `style="--c:${ELEMENTS[g.element].color}"` : ''}>${g ? gearIcon(g) : ''}${g?.plus ? `<b>+${g.plus}</b>` : ''}</button><small class="${on && g ? 'gold' : ''}">${WEAPONS[type]}${type === 'giap' ? '' : on ? ' (cầm)' : ' (X)'}</small></div>`;
    };
    const sure = view.sure === pick.uid;
    const act2 = used
      ? pick.type !== 'giap' && pick !== now ? btn(`equip:${pick.uid}`, 'Cầm món này', { cls: 'main' }) : ''
      : `${btn(`wear:${pick.uid}`, pick.type === 'giap' ? 'Mặc' : 'Dùng', { cls: 'main' })}${btn(`drop:${pick.uid}:sell`, sure && view.how === 'sell' ? 'Bấm lần nữa để bán' : `Bán ${B.gear.sell[pick.quality].value} bạc`)}${btn(`drop:${pick.uid}:salvage`, sure && view.how === 'salvage' ? 'Bấm lần nữa để phân rã' : `Phân rã ${B.gear.salvage[pick.quality].value} sắt`)}`;
    return `<div class="sheet">
      <div class="self">
        <h2>${esc(S.name || 'Vô Danh')} <small class="inline">Cấp ${S.level}</small></h2>
        <div class="meter"><i style="width:${top ? 100 : (S.exp / need) * 100}%"></i></div><small>${top ? 'Đã tới cấp cao nhất' : `Kinh nghiệm ${S.exp} / ${need}`}</small>
        <div class="stand">${figure()}<div class="gears">${slot('dao')}${slot('quyen')}${slot('giap')}</div></div>
        <div class="arts">${S.slots.map((id, i) => !id ? '' : `<button data-act="tab:vo-hoc" class="${tierOf(id)}" title="${SKILLS[id].name}" ${id ? `style="--c:${ELEMENTS[SKILLS[id].element].color}"` : ''}><kbd>${'QRFC'[i]}</kbd>${id ? icon(id, 'big') : ''}</button>`).join('')}</div>
      </div>
      <div class="mid2">
        <h3>Chỉ số</h3><dl>${STATS.map(([k, label, f]) => `<dt>${label}</dt><dd>${f(c[k])}</dd>`).join('')}</dl>
        <h3>Kinh Mạch ${left ? `<small class="gold">còn ${left} điểm</small>` : ''}</h3>
        <div class="veins">${Object.entries(ELEMENTS).map(([id, e]) => `<div style="--c:${e.color}" title="${e.name}: ${e.branch}">${icon(id)}<b>${S.meridian[id]}</b>${btn(`point:${id}`, '+', { off: !left || S.meridian[id] >= B.meridian.max.value, cls: 'plus' })}<small>${e.branch.split(',')[0].replace(' khi hạ địch', '')}</small></div>`).join('')}</div>
      </div>
      <div class="store">
        <div class="pickd"><div class="row">${gearHtml(pick)}</div>${against(pick)}<p class="diff">${used ? '<span>Đang dùng</span>' : compare(pick)}</p><div class="set">${act2}</div></div>
        <div class="bagbar"><h3>Túi <small>${S.bag.length} / ${B.gear.bag.value}</small></h3><div class="set">${[['all', 'Tất cả'], ...Object.entries(WEAPONS)].map(([k, t]) => btn(`kind:${k}`, t, { cls: k === kind ? 'on' : '' })).join('')}</div></div>
        <div class="grid">${list.map((g) => `<button class="cell ${power(g)} ${g === pick ? 'on' : ''}" data-act="pick:${g.uid}" title="${gearName(g)}" ${g.element ? `style="--c:${ELEMENTS[g.element].color}"` : ''}>${gearIcon(g)}${g.plus ? `<b>+${g.plus}</b>` : ''}${better(g) ? '<i class="up">▲</i>' : ''}</button>`).join('')}</div>
        ${list.length ? '' : '<p class="dim">Chưa có món nào. Địch hay làm rơi đồ, lại gần là tự nhặt.</p>'}
      </div></div>`;
  }
  /** Chiêu càng cao tầng viền càng sáng; tuyệt học lớn có viền đôi. */
  const tierOf = (id) => `t${S.skills[id].tier} ${SKILLS[id].great ? 'great' : ''}`;
  function tabSkill() {
    if (!Object.keys(S.skills).length) return '<p class="dim">Chưa học được chiêu nào. Võ công phải gặp người truyền hoặc tìm bí tịch mới có.</p>';
    const slots = S.slots.map((id, i) => (id || S.skills[Object.keys(S.skills)[i]]) && `<div class="slot" ${id ? `style="--c:${ELEMENTS[SKILLS[id].element].color}"` : ''}><small>Ô ${i + 1}</small>${id ? `${icon(id, 'big')}<b>${SKILLS[id].name}</b>${btn(`slot:${i}:`, 'Gỡ')}` : '<b class="dim">Trống</b><i></i>'}</div>`).filter(Boolean).join('');
    const rows = Object.entries(SKILLS).filter(([id]) => S.skills[id]).map(([id, k]) => {
      const s = S.skills[id];
      const c = rpg.tierCost(id), { mastery, ...pay } = c ?? {};
      return `<div class="row"><span class="cell show ${tierOf(id)}" style="--c:${ELEMENTS[k.element].color}">${icon(id, 'big')}</span><div class="grow"><b>${k.name}</b> ${el(k.element)}<small>Tầng ${s.tier}. ${k.text} Tốn ${String((k.great ? B.skill.great : B.skill.common).value).replace('.', ',')} chấm khí. Hợp ${WEAPONS[k.weapon]}.</small>
        <small>${c ? `Tầng ${s.tier + 1}: ${s.tier === 1 ? 'rộng và xa hơn' : k.effect}. <span class="cost ${s.mastery < mastery ? 'low' : ''}">Thành thục ${s.mastery} / ${mastery}</span>${cost(pay, S.res)}` : `Đã tới tầng cao nhất của hồi này. Thành thục ${s.mastery}.`}</small></div>
        <div class="set"><small>Lắp ô</small>${[0, 1, 2, 3].map((i) => btn(`slot:${i}:${id}`, i + 1, { cls: S.slots[i] === id ? 'on' : '' })).join('')}</div>${c ? btn(`tier:${id}`, 'Luyện') : ''}</div>`;
    }).join('');
    return `<div class="slots">${slots}</div>${rows}`;
  }
  function tabMeridian() {
    const left = rpg.points(), m = B.meridian, max = m.max.value;
    const per = { kim: `+${pct(m.crit.value)} chí mạng`, moc: `hồi ${pct(m.regen.value)} Mệnh khi hạ địch`, thuy: `+${pct(m.energy.value)} nạp Thế, chờ lướt ngắn hơn ${pct(m.dash.value)}`, hoa: `+${pct(m.damage.value)} sát thương`, tho: `+${pct(m.hp.value)} Mệnh, bớt ${pct(m.defense.value)} sát thương phải nhận` };
    return `<div class="mid"><p>Còn <b class="gold">${left}</b> điểm. Mỗi cấp được 1 điểm.</p>${btn('reset', 'Đổi lại toàn bộ, miễn phí')}</div><div class="branches">${Object.entries(ELEMENTS).map(([id, e]) => `<div class="branch" style="--c:${e.color}">${icon(id, 'huge')}<h3>${e.name}</h3><p>${e.branch}</p><div class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < S.meridian[id] ? 'on' : ''}"></i>`).join('')}</div><p><b>${S.meridian[id]}</b> / ${max}</p><small>Mỗi điểm: ${per[id]}</small>${btn(`point:${id}`, 'Thêm điểm', { off: !left || S.meridian[id] >= max })}</div>`).join('')}</div>
      <p class="dim">Vòng khắc: Kim, Mộc, Thổ, Thủy, Hỏa, rồi về Kim. Đánh khắc hệ mạnh hơn ${pct(B.element.counter.value)}.</p><p class="dim">Vòng sinh: Mộc, Hỏa, Thổ, Kim, Thủy, rồi về Mộc. Tung chiêu nối theo vòng này thì chiêu sau mạnh hơn ${pct(B.element.chain.value)}.</p>`;
  }
  const count = (q) => (q.count > 1 ? ` <span class="gold">${q.n} / ${q.count}</span>` : '');
  function tabQuest() {
    const all = rpg.quests(), live = all.filter((q) => q.status === 'active' || q.status === 'done'), past = all.filter((q) => q.status === 'claimed');
    const row = (q) => `<div class="row"><div class="grow"><b>${esc(q.quest.name)}</b>${q.main ? '' : ' <small class="inline">Việc phụ</small>'}<small>${esc(rpg.say(q.quest.text))}${count(q)}</small>${q.status === 'done' && !q.main ? `<small class="gold">Đã xong. Về gặp ${esc(name(q.quest.from))} nhận thưởng.</small>` : ''}</div></div>`;
    return `<div class="cols"><div><h3>Đang làm</h3>${live.map(row).join('') || '<p class="dim">Chưa có việc nào. Hỏi người trong trấn xem.</p>'}</div><div><h3>Kết giao</h3><div class="row">${icon('ket-giao', 'big')}<div class="grow"><b>${esc(name('kieu-phong'))}</b><div class="meter"><i style="width:${(S.bond / B.bond.max.value) * 100}%"></i></div><small>${S.bond} / ${B.bond.max.value}. ${S.bond >= B.bond.deep.value ? 'Hai người đã thân như huynh đệ.' : `Tới ${B.bond.deep.value} ông sẽ truyền thêm võ công.`}</small></div></div>
      <h3>Đã xong</h3>${past.map((q) => `<p class="dim">${esc(q.quest.name)}</p>`).join('') || '<p class="dim">Chưa có.</p>'}</div></div>`;
  }

  // Bảng của người trong trấn
  const reward = (r = {}) => [r.bac && `${r.bac} bạc`, r.exp && `${r.exp} kinh nghiệm`, r.item && `${r.n ?? B.questItem[r.item]?.value ?? 1} ${(RES[r.item] ?? 'món quà').toLowerCase()}`].filter(Boolean).join(', ');
  const jobs = (npc) => {
    const q = rpg.questsAt(npc);
    return q.length ? `<h3>Việc nhờ</h3>${q.map((i) => `<div class="row"><div class="grow"><b>${esc(i.quest.name)}</b><small>${esc(rpg.say(i.quest.text))}${i.status === 'new' ? '' : count(i)}</small><small>Thưởng: ${reward(i.quest.reward)}</small></div>${i.status === 'new' ? btn(`accept:${i.quest.id}`, 'Nhận việc') : i.status === 'done' ? btn(`claim:${i.quest.id}`, 'Nhận thưởng', { cls: 'main' }) : '<small>Đang làm</small>'}</div>`).join('')}` : '';
  };
  const NPC = {
    'chu-quan': () => `<h3>Quán rượu</h3><div class="row"><div class="grow"><b>Nghỉ qua đêm</b><small>Hồi đầy Mệnh, có đủ ${rpg.freePotions()} bình thuốc, lưu lại. Qua một đêm, chuyện lạ ngoài kia cũng đổi chỗ.</small></div>${btn('rest', 'Nghỉ', { cls: 'main' })}</div>`,
    'tho-ren': smith,
    'thay-thuoc': () => `<h3>Thuốc</h3><p>Mỗi bình hồi ${pct(B.potion.heal.value)} Mệnh, bấm phím 1 để uống. Đang mang ${S.potions} / ${B.potion.max.value} bình.</p><br><div class="row">${icon('binh-thuoc', 'big')}<div class="grow"><b>Sắc thuốc</b><small>${cost({ 'thao-duoc': B.potion.herbs.value }, S.res)}</small></div>${btn('potion:craft', 'Sắc 1 bình')}</div><div class="row">${icon('binh-thuoc', 'big')}<div class="grow"><b>Mua thuốc</b><small>${cost({ bac: B.potion.buy.value }, S.res)}</small></div>${btn('potion:buy', 'Mua 1 bình')}</div>`,
    'ke-chuyen': () => `<h3>Lời đồn</h3>${rpg.rumors().map((r) => `<div class="rumor ${r.id ? 'true' : ''}">${esc(r.text)}</div>`).join('')}<p class="dim">Chuyện lạ đổi chỗ mỗi lần nghỉ ở quán.</p>`,
  };
  function smith() {
    const g = S.bag.find((i) => i.uid === view.pick) ?? S.bag.find((i) => i.uid === S.equip.weapon);
    const full = g.plus >= B.gear.maxPlus.value;
    return `<div class="cols"><div><h3>Chọn món</h3>${[...S.bag].sort((a, b) => worn(b) - worn(a)).map((i) => `<button class="row pick ${i === g ? 'on' : ''}" data-act="pick:${i.uid}">${gearHtml(i)}${worn(i) ? '<small>Đang mang</small>' : ''}</button>`).join('')}</div>
      <div><h3>${gearName(g)}</h3><div class="row"><div class="grow"><b>Rèn${full ? '' : ` lên +${g.plus + 1}`}</b><small>${full ? 'Đã tới bậc cao nhất.' : cost(rpg.forgeCost(g), S.res)}</small><small>${g.type === 'giap' ? `Mỗi bậc thêm ${B.gear.armorPlusHp.value} Mệnh, bớt ${pct(B.gear.armorDefense.value)} sát thương phải nhận` : `Mỗi bậc thêm ${pct(B.gear.forgeStep.value)} sát thương`}</small></div>${btn(`forge:${g.uid}`, 'Rèn', { off: full, cls: 'main' })}</div>
      ${g.element ? `<div class="row wrap"><div class="grow"><b>Đổi hệ</b><small>${cost({ 'ngu-hanh-thach': B.gear.changeStone.value }, S.res)}</small></div><div class="set">${Object.keys(ELEMENTS).map((e) => btn(`element:${g.uid}:${e}`, el(e), { off: e === g.element })).join('')}</div></div>` : ''}
      ${worn(g) ? '' : `<div class="row"><div class="grow"><b>Không dùng nữa</b><small>Bán được ${B.gear.sell[g.quality].value} bạc, phân rã được ${B.gear.salvage[g.quality].value} sắt</small></div>${btn(`sell:${g.uid}`, 'Bán')}${btn(`salvage:${g.uid}`, 'Phân rã')}</div>`}
      <h3>Hàng bán</h3>${S.shop.map((i, k) => `<div class="row">${gearHtml(i)}<div class="price">${cost({ bac: B.gear.buy[i.quality].value }, S.res)}${btn(`buy:${k}`, 'Mua')}</div></div>`).join('') || '<p class="dim">Hết hàng. Nghỉ một đêm rồi quay lại.</p>'}</div></div>`;
  }
  const npc = () => frame(`${portrait(view.id)}<div class="who"><h2>${esc(name(view.id))}</h2><p>${esc(HELLO[view.id])}</p></div>`, view.id === 'tho-ren' ? jobs(view.id) + smith() : NPC[view.id]() + jobs(view.id));

  // Hộp thoại
  const say = (t) => esc(rpg.say(t, view.map));
  function talkHtml() {
    const l = view.lines[view.i], me = l.choice || l.who === 'nguoi-choi', who = l.choice ? 'nguoi-choi' : l.who;
    const words = l.choice ? `<div class="choices">${l.choice.map((c, i) => btn(`choice:${i}`, `<kbd>${i + 1}</kbd><span>${say(c.text)}</span>`)).join('')}</div>` : `<p class="${who ? '' : 'tell'}">${say(l.text)}</p><small class="next">Tiếp <kbd>Space</kbd></small>`;
    return `<section class="dialog ${me ? 'me' : ''}" role="dialog" ${l.choice ? '' : 'data-act="next"'}>${who ? portrait(who, l.mood) : ''}<div class="words">${who ? `<h2>${esc(name(who))}</h2>` : ''}${words}</div></section>`;
  }
  function next() {
    if (++view.i < view.lines.length) { if (view.lines[view.i].choice) view.at = performance.now(); return render(); }
    const v = view;
    close(); v.done(v.result);
  }
  function choose(i) {
    const c = view.lines[view.i].choice?.[i];
    if (!c) return;
    view.result = c.id;
    view.lines.splice(view.i + 1, 0, ...(c.next ?? []));
    rpg.choose(view.scene, c); next();
  }
  // Mỗi lần chỉ một hộp; gọi chồng thì xếp hàng. `waiting` giữ isOpen đúng trong lúc chờ tới lượt.
  function queue(make) {
    waiting++;
    return (chain = chain.then(() => new Promise((done) => { waiting--; show({ ...make(), done }); })));
  }
  /** Mở một cảnh thoại. Promise trả về id lựa chọn cuối, không có lựa chọn thì null. */
  function talk(scene) {
    if (!SCENES[scene]?.length) return Promise.resolve(null);
    const h = HIDDEN.find((i) => i.scene === scene);
    return queue(() => ({ kind: 'talk', scene, lines: SCENES[scene].filter((l) => rpg.holds(l.when)), i: 0, result: null, map: S.hidden[h?.id]?.map ?? S.map })).then((r) => {
      new Set(SCENES[scene].map((l) => l.who).filter(Boolean)).forEach(rpg.talked);
      if (h) rpg.finishHidden(h.id); // sự kiện ẩn: xem xong thoại là nhận thưởng
      return r;
    });
  }
  const nameHtml = () => `<section class="panel small" role="dialog"><h2>Bạn tên gì?</h2><p>Người trong giang hồ sẽ gọi bạn bằng tên này.</p><input maxlength="16" placeholder="Vô Danh" autocomplete="off" spellcheck="false" aria-label="Tên nhân vật">${btn('name', 'Bước vào giang hồ', { cls: 'main' })}</section>`;
  /** Hỏi tên một lần lúc đầu; đã có tên thì trả về ngay. */
  const askName = () => (S.name ? Promise.resolve(S.name) : queue(() => ({ kind: 'name' })));
  function submitName() { rpg.setName(shade.querySelector('input').value); const { done } = view; close(); done(S.name); }

  const act = {
    close, next, tab: (t) => { openMenu(t); }, choice: (i) => choose(+i), name: submitName, pick: (u) => { view.pick = +u; view.sure = null; note = ''; render(); }, kind: (k) => { view.kindOf = k; render(); },
    wear: (u) => rpg.wear(+u),
    drop: (u, how) => { if (view.sure !== +u || view.how !== how) { view.sure = +u; view.how = how; render(); return null; } view.sure = null; view.pick = null; const r = rpg[how](+u); return r.ok ? { ok: true, say: DONE[how] } : r; },
    equip: (u) => rpg.equip(+u), slot: (i, id) => rpg.setSlot(+i, id), tier: (id) => rpg.upgradeSkill(id), point: (e) => rpg.addPoint(e), reset: () => rpg.resetMeridian(),
    accept: (id) => rpg.acceptQuest(id), claim: (id) => rpg.claimQuest(id), rest: () => { rpg.rest(); return { ok: true }; },
    forge: (u) => rpg.forge(+u), element: (u, e) => rpg.changeElement(+u, e), sell: (u) => rpg.sell(+u), salvage: (u) => rpg.salvage(+u), buy: (i) => rpg.buy(+i), potion: (how) => rpg.getPotion(how),
  };
  const DONE = { forge: 'Rèn xong.', tier: 'Chiêu đã lên tầng.', element: 'Đã đổi hệ.', sell: 'Đã bán.', salvage: 'Đã phân rã.', buy: 'Đã mua.', potion: 'Thêm một bình thuốc.', accept: 'Đã nhận việc.', claim: 'Đã nhận thưởng.', reset: 'Đã trả lại toàn bộ điểm.', rest: 'Trời sáng. Mệnh đã đầy, tiến độ đã lưu.' };
  shade.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || !view || early()) return;
    const [k, ...a] = b.dataset.act.split(':'), r = act[k](...a);
    if (r?.ok != null && view) { note = r.ok ? r.say ?? DONE[k] ?? '' : r.why; bad = !r.ok; render(); }
  });
  /** Thoại vừa mở: phím và chuột còn đang bấm từ trận đánh, chưa tính. */
  const early = () => view.kind === 'talk' && performance.now() - view.at < (globalThis.CONFIG?.world?.keyGuard.value ?? 0) * 1000;
  function keys(e) {
    if (!view) {
      if (ui.enabled && !waiting && (e.code === 'Tab' || e.code === 'KeyI')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) openMenu(); }
      return;
    }
    e.stopImmediatePropagation(); // bảng đang mở thì trận đánh không nhận phím
    if (view.kind === 'name') { if (e.code === 'Tab') e.preventDefault(); else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submitName(); } return; }
    if (view.kind === 'talk') {
      const go = ['Space', 'KeyE', 'Enter'].includes(e.code), d = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (go || e.code === 'Tab') e.preventDefault();
      if (e.repeat || early()) return;
      if (view.lines[view.i].choice) { if (d) choose(d[1] - 1); } else if (go) next();
      return;
    }
    if (['Escape', 'Tab', 'KeyI'].includes(e.code)) { e.preventDefault(); if (!e.repeat) close(); }
  }
  addEventListener('keydown', keys, true);

  const busy = () => view?.kind === 'talk' || view?.kind === 'name';
  /** Mở bảng của người trong trấn: chu-quan, tho-ren, thay-thuoc, ke-chuyen. */
  function openNpc(id) { if (!NPC[id] || busy()) return false; rpg.talked(id); show({ kind: 'npc', id }); return true; }
  /** Mở bảng nhân vật ở thẻ 'nhan-vat' | 'vo-hoc' | 'kinh-mach' | 'nhiem-vu'; để trống thì mở thẻ xem lần trước. */
  function openMenu(tab) { if (busy()) return false; if (TABS[tab]) ui.lastTab = tab; show({ kind: 'menu', tab: ui.lastTab }); return true; }
  /** Hiện một dòng báo; cùng `key` thì cộng dồn vào dòng cũ thay vì thêm dòng. */
  function toast(text, { key, n = 0, img, cls = '' } = {}) {
    let t = key && [...toasts.children].find((c) => c.dataset.key === key);
    if (!t) { t = document.createElement('div'); if (key) t.dataset.key = key; t.total = 0; toasts.append(t); }
    t.total += n;
    t.className = cls;
    t.innerHTML = `${img ? icon(img) : ''}<span>${esc(n ? `+${t.total} ${text}` : text)}</span>`;
    if (view || waiting) toasts.hidden = true; else if (!toasts.hidden) expire(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
  }
  /** Vẽ lại ô theo dõi nhiệm vụ ở góc phải. */
  function tracker() {
    const q = rpg.quests().filter((i) => i.status === 'active' || i.status === 'done').sort((a, b) => b.main - a.main).slice(0, 4);
    track.innerHTML = q.map((i) => `<div class="${i.main ? 'main' : ''}"><b>${esc(i.quest.name)}</b><p>${i.status === 'done' && !i.main ? `Về gặp ${esc(name(i.quest.from))} nhận thưởng` : esc(rpg.say(i.quest.text)) + count(i)}</p></div>`).join('');
  }
  const off = rpg.on((type, d) => {
    if (type === 'level') toast(`Lên cấp ${d.level}, còn ${d.points} điểm Kinh Mạch`, { key: 'level' });
    if (type === 'learn') toast(`Học được ${SKILLS[d.id].name}`, { img: d.id });
    if (type === 'bond' && d.n > 0) toast(`Kết giao với ${name('kieu-phong')} thêm ${d.n}`, { img: 'ket-giao' });
    if (type === 'die' && d.lost) toast(`Rơi mất ${d.lost} bạc`, { img: 'bac' });
    if (type === 'item') {
      if (d.gear) toast(`${gearName(d.gear)} (${QUALITY[d.gear.quality]})`, { img: idOf(d.gear), cls: `q${d.gear.quality}` });
      else if (d.full) toast('bạc, túi đầy nên bán món vừa nhặt', { n: d.n, img: 'bac' });
      else toast(d.id === 'binh-thuoc' ? 'bình thuốc' : (RES[d.id] ?? d.id).toLowerCase(), { key: d.id, n: d.n, img: d.id });
    }
    if (type === 'quest') {
      const q = QUESTS.find((i) => i.id === d.id);
      if (d.status === 'done') toast(`Đã xong: ${q.name}`);
      if (d.status === 'active') toast(`Việc mới: ${q.name}`);
    }
    if (type === 'quest' || type === 'step') tracker();
  });
  const ui = {
    enabled: true, // false thì phím Tab, I không mở bảng (màn mở đầu, thua, thắng)
    lastTab: 'nhan-vat', talk, askName, openNpc, openMenu, toast, tracker, close: () => { if (!busy()) close(); },
    /** Id người đang nói trong cảnh thoại (máy quay lia tới), không có thì null. */
    get speaker() { const l = view?.kind === 'talk' ? view.lines[view.i] : null; return l ? (l.choice ? 'nguoi-choi' : l.who || null) : null; },
    get talking() { return view?.kind === 'talk'; },
    get isOpen() { return !!view || waiting > 0; },
    destroy() { off(); removeEventListener('keydown', keys, true); box.remove(); },
  };
  tracker();
  return ui;
}
