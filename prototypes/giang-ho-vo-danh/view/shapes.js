// PROTOTYPE - NOT FOR PRODUCTION
// Hình quạt, vòng tròn và vạch vẽ bằng shader: vùng báo đỏ, vệt kiếm, vòng phản kích, đường ngắm.
import * as THREE from 'three';

/** Hồng đỏ chỉ dành cho nguy hiểm; ngọc, vàng và cam là của người chơi. */
export const COLORS = { danger: '#ff2a68', slash: '#c9fff0', counter: '#ffcf5a' };

const quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); // uv.x theo +x, uv.y theo -z
const bar = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0);

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FAN = `uniform vec3 color; uniform float half_, k, mode, alpha; varying vec2 vUv;
  void main(){
    vec2 p = (vUv - 0.5) * 2.0; float r = length(p); if (r > 1.0) discard;
    float a = atan(p.y, p.x); float side = half_ - abs(a); if (side < 0.0) discard;
    float o;
    if (mode < 0.5) { // vùng báo: đầy dần từ trong ra
      float edge = max(smoothstep(0.93, 0.98, r), half_ > 3.14 ? 0.0 : 1.0 - smoothstep(0.0, 0.05, side * r)); // tròn đủ vòng thì không có mép
      o = 0.13 + 0.45 * step(r, k) + 0.5 * edge;
    } else if (mode < 1.5) { // vệt kiếm quét
      float along = (a + half_) / (2.0 * half_); float head = k * 1.7;
      float tail = smoothstep(head - 0.85, head, along) * step(along, head);
      o = tail * smoothstep(0.35, 0.86, r) * (1.0 - smoothstep(0.93, 1.0, r)) * (1.0 - k * k) * 1.5;
    } else { // vòng nổ ra
      float ring = 0.25 + 0.75 * sqrt(k);
      o = smoothstep(ring - 0.4, ring, r) * step(r, ring) * (1.0 - k) * 1.4;
    }
    gl_FragColor = vec4(color, min(1.0, o) * alpha);
    #include <colorspace_fragment>
  }`;
const LINE = `uniform vec3 color; uniform float k, alpha; varying vec2 vUv;
  void main(){ float s = abs(vUv.y - 0.5) * 2.0;
    gl_FragColor = vec4(color, (0.2 + 0.5 * step(vUv.x, k) + 0.4 * smoothstep(0.6, 0.9, s)) * alpha);
    #include <colorspace_fragment>
  }`;

const make = (geometry, fragmentShader, order) => {
  const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader, fragmentShader,
    uniforms: { color: { value: new THREE.Color() }, half_: { value: Math.PI }, k: { value: 0 }, mode: { value: 0 }, alpha: { value: 1 } },
  }));
  m.renderOrder = order;
  m.visible = false;
  return m;
};

/** Kho mesh dùng lại: gọi begin(), lấy bao nhiêu tuỳ ý, rồi end() để ẩn phần dư. */
export class ShapePool {
  constructor(scene) {
    this.scene = scene;
    this.kinds = { fan: { list: [], used: 0 }, line: { list: [], used: 0 } };
  }

  begin() { for (const k of Object.values(this.kinds)) k.used = 0; }

  end() { for (const { list, used } of Object.values(this.kinds)) for (let i = used; i < list.length; i++) list[i].visible = false; }

  take(kind) {
    const pool = this.kinds[kind];
    if (pool.used === pool.list.length) {
      const m = kind === 'fan' ? make(quad, FAN, 1) : make(bar, LINE, 1);
      this.scene.add(m);
      pool.list.push(m);
    }
    const m = pool.list[pool.used++];
    m.visible = true;
    return m;
  }

  /** mode: 0 vùng báo, 1 vệt kiếm, 2 vòng nổ. arc tính bằng độ. k chạy từ 0 tới 1. */
  fan({ x, y, z, dir, range, arc, k, color, mode = 0, alpha = 1, flip = false }) {
    const m = this.take('fan');
    const u = m.material.uniforms;
    m.position.set(x, y, z);
    m.rotation.y = -dir;
    m.scale.set(range, 1, flip ? -range : range);
    m.renderOrder = mode ? 6 : 1;
    u.color.value.set(color);
    u.half_.value = Math.min(Math.PI, (arc * Math.PI) / 360);
    u.k.value = k;
    u.mode.value = mode;
    u.alpha.value = alpha;
  }

  line({ x, y, z, dir, length, width, k, color, alpha = 1 }) {
    const m = this.take('line');
    const u = m.material.uniforms;
    m.position.set(x, y, z);
    m.rotation.y = -dir;
    m.scale.set(length, 1, width);
    u.color.value.set(color);
    u.k.value = k;
    u.alpha.value = alpha;
  }
}
