// PROTOTYPE - NOT FOR PRODUCTION
// Vẽ lần lượt các hình trong tools/hang-doi-hinh.json bằng Codex. Chạy lại lúc nào cũng được: hình đã có thì bỏ qua.
//   node tools/ve-hang-doi.mjs             vẽ hết hàng đợi
//   node tools/ve-hang-doi.mjs --muc 1     chỉ vẽ nhóm ưu tiên 1
//   node tools/ve-hang-doi.mjs --xem       chỉ kiểm tra đủ file chưa, không vẽ, không tốn lượt
// Hết lượt hoặc hỏng hai hình liền thì dừng. Vẽ xong, mỹ thuật xem hình rồi mới gắn: python tools/gan-hinh.py <tên>
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../..');
const args = process.argv.slice(2);
const level = args.includes('--muc') ? +args[args.indexOf('--muc') + 1] : 3;
const look = args.includes('--xem');
const kinds = args.includes('--loai') ? args[args.indexOf('--loai') + 1].split(',') : null; // vd --loai fx,icons
const list = JSON.parse(readFileSync(join(here, 'hang-doi-hinh.json'), 'utf8')).filter((o) => o.priority <= level && (!kinds || kinds.includes(o.kind)));
const has = (path) => existsSync(join(root, path));
const codex = (...rest) => {
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'tools/art/codex_gen.ps1'), ...rest], { cwd: root, encoding: 'utf8' });
  return `${r.stdout}${r.stderr}`.trim();
};

const todo = list.filter((o) => !has(o.out));
console.log(`Cần vẽ ${todo.length} trên ${list.length} hình.`);
let bad = 0;
for (const o of todo) {
  const missing = [o.prompt, ...o.refs].filter((f) => !has(f) && !list.some((x) => x.out === f));
  if (missing.length) { bad++; console.log(`THIẾU  ${o.name}: ${missing.join(', ')}`); } else if (look) console.log(`ĐỦ     ${o.name} (${o.model})`);
}
if (look || bad || !todo.length) process.exit(bad ? 1 : 0);

const ready = codex('-Check', '-Model', todo[0].model);
if (!ready.includes('READY')) { console.log(`Codex chưa vẽ được: ${ready.split('\n')[0]}`); process.exit(4); }
let fails = 0;
for (const o of todo) {
  const text = codex('-PromptFile', o.prompt, '-Out', o.out, '-Refs', o.refs.filter(has).join(';'), '-Model', o.model);
  const ok = /^SAVED:/m.test(text) && has(o.out);
  console.log(`${ok ? 'XONG  ' : 'HỎNG  '} ${o.name}${ok ? '' : `: ${text.split('\n').slice(0, 3).join(' ')}`}`);
  fails = ok ? 0 : fails + 1;
  if (fails > 1 || /TOOL_UNAVAILABLE|SIGNED_OUT|usage limit|rate limit|quota/i.test(ok ? '' : text)) { console.log('Dừng ở đây. Chạy lại lệnh này để vẽ tiếp từ chỗ dừng.'); process.exit(5); }
}
console.log('Đã vẽ xong hàng đợi.');
