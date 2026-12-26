// PROTOTYPE - NOT FOR PRODUCTION
/** Khởi động Effekseer chung khung vẽ với Three.js và phát thử mỗi hiệu ứng một lần. */
export async function createEffects(renderer, scene, camera) {
  const { effekseer } = globalThis;
  await new Promise((ok, no) => effekseer.initRuntime('vendor/effekseer.wasm', ok, no));
  const fx = effekseer.createContext();
  fx.init(renderer.getContext(), { instanceMaxCount: 4000, squareMaxCount: 8000 });
  const load = (n) => new Promise((ok, no) => {
    const e = fx.loadEffect(`effects/${n}.efkefc`, 1, () => ok(e), (m, p) => no(new Error(`${m} ${p}`)));
  });
  const bank = {};
  for (const n of ['ToonHit', 'Light']) bank[n] = await load(n); // phần 1 chỉ cần hai món này

  const api = {
    play(name, x, y, z, scale) {
      const h = fx.play(bank[name], x, y, z);
      h?.setScale(scale, scale, scale);
      return h;
    },
    stopAll() { fx.stopAll(); },
    /** Vẽ cảnh Three.js rồi vẽ hiệu ứng đè lên. */
    render(dt) {
      fx.update(dt * 60);
      renderer.render(scene, camera);
      camera.updateMatrixWorld();
      fx.setProjectionMatrix(camera.projectionMatrix.elements);
      fx.setCameraMatrix(camera.matrixWorldInverse.elements);
      fx.draw();
      renderer.resetState();
    },
  };
  // Lần phát đầu hay giật, nên phát hết khi còn ở màn hình tải.
  for (const n of Object.keys(bank)) api.play(n, camera.position.x, 0.5, camera.position.z - 10, 0.3);
  for (let i = 0; i < 40; i++) api.render(1 / 60);
  fx.stopAll();
  return api;
}
