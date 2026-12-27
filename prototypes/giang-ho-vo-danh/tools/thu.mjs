// PROTOTYPE - NOT FOR PRODUCTION
// Chạy đúng những bài thử mà chỗ vừa sửa đụng tới, lần lượt từng bài, ưu tiên thấp.
//   node tools/thu.mjs         chỉ bài có file liên quan đã đổi từ lần đạt gần nhất
//   node tools/thu.mjs --het   chạy hết
//   node tools/thu.mjs --xem   chỉ liệt kê, không chạy
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GAME = dirname(HERE);
const BOX = join(tmpdir(), 'ghvd-thu');
const STAMP = join(BOX, 'da-dat.json');
const all = process.argv.includes('--het');
const look = process.argv.includes('--xem');
const name = (f) => relative(GAME, f).replaceAll('\\', '/');

/** Mọi file mà `file` dùng tới, kể cả gián tiếp và file dữ liệu được đọc bằng đường dẫn. */
function reach(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  if (!/\.m?js$/.test(file)) return seen;
  for (const [, path] of readFileSync(file, 'utf8').matchAll(/['"`](\.{1,2}\/[^'"`\n$]+)['"`]/g)) {
    const next = resolve(dirname(file), path);
    if (existsSync(next) && statSync(next).isFile()) reach(next, seen);
  }
  return seen;
}
const digest = (files) => { const h = createHash('sha1'); for (const f of [...files].sort()) h.update(name(f)).update(readFileSync(f)); return h.digest('hex'); };
const folder = (d) => readdirSync(join(GAME, d)).filter((f) => f.endsWith('.js')).map((f) => join(GAME, d, f));
const code = [...['main.js', 'config.js', 'index.html', 'assets/art.json'].map((f) => join(GAME, f)), ...['sim', 'rpg', 'data', 'ui', 'view'].flatMap(folder)].filter(existsSync);
/** Bài nào tự quét thư mục thì coi như dính tới toàn bộ mã nguồn. */
const around = (f) => { const set = reach(f); if (/node:fs/.test(readFileSync(f, 'utf8'))) code.forEach((c) => set.add(c)); return set; };

const jobs = [
  { id: 'cú pháp', files: new Set(code.filter((f) => f.endsWith('.js'))), check: true },
  ...folder('tests').filter((f) => f.endsWith('.test.js')).map((f) => ({ id: name(f), files: around(f), args: ['--test', f] })),
  { id: 'bot chơi hồi 1, không hình', files: reach(join(HERE, 'novice.mjs')), args: [join(HERE, 'novice.mjs'), '1'], bot: true },
];
let stamp = {};
try { stamp = JSON.parse(readFileSync(STAMP, 'utf8')); } catch { /* lần đầu */ }
const quiet = (args) => spawnSync('cmd', ['/c', join(HERE, 'nhe.cmd'), ...args], { cwd: GAME, encoding: 'utf8' });

let bad = 0;
const start = Date.now();
for (const job of jobs) {
  const mark = digest(job.files);
  if (!all && stamp[job.id] === mark) { console.log(`bỏ qua  ${job.id} (không đổi)`); continue; }
  if (look) { console.log(`cần chạy ${job.id}`); continue; }
  const from = Date.now();
  let ok = true;
  let text = '';
  if (job.check) {
    // node --check từng file thì chậm; nhờ một tiến trình đọc hết
    const r = quiet(['--experimental-vm-modules', '--no-warnings', join(HERE, 'cu-phap.mjs'), ...[...job.files].map(name)]);
    ok = r.status === 0; text = r.stdout + r.stderr;
  } else {
    const r = quiet(job.args);
    text = r.stdout + r.stderr;
    ok = r.status === 0 && !(job.bot && (!/xong/.test(text) || /KẸT/.test(text)));
  }
  console.log(`${ok ? 'ĐẠT    ' : 'HỎNG   '} ${job.id} (${((Date.now() - from) / 1000).toFixed(1)} giây)${job.bot ? `\n         ${text.trim()}` : ''}`);
  if (ok) stamp[job.id] = mark; else { bad++; delete stamp[job.id]; if (!job.bot) console.log(text.split('\n').filter((l) => /✖|Error|expected|actual|^\s+at .*(tests|sim|rpg)/.test(l)).slice(0, 25).join('\n') || text.slice(-1500)); }
}
if (!look) {
  mkdirSync(BOX, { recursive: true });
  writeFileSync(STAMP, JSON.stringify(stamp, null, 1));
  console.log(`${bad ? `${bad} mục hỏng` : 'Tất cả đạt'}, ${((Date.now() - start) / 1000).toFixed(1)} giây`);
}
process.exit(bad ? 1 : 0);
