// PROTOTYPE - NOT FOR PRODUCTION
// Tấm hình phẳng của nhân vật, bóng dưới chân, bóng mờ khi lướt, tia sáng ở vũ khí và lửa ở tay.
import * as THREE from 'three';

/** Bóng một người: hai tấm trong một lần vẽ. Bốn đỉnh đầu là vệt tối sát gót, bốn đỉnh sau là hình người ngả dài trên đất. */
const shadowShape = new THREE.BufferGeometry();
shadowShape.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1]), 3)); // x, z là góc tấm; y là 0 vệt, 1 bóng dài
shadowShape.setIndex([4, 5, 6, 5, 7, 6, 0, 1, 2, 1, 3, 2]);
export const CAST = `float veil(sampler2D map, vec4 rect, vec2 uv){ // độ đục của hình, càng xa chân càng nhòe
  float r = 0.006 + 0.022 * uv.y; float o = 0.0;
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.047; vec2 p = uv + vec2(cos(a), sin(a) * 0.8) * r * (mod(float(i), 2.0) + 0.6);
    vec2 inside = step(vec2(0.004), p) * step(p, vec2(0.996)); o += texture2D(map, rect.xy + clamp(p, 0.004, 0.996) * rect.zw, 1.5).a * inside.x * inside.y; }
  return o / 6.0 * (1.0 - 0.62 * uv.y); }`;
const shadowMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { map: { value: null }, rect: { value: new THREE.Vector4(0, 0, 1, 1) }, box: { value: new THREE.Vector4() }, away: { value: new THREE.Vector2(0, 1) }, blob: { value: 1 }, flip: { value: 1 }, dark: { value: new THREE.Vector2() } },
  // box: mép trái, mép dưới, rộng, cao của tấm hình (m); away: hướng và độ dài bóng đổ
  vertexShader: `uniform vec4 box; uniform vec2 away; uniform float blob, flip; varying vec3 at;
    void main(){ at = position.xzy; vec2 p = (position.xz - 0.5) * vec2(1.35, 0.8) * blob;
      if (position.y > 0.5) { vec2 q = box.xy + position.xz * box.zw; vec2 d = normalize(away); p = vec2(1.0, -0.35 * d.x) * q.x * flip + away * q.y; }
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, 0.0, p.y, 1.0); }`,
  fragmentShader: `uniform sampler2D map; uniform vec4 rect; uniform vec2 dark; varying vec3 at;
    ${CAST}
    void main(){ float o = at.z < 0.5 ? dark.x * smoothstep(1.0, 0.2, length(at.xy - 0.5) * 2.0) : dark.y * veil(map, rect, at.xy);
      if (o < 0.004) discard; gl_FragColor = vec4(0.012, 0.02, 0.03, o); }`,
});

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const material = () => new THREE.ShaderMaterial({
  transparent: true,
  side: THREE.DoubleSide,
  uniforms: { map: { value: null }, tint: { value: new THREE.Color('#ffffff') }, mixTint: { value: 0 }, alpha: { value: 1 }, rect: { value: new THREE.Vector4(0, 0, 1, 1) }, warm: { value: 0 }, lift: { value: 1 }, far: { value: 0 }, mute: { value: 0 },
    mask: { value: null }, cloth: { value: new THREE.Vector4() }, scarf: { value: new THREE.Vector4() }, arm: { value: new THREE.Vector4() }, aura: { value: new THREE.Vector4() } }, // màu áo, khăn, vũ khí, quầng sáng; w là độ đậm
  vertexShader: `varying vec2 vUv; varying float away; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); away = -p.z; gl_Position = projectionMatrix * p;
    // tấm hình ngả ra sau nhưng độ sâu tính như người đứng thẳng ở chỗ chân, để đứng sát trước cột đá không bị cột cắt mất đầu
    vec3 v = (modelMatrix * vec4(position, 1.0)).xyz; float foot = modelMatrix[3].z + 0.05; float k = (foot - cameraPosition.z) / min(v.z - cameraPosition.z, -0.01);
    vec4 q = projectionMatrix * viewMatrix * vec4(cameraPosition + (v - cameraPosition) * k, 1.0); if (k > 0.0) gl_Position.z = q.z / q.w * gl_Position.w; }`,
  fragmentShader: `varying float away; uniform sampler2D map; uniform vec3 tint; uniform vec4 rect; uniform float mixTint, alpha, warm, lift, far, mute; uniform sampler2D mask; uniform vec4 cloth, scarf, arm, aura; varying vec2 vUv;
    void main(){ vec2 uv = rect.xy + clamp(vUv, 0.002, 0.998) * rect.zw; vec4 c = texture2D(map, uv); vec3 halo = vec3(0.0); float glowing = 0.0;
      if (cloth.w + scarf.w + arm.w + aura.w > 0.0) { // đổi màu theo đồ, giữ nét mực và nếp vải của hình gốc
        vec3 m = texture2D(mask, uv).rgb; float l = dot(c.rgb, vec3(0.3, 0.59, 0.11));
        c.rgb = mix(c.rgb, cloth.rgb * l * 4.6, m.r * cloth.w); c.rgb = mix(c.rgb, scarf.rgb * l * 2.1, m.g * scarf.w); c.rgb = mix(c.rgb, arm.rgb * l * 1.9, m.b * arm.w);
        glowing = smoothstep(0.0, 0.5, texture2D(mask, uv, 4.6).b + 0.6 * texture2D(mask, uv, 3.4).b) * aura.w; halo = aura.rgb;
        c.rgb = mix(c.rgb, halo, m.b * aura.w * 0.35);
      }
      c.rgb *= mix(vec3(1.0), vec3(1.22, 1.0, 0.76), warm) * mix(1.0, lift, 0.35 + 0.65 * vUv.y) * (1.0 - far * smoothstep(12.5, 20.0, away)); c.rgb = mix(halo, c.rgb, max(c.a, 1.0 - step(0.001, glowing))); c.a = max(c.a, glowing * 0.85) * alpha; if (c.a < 0.03) discard;
      c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(0.3, 0.59, 0.11))), mute * 0.9) * (1.0 - mute * vec3(0.95, 0.85, 0.75));
      gl_FragColor = vec4(mix(c.rgb, tint, mixTint), c.a);
      #include <colorspace_fragment>
    }`,
});

const square = new THREE.PlaneGeometry(1, 1);
const starMaterial = (color) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: { color: { value: new THREE.Color(color) } }, vertexShader,
  fragmentShader: `uniform vec3 color; varying vec2 vUv;
    void main(){ vec2 p = abs(vUv - 0.5) * 2.0; float r = length(p);
      float ray = max(0.0, 1.0 - r) * (0.05 / (min(p.x, p.y) + 0.04)); float core = smoothstep(0.42, 0.0, r);
      float o = min(1.0, ray + core * 1.3); gl_FragColor = vec4(mix(color, vec3(1.0), core), o);
      #include <colorspace_fragment>
    }`,
});
const fireMaterial = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time: { value: 0 } }, vertexShader,
  fragmentShader: `uniform float time; varying vec2 vUv;
    void main(){ float y = vUv.y; float x = (vUv.x - 0.5) * 2.0;
      x += (sin(y * 9.0 - time * 17.0) * 0.18 + sin(y * 17.0 - time * 29.0) * 0.1) * y;
      float w = 0.72 * sqrt(y + 0.02) * (1.0 - y); float d = abs(x) / max(w, 0.001); if (d > 1.0) discard;
      vec3 c = mix(vec3(1.0, 0.72, 0.3), vec3(0.95, 0.2, 0.02), smoothstep(0.1, 0.75, d + y * 0.5));
      gl_FragColor = vec4(mix(c, vec3(0.55, 0.04, 0.0), smoothstep(0.7, 1.0, d)), smoothstep(1.0, 0.8, d));
      #include <colorspace_fragment>
    }`,
});
const stars = { white: starMaterial('#dff3ff'), gold: starMaterial('#ffc53d') };
/** Nhịp chung của mọi người trong khung hình này: giờ, độ dài khung, đèn gần nhất, số chỉnh. */
const beat = { clock: 0, dt: 0, lamp: () => null, view: null };
/** Gọi đầu mỗi khung hình. `lamp(x, z)` trả về { k: 0 tới 1, dir: hướng từ đèn tới người } hoặc null. */
export function tick(clock, dt, lamp, view) {
  Object.assign(beat, { clock, dt, lamp, view });
  fireMaterial.uniforms.time.value = clock;
}
const FULL = [0, 0, 1, 1];

const WHITE = new THREE.Color('#ffffff');
const GOLD = new THREE.Color('#ffcf5a');
const tints = {};
const paint = (to, color, k = 1) => { if (!color || !k) { to.w = 0; return; } const c = tints[color] ??= new THREE.Color(color); to.set(c.r, c.g, c.b, k); };
const JADE = new THREE.Color('#9ff5dc');

export class Figure {
  constructor(scene, sprites, ghost = false) {
    this.scene = scene;
    this.sprites = sprites;
    this.root = new THREE.Group();
    this.card = new THREE.Mesh(square, material());
    this.ghost = ghost;
    this.card.material.depthWrite = false; // ai đứng gần máy quay hơn thì vẽ sau, xem show()
    this.shadow = new THREE.Mesh(shadowShape, shadowMaterial());
    this.shadow.frustumCulled = false;
    this.shadow.position.y = 0.02;
    this.shadow.renderOrder = 2;
    this.root.add(this.card, this.shadow);
    scene.add(this.root);
    this.extras = { star: [], fire: [] };
    this.flash = 0;
    this.steps = 0; // đã chạy bao nhiêu bước
    this.running = false;
    this.runDir = 0;
    this.side = 0; // 1 quay phải, -1 quay trái
    this.turned = 0; // vừa quay mặt: 1 rồi giảm về 0
    this.sway = 0; // độ ngả hiện tại theo gia tốc
    this.speed = 0; // vận tốc ngang ở khung trước
    this.phase = Math.random() * 7;
  }

  /**
   * Chạy thêm một quãng. Trả về tư thế, độ nhún (0 tới 1) và `landed` khi vừa đặt chân.
   * Đổi qua lại hai tấm chạy, hoặc chạy và đứng khi chỉ có một tấm.
   */
  stride(kind, distance, stepLength) {
    const before = this.steps;
    this.steps += distance / stepLength;
    const odd = Math.floor(this.steps) % 2 === 1;
    const landed = Math.floor(this.steps) !== Math.floor(before);
    return { pose: odd ? this.sprites[kind].second : 'chay', hop: Math.abs(Math.sin(this.steps * Math.PI)), landed };
  }

  /** Đặt `list` điểm sáng hoặc lửa lên tấm hình, toạ độ mét tính từ điểm chân. */
  adorn(type, list, size, mat) {
    const pool = this.extras[type];
    while (pool.length < list.length) {
      const m = new THREE.Mesh(square, mat);
      m.renderOrder = type === 'star' ? 9 : 5.9;
      this.card.add(m);
      pool.push(m);
    }
    pool.forEach((m, i) => {
      m.visible = i < list.length && size > 0;
      if (!m.visible) return;
      m.material = mat;
      m.position.set(list[i][0], list[i][1] + (type === 'fire' ? size * 0.35 : 0), 0.03);
      m.scale.set(type === 'fire' ? size * 0.7 : size, size, 1);
    });
  }

  /**
   * @param o {kind, pose, clip, frame, x, z, dir, vx, lean, alpha, glow, tilt, bob, size, low, star, fire, tint, quick, side, still, wear, down}
   * clip, frame: đoạn hoạt hình và khung; không có đoạn đó thì dùng tấm `pose`. vx: vận tốc ngang, để ngả theo gia tốc.
   * star: {color, size} lóe ở vũ khí; fire: cỡ lửa ở tay; low: trùm đã nổi giận; quick: lật mặt nhanh gấp đôi (đang ra đòn);
   * still: ngả sẵn theo hướng chạy khi chỉ có tấm tĩnh; size chỉ áp cho hình tạm;
   * wear: {cloth, scarf, arm, aura, power} màu theo đồ đang mặc; down: 0 đứng tới 1 nằm hẳn, để bóng co lại dưới thân;
   * mute: 0 tới 1, làm trầm màu (địch, đám đông) để người chơi nổi lên;
   * grow: phóng cả người lẫn bóng, áp cho mọi loại hình (đầu lĩnh to hơn lính).
   */
  show(o) {
    const who = this.sprites[o.kind];
    const v = beat.view;
    const pose = (o.low && who.low ? who.low : who.poses)[o.pose] ?? who.poses.dung;
    const clip = o.clip ? who.clips?.[o.clip] : null;
    const look = clip ?? pose;
    const u = this.card.material.uniforms;
    const wish = Math.cos(o.dir) < -0.05 ? -1 : Math.cos(o.dir) > 0.05 ? 1 : Math.sign(this.side) || 1;
    if (o.side != null) this.side = o.side;
    else if (this.side !== wish) { if (this.side) this.turned = 1; this.side = wish; } // lật ngay, không bóp mỏng như tờ giấy
    this.turned = Math.max(0, this.turned - (v.turnTime.value > 0 ? beat.dt / v.turnTime.value : 1));
    const facing = this.side < 0 ? -1 : 1;
    if (this.card.geometry !== look.geometry) this.card.geometry = look.geometry;
    u.map.value = !clip && o.star && pose.lit?.[o.star.color] ? pose.lit[o.star.color] : look.map;
    u.rect.value.set(...(clip ? clip.rect(o.frame ?? 0) : FULL));
    u.alpha.value = o.alpha ?? 1;
    const w = clip?.mask && !o.ghost ? o.wear : null;
    u.mask.value = clip?.mask ?? null;
    paint(u.cloth.value, w?.cloth); paint(u.scarf.value, w?.scarf); paint(u.arm.value, w?.arm); paint(u.aura.value, w?.aura, w?.power ?? 0);
    u.tint.value = this.flash > 0 ? WHITE : o.ghost ? JADE : o.tint ? tints[o.tint] ??= new THREE.Color(o.tint) : GOLD;
    u.mixTint.value = this.flash > 0 ? Math.min(1, this.flash) * 0.9 : o.glow ?? 0;
    this.root.position.set(o.x, 0, o.z);
    this.card.renderOrder = (this.ghost ? 4 : 5) + Math.min(0.89, Math.max(0, (o.z + 40) / 100)); // xếp lớp theo độ sâu
    this.card.position.y = 0.04 + (clip ? 0 : o.bob ?? 0);
    if (beat.dt > 0) {
      const vx = o.vx ?? 0;
      const push = Math.max(-1, Math.min(1, (vx - this.speed) / beat.dt / 60));
      this.speed = vx;
      this.sway += (push * v.leanMax.value - this.sway) * (1 - Math.exp(-beat.dt / v.leanEase.value));
    }
    const lean = (o.lean ?? 0) + (clip ? 0 : pose.lean?.() ?? 0);
    this.card.rotation.set(-o.tilt, 0, lean * facing - this.sway - (clip ? 0 : (o.still ?? 0) * Math.cos(this.runDir)));
    const size = (who.real ? 1 : o.size ?? 1) * (o.grow ?? 1);
    const breath = !clip && o.pose === 'dung' ? 1 + v.breath.value * Math.sin(beat.clock * 2.4 + this.phase) : 1;
    this.card.scale.set(size * facing * (1 - v.turnSquash.value * this.turned), size * breath, 1);
    const lamp = beat.lamp(o.x, o.z);
    const warm = lamp?.k ?? 0;
    u.warm.value = warm;
    u.lift.value = clip ? v.lift.value : 1; // khung hoạt hình không có viền sáng nên soi thêm từ trên xuống
    u.far.value = v.depthDark.value;
    u.mute.value = o.mute ?? 0;
    const wide = who.real ? (who.height / 2) * (o.grow ?? 1) : size;
    const long = v.castLength.value * (lamp?.long ?? 1);
    const dir = lamp?.dir ?? 0.9;
    const h = this.shadow.material.uniforms;
    if (!look.geometry.boundingBox) look.geometry.computeBoundingBox();
    const { min, max } = look.geometry.boundingBox;
    h.map.value = look.map;
    h.rect.value.copy(u.rect.value);
    h.box.value.set(min.x * size, min.y * size, (max.x - min.x) * size, (max.y - min.y) * size);
    h.away.value.set(Math.cos(dir) * long, Math.sin(dir) * long);
    h.blob.value = wide;
    h.flip.value = facing;
    h.dark.value.set(v.contactShadow.value, v.castShadow.value * (1 + warm * 0.5)).multiplyScalar(o.alpha ?? 1);
    this.card.material.depthTest = !(o.down > 0.3); // đang nằm thì đừng để mặt đất cắt mất thân
    if (o.down) { h.dark.value.y *= 1 - o.down; h.blob.value *= 1 + 0.7 * o.down; }
    this.shadow.visible = !o.ghost;
    this.adorn('star', o.star ? pose.points : [], (o.star?.size ?? 0) / size, stars[o.star?.color ?? 'white']);
    this.adorn('fire', o.fire ? pose.points : [], (o.fire ?? 0) / size, fireMaterial);
    this.root.visible = true;
  }

  hide() { this.root.visible = false; }

  dispose() {
    this.scene.remove(this.root);
    this.card.material.dispose();
    this.shadow.material.dispose();
  }
}
