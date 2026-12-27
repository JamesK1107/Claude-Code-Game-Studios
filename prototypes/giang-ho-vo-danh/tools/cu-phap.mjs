// PROTOTYPE - NOT FOR PRODUCTION
// Kiểm tra cú pháp nhiều module trong một tiến trình. tools/thu.mjs gọi file này.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

let bad = 0;
for (const f of process.argv.slice(2)) {
  try { new vm.SourceTextModule(readFileSync(f, 'utf8'), { identifier: f }); } catch (e) { bad++; console.log(`SyntaxError ${f}: ${e.message}\n${String(e.stack).split('\n').slice(0, 3).join('\n')}`); }
}
process.exit(bad ? 1 : 0);
