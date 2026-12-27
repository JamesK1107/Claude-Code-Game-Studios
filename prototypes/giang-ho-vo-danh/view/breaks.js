// PROTOTYPE - NOT FOR PRODUCTION
// Món đồ vỡ được trong sân: có tranh thì dựng tranh, chưa có thì vẽ tạm bằng code.
import * as THREE from 'three';

const DRAW = {
  'vo-ruou': { width: 0.95, height: 1.1, draw(c) {
    c.fillStyle = '#5b3d28'; c.beginPath(); c.ellipse(64, 80, 46, 44, 0, 0, 7); c.fill();
    c.fillStyle = '#7d5636'; c.beginPath(); c.ellipse(50, 70, 22, 30, 0.3, 0, 7); c.fill();
    c.fillStyle = '#4a3020'; c.fillRect(42, 26, 44, 16);
    c.fillStyle = '#8a2f22'; c.beginPath(); c.ellipse(64, 24, 27, 13, 0, 0, 7); c.fill();
    c.strokeStyle = '#14100d'; c.lineWidth = 4; c.beginPath(); c.ellipse(64, 80, 46, 44, 0, 0, 7); c.stroke();
  } },
  'ban-ghe': { width: 1.8, height: 1.2, draw(c) {
    c.fillStyle = '#4b3423'; for (const x of [28, 92]) c.fillRect(x, 56, 8, 66);
    c.fillRect(6, 88, 18, 34); c.fillRect(104, 88, 18, 34);
    c.fillStyle = '#7a573a'; c.fillRect(20, 44, 88, 16); c.fillRect(2, 82, 26, 9); c.fillRect(100, 82, 26, 9);
    c.strokeStyle = '#14100d'; c.lineWidth = 3; c.strokeRect(20, 44, 88, 16);
    c.fillStyle = '#d8cdb8'; c.fillRect(56, 30, 12, 14);
  } },
};

function card(id, art) {
  let [width, height, map] = [art?.width, art?.height, art?.texture];
  if (!art) {
    const el = document.createElement('canvas'); el.width = el.height = 128;
    DRAW[id].draw(el.getContext('2d'));
    ({ width, height } = DRAW[id]); map = new THREE.CanvasTexture(el); map.colorSpace = THREE.SRGBColorSpace;
  }
  return { g: new THREE.PlaneGeometry(width, height).translate(0, height * ((art?.foot?.[1] ?? 0.98) - 0.5), 0), m: new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.05 }) };
}

export function createBreaks(scene, cfg, art) {
  const kinds = {};
  const dark = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false });
  const oval = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
  const pool = [];
  return {
    /** Vẽ đúng những món còn nguyên. */
    show(list, tilt) {
      while (pool.length < list.length) { const m = new THREE.Mesh(oval, dark); const s = new THREE.Mesh(oval, dark); s.renderOrder = -1; scene.add(m, s); pool.push({ m, s }); }
      pool.forEach(({ m, s }, i) => {
        const b = list[i];
        m.visible = s.visible = !!b;
        if (!b) return;
        const k = kinds[b.id] ??= card(b.id, art[b.id]);
        m.geometry = k.g; m.material = k.m;
        m.position.set(b.x, 0, b.z); m.rotation.x = -tilt; m.renderOrder = 5 + (b.z + 40) / 100;
        s.position.set(b.x + 0.1, 0.015, b.z); s.scale.set(b.id === 'ban-ghe' ? 0.95 : 0.55, 1, 0.3);
      });
    },
  };
}
