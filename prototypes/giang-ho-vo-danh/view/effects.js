// PROTOTYPE - NOT FOR PRODUCTION
// Hiệu ứng Effekseer vẽ chung khung với Three.js. Hiệu ứng nào tải hỏng thì bỏ qua, game vẫn chạy.
const TRIES = 3;
const LIMIT = 8000; // mili giây chờ một lần tải
const NAMES = ['Cure1']; // đòn đánh dùng nét mực, xem ink.js
/** Vật có renderOrder lớn hơn mức này vẽ sau hiệu ứng mặt đất: người, chữ, mưa. */
const FLOOR = 3;
const GROUND_LIFE = 0.55; // giây

async function attempt(what, run) {
  for (let i = 0; i < TRIES; i++) {
    try {
      return await Promise.race([new Promise(run), new Promise((_, no) => setTimeout(() => no(new Error('quá lâu')), LIMIT))]);
    } catch (error) { if (i === TRIES - 1) console.warn(`Bỏ qua ${what}: ${error?.message ?? error}`); else await new Promise((go) => setTimeout(go, 200 * (i + 1))); }
  }
  return null;
}

/** Khởi động Effekseer và phát thử mỗi hiệu ứng một lần. `onStep` gọi sau mỗi món tải xong. */
export async function createEffects(renderer, scene, camera, onStep = () => {}) {
  const { effekseer } = globalThis;
  const ready = await attempt('Effekseer', (ok, no) => (effekseer ? effekseer.initRuntime('vendor/effekseer.wasm', () => ok(true), no) : no(new Error('thiếu thư viện'))));
  onStep();
  let fx = null;
  const bank = {};
  if (ready) {
    fx = effekseer.createContext();
    fx.init(renderer.getContext(), { instanceMaxCount: 4000, squareMaxCount: 8000 });
  }
  for (const n of NAMES) {
    if (fx) {
      bank[n] = await attempt(`hiệu ứng ${n}`, (ok, no) => {
        const e = fx.loadEffect(`effects/${n}.efkefc`, 1, () => ok(e), (m, p) => no(new Error(`${m} ${p}`)));
      });
    }
    onStep();
  }

  let live = []; // { h, ground, t, rgb }
  const layer = (o) => { if (!o.isLight) o.layers.set(o.renderOrder > FLOOR ? 1 : 0); };
  function drawEffects(ground) {
    if (!live.some((o) => o.ground === ground)) return;
    fx.beginDraw();
    for (const o of live) if (o.ground === ground) fx.drawHandle(o.h);
    fx.endDraw();
    renderer.resetState();
  }
  const api = {
    /** `color`: màu theo hệ, dạng '#rrggbb'; để trống thì giữ màu gốc. `ground`: nằm dưới chân, vẽ sau lưng người và tắt nhanh. */
    play(name, x, y, z, scale, color, ground = false) {
      if (!bank[name]) return null;
      const h = fx.play(bank[name], x, y, z);
      if (!h) return null;
      h.setScale(scale, scale, scale);
      const rgb = color ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : [255, 255, 255];
      if (color) h.setAllColor(...rgb, 255);
      live.push({ h, ground, t: 0, rgb });
      return h;
    },
    stopAll() { fx?.stopAll(); live = []; },
    /** Vẽ hai lượt: mặt đất và hiệu ứng dưới chân trước, rồi người và hiệu ứng trúng đòn. */
    render(dt) {
      for (const o of live) {
        o.t += dt;
        if (!o.ground) continue;
        const left = (GROUND_LIFE - o.t) / 0.2;
        if (left <= 0) o.h.stop(); else if (left < 1) o.h.setAllColor(...o.rgb, Math.round(255 * left));
      }
      fx?.update(dt * 60);
      live = live.filter((o) => (!o.ground || o.t < GROUND_LIFE) && o.h.exists);
      scene.traverse(layer);
      camera.updateMatrixWorld();
      if (fx) {
        fx.setProjectionMatrix(camera.projectionMatrix.elements);
        fx.setCameraMatrix(camera.matrixWorldInverse.elements);
      }
      renderer.autoClear = true;
      camera.layers.set(0);
      renderer.render(scene, camera);
      if (fx) drawEffects(true);
      const { background } = scene;
      scene.background = null; // còn nền thì Three.js xóa mất lượt trước
      renderer.autoClear = false;
      camera.layers.set(1);
      renderer.render(scene, camera);
      scene.background = background;
      if (fx) drawEffects(false);
    },
  };
  // Lần phát đầu hay giật, nên phát hết khi còn ở màn hình tải.
  for (const n of NAMES) api.play(n, camera.position.x, 0.5, camera.position.z - 10, 0.3);
  for (let i = 0; i < 40; i++) api.render(1 / 60);
  api.stopAll();
  return api;
}
