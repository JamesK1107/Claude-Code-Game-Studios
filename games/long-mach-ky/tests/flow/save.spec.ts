import { expect, test, type Page } from '@playwright/test';
import type { SaveFile } from '../../src/core/save';
import { open } from './driver';

/** Build a real save inside the page: Playwright cannot load the game's JSON imports itself, the dev server can. */
const make = (page: Page, name: string, kind: 'good' | 'damaged' | 'newer' | 'demo'): Promise<SaveFile> => page.evaluate(async ([n, k]) => {
  const load = (path: string): Promise<any> => import(/* @vite-ignore */ path);
  const G = await load('/src/core/game.ts'), S = await load('/src/core/save.ts'), s = G.newGame(1, n);
  s.flags.prologue = true; if (k === 'newer') s.version = G.SAVE_VERSION + 1; if (k === 'demo') s.version = 1;
  const f = S.pack(s); return k === 'damaged' ? { ...f, body: f.body.slice(0, -20) } : f;
}, [name, kind] as const);

/** Write raw records straight into the browser database, the way a broken write would leave them. */
async function seed(page: Page, records: Record<string, unknown>): Promise<void> {
  await page.evaluate((recs) => new Promise<void>((ok, no) => {
    const r = indexedDB.open('long-mach-ky', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('saves');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('saves', 'readwrite'); for (const [k, v] of Object.entries(recs)) t.objectStore('saves').put(v, k); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => no(t.error); };
  }), records);
  await page.reload();
}
const stored = (page: Page, key: string): Promise<unknown> => page.evaluate((k) => new Promise((ok, no) => {
  const r = indexedDB.open('long-mach-ky', 1); r.onerror = () => no(r.error);
  r.onsuccess = () => { const q = r.result.transaction('saves').objectStore('saves').get(k); q.onsuccess = () => { r.result.close(); ok(q.result); }; };
}), key);
const card = (page: Page, i: number) => page.locator('.cards3 .card').nth(i);

test('save hỏng cả hai bản không hiện thành ô trống', async ({ page }) => {
  await open(page);
  const main = await make(page, 'Hỏng', 'damaged'), bak = await make(page, 'Hỏng cũ', 'damaged');
  await seed(page, { '1': main, '1.bak': bak });

  await page.locator('.startbtn').click();

  await expect(card(page, 0)).toContainText('bị hỏng');
  await expect(card(page, 0).getByRole('button', { name: 'Bắt đầu mới' })).toHaveCount(0);
  await expect(card(page, 1).getByRole('button', { name: 'Bắt đầu mới' })).toBeVisible();
  const down = page.waitForEvent('download');
  await card(page, 0).getByRole('button', { name: 'Tải file gốc' }).click();
  expect((await down).suggestedFilename()).toContain('long-mach-ky-1');
  expect(await stored(page, '1')).toEqual(main);
  await page.screenshot({ path: 'test-results/shots/save-damaged.png' });
});

test('save từ bản mới hơn được giữ nguyên dù còn bản dự phòng cũ', async ({ page }) => {
  await open(page);
  const main = await make(page, 'Tương lai', 'newer');
  await seed(page, { '1': main, '1.bak': await make(page, 'Bản cũ', 'good') });

  await page.locator('.startbtn').click();

  await expect(card(page, 0)).toContainText('mới hơn');
  await expect(card(page, 0).getByRole('button', { name: 'Chơi tiếp' })).toHaveCount(0);
  expect(await stored(page, '1')).toEqual(main);
});

test('chơi tiếp từ bản dự phòng vẫn giữ lại bản hỏng', async ({ page }) => {
  await open(page);
  const main = await make(page, 'Hỏng', 'damaged'), bak = await make(page, 'Còn tốt', 'good');
  await seed(page, { '1': main, '1.bak': bak });

  await page.locator('.startbtn').click();
  await card(page, 0).getByRole('button', { name: 'Chơi tiếp' }).click();
  await page.locator('.world').waitFor();
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });

  await expect.poll(() => stored(page, '1.bad')).toEqual([main]);
  expect(await stored(page, '1.bak')).toEqual(bak);
  expect(((await stored(page, '1')) as SaveFile).body).toContain('Còn tốt');
});

test('save bản demo được giữ nguyên, chỉ tải về hoặc xoá', async ({ page }) => {
  await open(page); const main = await make(page, 'Lạc Demo', 'demo'); await seed(page, { '1': main }); await page.locator('.startbtn').click();
  await expect(card(page, 0)).toContainText('Hành trình của bản demo'); await expect(card(page, 0).getByRole('button')).toHaveText(['Tải file gốc', 'Xóa']);
  expect(await stored(page, '1')).toEqual(main); await page.screenshot({ path: 'test-results/shots/s01-demo-save.png' });
  await card(page, 1).getByRole('button', { name: 'Bắt đầu mới' }).click(); await expect(page.getByLabel('Tên Hoàng tử')).toBeVisible();
  await expect(page.getByText('Công chúa')).toHaveCount(0); await page.screenshot({ path: 'test-results/shots/s01-create.png' });
});
