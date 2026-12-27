// PROTOTYPE - NOT FOR PRODUCTION
// Rồng của Giáng Long: hai dải lưới chéo nhau lượn sóng, đầu to đuôi nhỏ, và một tấm hình đầu rồng.
import * as THREE from 'three';

const SEGMENTS = 56;

function ribbon(flat) {
  const pos = [];
  const index = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    for (const side of [-1, 1]) pos.push(i / SEGMENTS, side, 0); // x là vị trí dọc thân, 0 đuôi, 1 đầu
    if (i < SEGMENTS) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      head: { value: 0 }, body: { value: 8 }, size: { value: 1 }, reach: { value: 12 }, time: { value: 0 }, alpha: { value: 1 }, flat_: { value: flat },
    },
    vertexShader: `uniform float head, body, size, time, flat_; varying vec2 vUv; varying float along;
      void main(){ float u = position.x; along = head - (1.0 - u) * body;
        float w = size * (0.1 + 0.42 * pow(u, 0.8)) * mix(0.55, 1.0, flat_);
        float swing = 0.75 * size * (1.0 - 0.75 * u);
        vec3 p = vec3(along, 1.2 + cos(along * 1.2 - time * 9.0) * swing * 0.45, sin(along * 1.2 - time * 9.0) * swing);
        p += mix(vec3(0.0, w, 0.0), vec3(0.0, 0.0, w), flat_) * position.y;
        vUv = vec2(u, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float reach, alpha, time; varying vec2 vUv; varying float along;
      void main(){ if (along < 0.0 || along > reach + 0.6) discard;
        float edge = 1.0 - abs(vUv.y);
        // vảy so le, sống lưng sáng, mép tối để thân nổi khỏi nền
        vec2 g = vec2(along * 3.4, vUv.y * 2.5); g.x += 0.5 * mod(floor(g.y), 2.0);
        vec2 f = fract(g) - vec2(0.0, 0.5);
        float scale = smoothstep(0.62, 0.5, length(f * vec2(0.75, 1.0))) * (0.55 + 0.45 * f.x);
        vec3 c = mix(vec3(0.55, 0.14, 0.0), vec3(1.0, 0.56, 0.06), scale);
        c = mix(c, vec3(1.0, 0.95, 0.62), smoothstep(0.72, 0.95, edge));
        c = mix(vec3(1.0, 0.8, 0.3), c, smoothstep(0.06, 0.16, edge));
        gl_FragColor = vec4(c, smoothstep(0.0, 0.08, edge) * smoothstep(0.0, 0.3, vUv.x) * alpha);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = flat ? 7 : 6;
  return m;
}

/** head: { texture, width, height } đầu rồng quay mặt sang phải, cỡ bằng mét. */
export class Dragon {
  constructor(scene, cfg, head) {
    this.cfg = cfg;
    this.root = new THREE.Group();
    this.parts = [ribbon(1), ribbon(0)];
    this.head = new THREE.Mesh(new THREE.PlaneGeometry(head.width, head.height), new THREE.MeshBasicMaterial({
      map: head.texture, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    }));
    this.head.renderOrder = 10;
    this.root.add(...this.parts);
    this.root.visible = this.head.visible = false;
    scene.add(this.root, this.head);
    this.k = 1;
  }

  fire(x, z, dir) {
    this.root.position.set(x, 0, z);
    this.root.rotation.y = -dir;
    this.dir = dir;
    this.k = 0;
    this.time = 0;
  }

  clear() { this.k = 1; this.root.visible = this.head.visible = false; }

  update(dt, camera) {
    this.root.visible = this.head.visible = this.k < 1;
    if (this.k >= 1) return;
    const reach = this.cfg.palm.length.value;
    const size = this.cfg.view.dragonSize.value;
    const travel = Math.min(1, this.k * 1.9); // lao vút đi rồi tan
    const front = reach * (1 - (1 - travel) ** 2);
    const alpha = Math.min(1, (1 - this.k) * 2.6);
    for (const m of this.parts) {
      const u = m.material.uniforms;
      u.head.value = front;
      u.size.value = size;
      u.reach.value = reach;
      u.time.value = this.time;
      u.alpha.value = alpha;
      u.body.value = reach * 0.85;
    }
    const wave = front * 1.2 - this.time * 9;
    const side = Math.sin(wave) * 0.19 * size;
    const c = Math.cos(this.dir);
    const s = Math.sin(this.dir);
    this.head.position.set(this.root.position.x + c * front - s * side, 1.35, this.root.position.z + s * front + c * side);
    // Quay đầu theo hướng bay trên màn hình, luôn đối diện máy quay và không lộn ngược.
    const pitch = Math.sin(Math.atan2(camera.position.y, this.cfg.camera.z.value));
    const angle = Math.atan2(-s * pitch, c);
    this.head.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), angle));
    const big = size / 1.5; // cỡ khai báo ứng với dragonSize mặc định
    this.head.scale.set(big, c < 0 ? -big : big, 1);
    this.head.material.opacity = alpha;
    this.k += dt / this.cfg.view.dragonTime.value;
    this.time += dt;
  }
}
