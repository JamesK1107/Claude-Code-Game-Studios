// PROTOTYPE - NOT FOR PRODUCTION
// Nước dưới chân: gợn và giọt bắn mỗi bước, vệt dài sau cú lướt. Mỗi loại một lần vẽ cho mọi nhân vật.
import * as THREE from 'three';

const FLATS = 240;
const DROPS = 1400;

export function createWater(scene, cfg) {
  const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const flat = new THREE.InstancedBufferGeometry();
  flat.index = quad.index;
  flat.setAttribute('position', quad.attributes.position);
  flat.setAttribute('uv', quad.attributes.uv);
  const place = new THREE.InstancedBufferAttribute(new Float32Array(FLATS * 4), 4); // x, z, hướng, lúc sinh
  const form = new THREE.InstancedBufferAttribute(new Float32Array(FLATS * 4), 4); // dài, rộng, sống bao lâu, là vệt lướt
  flat.setAttribute('place', place);
  flat.setAttribute('form', form);
  place.array.fill(-1e3);
  const time = { value: 0 };
  const rings = new THREE.Mesh(flat, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time },
    vertexShader: `attribute vec4 place, form; uniform float time; varying vec2 vUv; varying float k, wake;
      void main(){ vUv = uv; k = (time - place.w) / max(form.z, 0.001); wake = form.w;
        float grow = wake > 0.5 ? 1.0 : 0.35 + 0.65 * sqrt(clamp(k, 0.0, 1.0));
        vec3 p = position * vec3(form.x, 1.0, form.y) * grow; float c = cos(place.z), s = sin(place.z);
        p = vec3(p.x * c - p.z * s + place.x, 0.03, p.x * s + p.z * c + place.y);
        gl_Position = k >= 1.0 || k < 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vUv; varying float k, wake;
      void main(){ vec2 p = (vUv - 0.5) * 2.0; float o;
        if (wake > 0.5) { // vệt: hai mép sáng, đầu mới đuôi mờ
          float side = abs(p.y); o = (0.35 + 0.65 * smoothstep(0.35, 0.75, side)) * (1.0 - smoothstep(0.8, 1.0, side)) * smoothstep(0.0, 0.45, vUv.x) * step(vUv.x, k * 5.0 + 0.05) * smoothstep(1.0, 0.94, vUv.x);
        } else { float r = length(p); o = smoothstep(0.55, 0.8, r) * (1.0 - smoothstep(0.85, 1.0, r)); }
        gl_FragColor = vec4(0.80, 0.93, 0.98, o * (1.0 - k) * 0.85);
        #include <colorspace_fragment>
      }`,
  }));
  rings.frustumCulled = false;
  rings.renderOrder = 1;

  const drop = new THREE.BufferGeometry();
  const from = new THREE.BufferAttribute(new Float32Array(DROPS * 4), 4); // x, y, z, lúc sinh
  const fly = new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3);
  from.array.fill(-1e3);
  drop.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3));
  drop.setAttribute('from_', from);
  drop.setAttribute('fly', fly);
  const life = { value: 0.4 };
  const drops = new THREE.Points(drop, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time, life },
    vertexShader: `attribute vec4 from_; attribute vec3 fly; uniform float time, life; varying float k;
      void main(){ float t = time - from_.w; k = t / life; vec3 p = from_.xyz + fly * t; p.y = max(0.02, p.y - 6.0 * t * t);
        gl_Position = k >= 1.0 || k < 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = 95.0 / gl_Position.w; }`,
    fragmentShader: `varying float k; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard;
      gl_FragColor = vec4(0.88, 0.97, 1.0, (1.0 - k * k) * 0.95);
      #include <colorspace_fragment>
    }`,
  }));
  drops.frustumCulled = false;
  drops.renderOrder = 6;
  scene.add(rings, drops);

  let nextFlat = 0;
  let nextDrop = 0;
  function addFlat(x, z, dir, length, width, seconds, wake) {
    place.setXYZW(nextFlat, x, z, dir, time.value);
    form.setXYZW(nextFlat, length, width, seconds, wake);
    place.needsUpdate = form.needsUpdate = true;
    nextFlat = (nextFlat + 1) % FLATS;
  }
  return {
    /** Một bước chân ở (x, z), đang chạy theo hướng dir. */
    splash(x, z, dir) {
      const size = cfg.view.splashSize.value;
      addFlat(x, z, 0, size * 2, size * 1.3, cfg.view.splashTime.value, 0);
      for (let i = 0; i < cfg.view.splashDrops.value; i++) {
        const a = dir + Math.PI + (Math.random() - 0.5) * 2.6; // nước văng về phía sau
        const v = 0.8 + Math.random() * 1.4;
        from.setXYZW(nextDrop, x, 0.05, z, time.value);
        fly.setXYZ(nextDrop, Math.cos(a) * v, 1.6 + Math.random() * 1.5, Math.sin(a) * v);
        from.needsUpdate = fly.needsUpdate = true;
        nextDrop = (nextDrop + 1) % DROPS;
      }
    },
    /** Vệt dài theo cú lướt bắt đầu ở (x, z). */
    wake(x, z, dir, length) {
      addFlat(x + (Math.cos(dir) * length) / 2, z + (Math.sin(dir) * length) / 2, dir, length, cfg.view.wakeWidth.value, cfg.view.wakeTime.value, 1);
    },
    update(clock) { time.value = clock; life.value = cfg.view.splashTime.value; },
    clear() { place.array.fill(-1e3); from.array.fill(-1e3); place.needsUpdate = from.needsUpdate = true; },
  };
}
