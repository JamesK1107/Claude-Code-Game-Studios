// npm run art        turns assets/art/** into public/art/** and an index the game reads
// npm run art:check  checks delivered art against the contract
// npm run art:list   rewrites docs/ART_REQUESTS.md
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { KIND, spec } from './art-spec.mjs';
sharp.cache(false); // The cache keeps files open, and Windows then refuses to replace or delete them.

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = process.env.ART_SRC ?? join(ROOT, 'assets/art'), OUT = process.env.ART_OUT ?? join(ROOT, 'public/art');
const VERSION = 4;
const TARGET_H = 0.86; // share of the canvas height a standing figure fills in the contract

function walk(dir) { if (!existsSync(dir)) return []; return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === '_source' ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])); }
export const keyOf = (file) => relative(SRC, file).split(sep).join('/').replace(/\.[^.]+$/, '').toLowerCase().replaceAll('-', '_').replaceAll(' ', '_');
function manifest() { const f = join(SRC, 'manifest.json'); if (!existsSync(f)) return { map: new Map(), bad: null }; try { return { map: new Map((JSON.parse(readFileSync(f, 'utf8')).assets ?? []).map((a) => [a.key, a])), bad: null }; } catch (e) { return { map: new Map(), bad: String(e.message) }; } }

/** Removes a flat backdrop by filling inwards from the edges. Returns null when the edges are not one flat color. */
function cutBackdrop(d, w, h) {
  const at = (x, y) => (y * w + x) * 4, corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)], c = [0, 1, 2].map((i) => corners.reduce((a, p) => a + d[p + i], 0) / 4);
  const near = (p, t) => Math.hypot(d[p] - c[0], d[p + 1] - c[1], d[p + 2] - c[2]) < t;
  let edge = 0, same = 0; for (let x = 0; x < w; x += 4) for (const y of [0, h - 1]) { edge++; if (near(at(x, y), 30)) same++; } for (let y = 0; y < h; y += 4) for (const x of [0, w - 1]) { edge++; if (near(at(x, y), 30)) same++; }
  if (same / edge < 0.8) return null;
  const seen = new Uint8Array(w * h), st = []; const push = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (seen[i] || !near(i * 4, 34)) return; seen[i] = 1; st.push(i); };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); } for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; d[i * 4 + 3] = 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
  return d;
}
function bbox(d, w, h) { let a = w, b = h, c = -1, e = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } return c < 0 ? null : { x0: a, y0: b, x1: c + 1, y1: e + 1 }; }

async function inspect(file, k, man) {
  const meta = await sharp(file).metadata(), note = [];
  let { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height; let clear = 0; for (let i = 3; i < data.length; i += 4) if (data[i] < 250) clear++;
  const hasAlpha = clear > data.length / 4 * 0.01;
  if (k.alpha && !hasAlpha) { const cut = cutBackdrop(data, w, h); if (cut) { data = cut; note.push({ lv: 'warn', t: 'không có nền trong suốt; đã tự tách nền phẳng, nên kiểm tra viền' }); } else note.push({ lv: 'error', t: 'cần nền trong suốt, nền hiện tại không phẳng nên không tự tách được' }); }
  if (k.w && (w !== k.w || h !== k.h)) note.push({ lv: 'warn', t: `kích thước ${w}×${h}, quy ước ${k.w}×${k.h}; game tự căn lại` });
  const box = k.char ? bbox(data, w, h) : null, exact = w === k.w && h === k.h;
  let px = 0.5, py = 1;
  if (k.char && !box) note.push({ lv: 'error', t: 'ảnh trống' });
  if (k.char && box) {
    px = exact ? 0.5 : (box.x0 + box.x1) / 2 / w; py = exact ? k.ground / k.h : box.y1 / h;
    if (exact && Math.abs(box.y1 - k.ground) > k.h * 0.06) { note.push({ lv: 'warn', t: `chân ở y=${box.y1}, quy ước ${k.ground}; game tự đặt chân xuống đất` }); py = box.y1 / h; }
  }
  if (man?.pivot && man.size) { px = man.pivot[0] / man.size[0]; py = man.pivot[1] / man.size[1]; }
  return { data, w, h, box, px, py, exact, note, format: meta.format };
}
/** Home-screen icons come from key/app_icon, or from a plain drum until it is delivered. */
async function appIcon(src) {
  if (process.env.ART_OUT) return; const star = Array.from({ length: 28 }, (_, i) => { const a = (i * Math.PI) / 14, r = i % 2 ? 34 : 92; return `${256 + Math.sin(a) * r},${256 - Math.cos(a) * r}`; }).join(' ');
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#E0392B"/><g fill="none" stroke="#1B1A26" stroke-width="10"><circle cx="256" cy="256" r="196" fill="#F2B33D"/><circle cx="256" cy="256" r="160"/><circle cx="256" cy="256" r="120"/><polygon points="${star}" fill="#FAF6EC"/></g></svg>`);
  for (const n of [192, 512]) writeFileSync(join(ROOT, `public/icon-${n}.png`), await sharp(src ?? svg).resize(n, n, { fit: 'cover' }).png().toBuffer());
}
const hash = (b) => createHash('sha1').update(b).digest('hex').slice(0, 8);

export async function build({ quiet = false } = {}) {
  mkdirSync(OUT, { recursive: true });
  const list = new Map(spec().map((s) => [s.key, s])), { map: man, bad } = manifest(), index = {}, report = [];
  if (bad) report.push({ key: 'manifest.json', lv: 'error', t: `không đọc được: ${bad}` });
  const cacheFile = join(OUT, '.cache.json'); let cache = {}; try { const c = JSON.parse(readFileSync(cacheFile, 'utf8')); if (c.v === VERSION) cache = c.items; } catch { /* first run */ }
  const next = {}, files = walk(SRC).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)), seen = new Set();
  const work = async (f) => {
    const key = keyOf(f), s = list.get(key);
    if (!s) { report.push({ key, lv: 'error', t: 'tên không có trong danh sách art, game sẽ không dùng' }); return; }
    if (seen.has(key)) { report.push({ key, lv: 'error', t: 'trùng tên với một file khác' }); return; } seen.add(key);
    const st = statSync(f), m = man.get(key), sig = `${st.mtimeMs}:${st.size}:${JSON.stringify(m ?? 0)}`; let it = cache[key];
    if (it?.sig !== sig || !existsSync(join(OUT, it.e.u))) {
      const k = KIND[s.kind];
      try {
        const o = await inspect(f, k, m), bh = o.box ? (o.box.y1 - o.box.y0) / o.h : 0;
        // Off the contract canvas, keep only the figure, so icons and portraits taken from it fill their frame.
        if (o.box && !o.exact) { const b = o.box, W0 = b.x1 - b.x0, H0 = b.y1 - b.y0; o.px = (o.px * o.w - b.x0) / W0; o.py = (o.py * o.h - b.y0) / H0; o.data = await sharp(o.data, { raw: { width: o.w, height: o.h, channels: 4 } }).extract({ left: b.x0, top: b.y0, width: W0, height: H0 }).raw().toBuffer(); o.w = W0; o.h = H0; }
        const scale = Math.min(1, k.out / (['portrait', 'card'].includes(s.kind) ? o.h : s.kind.startsWith('bg') ? o.w : Math.max(o.w, o.h)));
        const W = Math.max(1, Math.round(o.w * scale)), H = Math.max(1, Math.round(o.h * scale));
        const buf = await sharp(o.data, { raw: { width: o.w, height: o.h, channels: 4 } }).resize(W, H).webp({ quality: 86, alphaQuality: 92 }).toBuffer();
        const u = `${key}.${hash(buf)}.webp`; mkdirSync(dirname(join(OUT, u)), { recursive: true }); writeFileSync(join(OUT, u), buf);
        const e = { u, w: W, h: H, px: +o.px.toFixed(4), py: +o.py.toFixed(4) }; if (bh) e.bh = +bh.toFixed(4); if (!o.exact && k.char) e.fit = 1;
        if (m?.nine_slice) e.nine = m.nine_slice.map((n) => +(n * scale).toFixed(2)); if (m?.facing) e.face = m.facing; if (m?.status === 'draft') e.draft = 1;
        it = { sig, e, note: o.note, bytes: buf.length };
      } catch (err) { report.push({ key, lv: 'error', t: `không đọc được ảnh: ${err.message}` }); return; }
    }
    next[key] = it; index[key] = { ...it.e }; report.push(...it.note.map((n) => ({ key, ...n }))); if (!m) report.push({ key, lv: 'info', t: 'chưa có trong manifest.json; game vẫn dùng được' });
  };
  for (let i = 0; i < files.length; i += 6) await Promise.all(files.slice(i, i + 6).map(work));
  // Characters off the contract canvas: one scale per folder, taken from idle, so poses stay consistent with each other.
  // Map views of one character stand equally tall. Sites and props keep the size they were drawn at, up to the contract's ground line.
  for (const [key, e] of Object.entries(index)) { if (!e.fit) continue; const s = list.get(key), idle = index[key.replace(/[^/]+$/, 'idle')]; const ref = idle?.bh ? idle : e; if (['pose', 'boss'].includes(s.kind) && ref.bh) e.k = +((TARGET_H / ref.bh) * e.bh).toFixed(3); else if (s.kind === 'mapview') e.k = TARGET_H; else if (['site', 'prop'].includes(s.kind) && e.bh) e.k = +Math.min(e.bh, KIND[s.kind].ground / KIND[s.kind].h).toFixed(4); }
  for (const e of Object.values(index)) { delete e.fit; delete e.bh; }
  for (const a of man.keys()) if (!seen.has(a)) report.push({ key: a, lv: 'error', t: 'có trong manifest nhưng không thấy file' });
  const keep = new Set(Object.values(next).map((i) => join(OUT, i.e.u))); for (const f of walk(OUT)) if (f.endsWith('.webp') && !keep.has(f)) rmSync(f);
  writeFileSync(cacheFile, JSON.stringify({ v: VERSION, items: next }));
  writeFileSync(join(OUT, 'index.json'), JSON.stringify(index));
  await appIcon(files.find((f) => keyOf(f) === 'key/app_icon'));
  const need = [...list.values()].filter((s) => !s.optional), have = need.filter((s) => index[s.key]).length, bytes = Object.values(next).reduce((a, b) => a + b.bytes, 0);
  if (!quiet) console.log(`Art: ${have}/${need.length} ảnh, ${(bytes / 1e6).toFixed(1)} MB sau khi nén. Ảnh còn thiếu dùng hình tạm.`);
  return { index, report, list, have, need: need.length };
}
export function requests(index = {}) {
  const groups = new Map();
  for (const s of spec()) { const g = s.key.startsWith('icons/skills') ? `icons/skills/${s.key.split('/')[2].replace(/_\d$/, '')}_*` : s.kind === 'card' ? s.key.replace(/^(heroes|bosses)\/.*?(_awakened)?\/card$/, '$1/<mã>$2/card') : s.key.replace(/[^/]+$/, '*'), k = `${s.m}|${g}`; const o = groups.get(k) ?? { m: s.m, g, name: s.kind === 'card' ? 'Thẻ có nền' : s.name.split(':')[0], n: 0, have: 0, files: [], kinds: new Set() }; o.n++; if (index[s.key]) o.have++; const file = s.key.split('/').pop(); if (!o.files.includes(file)) o.files.push(file); o.kinds.add(KIND[s.kind].w ? `${KIND[s.kind].w}×${KIND[s.kind].h}` : 'bội số của 4'); groups.set(k, o); }
  const order = ['A1', 'A2', 'A3', 'A4', 'Thêm'], rows = [...groups.values()].sort((a, b) => order.indexOf(a.m) - order.indexOf(b.m)), total = rows.filter((r) => r.m !== 'Thêm').reduce((a, r) => a + r.n, 0);
  return `# DANH SÁCH ART\n\nFile này do \`npm run art:list\` tạo ra. Cột "Đã có" đếm ảnh thật trong \`assets/art/\`. Đừng sửa bảng bằng tay; ghi chú yêu cầu vẽ lại để ở cuối file \`docs/ART_REWORK.md\`.\n\nTổng: ${total} ảnh, cộng ${rows.filter((r) => r.m === 'Thêm').reduce((a, r) => a + r.n, 0)} ảnh không bắt buộc (đợt "Thêm").\n\n| Đợt | Thư mục trong assets/art/ | Nội dung | File | Kích thước | Đã có |\n|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.m} | \`${r.g}\` | ${r.name} | ${r.files.join(', ')} | ${[...r.kinds].join('; ')} | ${r.have}/${r.n} |`).join('\n')}\n`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2] ?? 'build', r = await build();
  if (cmd === 'list') { writeFileSync(join(ROOT, 'docs/ART_REQUESTS.md'), requests(r.index)); console.log('Đã viết docs/ART_REQUESTS.md'); }
  const show = cmd === 'check' ? r.report : r.report.filter((x) => x.lv === 'error'), icon = { error: 'LỖI ', warn: 'CHÚ Ý', info: 'tin  ' };
  for (const x of show) console.log(`${icon[x.lv]} ${x.key}: ${x.t}`);
  if (cmd === 'check') { const e = show.filter((x) => x.lv === 'error').length; console.log(e ? `${e} lỗi cần sửa.` : 'Không có lỗi.'); if (e) process.exitCode = 1; }
}
