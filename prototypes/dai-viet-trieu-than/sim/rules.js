// PROTOTYPE - NOT FOR PRODUCTION
// Kiểm từng dòng "Xong khi nào" của Mốc A trên code thật (không cần trình duyệt). Dùng: node sim/rules.js
'use strict';
const vm = require('vm'), { files, load } = require('./load.js');
const src = files(), out = []; let bad = 0;
const ok = (name, pass, seen = '') => { if (!pass) bad++; out.push(`${pass ? 'ĐẠT ' : 'HỎNG'} ${name}${seen !== '' ? ': ' + seen : ''}`); };
const wait = (name, seen) => out.push(`CHỜ  ${name}: ${seen}`);
const near = (a, b, e = 1) => Math.abs(a - b) <= e;
const w = load(src), $ = code => vm.runInContext(code, w); // $ chạy trong phạm vi của trang
const fresh = (seed = 1) => { $(`params.set('seed',${seed}); reset(); scene='play'; state.mode='map'; if('hoiMax' in state)state.hoiMax=5;`); }; // mọi cơ chế đã mở, để kiểm từng luật ở khu nào cũng được
// Không viết cứng tọa độ: hỏi bản đồ đang có. O.at(loại) biến một ô trống cạnh ô trống khác thành loại đó.
vm.runInContext(`window.O = {
  all: () => state.map.flatMap((r, y) => r.map((c, x) => ({ c, x, y }))),
  find: t => O.all().find(o => o.c.t === t),
  base: () => O.all().find(o => ['thanh', 'tram'].includes(o.c.t)),
  near: p => O.all().filter(o => Math.abs(o.x - p.x) + Math.abs(o.y - p.y) === 1),
  free: () => { const h = window.HOI_NOW?.() || null, tale = (h?.truyen || []).map(t => t.x + ',' + t.y); return O.all().filter(o => !['thanh', 'tram', 'hang'].includes(o.c.t) && !tale.includes(o.x + ',' + o.y)); },
  hang: () => { if (!O.find('hang')) { for (const h of HOI) for (const t of h.truyen) state.daXong[t.id] = true; state.realm = Math.max(state.realm, 2); CH1.vaoHoi(HOI.at(-1).id); } return O.find('hang'); },
  step: (from, to) => { state.pos = { x: from.x, y: from.y }; state.mode = 'map'; move(to.x - from.x, to.y - from.y); },
}; window.HOI_NOW = () => typeof HOI === 'undefined' ? null : HOI.find(h => h.id === state.hoi);`, w);
const giveAll = () => $(`POOL.forEach(id => { if (!state.owned[id]) join(id); })`);
const IDS = ['tiendung', 'tranhungdao', 'batrieu', 'nghe', 'kimquy', 'thanhgiong', 'datuong', 'coctia'], BASE = { tranhungdao: 1.25, thanhgiong: 1.25, batrieu: 1.1, kimquy: 1.1, nghe: 1, tiendung: 1, datuong: 1, coctia: 1 };

// Hảo cảm và phẩm
fresh(); giveAll();
ok('Tiên Dung bắt đầu 50, tướng mới 30', $(`CH1.hao('tiendung')`) === 50 && IDS.slice(1).every(id => $(`CH1.hao('${id}')`) === 30));
for (const realm of [1, 2, 3]) {
  $(`state.realm=${realm}`); const m = realm === 1 ? 1 : $(`tune.realm${realm}_mult`), wrong = [];
  for (const id of IDS) for (const hao of [0, 30, 50, 100]) {
    $(`state.owned.${id}.hao=${hao}`); const s = $(`heroStats('${id}')`), h = $(`HEROES.${id}`), f = m * BASE[id] * (.6 + .4 * hao / 100) * (id === 'thanhgiong' && realm < 3 ? .55 : 1);
    for (const k of ['hp', 'atk', 'def']) if (!near(s[k], h[k] * f, 1.5)) wrong.push(`${id} ${hao} ${k} ${s[k]} ≠ ${(h[k] * f).toFixed(1)}`);
    if (s.spd !== h.spd) wrong.push(id + ' tốc đổi');
  }
  ok(`Chỉ số đúng công thức ở cảnh giới ${realm} (phẩm × hảo cảm × phong ấn, tốc giữ nguyên)`, !wrong.length, wrong.slice(0, 3).join('; '));
}
ok('Lạc Quân luôn 100%', $(`CH1.haoFactor('lacquan')`) === 1);
ok('SSR mới quay còn 90%, thua R hảo cảm 100', near(1.25 * $(`state.owned.tranhungdao.hao=30, CH1.haoFactor('tranhungdao')`), .9, .001));
fresh(); $(`join('nghe'); fight('yeu','x',['holy'],.1); state.battle.units.filter(u=>u.side===1).forEach(u=>u.hp=0); endBattle(true)`);
ok('Cùng thắng +3 (người trong đội)', $(`state.owned.nghe.hao`) === 33 && $(`state.owned.tiendung.hao`) === 53);
$(`fight('yeu','x',['holy'],.1); state.battle.units.filter(u=>u.side===0).forEach(u=>u.hp=0); endBattle(false)`);
ok('Thua thì không cộng hảo cảm', $(`state.owned.nghe.hao`) === 33);
$(`join('nghe')`); ok('Quay trùng +10 và +1 sao', $(`state.owned.nghe.hao`) === 43 && $(`state.owned.nghe.star`) === 1);
$(`state.owned.nghe.hao=95; CH1.gainHao('nghe',10)`); ok('Hảo cảm chặn ở 100', $(`state.owned.nghe.hao`) === 100);
fresh(); $(`join('batrieu'); state.team=['lacquan','tiendung']; fight('yeu','x',['holy'],.1); state.battle.units.filter(u=>u.side===1).forEach(u=>u.hp=0); endBattle(true)`);
ok('Người ngồi ngoài không được +3', $(`state.owned.batrieu.hao`) === 30);
// Tâm nguyện
const wish = (id, before, act) => { fresh(); $(`join('${id}');${before}`); const h = $(`state.owned.${id}.hao`); $(act); const d = $(`state.owned.${id}.hao`) - h; $(act.replace('state.points=500;', '')); return [d, $(`state.owned.${id}.hao`) - h]; };
const winFight = (kind, name, foes, n = 1) => `for(let i=0;i<${n};i++){{const o=O.free()[0];state.pos={x:o.x,y:o.y}}fight('${kind}','${name}',${foes},.1); state.battle.units.filter(u=>u.side===1).forEach(u=>u.hp=0); endBattle(true); state.mode='map'}`;
let r = wish('thanhgiong', 'state.points=500;', 'CH1.giveRice()'); ok('Tâm nguyện Thánh Gióng +40, một lần', r[0] === 40 && r[1] === 40, r.join(', '));
r = wish('nghe', '', winFight('yeu', 'Giải vây xóm chài', "['holy']")); ok('Tâm nguyện Nghê +40 (kèm +3 thắng)', r[0] === 43 && r[1] === 46, r.join(', '));
r = wish('batrieu', '', winFight('elite', 'x', "['holy']", 2)); ok('Tâm nguyện Bà Triệu +40 sau 2 đầu lĩnh', r[0] === 46, r.join(', '));
r = wish('tranhungdao', '', winFight('yeu', 'x', "['holy','holy','holy','holy']")); ok('Tâm nguyện Trần Hưng Đạo +40 khi ít người hơn', r[0] === 43, r.join(', '));
r = wish('kimquy', '', `CH1.completeWish('kimquy')`); ok('Tâm nguyện Kim Quy +40, một lần', r[0] === 40 && r[1] === 40, r.join(', '));

r = wish('datuong', '', winFight('elite', 'x', "['holy']")); ok('Tâm nguyện Dã Tượng +40 khi thắng đầu lĩnh', r[0] === 43, r.join(', '));
// Ba tâm nguyện ở kỳ ngộ: đi qua màn thật, bấm đúng nút
const DAN = $(`EVENTS.find(e=>e.t.startsWith('Dân')).t`); // bản cũ: Dân làng kêu cứu; bản 5 khu: Dân xin lương
const choice = (id, title, label, inTeam = true) => { fresh(); $(`${id === 'tiendung' ? '' : `join('${id}');`} state.points=200; ${inTeam ? '' : `state.team=state.team.filter(t=>t!=='${id}');`} {const o=O.free()[0]; state.pos={x:o.x,y:o.y}} state.event=EVENTS.find(e=>e.t==='${title}'); state.mode='event'`); const h = $(`CH1.hao('${id}')`); $(`buttons=[]; MODES.event(); buttons.find(b=>b.label.startsWith('${label}')).fn()`); return $(`CH1.hao('${id}')`) - h; };
ok('Tâm nguyện Tiên Dung +40 khi "Câu cùng ông"', choice('tiendung', 'Ông chài bên bãi sông', 'Câu cùng ông') === 40);
ok('Chọn "Xin chỉ giáo" thì chưa toại', choice('tiendung', 'Ông chài bên bãi sông', 'Xin chỉ giáo') === 0);
ok('Tâm nguyện Tiên Dung chỉ khi nàng trong đội', choice('tiendung', 'Ông chài bên bãi sông', 'Câu cùng ông', false) === 0);
ok('Tâm nguyện Cóc Tía +40 khi "Đưa lương cho dân"', choice('coctia', DAN, 'Đưa lương cho dân') === 40);
ok('Tâm nguyện Cóc Tía chỉ khi có mặt', choice('coctia', DAN, 'Đưa lương cho dân', false) === 0);
fresh(); $(`join('datuong'); fight('elite','x',['holy'],.1); state.battle.units.forEach(u=>{if(u.side===1||u.id==='lacquan')u.hp=0}); endBattle(true)`); ok('Dã Tượng chưa toại nếu Lạc Quân gục', $(`state.owned.datuong.hao`) === 33);
ok('Kỳ ngộ gọi đúng tên có thật', $(`(state.team=Object.keys(state.owned), ['${DAN}','Nỏ gãy của An Dương Vương','Ông chài bên bãi sông'].every(t=>EVENTS.some(e=>e.t===t)))`));

// Thương thế
fresh(); $(`join('nghe'); fight('yeu','x',['holy'],.1)`);
$(`{const [a,b,c]=state.battle.units; a.hp=Math.round(a.maxhp*.4); b.hp=0; } state.battle.units.filter(u=>u.side===1).forEach(u=>u.hp=0); endBattle(true); state.mode='map'; fight('yeu','x',['holy'],.1)`);
const hp = $(`state.battle.units.filter(u=>u.side===0).map(u=>u.hp/u.maxhp)`);
ok('Máu giữ sang trận sau; người gục dậy với 30%', near(hp[0], .4, .01) && near(hp[1], .3, .01), Array.from(hp, v => v.toFixed(2)).join(', '));
const heal = act => { fresh(); $(`state.hurt={lacquan:.2,tiendung:.2}; state.points=500; ${act}`); return $(`CH1.health('lacquan')`); };
ok('Bế quan hồi 50%, tốn 2 tháng', near(heal(`MODES.map(); buttons.find(b=>b.label==='Bế quan').fn()`), .7, .01) && $(`state.month`) === 2);
ok('Mua đan ở chợ hồi 50%', near(heal(`state.mode='market'; buttons=[]; MODES.market(); buttons.find(b=>b.label.startsWith('Mua đan')).fn()`), .7, .01) && $(`state.points`) === 440);
ok('Về thành hồi đầy', heal(`{const h=O.base(), n=O.near(h)[0]; n.c.t=''; O.step(n, h)}`) === 1);
const weak = () => { fresh(); $(`fight('yeu','x',['holy'],.1); { const [a,b]=state.battle.units; a.hp=Math.round(a.maxhp*.1); b.hp=0; } state.battle.units.filter(u=>u.side===1).forEach(u=>u.hp=0); endBattle(true)`); return [$(`CH1.health('lacquan')`), $(`CH1.health('tiendung')`)]; };
r = weak(); ok('Sàn máu sau trận: còn đứng 10% hay gục đều còn 30%', near(r[0], .3, .01) && near(r[1], .3, .01), r.map(v => v.toFixed(2)).join(', '));
if ($(`EVENTS.some(e=>e.c.some(o=>o[0].startsWith('Cứu dân')))`)) { // Thua "Cứu dân" thì ô kỳ ngộ còn lại; thắng thì hết
  const save = win => { fresh(); return $(`(()=>{const p=O.free()[1],from=O.near(p)[0];p.c.t='kyngo';O.step(from,p);state.event=EVENTS.find(e=>e.t==='Dân làng kêu cứu');state.mode='event';buttons=[];MODES.event();buttons.find(b=>b.label.startsWith('Cứu dân')).fn();state.battle.units.filter(u=>u.side===${win ? 1 : 0}).forEach(u=>u.hp=0);endBattle(${win});return state.map[p.y][p.x].t||'hết'})()`); };
  const lost = save(false), won = save(true); ok('Thua "Cứu dân" thì ô kỳ ngộ còn lại', lost !== 'hết' && won === 'hết', `thua: ${lost}, thắng: ${won}`);
}
{ // Trùm mạnh dần sau mỗi lần gồng, kể cả khi bị cắt; máu trùm có hệ số riêng
  const boss = (cut) => { fresh(); return $(`(()=>{state.realm=3;fight('boss','x',['chantinh'],1);const b=state.battle,f=b.units.find(u=>u.side===1),out=[f.atk];b.units.filter(u=>u.side===0).forEach(u=>u.hp=u.maxhp=1e9);for(let i=0;i<40&&out.length<3;i++){const was=f.charging;foeTurn(f);if(f.charging&&!was){out.push(f.atk);if(${cut})f.charging=false}}return out})()`); };
  const a = boss(false), c = boss(true); ok('Trùm tăng công sau mỗi lần gồng, cả khi bị cắt', a.length === 3 && a[2] > a[1] && a[1] > a[0] && c[2] === a[2], Array.from(c).join(', '));
}

// Hạn trùm, thua trận
fresh(); $(`passMonths(47)`); const before = $(`state.raged`); $(`passMonths(1)`); ok('Trùm nổi điên đúng tháng 48', !before && $(`state.raged`) === true);
fresh(); $(`state.month=5; {const o=O.free()[3]; state.pos={x:o.x,y:o.y}} fight('yeu','x',['holy'],.1); state.battle.units.filter(u=>u.side===0).forEach(u=>u.hp=0); endBattle(false); buttons=[]; MODES.defeat(); buttons[0].fn()`);
ok('Thua mất 3 tháng, về thành hoặc trạm nghỉ của khu', $(`state.month`) === 8 && $(`(()=>{const h=O.base();return h.x===state.pos.x&&h.y===state.pos.y})()`));

// Triệu hồi
const TIER = { thanhgiong: 'SSR', tranhungdao: 'SSR', batrieu: 'SR', kimquy: 'SR', nghe: 'R', datuong: 'R', coctia: 'R' }, WANT = { 1: [0, .3, .7], 2: [.08, .4, .52], 3: [.15, .45, .4] };
for (const realm of [1, 2, 3]) for (const gift of ['guom', 'huong', 'lua']) {
  fresh(7); const N = 40000, c = { SSR: 0, SR: 0, R: 0 }, h = {}; for (const id of $(`Array.from({length:${N}},()=>CH1.summonRules.roll(${realm},'${gift}'))`)) { c[TIER[id]]++; h[id] = (h[id] || 0) + 1; }
  const got = ['SSR', 'SR', 'R'].map(t => c[t] / N), pass = got.every((v, i) => near(v, WANT[realm][i], .01)) && (realm > 1 || c.SSR === 0);
  const pair = gift === 'guom' ? ['tranhungdao', 'thanhgiong', 'batrieu', 'kimquy'] : gift === 'huong' ? ['thanhgiong', 'tranhungdao', 'kimquy', 'batrieu'] : null, even = !pair || near(h[pair[2]] / h[pair[3]], 2, .25);
  ok(`Tỉ lệ cảnh giới ${realm}, lễ ${gift} (40.000 lần)`, pass && even, got.map(v => (v * 100).toFixed(1) + '%').join(' / ') + (pair ? `, đúng nhóm gấp ${(h[pair[2]] / h[pair[3]]).toFixed(2)} lần trong SR` : ''));
}
{ // Dã Tượng thuộc lễ Gươm: trong bậc R, đúng lễ thì gấp đôi người khác lễ
  const R = gift => { fresh(7); const h = {}; for (const id of $(`Array.from({length:40000},()=>CH1.summonRules.roll(1,'${gift}'))`)) h[id] = (h[id] || 0) + 1; return h; };
  const g = R('guom'), l = R('lua'); ok('Dã Tượng nhóm Gươm, Nghê và Cóc Tía nhóm Lúa', near(g.datuong / g.nghe, 2, .15) && near(g.datuong / g.coctia, 2, .15) && near(l.nghe / l.datuong, 2, .15) && near(l.coctia / l.datuong, 2, .15), `lễ Gươm ${(g.datuong / g.nghe).toFixed(2)} lần, lễ Lúa ${(l.nghe / l.datuong).toFixed(2)} lần`);
}
let firsts = new Set(); for (let s = 1; s <= 200; s++) { fresh(s); $(`state.points=100; summon()`); firsts.add($(`state.reveal.id`)); } ok('Lần đầu luôn ra Nghê (200 seed)', firsts.size === 1 && firsts.has('nghe'));
const inv = (realm, pulls) => { fresh(); $(`state.realm=${realm}; state.pulls=${pulls}`); return $(`POOL.filter(id=>CH1.summonRules.canInvite(id)).join()`); };
ok('Mời đích danh: Luyện Khí chưa có', inv(1, 8) === ''); ok('Mời đích danh: Trúc Cơ chỉ R và SR', inv(2, 8).split(',').sort().join() === 'batrieu,coctia,datuong,kimquy,nghe', inv(2, 8)); ok('Mời đích danh: Kim Đan cả SSR', inv(3, 8).split(',').length === 7); ok('Mời đích danh: chưa đủ 8 lần thì không', inv(3, 7) === '');

{ // Mục 9: thua ở một ô thì địch ô đó yếu đi 15%, cộng dồn tối đa 45%; Chằn Tinh không đổi. Đi qua màn thua thật
  const run = type => { fresh(); return $(`(()=>{
    const boss='${type}'==='hang',A=boss?O.hang():O.free()[2],B=boss?null:O.free().find(o=>o.x===A.x&&o.y!==A.y);if(!boss)A.c.t=B.c.t='${type}';
    const at=p=>{const m=state.month;state.month=0;state.raged=false;seed=5;state.pos={x:p.x,y:p.y};enter();state.month=m;return state.battle.units.filter(u=>u.side===1)};
    const read=p=>{const f=at(p);return f.map(u=>[u.maxhp,u.atk])};
    const base=read(A),rows=[];
    for(let i=0;i<5;i++){const f=at(A);state.battle.units.filter(u=>u.side===0).forEach(u=>u.hp=0);endBattle(false);buttons=[];MODES.defeat();buttons[0].fn();
      const now=read(A);rows.push([0,1].map(k=>now.reduce((s,u)=>s+u[k],0)/base.reduce((s,u)=>s+u[k],0)));}
    return {rows,other:boss?null:JSON.stringify(read(B))===JSON.stringify(base)}})()`); };
  const all = ['yeu', 'elite', 'bicanh', 'lythong'].map(t => [t, run(t)]), want = [.85, .7, .55, .55, .55], boss = run('hang');
  const wrong = all.filter(([, r]) => !want.every((v, i) => near(r.rows[i][0], v, .03) && near(r.rows[i][1], v, .03)));
  ok('Thua ở một ô: địch ô đó yếu đi 15%, 30%, rồi dừng ở 45%', !wrong.length, all.map(([t, r]) => `${t} ` + Array.from(r.rows, v => v[0].toFixed(2)).join('/')).join(', '));
  ok('Ô khác không yếu theo', all.every(([, r]) => r.other));
  ok('Thua Chằn Tinh thì nó không yếu đi', boss.rows.every(r => near(r[0], 1, .001) && near(r[1], 1, .001)), Array.from(boss.rows, v => v[0].toFixed(2)).join('/'));
}
{ // Seed: không ghi seed thì mỗi ván một khác; ghi seed thì lặp lại y nguyên
  const game = seed => { while (Date.now() === game.at) { /* chờ sang mili giây khác, như người bấm Ván mới */ } game.at = Date.now(); $(`params.set('manual','0'); params.${seed === null ? `delete('seed')` : `set('seed',${seed})`}; reset()`); return $(`JSON.stringify([state.map.map(r=>r.map(c=>c.t)), state.vung ? Object.values(state.vung).map(v=>v.map.map(r=>r.map(c=>c.t))) : 0, Array.from({length:20},()=>rng())])`); };
  const free = new Set(Array.from({ length: 6 }, () => game(null))), fixed = [1, 2, 3].map(game);
  ok('Mỗi ván mới một bản đồ và may rủi khác nhau', free.size === 6, `${free.size} ván khác nhau trong 6 ván`);
  ok('Seed khác nhau thì ván khác nhau, cùng seed thì giống hệt', new Set(fixed).size === 3 && [1, 2, 3].every(n => game(n) === fixed[n - 1]));
}
// Lưu và chơi tiếp: dừng ở một khu, lưu, mở lại như tải lại trang; trạng thái phải y nguyên và đánh nốt phải ra đúng các trận đó
if ($(`!!CH1.luu && !!CH1.choiTiep`)) {
  const KIND = 'khongGiong', view = c => vm.runInContext(`JSON.stringify({ ...state, seed, t: 0, map: state.map, battle: null, event: null, reveal: null })`, c), rows = [];
  for (const zone of $(`HOI.map(h=>h.id)`)) for (const seed of [11, 12]) {
    const a = load(src), b = load(src), A = c => vm.runInContext(c, a), B = c => vm.runInContext(c, b); let n = 0;
    a.BOT.run(seed, { ...a.BOT.KINDS[KIND], stop: () => A(`state.mode==='map' && state.hoi===${zone} && !state.loi.length`) && ++n > 3 });
    A(`CH1.luu()`); const key = A(`KHOA`), raw = a.localStorage.getItem(key), before = JSON.parse(view(a));
    B(`params.set('seed', '${seed}'); scene='title'`); b.localStorage.setItem(key, raw);
    B(`buttons=[]; scenes.title.draw(); { const n = buttons.find(b=>b.key!==2 && /Chơi tiếp/.test(b.label||'')) || buttons[0]; click={x:n.x+n.w/2,y:n.y+n.h/2}; } step()`);
    const after = JSON.parse(view(b)), diff = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(k => JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null));
    const fa = JSON.stringify(a.BOT.resume(a.BOT.KINDS[KIND]).fights), fb = JSON.stringify(b.BOT.resume(b.BOT.KINDS[KIND]).fights);
    rows.push({ zone, seed, diff, same: fa === fb, count: JSON.parse(fa).length });
  }
  ok('Lưu rồi chơi tiếp: trạng thái y nguyên ở cả các khu', rows.every(r => !r.diff.length), rows.filter(r => r.diff.length).map(r => `khu ${r.zone} seed ${r.seed} khác: ${r.diff.join(', ')}`).join('; ') || `${rows.length} lần lưu`);
  ok('Chơi tiếp từ bản lưu ra đúng các trận như không tắt máy', rows.every(r => r.same && r.count), rows.filter(r => !r.same || !r.count).map(r => `khu ${r.zone} seed ${r.seed}`).join('; ') || `${rows.reduce((s, r) => s + r.count, 0)} trận`);
  const c = load(src), key = vm.runInContext(`KHOA`, c), bad = ['{hỏng', '{}', 'null', JSON.stringify({ phien: -1, seed: 1, state: {} })].filter(v => { c.localStorage.setItem(key, v); try { return vm.runInContext(`scene='title'; buttons=[]; scenes.title.draw(); CH1.vanLuu() !== null`, c); } catch { return true; } });
  ok('Bản lưu hỏng hoặc phiên bản cũ thì bỏ qua, vẫn vào được màn đầu', !bad.length, bad.join(' '));
} else console.log('CHƯA CÓ lưu và chơi tiếp ở bản này');
// Cắt gồng
const cutTest = (realm, charging) => { fresh(); giveAll(); $(`state.team=['lacquan','tiendung','nghe','kimquy','batrieu','thanhgiong']; state.realm=${realm}; fight('boss','x',['chantinh','moctinh','ngutinh'],8); { const b=state.battle, g=b.units.find(u=>u.id==='thanhgiong'), boss=b.units.find(u=>u.id==='chantinh'); g.rage=100; boss.charging=${charging}; boss.turns=3; if(usable(g,3)){useSkill(g,3,null); b.hpNow=b.units.filter(u=>u.side===0).map(u=>u.hp); foeTurn(boss);} }`); return $(`({used:!!state.battle.hpNow, hit:state.battle.hpNow && state.battle.units.filter(u=>u.side===0).filter((u,i)=>u.hp+0<state.battle.hpNow[i]).length, log:state.battle.log})`); };
{ // Hảo cảm từ 70: hủy đòn nuốt. Dưới 70: đòn nuốt còn một nửa, chỉ cho đúng lần đó
  const swallow = (hao, ult) => { fresh(); giveAll(); return $(`(()=>{state.team=['lacquan','tiendung','nghe','kimquy','batrieu','thanhgiong'];state.realm=3;state.owned.thanhgiong.hao=${hao};fight('boss','x',['chantinh','moctinh','ngutinh'],8);
    const b=state.battle,g=b.units.find(u=>u.id==='thanhgiong'),boss=b.units.find(u=>u.id==='chantinh'),us=b.units.filter(u=>u.side===0),out=[];g.rage=100;boss.hp=boss.maxhp=1e9;
    const eat=()=>{us.forEach(u=>{u.shield=0;u.hp=u.maxhp=1e9});boss.charging=true;boss.turns=3;if(eat.ult)useSkill(g,3,null);const still=boss.charging;us.forEach(u=>{u.shield=0;u.hp=1e9});seed=77;if(still)foeTurn(boss);return us.reduce((s,u)=>s+1e9-u.hp,0)};
    eat.ult=${ult};out.push(eat());eat.ult=false;out.push(eat());return out})()`); };
  const full = swallow(30, false), at70 = swallow(70, true), at69 = swallow(69, true), at30 = swallow(30, true), part = v => v[0] / full[0];
  ok('Gióng hảo cảm 70: ngựa sắt hủy hẳn đòn nuốt', part(at70) === 0, `còn ${(part(at70) * 100).toFixed(0)}%`);
  ok('Gióng hảo cảm 69 và 30: đòn nuốt còn một nửa', [at69, at30].every(v => near(part(v), .5, .02)), `còn ${(part(at69) * 100).toFixed(0)}% và ${(part(at30) * 100).toFixed(0)}%`);
  ok('Giảm nửa chỉ cho lần gồng đó, lần sau nuốt đủ', near(at30[1] / full[1], 1, .02), `còn ${(at30[1] / full[1] * 100).toFixed(0)}%`);
}
ok('Ngựa sắt chưa dùng được trước Kim Đan', !cutTest(2, true).used);
// Trang bị
const start = (ids, realm = 2) => { fresh(); $(`state.realm=${realm}; ${JSON.stringify(ids)}.forEach(id=>state.owned[id]||join(id)); fight('yeu','x',['moctinh','hotinh'],3)`); };
start(['nghe']); ok('Lục Lạc Đồng: khiên 15% máu', near($(`(u=>u.shield/u.maxhp)(state.battle.units.find(u=>u.id==='nghe'))`), .15, .01));
ok('Tre Sắt: phá ấn (Kim Đan) mới cầm', [1, 2, 3].map(n => $(`state.realm=${n},CH1.gearOn('thanhgiong')`)).join() === 'false,false,true');
start(['thanhgiong'], 3); $(`{const g=state.battle.units.find(u=>u.id==='thanhgiong'),t=state.battle.units.find(u=>u.id==='moctinh');useSkill(g,0,t)}`); ok('Tre Sắt: đòn thường quét thêm một địch', $(`state.battle.units.filter(u=>u.side===1&&u.hp<u.maxhp).length`) === 2);
const dmg = (setup, from) => { let t = 0; for (let s = 1; s <= 300; s++) { start(['tranhungdao', 'batrieu'].slice(0), 2); $(`seed=${s};${setup}{const u=state.battle.units.find(u=>u.id==='${from}'),t=state.battle.units.find(u=>u.id==='moctinh');t.maxhp=t.hp=1e6;damage(u,t,1);state.battle.dealt=1e6-t.hp}`); t += $(`state.battle.dealt`); } return t / 300; };
const a = dmg('state.battle.round=1;', 'lacquan'), b2 = dmg('state.battle.round=4;', 'lacquan'); ok('Gươm Sát Thát: +10% trong 3 lượt', near(a / b2, 1.1, .02), (a / b2).toFixed(3));
start(['tiendung']); $(`{const t=state.battle.units.find(u=>u.id==='tiendung'),l=state.battle.units[0];l.hp=1;l.maxhp=9999;useSkill(t,1,l);state.battle.gain=(l.hp-1)/(t.atk*2.2)}`); ok('Gậy và Nón Thần: hồi máu +20%', near($(`state.battle.gain`), 1.2, .02), $(`state.battle.gain`).toFixed(3));
start(['kimquy']); $(`{const q=state.battle.units.find(u=>u.id==='kimquy');useSkill(q,1,null);state.battle.gain=state.battle.units[0].shield/(q.atk*1.3)}`); ok('Vuốt Nỏ Thần: khiên +20%', near($(`state.battle.gain`), 1.2, .03), $(`state.battle.gain`).toFixed(3));
{ $('window.keepGear=CH1.gearOn'); const base = dmg('state.battle.round=9;', 'batrieu'), none = dmg('state.battle.round=9;CH1.gearOn=()=>false;', 'batrieu'), d = 22, exp = (100 + d * 2.2) / (100 + d * .75 * 2.2); $('CH1.gearOn=window.keepGear'); ok('Giáo Voi Trắng: bỏ 25% thủ hàng trước', near(base / none, exp, .02), `đo được ${(base / none).toFixed(3)}, công thức ${exp.toFixed(3)}`); }
start(['datuong'], 2); { const base = $(`(()=>{const [l]=state.battle.units,d=state.battle.units.find(u=>u.id==='datuong'),f=state.battle.units.find(u=>u.side===1);const hit=()=>{let t=0;for(let i=0;i<4000;i++){d.shield=0;d.hp=d.maxhp=1e9;damage(f,d,1);t+=1e9-d.hp}return t};d.taunt=0;const a=hit();d.taunt=2;return hit()/a})()`); ok('Móc Voi: giảm 15% khi khiêu khích', near(base, .85, .02), base.toFixed(3)); }
start(['coctia'], 3); ok('Trống Thiên Đình: vào trận 20 nộ', $(`state.battle.units.find(u=>u.id==='coctia').rage`) === 20);
start(['coctia'], 2);
{ // công địch trước và trong lúc mưa: 15%, đúng 2 lượt của mỗi địch
  const turns = $(`(()=>{const b=state.battle,c=b.units.find(u=>u.id==='coctia'),f=b.units.find(u=>u.id==='hotinh'),t=b.units[0];const hit=()=>{const keep=seed;seed=5;t.shield=0;t.hp=t.maxhp=1e9;damage(f,t,1e4);seed=keep;return 1e9-t.hp};const base=hit();useSkill(c,1,null);const out=[];for(let i=0;i<4;i++){b.queue=[f];b.phase='next';nextTurn();out.push(hit()/base)}return out})()`);
  ok('Nghiến Răng Gọi Mưa: địch giảm 15% công trong 2 lượt', near(turns[0], .85, .01) && near(turns[1], .85, .01) && near(turns[2], 1, .01), Array.from(turns, v => v.toFixed(2)).join(', '));
}
start(['datuong'], 2); $(`{const b=state.battle,d=b.units.find(u=>u.id==='datuong');b.units[1].hp=20;useSkill(d,1,null)}`); ok('Voi Chắn Đường: khiêu khích, khiên cho đồng đội yếu nhất', $(`state.battle.units.find(u=>u.id==='datuong').taunt>0 && state.battle.units[1].shield>0 && state.battle.units[0].shield===0`));
fresh(); $(`fight('yeu','x',['moctinh'],1)`); ok('Trận quá dài: sát thương cả hai bên tăng dần', (() => { const hit = (n, side) => $(`(()=>{const b=state.battle;b.round=${n};seed=9;const f=b.units.find(u=>u.side===${side}),t=b.units.find(u=>u.side!==${side});t.shield=0;t.hp=t.maxhp=1e9;damage(f,t,1e4);return 1e9-t.hp})()`); return [0, 1].every(x => hit(60, x) > hit(40, x) && hit(40, x) > hit(1, x) * 1.05); })());

console.log(`Bản game ${src.hash}${src.missing.length ? ', thiếu ' + src.missing.join(', ') : ''}\n${out.join('\n')}\n\n${out.filter(l => l.startsWith('ĐẠT')).length}/${out.filter(l => !l.startsWith('CHỜ')).length} đạt, ${out.filter(l => l.startsWith('CHỜ')).length} chờ quyết`);
