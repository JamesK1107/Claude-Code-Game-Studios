// PROTOTYPE - NOT FOR PRODUCTION
// Dấu vết của đòn đánh: đất nứt, đá văng, lá cuốn, mảnh gỗ mảnh sành; và đàn chim thỉnh thoảng bay qua sân.
import * as THREE from 'three';

const MAX = 220;
const CRACKS = 22;
const between = (a, b) => a + Math.random() * (b - a); // chỉ là hình, không đụng luật chơi

/** Vết nứt tỏa từ tâm, mực đậm ở giữa. */
function crackTexture() {
  const el = document.createElement('canvas');
  el.width = el.height = 512;
  const c = el.getContext('2d');
  c.translate(256, 256);
  c.strokeStyle = '#fff'; c.lineCap = 'round';
  const branch = (x, y, a, long, w, deep) => {
    for (let d = 0; d < long; d += 12) {
      const nx = x + Math.cos(a) * 12; const ny = y + Math.sin(a) * 12;
      c.lineWidth = Math.max(0.8, w * (1 - d / long)); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
      [x, y] = [nx, ny]; a += between(-0.42, 0.42);
      if (deep && Math.random() < 0.2) branch(x, y, a + (Math.random() < 0.5 ? -1 : 1) * between(0.5, 1), (long - d) * 0.5, w * 0.55, deep - 1);
    }
  };
  for (let i = 0; i < 9; i++) branch(0, 0, (i / 9) * 6.283 + between(-0.25, 0.25), between(130, 235), 11, 2);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, '#ffffffb0'); g.addColorStop(1, '#ffffff00');
  c.fillStyle = g; c.fillRect(-90, -90, 180, 180);
  return new THREE.CanvasTexture(el);
}

export function createImpact(scene, cfg) {
  const v = (g, k) => cfg[g][k].value;
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const map = crackTexture();
  const cracks = Array.from({ length: CRACKS }, () => {
    const m = new THREE.Mesh(flat, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { map: { value: map }, hot: { value: new THREE.Color() }, heat: { value: 0 }, alpha: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 hot; uniform float heat, alpha; varying vec2 u; void main(){ float a = texture2D(map, u).a; gl_FragColor = vec4(mix(vec3(0.012, 0.014, 0.018), hot * 1.6, heat * a), a * alpha); \n#include <colorspace_fragment>\n }',
    }));
    m.renderOrder = -1; m.visible = false; m.userData = { t: 99, hot: 0.5 };
    scene.add(m);
    return m;
  });
  let nextCrack = 0;

  const bits = Array.from({ length: MAX }, () => ({ left: 0 }));
  const swarm = (geometry, light) => {
    const m = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: 'varying vec3 n, c; void main(){ mat3 r = mat3(instanceMatrix); n = normalize(r * normal); c = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 n, c; void main(){ gl_FragColor = vec4(c * (${light ? '0.8 + 0.25 * abs(n.y)' : '0.35 + 0.75 * max(0.0, dot(n, vec3(-0.35, 0.8, 0.45)))'}), 1.0); \n#include <colorspace_fragment>\n }`,
    }), MAX);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
    m.frustumCulled = false; m.renderOrder = 5.6;
    scene.add(m);
    return m;
  };
  const rock = swarm(new THREE.DodecahedronGeometry(0.5, 0), false);
  const leaf = swarm(new THREE.PlaneGeometry(1, 0.5), true);
  const [mat, quat, euler, pos, size, color] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Color()];
  const nothing = new THREE.Matrix4().makeScale(0, 0, 0);

  function toss(kind, x, z, dir, spread, push, up, scale, tone, life, y = 0.15) {
    const b = bits.find((o) => o.left <= 0);
    if (!b) return;
    const a = dir + between(-spread, spread); const p = push * between(0.45, 1);
    color.set(tone).multiplyScalar(between(0.75, 1.15));
    Object.assign(b, { kind, left: life * between(0.7, 1.2), x, y, z, vx: Math.cos(a) * p, vy: up * between(0.5, 1), vz: Math.sin(a) * p, s: scale.map((k) => k * between(0.6, 1.3)), r: [between(0, 6), between(0, 6), between(0, 6)], w: between(-11, 11), c: [color.r, color.g, color.b], phase: between(0, 6) });
  }

  // Đàn chim: bảy dấu chữ V bay chéo qua sân, có bóng chạy dưới đất.
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.1, 0, 0, -0.07, -0.2, 0, 0.03, -0.2, 0, 0.03, 0, 0, -0.07, -0.42, 0, -0.14, 0, 0, 0.1, 0, 0, -0.07, 0.2, 0, 0.03, 0.2, 0, 0.03, 0, 0, -0.07, 0.42, 0, -0.14, 0, 0, 0.17, 0.028, 0, -0.16, -0.028, 0, -0.16], 3));
  const flock = Array.from({ length: 7 }, (_, i) => {
    const bird = new THREE.Mesh(wing.clone(), new THREE.MeshBasicMaterial({ color: '#0d1216', transparent: true, opacity: 0.8, side: THREE.DoubleSide, fog: false }));
    const shade = new THREE.Mesh(bird.geometry, new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
    bird.renderOrder = 7; shade.renderOrder = -1;
    scene.add(bird, shade);
    return { bird, shade, dx: -Math.abs(i - 3) * 1.05 + between(-0.3, 0.3), dz: (i - 3) * 0.95 + between(-0.2, 0.2), phase: between(0, 6) };
  });
  let flight = null;
  let quiet = 4;

  const impact = {
    /** Đất nứt ở (x, z), đỏ rực rồi nguội dần. */
    crack(x, z, scale, tone = '#ffb45e') {
      const m = cracks[nextCrack++ % CRACKS];
      m.position.set(x, 0.022 + (nextCrack % CRACKS) * 0.0004, z); m.rotation.y = between(0, 6.283); m.scale.setScalar(scale);
      m.material.uniforms.hot.value.set(tone); m.userData.t = 0;
    },
    /** Đá đất bật lên theo hướng `dir`; `power` 1 là đòn nặng thường. */
    rocks(x, z, dir, power = 1, spread = 0.9, tone = '#6d675e') {
      for (let i = 0; i < Math.round(v('impact', 'rocks') * power); i++) toss('rock', x + between(-0.3, 0.3), z + between(-0.3, 0.3), dir, spread, 5.5 * Math.sqrt(power), 6.5 * Math.sqrt(power), [0.17, 0.13, 0.17], tone, 1.1);
    },
    /** Gió đòn thổi lá, cánh hoa bay lên. `tone` lấy theo nơi chốn. */
    leaves(x, z, dir, power = 1, tone = '#8a8f7c', spread = 0.8) {
      for (let i = 0; i < Math.round(v('impact', 'leaves') * power); i++) { const far = between(0, 3.2); toss('leaf', x + Math.cos(dir) * far + between(-0.9, 0.9), z + Math.sin(dir) * far + between(-0.9, 0.9), dir, spread, 5, 4.2, [0.15, 0.17, 0.15], tone, 1.9, 0.08); }
    },
    /** Một món đồ vỡ. */
    shatter(id, x, z, dir) {
      const jar = id === 'vo-ruou';
      for (let i = 0; i < 15; i++) toss('rock', x + between(-0.3, 0.3), z + between(-0.2, 0.2), dir, 1.5, 6.5, 6.5, jar ? [0.24, 0.06, 0.2] : [0.5, 0.07, 0.11], jar ? '#7a5638' : '#7a5230', 1.5, between(0.2, 0.8));
    },
    clear() { for (const m of cracks) { m.userData.t = 99; m.visible = false; } for (const b of bits) b.left = 0; },
    count: () => bits.filter((b) => b.left > 0).length,
    update(dt, clock, focus, calm = true) {
      const life = v('impact', 'crackTime');
      for (const m of cracks) {
        const t = (m.userData.t += dt);
        m.visible = t < life;
        if (!m.visible) continue;
        m.material.uniforms.heat.value = Math.max(0, 1 - t / 0.75) ** 1.5;
        m.material.uniforms.alpha.value = 0.85 * Math.min(1, (life - t) / 2);
      }
      bits.forEach((b, i) => {
        rock.setMatrixAt(i, nothing); leaf.setMatrixAt(i, nothing);
        if (b.left <= 0) return;
        b.left -= dt;
        const light = b.kind === 'leaf';
        b.vy -= (light ? 5 : 20) * dt;
        const drag = Math.exp(-(light ? 2.4 : 0.6) * dt); b.vx *= drag; b.vz *= drag; if (light) b.vy = Math.max(b.vy, -0.9);
        b.x += (b.vx + (light ? Math.sin(clock * 5 + b.phase) * 0.7 : 0)) * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        const floor = light ? 0.05 : b.s[1] * 0.5;
        if (b.y < floor) { b.y = floor; if (light || b.vy > -2) { b.vy = 0; b.w = 0; b.vx *= 0.75; b.vz *= 0.75; } else { b.vy *= -0.38; b.vx *= 0.6; b.vz *= 0.6; } }
        b.r[0] += b.w * dt; b.r[2] += b.w * 0.7 * dt;
        const k = Math.min(1, b.left / 0.35);
        quat.setFromEuler(euler.set(...b.r));
        (light ? leaf : rock).setMatrixAt(i, mat.compose(pos.set(b.x, b.y, b.z), quat, size.set(b.s[0] * k, b.s[1] * k, b.s[2] * k)));
        (light ? leaf : rock).instanceColor.setXYZ(i, ...b.c);
      });
      for (const m of [rock, leaf]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }

      if (!flight && calm && (quiet -= dt) <= 0) { const side = Math.random() < 0.5 ? 1 : -1; flight = { t: 0, x: focus.x - side * 15, z: focus.z + between(-3, 5), vx: side * 6.5, vz: between(-1.6, -0.4) }; }
      if (flight && (flight.t += dt) > 5) { flight = null; quiet = v('impact', 'birds') * between(0.6, 1.5); }
      for (const { bird, shade, dx, dz, phase } of flock) {
        bird.visible = shade.visible = !!flight;
        if (!flight) continue;
        const s = Math.sign(flight.vx);
        const x = flight.x + flight.vx * flight.t + dx * s; const z = flight.z + flight.vz * flight.t + dz;
        const flap = Math.sin(clock * 11 + phase) * 0.16;
        const p = bird.geometry.attributes.position; for (const n of [2, 3, 8, 9]) p.setY(n, flap * 0.8); for (const n of [5, 11]) p.setY(n, flap); p.needsUpdate = true;
        bird.position.set(x, 3.6, z); shade.position.set(x + 1.8, 0.03, z + 1.7);
        bird.rotation.y = shade.rotation.y = Math.atan2(flight.vx, flight.vz);
      }
    },
  };
  return impact;
}
