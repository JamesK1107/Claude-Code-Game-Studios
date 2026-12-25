import type { Page } from '@playwright/test';
export async function open(page: Page, set: Record<string, unknown> = {}): Promise<string[]> {
  const bad: string[] = []; page.on('pageerror', (e) => bad.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); });
  // Pulsing buttons never count as stable for the test tool.
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>.pulse{animation:none!important}</style>')));
  await page.addInitScript((v) => localStorage.setItem('lmk-settings', JSON.stringify({ music: 0, sfx: 0, ...v })), { speed: 6, cutin: 'short', ...set }); await page.goto('/'); await page.locator('.startbtn').waitFor(); return bad;
}
export async function begin(page: Page): Promise<void> { await page.locator('.startbtn').click(); await page.getByRole('button', { name: 'Bắt đầu mới' }).first().click(); await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click(); await page.locator('.story').waitFor(); }
export async function skipStory(page: Page, wait = 4000): Promise<void> { await page.locator('.story').first().waitFor({ timeout: wait }).catch(() => undefined); while (await page.locator('.story').count()) { const pick = page.locator('.storypick .choice').first(); await (await pick.count() ? pick : page.locator('.story .skip')).click({ timeout: 2000 }).catch(() => undefined); await page.waitForTimeout(350); } }
/** Hits the drum three times. It shakes with every hit, so waiting for it to stand still can take forever on a slow machine. */
export async function drum(page: Page): Promise<void> { for (let i = 0; i < 3; i++) await page.locator('.drumbtn').click({ force: true }); }
/** Plays the current battle by hand: picks the last usable skill, then a target. Returns the result dialog title. */
export async function battle(page: Page, manual = true): Promise<string> {
  if (!manual && (await page.locator('.bmenu .btn[aria-pressed=false]').count())) await page.locator('.bmenu .btn[aria-pressed=false]').click();
  const end = Date.now() + 40_000;
  while (Date.now() < end) {
    if (await page.locator('.dialog h2').count()) return (await page.locator('.dialog h2').first().innerText()).trim();
    if (manual) await page.evaluate(() => { const sk = [...document.querySelectorAll<HTMLElement>('.sk:not(.off):not(.pas)')], last = sk[sk.length - 1]; if (!last) return; if (!last.classList.contains('on')) last.click(); else (document.querySelector<HTMLElement>('.ubar.pick') ?? last).click(); });
    await page.waitForTimeout(90);
  }
  throw new Error('Trận quá lâu');
}
/** Takes the Cao Biền fight to the moment he wipes the names, answers every question with `pick`, then leaves him one blow from the end. */
export async function names(page: Page, pick: (n: number, right: number) => number = (_, r) => r): Promise<number> {
  await page.locator('.ord').first().waitFor(); await page.evaluate(() => { const b = (window as any).__battle, k = b.units.find((u: any) => u.boss); k.stats.hp *= 1000; k.stats.atk = 1; k.hp = Math.ceil(k.stats.hp / 2) + 1; }); let n = 0;
  for (const end = Date.now() + 45_000; Date.now() < end; ) {
    if (await page.evaluate(() => (window as any).__lmk.app.s.flags.story_c18)) { await page.evaluate(() => { (window as any).__battle.units.find((u: any) => u.boss).hp = 1; }); return n; }
    if (await page.locator('.storypick').count()) { const r = await page.evaluate(() => (window as any).__battle.asking.right); await page.locator('.storypick .choice').nth(pick(n++, r)).click(); } else if (await page.locator('.story .skip').count()) await page.locator('.story .skip').click({ timeout: 1000 }).catch(() => undefined);
    await page.waitForTimeout(150);
  }
  throw new Error('Chưa gọi lại đủ tên');
}
