// PROTOTYPE - NOT FOR PRODUCTION
// Hình quạt, vòng tròn và vạch vẽ bằng shader: vùng báo đỏ, vệt kiếm, vòng phản kích, đường ngắm.
import * as THREE from 'three';

/** Hồng đỏ chỉ dành cho nguy hiểm; ngọc, vàng và cam là của người chơi. */
export const COLORS = { danger: '#e5382a', slash: '#c9fff0', counter: '#ffcf5a', dodge: '#5ff0cb', fire: '#ff4a0c' };

const quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); // uv.x theo +x, uv.y theo -z
const bar = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0);

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FAN = `uniform vec3 color; uniform float half_, k, mode, alpha, rim; varying vec2 vUv;
  void main(){
    vec2 p = (vUv - 0.5) * 2.0; float r = length(p); if (r > 1.0) discard;
    float a = atan(p.y, p.x); float side = half_ - abs(a); if (side < 0.0) discard;
    float o; vec3 c = color;
    if (mode < 0.5) { // vùng báo: đầy dần từ trong ra
      float edge = max(smoothstep(0.93, 0.98, r), half_ > 3.14 ? 0.0 : 1.0 - smoothstep(0.0, 0.05, side * r)); // tròn đủ vòng thì không có mép
      float n = fract(sin(dot(floor(vUv * 46.0), vec2(12.9, 78.2))) * 43758.5); // mép cọ sờn
      o = 0.07 + (0.12 + 0.08 * k) * smoothstep(k + 0.05, k - 0.05, r + 0.05 * n) + (0.45 + 0.35 * n) * edge; c = mix(c, vec3(1.0), 0.6 * rim * edge);
    } else if (mode < 1.5) { // vệt kiếm quét
      float along = (a + half_) / (2.0 * half_); float head = k * 1.7;
      float tail = smoothstep(head - 0.85, head, along) * step(along, head);
      float line_ = smoothstep(0.9, 0.95, r) * (1.0 - smoothstep(0.985, 1.0, r));
      o = tail * (0.32 * smoothstep(0.25, 0.8, r) + 0.6 * line_) * (1.0 - k * k);
    } else if (mode > 2.5) { // vòng mảnh: đồng hồ dưới chân
      float d = abs(r - 0.88) * k; o = smoothstep(0.13, 0.08, d) + 0.35 * smoothstep(0.34, 0.0, d);
      c = mix(c, vec3(1.0, 0.97, 0.8), smoothstep(0.07, 0.0, d) * 0.7);
    } else { // vòng nổ ra
      float ring = 0.25 + 0.75 * sqrt(k);
      o = (0.32 * smoothstep(ring - 0.4, ring, r) + 0.6 * smoothstep(ring - 0.06, ring - 0.02, r)) * step(r, ring) * (1.0 - k);
    }
    gl_FragColor = vec4(c, min(1.0, o) * alpha);
    #include <colorspace_fragment>
  }`;
const LINE = `uniform vec3 color; uniform float k, alpha, rim; varying vec2 vUv;
  void main(){ float s = abs(vUv.y - 0.5) * 2.0;
    float w = max(rim, 0.0) * max(smoothstep(0.86, 0.92, s), smoothstep(0.985, 0.99, abs(vUv.x - 0.5) * 2.0));
    gl_FragColor = vec4(mix(color, vec3(1.0), w), (rim < 0.0 ? 1.0 : min(1.0, 0.07 + (0.12 + 0.08 * k) * step(vUv.x, k) + 0.62 * smoothstep(0.84, 0.92, s))) * alpha);
    #include <colorspace_fragment>
  }`;

const make = (geometry, fragmentShader, order) => {
  const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader, fragmentShader,
    uniforms: { color: { value: new THREE.Color() }, half_: { value: Math.PI }, k: { value: 0 }, mode: { value: 0 }, alpha: { value: 1 }, rim: { value: 0 } },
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

  /** mode: 0 vùng báo, 1 vệt kiếm, 2 vòng nổ, 3 vòng mảnh (k là bán kính, mét). rim 1: viền trắng, cho vùng báo của trùm; vạch có rim -1 thì tô đặc (thanh máu). arc tính bằng độ. k chạy từ 0 tới 1. */
  fan({ x, y, z, dir, range, arc, k, color, mode = 0, alpha = 1, flip = false, rim = 0 }) {
    const m = this.take('fan');
    const u = m.material.uniforms;
    m.position.set(x, y, z);
    m.rotation.y = -dir;
    m.scale.set(range, 1, flip ? -range : range);
    m.renderOrder = mode ? 2.5 : 1; // luôn nằm dưới người, xem effects.js
    u.color.value.set(color);
    u.half_.value = Math.min(Math.PI, (arc * Math.PI) / 360);
    u.k.value = k;
    u.mode.value = mode;
    u.alpha.value = alpha;
    u.rim.value = rim;
  }

  line({ x, y, z, dir, length, width, k, color, alpha = 1, rim = 0 }) {
    const m = this.take('line');
    const u = m.material.uniforms;
    m.position.set(x, y, z);
    m.rotation.y = -dir;
    m.scale.set(length, 1, width);
    u.color.value.set(color);
    u.k.value = k;
    u.alpha.value = alpha;
    u.rim.value = rim;
  }
}
