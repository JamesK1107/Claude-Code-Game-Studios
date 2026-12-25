import { CULTIVATION, REALMS } from './config';
/** Cultivation is one number, `step`: 1 is the first floor of the first realm, 72 the last floor of the last one. */
export const FLOORS = CULTIVATION.floors;
export const MAX_STEP = REALMS.length * FLOORS;
/** Realm index of a step, from 0. */
export const realmOf = (step: number): number => Math.min(REALMS.length - 1, Math.floor((Math.max(1, step) - 1) / FLOORS));
/** Floor inside the realm, 1 to 9. */
export const floorOf = (step: number): number => Math.min(FLOORS, step - realmOf(step) * FLOORS);
export const stepOf = (realm: number, floor: number): number => realm * FLOORS + floor;
/** The name players read, such as "Dẫn Khí tầng 3". */
export const stepName = (step: number): string => `${REALMS[realmOf(step)].name} tầng ${floorOf(step)}`;
/** The same without the word "tầng", for tight spots like a health bar. */
export const stepShort = (step: number): string => `${REALMS[realmOf(step)].name} ${floorOf(step)}`;
/** Reads a name back into a step. Returns null when it names nothing. */
export function stepFromName(name: string): number | null {
  const m = /^(.+) tầng (\d+)$/.exec(name.trim()), r = m ? REALMS.findIndex((x) => x.name === m[1]) : -1, f = m ? Number(m[2]) : 0;
  return r >= 0 && f >= 1 && f <= FLOORS ? stepOf(r, f) : null;
}
/** Highest step a hero may reach while the heir stands at `heirStep`. */
export const heroCap = (heirStep: number): number => Math.min(MAX_STEP, stepOf(realmOf(heirStep) + CULTIVATION.lead, FLOORS));
