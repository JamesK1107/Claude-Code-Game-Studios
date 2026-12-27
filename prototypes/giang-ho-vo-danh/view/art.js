// PROTOTYPE - NOT FOR PRODUCTION
// Đọc assets/art.json và nạp hình thật. Mục nào thiếu, chưa "ready" hoặc hỏng file thì trả về null,
// nơi gọi tự dùng hình tạm.
import * as THREE from 'three';

const FILE = 'assets/art.json';

/** Xoá một dòng hay để lại dấu phẩy thừa, nên bỏ dấu phẩy đó đi trước khi đọc. */
function parse(text) {
  try { return JSON.parse(text.replace(/,(\s*[}\]])/g, '$1')) ?? {}; } catch { return {}; }
}

// Tải ít một và thử lại: máy chủ nhỏ hay từ chối khi bị xin quá nhiều hình cùng lúc.
const LANES = 4;
const TRIES = 4;
let running = 0;
const waiting = [];

function tryImage(src) {
  return new Promise((done) => {
    const img = new Image();
    setTimeout(() => done(null), 15000); // máy chủ không trả lời thì thôi chờ
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = src;
  });
}

/** Nạp một ảnh, hỏng hẳn thì trả về null. */
export async function loadImage(src) {
  if (running >= LANES) await new Promise((go) => waiting.push(go));
  else running += 1;
  let img = null;
  for (let i = 0; i < TRIES && !img; i += 1) {
    if (i) await new Promise((go) => setTimeout(go, 150 * i));
    img = await tryImage(src);
  }
  const next = waiting.shift();
  if (next) next(); else running -= 1;
  return img;
}

/** Ảnh thành texture dùng được ngay. */
export function toTexture(image) {
  const t = image instanceof HTMLCanvasElement ? new THREE.CanvasTexture(image) : new THREE.Texture(image);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Cỡ ngoài đời của một vật: khai báo width hoặc height bằng mét, chiều kia lấy theo tỉ lệ ảnh. */
function sized(spec, image) {
  const aspect = image.naturalWidth / image.naturalHeight;
  const width = spec.width ?? (spec.height ?? 1) * aspect;
  return { image, texture: toTexture(image), width, height: width / aspect, foot: spec.foot ?? [0.5, 1] };
}

/** Trả về { characters, objects, effects, illustrations, audio }; nhóm nào cũng có, mục thiếu thì không có. */
export async function loadArt(onStep = () => {}) {
  let data = {};
  for (let i = 0; i < TRIES; i++) {
    try {
      const reply = await fetch(FILE);
      if (reply.ok) { data = parse(await reply.text()); break; }
    } catch { /* thử lại; hỏng hẳn thì dùng toàn hình tạm */ }
    await new Promise((go) => setTimeout(go, 200 * (i + 1)));
  }
  const ready = (spec) => !!spec?.src && spec.ready !== false;
  const art = { raw: data, characters: {}, objects: {}, effects: {}, illustrations: {}, audio: {} };
  const jobs = [];
  const sheets = {}; // nhiều đoạn dùng chung một tờ hình, chỉ nạp một lần
  const sheet = (src) => sheets[src] ??= loadImage(src).then((image) => (image ? toTexture(image) : null));
  const mask = (src) => sheets[src] ??= loadImage(src).then((image) => { if (!image) return null; const t = toTexture(image); t.colorSpace = THREE.NoColorSpace; return t; });
  for (const group of ['objects', 'effects', 'illustrations']) {
    for (const [id, spec] of Object.entries(data[group] ?? {})) {
      if (ready(spec)) jobs.push(loadImage(spec.src).then((img) => { if (img) art[group][id] = sized(spec, img); }));
    }
  }
  for (const [id, who] of Object.entries(data.characters ?? {})) {
    if (who?.ready === false) continue;
    const poses = {};
    const clips = {};
    for (const [name, spec] of Object.entries(who?.clips ?? {})) {
      if (ready(spec)) jobs.push(sheet(spec.src).then(async (texture) => { if (texture) clips[name] = { ...spec, texture, mask: spec.mask ? await mask(spec.mask) : null }; }));
    }
    for (const [pose, spec] of Object.entries(who?.poses ?? {})) {
      if (ready(spec)) jobs.push(loadImage(spec.src).then((image) => { if (image) poses[pose] = { ...spec, image }; }));
    }
    art.characters[id] = { height: who?.height ?? 2, pxPerMetre: who?.pxPerMetre, poses, clips };
  }
  for (const [id, spec] of Object.entries(data.audio ?? {})) {
    const src = typeof spec === 'string' ? spec : ready(spec) && spec.src;
    if (src) art.audio[id] = src;
  }
  let done = 0;
  await Promise.all(jobs.map((job) => job.catch(() => {}).then(() => onStep(++done / jobs.length))));
  return art;
}
