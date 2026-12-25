// PROTOTYPE - NOT FOR PRODUCTION
// Hai ván trọn trong Chromium, mỗi ván một hồ sơ trình duyệt mới, tắt bộ nhớ tạm, vòng lặp thật (không manual=1).
// Bấm chuột thật ở màn đầu và màn cuối; ở giữa người máy bấm nút. Một thắng một thua trùm.
// Dùng: PLAYWRIGHT=... CHROMIUM=... node sim/cuoi.js [seed bắt đầu]
'use strict';
const path = require('path'), { files, load, GAME } = require('./load.js'), { chromium } = require(process.env.PLAYWRIGHT);
const URL0 = 'http://127.0.0.1:8128', OUT = path.join(GAME, 'evidence', 'moc-a', 'man');
(async () => {
  const src = files(), node = load(src), browser = await chromium.launch({ executablePath: process.env.CHROMIUM }), pick = {};
  const from = +process.argv[2] || 200001;
  for (let seed = from; (!pick.thang || !pick.thua) && seed < from + 400; seed++) { const l = node.BOT.run(seed, node.BOT.KINDS.giongThan); if (l.fights.at(-1)?.kind === 'boss') pick[l.won ? 'thang' : 'thua'] ??= seed; }
  console.log('Bản game', src.hash);
  if (!pick.thang || !pick.thua) console.log('Không tìm được đủ một ván thắng và một ván thua', pick);
  let failed = false;
  await Promise.all(Object.entries(pick).map(async ([name, seed]) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } }), page = await context.newPage(), bad = [];
    const cdp = await context.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.clearBrowserCache'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    page.on('console', m => ['error', 'warning'].includes(m.type()) && bad.push(m.text())); page.on('pageerror', e => bad.push('pageerror: ' + e.message));
    page.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url())); page.on('request', r => !r.url().startsWith(URL0) && !r.url().startsWith('data:') && bad.push('gọi mạng ngoài: ' + r.url()));
    const shot = f => page.screenshot({ path: path.join(OUT, `cuoi-${name}-${f}.jpg`), type: 'jpeg', quality: 88 }), see = () => page.evaluate(() => ({ scene, mode: state.mode, month: state.month }));
    await page.goto(`${URL0}/?seed=${seed}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
    const steps = [(await see()).scene]; await shot('1-man-dau');
    await page.mouse.click(640, 611); await page.waitForTimeout(500); steps.push(Object.values(await see()).slice(0, 2).join('/')); await shot('2-vao-game');
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    const log = await page.evaluate(seed => JSON.parse(JSON.stringify(BOT.run(seed, BOT.KINDS.giongThan))), seed);
    await page.waitForTimeout(1500); const end = await see(); steps.push(`${end.scene}/${end.mode}`); await shot('3-man-ket');
    await page.mouse.click(640, 611); await page.waitForTimeout(300); if ((await see()).scene === 'play' && name === 'thua') { await page.keyboard.press('Enter'); await page.waitForTimeout(400); }
    const after = await see(); steps.push(`${after.scene}/${after.mode}`); await shot('4-sau-man-ket');
    const same = JSON.stringify(log.fights) === JSON.stringify(JSON.parse(JSON.stringify(node.BOT.run(seed, node.BOT.KINDS.giongThan))).fights);
    const good = !bad.length && same && !log.problems.length && log.won === (name === 'thang'); if (!good) failed = true;
    console.log(`${name}: seed ${seed}, ${log.fights.length} trận, tháng ${log.month}, ${log.won ? 'thắng' : 'thua'} trùm; ${steps.join(' → ')}; ${same ? 'khớp bản Node' : 'KHÁC bản Node'}; console và mạng ${bad.length ? 'CÓ LỖI: ' + [...new Set(bad)].join(' | ') : 'sạch'}${log.problems.length ? '; ' + log.problems.join('; ') : ''}`);
    await context.close();
  }));
  await browser.close(); if (failed || !pick.thang || !pick.thua) process.exitCode = 1;
})();
