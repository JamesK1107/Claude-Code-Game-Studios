// PROTOTYPE - NOT FOR PRODUCTION
// Chụp màn đột phá và đội hình khi có đủ 9 tướng; báo nút nằm ngoài màn. Cần env PLAYWRIGHT, CHROMIUM như check.js.
'use strict';
const path = require('path'), { chromium } = require(process.env.PLAYWRIGHT);
(async () => {
  const br = await chromium.launch({ executablePath: process.env.CHROMIUM }), p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('LỖI', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto('file:///' + path.resolve(__dirname, '../index.html').replace(/\\/g, '/') + '?manual=1&seed=2'); await p.waitForTimeout(1500);
  for (const mode of ['unseal', 'team']) {
    console.log(mode, await p.evaluate(m => {
      reset(); scene = 'play'; state.realm = 3;
      ['nghe', 'batrieu', 'datuong', 'kimquy', 'coctia', 'tranhungdao', 'thanhgiong'].forEach(id => state.owned[id] || join(id));
      state.mode = m; buttons = []; scenes[scene].draw();
      return JSON.stringify({ tuong: Object.keys(state.owned).length, nut: buttons.length, ngoai: buttons.filter(b => b.x < 0 || b.y < 0 || b.x + b.w > 1280 || b.y + b.h > 720).map(b => b.label) });
    }, mode));
    await p.screenshot({ path: path.resolve(__dirname, `../evidence/moc-a/man/${mode}-9.jpg`), type: 'jpeg', quality: 85 });
  }
  await br.close();
})();
