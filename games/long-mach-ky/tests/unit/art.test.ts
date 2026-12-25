import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import sharp from 'sharp';
// @ts-expect-error plain script without types
import { samples } from '../samples.mjs';
sharp.cache(false); // Windows cannot delete a file that sharp still holds open.
type E = { u: string; w: number; h: number; px: number; py: number; k?: number; nine?: number[]; face?: string };
const dir = mkdtempSync(join(tmpdir(), 'lmk-art-')), src = join(dir, 'in'), out = join(dir, 'out'); let ix: Record<string, E>, log = '';
const run = (cmd: string): string => { try { return execFileSync('node', ['tools/art.mjs', cmd], { env: { ...process.env, ART_SRC: src, ART_OUT: out }, encoding: 'utf8' }); } catch (e) { return (e as { stdout: string }).stdout; } };
beforeAll(async () => { await samples(src); log = run('check'); ix = JSON.parse(readFileSync(join(out, 'index.json'), 'utf8')); }, 60000); afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
describe('đường ống art', () => {
  test('ảnh đúng chuẩn giữ chân ở đúng vạch đất', () => { const e = ix['heroes/thach_sanh/attack']; expect([e.w, e.h]).toEqual([512, 512]); expect(e.py).toBeCloseTo(0.9375, 3); expect(e.k).toBeUndefined(); });
  test('ảnh sai kích thước, nền trắng: tách nền, tìm chân, cân lại chiều cao', async () => { const e = ix['heroes/truong_chi/idle']; expect(e.py).toBeGreaterThan(0.95); expect(e.k).toBeCloseTo(0.86, 2); const { data } = await sharp(join(out, e.u)).raw().toBuffer({ resolveWithObject: true }); expect(data[3]).toBe(0); expect(log).toContain('tự tách nền phẳng'); });
  test('tên viết hoa và gạch ngang vẫn nhận ra, hình nhỏ được phóng cho bằng các tướng khác', () => { const e = ix['heroes/mai_an_tiem/idle']; expect(e.k).toBeCloseTo(0.86, 2); expect(e.py).toBeCloseTo(1, 1); expect(e.h).toBeGreaterThan(e.w); });
  test('không có trong manifest vẫn dùng được, có thì manifest được ưu tiên', () => { expect(ix['map/phong_chau/terrain/plain']).toBeTruthy(); expect(ix['ui/panel_main'].nine).toEqual([52, 52, 52, 52]); expect(ix['enemies/binh_dau/idle'].face).toBe('left'); });
  test('tên lạ bị báo lỗi và không lọt vào game', () => { expect(log).toMatch(/LỖI .*khong_co_that/); expect(ix['heroes/khong_co_that/idle']).toBeUndefined(); });
  test('chạy lại không làm gì thừa, mọi file trong danh sách đều có thật', () => { run('build'); expect(JSON.parse(readFileSync(join(out, 'index.json'), 'utf8'))).toEqual(ix); for (const e of Object.values(ix)) expect(existsSync(join(out, e.u))).toBe(true); });
});
