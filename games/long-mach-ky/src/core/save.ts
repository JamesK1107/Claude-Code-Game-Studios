import { SAVE_VERSION, type GameState } from './game';
export interface SaveFile { app: 'long-mach-ky'; version: number; sum: string; body: string }
export function checksum(t: string): string { let a = 1, b = 0; for (let i = 0; i < t.length; i++) { a = (a + t.charCodeAt(i)) % 65521; b = (b + a) % 65521; } return ((b << 16) | a).toString(16); }
export function pack(s: GameState): SaveFile { const body = JSON.stringify(s); return { app: 'long-mach-ky', version: s.version, sum: checksum(body), body }; }
/** Steps that bring an older save to the current version, keyed by the version they start from. */
const MIGRATIONS: Record<number, (s: Record<string, unknown>) => void> = {
  0: (s) => { s.month ??= { n: 0, bought: {}, stats: {}, claimed: [] }; s.achieved ??= []; },
};
export function unpack(f: unknown): GameState {
  const x = f as SaveFile;
  if (!x || x.app !== 'long-mach-ky' || typeof x.body !== 'string') throw new Error('Đây không phải file save của Long Mạch Ký');
  if (checksum(x.body) !== x.sum) throw new Error('File save bị hỏng');
  const s = JSON.parse(x.body) as GameState;
  if (s.version > SAVE_VERSION) throw new Error('File save từ phiên bản mới hơn');
  while (s.version < SAVE_VERSION) { MIGRATIONS[s.version]?.(s as unknown as Record<string, unknown>); s.version++; }
  return s;
}
