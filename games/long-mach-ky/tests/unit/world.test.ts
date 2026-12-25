import { expect, test } from 'vitest';
import { EVENTS, NPCS, REGIONS } from '../../src/core/config';
import { findPath, generate, reachable } from '../../src/core/world';
for (const r of REGIONS) test(`500 bản đồ ${r.name} đều đi tới mọi nơi`, () => { const n = NPCS.filter((x) => x.region === r.id).map((x) => x.id), e = EVENTS.filter((x) => x.region === r.id).map((x) => x.id).slice(0, r.sites.event); for (let i = 0; i < 500; i++) { const m = generate(r.id, i * 7919, n, e); expect(reachable(m)).toBe(true); if (i % 50 === 0) for (const q of m.sites) expect(findPath(m, m.start, q)).not.toBeNull(); expect(new Set(m.sites.map((q) => q.y * m.size + q.x)).size).toBe(m.sites.length); } }, 60000);
