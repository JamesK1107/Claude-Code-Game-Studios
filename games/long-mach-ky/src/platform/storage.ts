import { pack, unpack, type SaveFile } from '../core/save';
import type { GameState } from '../core/game';
/** Saves live in IndexedDB. Each slot keeps the last two versions, so a broken write never loses the game. */
let dbp: Promise<IDBDatabase> | null = null;
const memory = new Map<string, SaveFile>();
function db(): Promise<IDBDatabase> { return (dbp ??= new Promise((ok, no) => { const r = indexedDB.open('long-mach-ky', 1); r.onupgradeneeded = () => r.result.createObjectStore('saves'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); }
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('saves', mode), r = f(t.objectStore('saves')); t.oncomplete = () => ok(r ? r.result : undefined); t.onerror = t.onabort = () => no(t.error); }); }
export const SLOTS = ['1', '2', '3'];
export let persistent = true;
export async function save(slot: string, s: GameState): Promise<void> {
  const f = pack(s);
  try { await run('readwrite', (o) => { const r = o.get(slot) as IDBRequest<SaveFile | undefined>; r.onsuccess = () => { if (r.result) o.put(r.result, `${slot}.bak`); o.put(f, slot); }; }); } catch { persistent = false; memory.set(slot, f); }
}
export async function load(slot: string): Promise<{ s: GameState; restored: boolean } | null> {
  for (const k of [slot, `${slot}.bak`]) { let f: SaveFile | undefined; try { f = (await run('readonly', (o) => o.get(k) as IDBRequest<SaveFile>)) ?? memory.get(k); } catch { f = memory.get(k); } if (!f) continue; try { return { s: unpack(f), restored: k !== slot }; } catch (e) { console.warn(`Save ${k}: ${(e as Error).message}`); } }
  return null;
}
export async function remove(slot: string): Promise<void> { memory.delete(slot); try { await run('readwrite', (o) => { o.delete(slot); o.delete(`${slot}.bak`); }); } catch { /* memory only */ } }
export const exportText = (s: GameState): string => JSON.stringify(pack(s));
export const importText = (t: string): GameState => { let x: unknown; try { x = JSON.parse(t); } catch { throw new Error('File không đúng định dạng'); } return unpack(x); };
export function askPersist(): void { void navigator.storage?.persist?.().catch(() => false); }

export interface Settings { music: number; sfx: number; speed: number; auto: boolean; cutin: 'full' | 'short' | 'off'; reduced: boolean; numbers: boolean; big: boolean }
export const settings: Settings = { music: 0.6, sfx: 0.8, speed: 1, auto: false, cutin: 'full', reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, numbers: true, big: false };
export function loadSettings(): void { try { Object.assign(settings, JSON.parse(localStorage.getItem('lmk-settings') ?? '{}')); } catch { /* defaults */ } }
export function saveSettings(): void { try { localStorage.setItem('lmk-settings', JSON.stringify(settings)); } catch { /* private mode */ } }
