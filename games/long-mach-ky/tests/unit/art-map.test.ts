import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import sharp from 'sharp';
sharp.cache(false); // Windows cannot delete a file that sharp still holds open.
const dir = mkdtempSync(join(tmpdir(), 'lmk-map-')), src = join(dir, 'in'), out = join(dir, 'out');
type E = { w: number; h: number; py: number; k?: number };
/** A dark block standing on the ground line. x0..y1 are shares of the canvas. */
const put = async (key: string, w: number, h: number, [x0, y0, x1, y1]: number[], root = src): Promise<void> => { const f = join(root, `${key}.png`); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect x="${x0 * w}" y="${y0 * h}" width="${(x1 - x0) * w}" height="${(y1 - y0) * h}" fill="#334455"/></svg>`)).png().toBuffer()); };
const run = (cmd: string, from = src, to = out) => spawnSync('node', ['tools/art.mjs', cmd], { env: { ...process.env, ART_SRC: from, ART_OUT: to }, encoding: 'utf8' });
const index = (to = out): Record<string, E> => JSON.parse(readFileSync(join(to, 'index.json'), 'utf8'));
let ix: Record<string, E>;
beforeAll(async () => {
  await put('heir/male/map_front', 512, 512, [0.3, 0.08, 0.7, 0.9375]); await put('heir/male/map_back', 900, 1400, [0.2, 0.3, 0.8, 0.8]);
  await put('map/phong_chau/sites/shrine', 512, 512, [0.1, 0.44, 0.9, 0.9375]); await put('map/phong_chau/sites/village', 1024, 1024, [0.1, 0.44, 0.9, 0.9375]);
  const tree = join(src, 'map/phong_chau/props/tree_a.png'); mkdirSync(dirname(tree), { recursive: true });
  writeFileSync(tree, await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="500"><path d="M150 0L300 500H0Z" fill="#334455"/></svg>')).png().toBuffer()); run('build'); ix = index();
}, 30000);
afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
/** Height on the map, as a share of one board: the figure's own height once pivot and k are applied. */
const tall = (e: E, share: number): number => share * (e.k ?? 1);
describe('cỡ ảnh trên bản đồ', () => {
  test('Hoàng Tự nhìn trước và nhìn sau cao bằng nhau dù khung ảnh khác nhau', () => { expect(tall(ix['heir/male/map_front'], 0.8575)).toBeCloseTo(0.86, 1); expect(tall(ix['heir/male/map_back'], 1)).toBeCloseTo(0.86, 2); });
  test('cùng một ngôi làng vẽ khung 512 hay 1024 thì to như nhau', () => { expect(tall(ix['map/phong_chau/sites/village'], 1)).toBeCloseTo(tall(ix['map/phong_chau/sites/shrine'], 0.4975), 1); });
  test('ảnh cắt sát mép không to hơn cỡ lớn nhất của khung chuẩn', () => { const k = tall(ix['map/phong_chau/props/tree_a'], 1); expect(k).toBeLessThanOrEqual(0.9375); expect(k).toBeGreaterThan(0.9); });
});
describe('art:check', () => {
  test('chú ý thì cho qua, lỗi thì chặn', async () => {
    const a = join(dir, 'a'), b = join(dir, 'b'); await put('heroes/tam/idle', 700, 900, [0.2, 0.1, 0.8, 0.95], a); const ok = run('check', a, join(dir, 'ao')); expect(ok.stdout).toContain('CHÚ Ý'); expect(ok.status).toBe(0);
    await put('heroes/khong_co/idle', 64, 64, [0, 0, 1, 1], b); const no = run('check', b, join(dir, 'bo')); expect(no.stdout).toContain('LỖI'); expect(no.status).toBe(1);
  });
  test('thẻ có nền kín không bị báo lỗi', async () => {
    const c = join(dir, 'c'), full = [0, 0, 1, 1], paint = async (key: string): Promise<void> => { await put(key, 1024, 1536, full, c); };
    for (const k of ['heroes/tam/card', 'heroes/tam_awakened/card', 'heir/male/card', 'bosses/moc_tinh/card']) await paint(k); const ok = run('check', c, join(dir, 'co')); expect(ok.stdout).not.toMatch(/LỖI|CHÚ Ý/); expect(ok.status).toBe(0); expect(Object.keys(index(join(dir, 'co')))).toHaveLength(4); expect(index(join(dir, 'co'))['heroes/tam/card'].h).toBe(1080);
  });
  test('bản build có chạy art:check', () => { expect(JSON.parse(readFileSync('package.json', 'utf8')).scripts.build).toContain('art:check'); });
});
