// PROTOTYPE - NOT FOR PRODUCTION
import * as THREE from 'three';

/** Số sát thương bay lên. */
export function createNumbers(scene, cfg, renderer) {
  const textures = new Map();
  const pool = [];
  function texture(text, color) {
    const key = text + color;
    if (!textures.has(key)) {
      const el = document.createElement('canvas');
      el.width = 128; el.height = 64;
      const c = el.getContext('2d');
      c.font = 'bold 50px "Times New Roman", serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#11161c';
      c.strokeText(text, 64, 34);
      c.fillStyle = color;
      c.fillText(text, 64, 34);
      const t = new THREE.CanvasTexture(el);
      t.colorSpace = THREE.SRGBColorSpace;
      renderer.initTexture(t);
      textures.set(key, t);
    }
    return textures.get(key);
  }
  return {
    /** Vẽ sẵn một con số để lần hiện đầu không giật. */
    prepare(value, color) { texture(String(Math.round(value)), color); },
    add(x, z, value, color, size) {
      let n = pool.find((p) => p.left <= 0);
      if (!n) {
        n = { sprite: new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false })) };
        n.sprite.renderOrder = 9;
        scene.add(n.sprite);
        pool.push(n);
      }
      Object.assign(n, { left: 1, x: x + (Math.random() - 0.5) * 0.6, z, size });
      n.sprite.material.map = texture(String(Math.round(value)), color);
    },
    clear() { for (const n of pool) n.left = 0; },
    update(dt) {
      for (const n of pool) {
        n.sprite.visible = n.left > 0;
        if (n.left <= 0) continue;
        const k = 1 - n.left;
        const pop = n.size * (1 + Math.max(0, 0.18 - k) * 3);
        n.sprite.position.set(n.x, 2.1 + cfg.view.numberRise.value * (1 - (1 - k) ** 2), n.z);
        n.sprite.scale.set(pop * 2, pop, 1);
        n.sprite.material.opacity = Math.min(1, n.left * 2.5);
        n.left -= dt / cfg.view.numberTime.value;
      }
    },
  };
}
