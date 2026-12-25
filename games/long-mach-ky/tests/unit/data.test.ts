import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { ECO, EVENTS, MATERIALS, NPCS, REALMS, REGIONS, STORY, TASKS, ACHIEVEMENTS } from '../../src/core/config';
import { ENEMIES, HEIR, HEROES, SEALS } from '../../src/core/content';
import { STATUS, skillText } from '../../src/ui/text';
import { spec } from '../../tools/art-spec.mjs';
const ids = new Set([...HEROES, ...ENEMIES].map((x) => x.id)), keys = new Set(spec().map((x: { key: string }) => x.key));
const okGive = (g: object = {}): boolean => Object.keys(g).every((k) => k in MATERIALS || (k.startsWith('shard:') && HEROES.some((h) => h.id === k.slice(6))));
describe('dữ liệu', () => {
  test('không trùng mã', () => { expect(ids.size).toBe(HEROES.length + ENEMIES.length); for (const l of [EVENTS, NPCS, SEALS.sets, TASKS, ACHIEVEMENTS]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length); });
  test('đủ 24 tướng, mỗi tướng 3 chiêu, có nguồn và lời thoại', () => { expect(HEROES).toHaveLength(24); for (const h of HEROES) { expect(h.skills, h.id).toHaveLength(3); expect(h.lore.src, h.id).toBeTruthy(); expect(h.voice.length, h.id).toBeGreaterThan(0); } });
  test('chiêu nào cũng có mô tả đọc được và trạng thái có tên', () => { for (const s of [...HEROES, ...ENEMIES].flatMap((x) => x.skills).concat(HEIR.skills, HEIR.basic)) { const t = skillText(s); expect(t.length, s.name).toBeGreaterThan(8); expect(t, s.name).not.toMatch(/undefined|NaN/); for (const f of s.effects ?? []) if (f.t === 'status') expect(STATUS[f.s]).toBeTruthy(); } });
  test('vùng, sự kiện, cảnh giới chỉ dùng quái có thật', () => { for (const r of REGIONS) for (const e of [...r.enemies, r.boss]) expect(ids.has(e), e).toBe(true); for (const w of [...EVENTS.flatMap((e) => e.choices.flatMap((c) => c.fight?.waves ?? [])), ...REALMS.flatMap((r) => r.trial?.waves ?? [])]) for (const e of w) expect(ids.has(e), e).toBe(true); });
  test('phần thưởng và giá chỉ dùng vật phẩm có thật', () => { for (const e of EVENTS) for (const c of e.choices) for (const g of [c.give, c.cost, c.need]) expect(okGive(g), e.id).toBe(true); for (const x of [...ECO.shop, ...TASKS, ...ACHIEVEMENTS]) expect(okGive(x.give), x.id).toBe(true); });
  test('sự kiện nào cũng có một lựa chọn không cần điều kiện', () => { for (const e of EVENTS) expect(e.choices.some((c) => !c.need && !c.fight), e.id).toBe(true); });
  test('cảnh truyện chỉ gọi ảnh có trong danh sách art', () => { for (const [k, l] of Object.entries(STORY)) for (const p of l) if (p.bg) expect(keys.has(p.bg), `${k}: ${p.bg}`).toBe(true); });
  test('danh sách art khớp tài liệu', () => { const l = spec(); expect(l.filter((x: { optional?: boolean }) => !x.optional)).toHaveLength(551); if (existsSync('docs/ART_REQUESTS.md')) expect(readFileSync('docs/ART_REQUESTS.md', 'utf8')).toContain('Tổng: 551 ảnh'); });
  test('tỉ lệ gọi cộng lại bằng 100%', () => { const r = ECO.summon.rates; expect(r.R + r.SR + r.SSR).toBeCloseTo(1, 10); });
});
