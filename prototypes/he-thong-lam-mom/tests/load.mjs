// PROTOTYPE - NOT FOR PRODUCTION
// Loads the rules (config.js + js/logic.js) with no page and no pictures: every call to the look or the sound is a no-op.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
/** A fresh, separate game: load().run('js expression') reads or changes anything in it. */
export function load() {
  const quiet = `const window = {}, location = { search: '?manual=1' }, SFX = new Proxy({}, { get: () => () => {} }), setMusic = () => {}, useStage = () => {}, reveal = () => {}, useRegion = id => { state.region = id; },
    REGION = {}, MOVES = {}, RAMP = new Proxy({}, { get: () => ['', '', '', ''] }), pressed = () => false, hit = new Set(), INTRO = { PANELS: [] }, ENDING = { PANELS: [] };`;
  const src = quiet + rd('config.js').replace('window.CONFIG', 'var CONFIG = window.CONFIG') + rd('js/logic.js').replace("'use strict';", '') + '\n;let U, foe, h, a; return { run: s => eval(s) };';
  return new Function(src)();
}
