import { pack, planWrite, readSlot, unpack, type SaveFile, type SlotFiles, type SlotRead } from '../core/save';
import type { GameState } from '../core/game';
/** Saves live in IndexedDB. Each slot keeps the last two versions, and unreadable saves are set aside instead of overwritten. */
let dbp: Promise<IDBDatabase> | null = null;
const memory = new Map<string, SaveFile>();
function db(): Promise<IDBDatabase> { return (dbp ??= new Promise((ok, no) => { const r = indexedDB.open('long-mach-ky', 1); r.onupgradeneeded = () => r.result.createObjectStore('saves'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); }
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('saves', mode), r = f(t.objectStore('saves')); t.oncomplete = () => ok(r ? r.result : undefined); t.onerror = t.onabort = () => no(t.error); }); }
export const SLOTS = ['1', '2', '3'];
export let persistent = true;
export type Saved = 'ok' | 'memory' | 'kept';
const keys = (slot: string): { main: string; bak: string; bad: string } => ({ main: slot, bak: `${slot}.bak`, bad: `${slot}.bad` });
/** Reads the three records of a slot inside one transaction, then hands them over. */
function readFiles(o: IDBObjectStore, slot: string, then: (d: SlotFiles) => void): void {
  const k = keys(slot), main = o.get(k.main), bak = o.get(k.bak), bad = o.get(k.bad);
  bad.onsuccess = () => then({ main: main.result, bak: bak.result, bad: bad.result });
}
/** Writes a slot. 'memory' means the browser refused and the save only lives until the page closes; 'kept' means the slot holds a save that must stay, so nothing was written. */
export async function save(slot: string, s: GameState): Promise<Saved> {
  const f = pack(s); let blocked = false;
  try {
    await run('readwrite', (o) => readFiles(o, slot, (d) => {
      const p = planWrite(d, f), k = keys(slot); if (!p) { blocked = true; return; }
      if (p.bad?.length) o.put(p.bad, k.bad);
      if (p.bak !== undefined) o.put(p.bak, k.bak); else o.delete(k.bak);
      o.put(p.main, k.main);
    }));
  } catch { persistent = false; memory.set(slot, f); return 'memory'; }
  if (blocked) return 'kept';
  persistent = true; memory.delete(slot); return 'ok';
}
export type SlotLoad = SlotRead | { kind: 'unreadable' };
/** Reads a slot. A read error is reported as such, never as an empty slot. */
export async function load(slot: string): Promise<SlotLoad> {
  const m = memory.get(slot); if (m) return readSlot({ main: m });
  try { await db(); } catch { persistent = false; return { kind: 'empty' }; }
  try { let d: SlotFiles = {}; await run('readonly', (o) => readFiles(o, slot, (x) => { d = x; })); return readSlot(d); } catch (e) { console.warn(`Save ${slot}: ${(e as Error | null)?.message}`); return { kind: 'unreadable' }; }
}
export async function remove(slot: string): Promise<void> { memory.delete(slot); try { await run('readwrite', (o) => { for (const k of Object.values(keys(slot))) o.delete(k); }); } catch { /* memory only */ } }
export const exportText = (s: GameState): string => JSON.stringify(pack(s));
export const importText = (t: string): GameState => { let x: unknown; try { x = JSON.parse(t); } catch { throw new Error('File không đúng định dạng'); } return unpack(x); };
export function askPersist(): void { void navigator.storage?.persist?.().catch(() => false); }

export interface Settings { music: number; sfx: number; speed: number; auto: boolean; cutin: 'full' | 'short' | 'off'; reduced: boolean; numbers: boolean; big: boolean }
export const settings: Settings = { music: 0.6, sfx: 0.8, speed: 1, auto: false, cutin: 'full', reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, numbers: true, big: false };
export function loadSettings(): void { try { Object.assign(settings, JSON.parse(localStorage.getItem('lmk-settings') ?? '{}')); } catch { /* defaults */ } }
export function saveSettings(): void { try { localStorage.setItem('lmk-settings', JSON.stringify(settings)); } catch { /* private mode */ } }
