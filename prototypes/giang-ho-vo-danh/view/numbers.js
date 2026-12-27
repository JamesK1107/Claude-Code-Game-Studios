// PROTOTYPE - NOT FOR PRODUCTION
import * as THREE from 'three';

/** Số sát thương bay lên, và chữ ngắn trên đầu nhân vật. */
export function createNumbers(scene, cfg, renderer) {
  const textures = new Map();
  const pool = [];
  function texture(text, color) {
    const key = text + color;
      if (textures.size > 300) for (const [k, t] of textures) { // số gộp ra nhiều giá trị khác nhau, dọn bớt cái không còn dùng
        if (!pool.some((n) => n.left > 0 && n.sprite.material.map === t)) { t.dispose(); textures.delete(k); }
      }
    if (!textures.has(key)) {
      const el = document.createElement('canvas');
      const c = el.getContext('2d');
      const font = 'bold 50px "Times New Roman", serif';
      c.font = font;
      el.width = Math.max(128, Math.ceil(c.measureText(text).width) + 28); el.height = 64;
      c.font = font;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#11161c';
      c.strokeText(text, el.width / 2, 34);
      c.fillStyle = color;
      c.fillText(text, el.width / 2, 34);
      const t = new THREE.CanvasTexture(el);
      t.colorSpace = THREE.SRGBColorSpace;
      renderer.initTexture(t);
      textures.set(key, t);
    }
    return textures.get(key);
  }
  function put(o) {
    let n = pool.find((p) => p.left <= 0);
    if (!n) {
      n = { sprite: new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false })) };
      scene.add(n.sprite);
      pool.push(n);
    }
    Object.assign(n, { left: 1, age: 0, beat: 0, follow: null, key: null, sum: 0, speech: false }, o);
    n.sprite.renderOrder = o.follow ? 11 : 9;
    n.sprite.material.map = o.map;
    n.wide = o.map.image.width / o.map.image.height;
  }
  const at = new THREE.Vector3();
  let from = { x: 0 };
  return {
    /** Vẽ sẵn một con số hay chữ để lần hiện đầu không giật. */
    prepare(value, color) { texture(typeof value === 'string' ? value : String(Math.round(value)), color); },
    /** `key`: các số cùng key ra liền nhau thì cộng vào một số, khỏi chồng thành cục. `tail`: chữ thêm sau số. */
    add(x, z, value, color, size, { key = null, tail = '' } = {}) {
      const old = key !== null && pool.find((n) => n.left > 0 && n.key === key && n.age < cfg.view.numberMerge.value / n.time);
      const sum = value + (old ? old.sum : 0);
      const map = texture(Math.round(sum) + tail, color);
      if (old) {
        Object.assign(old, { sum, left: 1, beat: 0, size: Math.max(old.size, size * cfg.view.numberScale.value), wide: map.image.width / map.image.height });
        old.sprite.material.map = map;
        return;
      }
      const beside = (pool.filter((n) => n.left > 0 && n.key).length % 3) * 0.28; // lệch nhau và lệch khỏi người chơi, khỏi che chỗ đang đánh
      put({ x: x + Math.sign(x - from.x || 1) * (0.35 + beside), z, y: 2.35 + beside * 0.5, size: size * cfg.view.numberScale.value, key, sum: value, time: cfg.view.numberTime.value, rise: cfg.view.numberRise.value, map });
    },
    /** Chữ đi theo `follow` ({x, z}), chỉ giữ một chữ mỗi người. */
    say(follow, text, color, size, time) {
      for (const n of pool) if (n.follow === follow && !n.speech) n.left = 0;
      put({ follow, y: cfg.view.textHeight.value, size, time, rise: 0.3, map: texture(text, color) });
    },
    /** `who`: người chơi, để số bay ra phía ngoài. */
    origin(who) { from = who; },
    /** Câu nói trên đầu `follow`; mỗi lúc chỉ một câu. */
    speak(follow, text, { size, time, height }) {
      for (const n of pool) if (n.speech) { n.left = 0; n.speech = false; }
      put({ follow, y: height, size, time, rise: 0, speech: true, map: texture(text, '#f6ecd2') });
    },
    clear() { for (const n of pool) n.left = 0; },
    /** `freeTop(trái, phải)`: điểm ảnh cao nhất chữ được lên tới, để không chui dưới thanh máu và ô nhiệm vụ. */
    update(dt, camera = null, freeTop = null) {
      for (const n of pool) {
        n.sprite.visible = n.left > 0;
        if (n.speech && n.follow?.mode === 'dead') n.left = Math.min(n.left, 0.15);
        if (n.left <= 0) continue;
        const k = Math.min(1, n.age);
        const pop = n.size * (n.speech ? 1 : 1 + Math.max(0, 0.18 - n.beat) * 3);
        n.sprite.position.set(n.follow?.x ?? n.x, n.y + n.rise * (1 - (1 - k) ** 2), n.follow?.z ?? n.z);
        n.sprite.scale.set(pop * n.wide, pop, 1);
        if (camera && freeTop) {
          const deep = -at.copy(n.sprite.position).applyMatrix4(camera.matrixWorldInverse).z;
          const half = (pop * camera.projectionMatrix.elements[5]) / 2 / deep;
          const side = half * n.wide / camera.aspect;
          at.copy(n.sprite.position).project(camera);
          const px = (v) => ((v + 1) / 2) * innerWidth;
          const top = 1 - (2 * freeTop(px(at.x - side), px(at.x + side))) / innerHeight;
          if (at.y + half > top) { at.y = top - half; n.sprite.position.copy(at.unproject(camera)); }
        }
        n.sprite.material.opacity = Math.min(1, n.left * (n.follow ? 5 : 2.5));
        n.left -= dt / n.time;
        n.age += dt / n.time;
        n.beat += dt / n.time;
      }
    },
  };
}
