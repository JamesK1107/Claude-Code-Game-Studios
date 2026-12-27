// PROTOTYPE - NOT FOR PRODUCTION
// Hiệu ứng vẽ theo dải khung (art.json, effects.<id>), nền đen, cộng sáng lên cảnh. Kèm vầng sáng hắt xuống đất. Thiếu dải nào thì play() trả về null, nơi gọi dùng nét mực.
import * as THREE from 'three';

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/** Hai khung liền nhau hòa vào nhau nên 12 khung vẫn mượt. Phần tối thành trong suốt, phần sáng vượt lên cảnh. */
const fragmentShader = `uniform sampler2D map; uniform vec2 grid; uniform float a, b, k, alpha, gain, dye; uniform vec3 color; varying vec2 vUv;
  vec3 cell(float i){ vec2 p = clamp(vUv, 0.006, 0.994); return texture2D(map, vec2((mod(i, grid.x) + p.x) / grid.x, 1.0 - (floor(i / grid.x) + 1.0 - p.y) / grid.y)).rgb; }
  void main(){
    vec3 c = mix(cell(a), cell(b), k);
    vec2 e = smoothstep(vec2(0.0), vec2(0.05), vUv) * smoothstep(vec2(0.0), vec2(0.05), 1.0 - vUv);
    float top = max(c.r, max(c.g, c.b)); float low = min(c.r, min(c.g, c.b));
    c = mix(c, mix(color * top, vec3(top), smoothstep(0.35, 0.9, low)), dye); // nhuộm theo hệ, lõi vẫn trắng
    float on = smoothstep(0.012, 0.3, top) * e.x * e.y * alpha;
    gl_FragColor = vec4(c * gain, 1.0);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * on, on * 0.62);
  }`;
const mix = { transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const card = new THREE.PlaneGeometry(1, 1);
const floor = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

/** `sheets`: { id: { texture, cols, rows, count } }. */
export function createFx(scene, camera, sheets) {
  const pool = [];
  const glows = [];
  const take = (list, make) => { let m = list.find((o) => !o.live); if (!m) { m = make(); scene.add(m); list.push(m); } return m; };
  const bulb = () => new THREE.Mesh(floor, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { color: { value: new THREE.Color() }, power: { value: 0 } }, vertexShader,
    fragmentShader: 'uniform vec3 color; uniform float power; varying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(color * pow(max(0.0, 1.0 - r), 2.0) * power, 1.0); \n#include <colorspace_fragment>\n }',
  }));
  const fx = {
    has: (id) => !!sheets[id],
    /**
     * x, y, z: chỗ điểm gốc; foot: điểm gốc trong khung; size: bề ngang khung (mét); dir: hướng trong sân.
     * lie: 'face' quay về máy quay và xoay theo hướng, 'up' luôn đứng, 'floor' nằm trên đất. dye: 0 giữ màu gốc, 1 nhuộm hẳn `color`.
     */
    play(id, { x, y = 1, z, dir = 0, size, time = 0.55, delay = 0, lie = 'face', foot = [0.08, 0.5], color = '#ffffff', dye = 0, gain = 1.35, alpha = 1, light = 1, loop = false, flip = false, over = 6.2, follow = null }) {
      const art = sheets[id];
      if (!art) return null;
      const m = take(pool, () => new THREE.Mesh(card, new THREE.ShaderMaterial({ ...mix, vertexShader, fragmentShader, uniforms: { map: { value: null }, grid: { value: new THREE.Vector2() }, a: { value: 0 }, b: { value: 0 }, k: { value: 0 }, alpha: { value: 1 }, gain: { value: 1 }, dye: { value: 0 }, color: { value: new THREE.Color() } } })));
      const u = m.material.uniforms;
      u.map.value = art.texture; u.grid.value.set(art.cols, art.rows); u.gain.value = gain; u.dye.value = dye; u.color.value.set(color); u.alpha.value = alpha;
      const w = size; const h = (size * art.texture.image.height * art.cols) / (art.texture.image.width * art.rows);
      let angle = 0; let mirror = flip ? -1 : 1;
      m.geometry = lie === 'floor' ? floor : card;
      m.rotation.set(0, 0, 0);
      if (lie === 'floor') { m.rotation.y = -dir; m.scale.set(w, 1, h * mirror); m.position.set((0.5 - foot[0]) * w, 0, -(0.5 - foot[1]) * h * mirror).applyEuler(m.rotation); }
      else {
        m.quaternion.copy(camera.quaternion);
        if (lie === 'face') { angle = Math.atan2(-Math.sin(dir) * 0.78, Math.cos(dir)); if (Math.cos(dir) < 0) mirror = -mirror; } // quay trái thì lật để hình không lộn ngược
        m.rotateZ(angle);
        m.scale.set(w, h * mirror, 1);
        m.position.set((0.5 - foot[0]) * w, (0.5 - foot[1]) * h * mirror, 0).applyQuaternion(m.quaternion);
      }
      m.off = m.position.clone();
      m.position.x += x; m.position.y += y; m.position.z += z;
      m.renderOrder = over;
      m.live = { t: -delay, time, count: art.count ?? art.cols * art.rows, loop, follow, alpha, y };
      m.visible = false;
      if (light > 0) {
        const g = take(glows, bulb);
        g.material.uniforms.color.value.set(color); g.scale.setScalar(size * 1.5);
        const reach = lie === 'up' ? 0 : (0.5 - foot[0]) * size;
        g.position.set(x + Math.cos(dir) * reach, 0.05, z + Math.sin(dir) * reach); g.renderOrder = 0.7;
        g.live = { t: -delay, time: time * 1.25, power: light, loop, owner: m }; g.visible = false;
      }
      return m;
    },
    /** Tắt hiệu ứng lặp. */
    stop(m) { if (m) m.live = null; },
    clear() { for (const m of [...pool, ...glows]) { m.live = null; m.visible = false; } },
    count: () => pool.filter((m) => m.live).length,
    update(dt) {
      for (const m of pool) {
        const o = m.live;
        if (!o) { m.visible = false; continue; }
        o.t += dt;
        const at = o.loop ? ((Math.max(0, o.t) / o.time) % 1) * o.count : (o.t / o.time) * o.count;
        if (!o.loop && at >= o.count) { m.live = null; m.visible = false; continue; }
        m.visible = o.t >= 0;
        const u = m.material.uniforms; const i = Math.max(0, Math.floor(at));
        u.a.value = i; u.b.value = o.loop ? (i + 1) % o.count : Math.min(o.count - 1, i + 1); u.k.value = Math.max(0, at - i);
        u.alpha.value = o.alpha * (o.loop ? Math.min(1, o.t / 0.12) : at > o.count - 1 ? o.count - at : 1);
        if (o.follow) { const p = o.follow(); m.position.set(p.x + m.off.x, o.y + m.off.y, p.z + m.off.z); }
      }
      for (const g of glows) {
        const o = g.live;
        if (!o || (o.loop && !o.owner.live)) { g.live = null; g.visible = false; continue; }
        o.t += dt;
        const k = o.t / o.time;
        if (!o.loop && k >= 1) { g.live = null; g.visible = false; continue; }
        g.visible = o.t >= 0;
        g.material.uniforms.power.value = o.power * 0.55 * (o.loop ? 0.75 + 0.25 * Math.sin(o.t * 9) : Math.min(1, k * 7) * (1 - Math.max(0, k)) ** 1.5);
        if (o.loop) { g.position.x = o.owner.position.x - o.owner.off.x; g.position.z = o.owner.position.z - o.owner.off.z; }
      }
    },
  };
  return fx;
}
