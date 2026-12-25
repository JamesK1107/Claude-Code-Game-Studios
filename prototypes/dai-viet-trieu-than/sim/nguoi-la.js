// PROTOTYPE - NOT FOR PRODUCTION
// Bộ ảnh cho bài "người lạ": đúng những gì người chơi thấy, không ghi chú. Kèm bài lưu ván thật: tắt trang, mở lại, chơi tiếp.
// Dùng: PLAYWRIGHT=... CHROMIUM=... node sim/nguoi-la.js [seed]
'use strict';
const fs = require('fs'), path = require('path'), { files, GAME } = require('./load.js'), { chromium } = require(process.env.PLAYWRIGHT);
const URL0 = 'http://127.0.0.1:8128', OUT = path.join(GAME, 'evidence', 'moc-a', 'nguoi-la'), SEED = +process.argv[2] || 1;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); console.log('Bản game', files().hash);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const open = async () => { const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('LỖI TRANG', e.message)); await p.goto(`${URL0}/?manual=1&seed=${SEED}`, { waitUntil: 'networkidle' }); await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); return p; };
  const shot = async (p, name) => { await p.evaluate(() => scenes[scene].draw()); await p.waitForTimeout(400); await p.evaluate(() => scenes[scene].draw()); await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 90 }); console.log(name, await p.evaluate(() => `${scene}/${state.mode}, hồi ${state.hoi}, tháng ${state.month}, đội ${state.team.length}`)); };
  const wait = (p, cond) => p.evaluate(c => { const f = new Function('return ' + c), go = () => eval(c); let g = 0; while (!go() && g++ < 20000) step(); return g; }, cond);
  { // trận: lượt mình, lượt địch, tự đánh
    const p = await open(); await p.evaluate(s => BOT.run(s, { ...BOT.KINDS.khongGiong, stop: () => state.mode === 'battle' && state.team.length >= 4 && state.hoi >= 3 }), SEED);
    await wait(p, `state.battle.phase==='input' && state.battle.round>=2 || (state.battle.phase==='input' && (autoHero(state.battle.actor), false))`); await shot(p, '1-luot-minh');
    await wait(p, `state.battle.phase!=='input' && state.battle.actor && state.battle.actor.side===1 || (state.battle.phase==='input' && (autoHero(state.battle.actor), false))`); await p.evaluate(() => { for (let i = 0; i < 8; i++) step(); }); await shot(p, '2-luot-dich');
    await p.evaluate(() => { if (!state.auto) toggleAuto(); for (let i = 0; i < 50; i++) step(); }); await shot(p, '3-tu-danh'); await p.close();
  }
  { // bản đồ khu, bản đồ chương, triệu hồi
    const p = await open(); await p.evaluate(s => BOT.run(s, { ...BOT.KINDS.khongGiong, stop: () => state.mode === 'map' && state.hoi === 3 && state.points >= 100 && !state.loi.length }), SEED);
    await p.evaluate(() => { for (let i = 0; i < 90; i++) step(); }); await shot(p, '6-ban-do-khu');
    await p.evaluate(() => { CH1.moChuong(); for (let i = 0; i < 30; i++) step(); }); await shot(p, '5-ban-do-chuong');
    await p.evaluate(() => { state.mode = 'summon'; for (let i = 0; i < 30; i++) step(); BOT.talk(); }); await shot(p, '4-trieu-hoi'); await p.close();
  }
  { const p = await open(); await p.evaluate(s => { for (let k = s; k < s + 60; k++) { BOT.run(k, { ...BOT.KINDS.chiDanhNhanh, stop: () => state.mode === 'defeat' }); if (scene === 'play' && state.mode === 'defeat') break; } }, SEED); await shot(p, '7-thua'); await p.close(); }
  { // lưu ván: trang thật, không seed, không manual; tắt trang rồi mở lại cùng hồ sơ trình duyệt
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } }), start = async () => { const p = await context.newPage(); await p.goto(URL0 + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(400); return p; };
    const a = await start(); await a.keyboard.press('Enter'); await a.waitForTimeout(300); await a.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    const map1 = await a.evaluate(() => JSON.stringify(state.map.map(r => r.map(c => c.t)))), snap = () => JSON.stringify({ ...state, seed, t: 0, map: 0, battle: 0, event: 0, reveal: 0 });
    await a.evaluate(() => { CONFIG.turn_delay.value = .02; BOT.resume({ ...BOT.KINDS.khongGiong, stop: () => state.mode === 'map' && state.hoi === 3 && !state.loi.length }); }); await a.waitForTimeout(500);
    const was = await a.evaluate(snap); await a.close(); const b = await start(); await b.screenshot({ path: path.join(OUT, '..', 'man', 'man-dau-co-van-luu.jpg'), type: 'jpeg', quality: 88 }); await b.keyboard.press('Enter'); await b.waitForTimeout(400); const now = await b.evaluate(snap);
    const A = JSON.parse(was), B = JSON.parse(now), diff = Object.keys(A).filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k]));
    console.log(diff.length ? 'HỎNG lưu thật, khác: ' + diff.map(k => `${k} (${JSON.stringify(A[k])?.slice(0, 60)} → ${JSON.stringify(B[k])?.slice(0, 60)})`).join('; ') : `ĐẠT  Tắt trang, mở lại, Enter: đúng ván cũ (hồi ${B.hoi}, tháng ${B.month})`); await context.close();
    const maps = new Set([map1]); for (let i = 0; i < 4; i++) { const c = await browser.newContext(), p = await c.newPage(); await p.goto(URL0 + '/', { waitUntil: 'networkidle' }); await p.keyboard.press('Enter'); await p.waitForTimeout(200); maps.add(await p.evaluate(() => JSON.stringify([seed]))); await c.close(); }
    console.log(maps.size === 5 ? 'ĐẠT ' : 'HỎNG', 'Mỗi người mở game được ván khác nhau');
  }
  await browser.close();
})();
