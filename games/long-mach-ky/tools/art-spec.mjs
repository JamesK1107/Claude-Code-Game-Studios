// Every image the game can use, derived from the content data. Follows docs/05_ASSET_CONTRACT.md.
import { readFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url)));
const POSES = ['idle', 'ready', 'attack', 'cast', 'hit', 'down'];
const TERRAIN = ['plain', 'road', 'forest', 'hill', 'river', 'mountain'];
const SITES = ['village', 'market', 'shrine', 'altar', 'dungeon', 'den', 'nail', 'landmark'];
export const PROPS = ['tree_a', 'tree_b', 'bush', 'rock_a', 'rock_b', 'grass', 'flower', 'lantern', 'boat', 'sign'];
const STATUS = ['stun', 'sleep', 'silence', 'taunt', 'slow', 'haste', 'burn', 'poison', 'defbreak', 'defup', 'atkup', 'atkdown', 'mark', 'regen', 'immunity', 'hidden', 'counter', 'stake'];
const UI = ['panel_main', 'panel_dark', 'button_primary', 'button_secondary', 'frame_n', 'frame_r', 'frame_sr', 'frame_ssr', ...STATUS.map((s) => `status_${s}`),
  'coins', 'ngoc', 'tokens', 'calls', 'tinh_thach', 'linh_moc', 'linh_thuy', 'linh_hai', 'merit', 'drum', 'fire_on', 'fire_off', 'logo', 'roam_marker', 'node_frame'];
const STORY = ['museum', 'prologue_storehouse', 'forest_shrine', 'nail_phong_chau', 'ancestors', 'market_long_bien', 'lake', 'nail_long_bien', 'hai_mon_shore', 'nail_hai_mon', 'dai_la_fall', 'ending'];
// kind: contract size, ground line, target size in the game, alpha
export const KIND = {
  pose: { w: 1024, h: 1024, ground: 960, out: 512, alpha: true, char: true },
  boss: { w: 1536, h: 1536, ground: 1440, out: 768, alpha: true, char: true },
  portrait: { w: 1024, h: 1536, out: 720, alpha: true },
  card: { w: 1024, h: 1536, out: 1080, alpha: false },
  icon: { w: 256, h: 256, out: 192, alpha: false },
  mapview: { w: 512, h: 512, ground: 480, out: 256, alpha: true, char: true },
  bg: { w: 2560, h: 1080, out: 1920, alpha: false }, bgAlpha: { w: 2560, h: 1080, out: 1920, alpha: true },
  terrain: { w: 512, h: 512, out: 256, alpha: false }, site: { w: 512, h: 512, ground: 480, out: 320, alpha: true, char: true },
  prop: { w: 256, h: 256, ground: 240, out: 160, alpha: true, char: true }, small: { w: 128, h: 128, out: 96, alpha: true },
  fx: { w: 512, h: 512, out: 384, alpha: true },
  ui: { out: 512, alpha: true }, app: { w: 1024, h: 1024, out: 512, alpha: false },
};
export function spec() {
  const heroes = read('heroes').filter((h) => (h.chapter ?? 1) <= read('economy').chapter), enemies = read('enemies'), bosses = read('bosses'), regions = read('regions').map((r) => r.id), weapons = read('weapons'), npcs = read('npcs'), genders = read('heir').genders;
  const slice = new Set(['thach_sanh', 'cao_lo', 'mai_an_tiem', 'nghe_da', 'ma_troi', 'thanh_giong', 'ma_cay', 'ho_tinh_rung', 'binh_dau', 'moc_tinh', 'phong_chau']);
  const out = [];
  const add = (key, kind, name, id, extra = {}) => out.push({ key, kind, name, m: ['thach_sanh', 'moc_tinh'].includes(id) || (id === 'phong_chau' && key.startsWith('battle_bg')) ? 'A1' : slice.has(id) ? 'A2' : 'A3', ...extra });
  for (const h of heroes) {
    for (const p of POSES) add(`heroes/${h.id}/${p}`, 'pose', h.name, h.id, { facing: 'right' });
    add(`heroes/${h.id}/portrait`, 'portrait', h.name, h.id); add(`heroes/${h.id}/icon`, 'icon', h.name, h.id);
    for (const i of [1, 2, 3]) add(`icons/skills/${h.id}_${i}`, 'small', `${h.name}: ${h.skills[i - 1].name}`, h.id);
    if (h.awaken.art === 'portrait') add(`heroes/${h.id}_awakened/portrait`, 'portrait', h.awaken.name, h.id, { m: 'A4' });
    if (h.awaken.art === 'full') { for (const p of POSES) add(`heroes/${h.id}_awakened/${p}`, 'pose', h.awaken.name, h.id, { m: 'A4', facing: 'right' }); add(`heroes/${h.id}_awakened/portrait`, 'portrait', h.awaken.name, h.id, { m: 'A4' }); add(`heroes/${h.id}_awakened/icon`, 'icon', h.awaken.name, h.id, { m: 'A4' }); }
  }
  for (const g of ['male', 'female']) { const m = { m: g === 'male' ? 'A2' : 'A4', ...(genders.includes(g) ? {} : { m: 'Thêm', optional: true }) }, n = g === 'male' ? 'Hoàng tự nam' : 'Hoàng tự nữ'; for (const p of POSES) add(`heir/${g}/${p}`, 'pose', n, g, { ...m, facing: 'right' }); add(`heir/${g}/portrait`, 'portrait', n, g, m); add(`heir/${g}/icon`, 'icon', n, g, m); add(`heir/${g}/map_front`, 'mapview', n, g, m); add(`heir/${g}/map_back`, 'mapview', n, g, m); }
  for (const e of enemies) for (const p of ['idle', 'attack', 'hit', 'down']) add(`enemies/${e.id}/${p}`, 'pose', e.name, e.id, { facing: 'left' });
  for (const b of bosses) { for (const p of POSES) add(`bosses/${b.id}/${p}`, 'boss', b.name, b.id, { facing: 'left' }); add(`bosses/${b.id}/portrait`, 'portrait', b.name, b.id); }
  for (const r of [...regions, 'dai_la']) { add(`battle_bg/${r}/far`, 'bg', 'Nền xa', r); add(`battle_bg/${r}/mid`, 'bgAlpha', 'Nền giữa', r); add(`battle_bg/${r}/near`, 'bgAlpha', 'Nền gần', r); }
  for (const r of regions) { for (const t of TERRAIN) add(`map/${r}/terrain/${t}`, 'terrain', 'Đất', r); for (const t of SITES) add(`map/${r}/sites/${t}`, 'site', 'Địa điểm', r); for (const t of PROPS) add(`map/${r}/props/${t}`, 'prop', 'Cảnh vật', r); }
  // The fishing village after the choice of scene 14.
  for (const v of ['dike', 'wharf', 'both']) add(`map/hai_mon/sites/village_${v}`, 'site', { dike: 'Làng chài có đê đá', wharf: 'Làng chài có bến cá', both: 'Làng chài có cả đê và bến' }[v], 'hai_mon');
  for (let i = 1; i <= 6; i++) add(`icons/skills/heir_${i}`, 'small', 'Chiêu Hoàng tự', 'heir', { m: 'A2' });
  for (const [id, w] of Object.entries(weapons)) { if (w.after) { add(`icons/weapons/${id}_1`, 'small', w.name, id, { m: 'A2' }); add(`icons/weapons/${id}_2`, 'small', w.after.name, id, { m: 'A2' }); } else if (heroes.some((h) => h.id === id)) add(`icons/weapons/${id}`, 'small', w.name, id); }
  for (const u of UI) add(`ui/${u}`, /^(panel|button|logo|drum)/.test(u) ? 'ui' : 'small', 'Giao diện', 'ui', { m: 'A2' });
  for (const x of STORY) add(`story/${x}`, 'bg', 'Tranh truyện', x, { m: 'A4' });
  add('key/title', 'bg', 'Tranh bìa', 'key', { m: 'A2' }); add('key/summon_scene', 'bg', 'Cảnh triệu hồi', 'key', { m: 'A2' }); add('key/app_icon', 'app', 'Biểu tượng app', 'key', { m: 'A4' });
  // Tall pictures with their own backdrop. Optional: the portrait stands in.
  const card = (base, name, id) => add(`${base}/card`, 'card', name, id, { m: 'Thêm', optional: true });
  for (const h of heroes) { card(`heroes/${h.id}`, h.name, h.id); card(`heroes/${h.id}_awakened`, h.awaken.name, h.id); }
  card('heir/male', 'Hoàng tự nam', 'male'); for (const b of bosses) card(`bosses/${b.id}`, b.name, b.id);
  for (const c of read('cast')) add(`cast/${c.id}/portrait`, 'portrait', `${c.name} (chỉ có trong truyện)`, c.id, { m: 'Thêm', optional: true });
  for (const n of npcs) add(`npcs/${n.id}/portrait`, 'portrait', n.name, n.id, { m: 'Thêm', optional: true });
  for (const [f, name] of [['slash', 'Chém'], ['smash', 'Đập mạnh'], ['shot', 'Trúng đòn xa'], ['stab', 'Đâm'], ['fire', 'Lửa'], ['shield', 'Khiên'], ['heal', 'Hồi máu']]) add(`fx/${f}`, 'fx', `Hiệu ứng: ${name}`, 'fx', { m: 'Thêm', optional: true, facing: 'right' });
  return out;
}
