// PROTOTYPE - NOT FOR PRODUCTION
// Tấm hình phẳng của nhân vật, bóng dưới chân, bóng mờ khi lướt.
import * as THREE from 'three';
import { FRAME } from './sprites.js';

const plane = new THREE.PlaneGeometry(FRAME.width, FRAME.height).translate(0, FRAME.height / 2 - FRAME.foot, 0);
const disc = new THREE.CircleGeometry(0.55, 24).scale(1, 0.62, 1).rotateX(-Math.PI / 2);
const shadowMaterial = new THREE.MeshBasicMaterial({ color: '#04070a', transparent: true, opacity: 0.5, depthWrite: false });

const material = () => new THREE.ShaderMaterial({
  transparent: true,
  side: THREE.DoubleSide,
  uniforms: { map: { value: null }, tint: { value: new THREE.Color('#ffffff') }, mixTint: { value: 0 }, alpha: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float mixTint, alpha; varying vec2 vUv;
    void main(){ vec4 c = texture2D(map, vUv); c.a *= alpha; if (c.a < 0.03) discard;
      gl_FragColor = vec4(mix(c.rgb, tint, mixTint), c.a);
      #include <colorspace_fragment>
    }`,
});

const WHITE = new THREE.Color('#ffffff');
const GOLD = new THREE.Color('#ffcf5a');
const JADE = new THREE.Color('#9ff5dc');

export class Figure {
  constructor(scene, sprites, ghost = false) {
    this.scene = scene;
    this.sprites = sprites;
    this.root = new THREE.Group();
    this.card = new THREE.Mesh(plane, material());
    this.card.renderOrder = ghost ? 4 : 5;
    this.card.material.depthWrite = !ghost; // bóng mờ không được che người thật
    this.shadow = new THREE.Mesh(disc, shadowMaterial);
    this.shadow.position.y = 0.02;
    this.shadow.renderOrder = 2;
    this.root.add(this.card, this.shadow);
    scene.add(this.root);
    this.flash = 0;
  }

  /** @param o {kind, pose, x, z, dir, lean, alpha, glow, tilt, bob, size} */
  show(o) {
    const u = this.card.material.uniforms;
    const left = Math.cos(o.dir) < -0.05 ? true : Math.cos(o.dir) > 0.05 ? false : this.left ?? false;
    this.left = left;
    u.map.value = this.sprites[o.kind][o.pose];
    u.alpha.value = o.alpha ?? 1;
    u.tint.value = this.flash > 0 ? WHITE : o.ghost ? JADE : GOLD;
    u.mixTint.value = this.flash > 0 ? Math.min(1, this.flash) * 0.9 : o.glow ?? 0;
    this.root.position.set(o.x, 0, o.z);
    this.card.position.y = 0.04 + (o.bob ?? 0);
    this.card.rotation.set(-o.tilt, 0, (o.lean ?? 0) * (left ? -1 : 1));
    const size = o.size ?? 1;
    this.card.scale.set(left ? -size : size, size, 1);
    this.shadow.scale.setScalar(size);
    this.shadow.visible = !o.ghost;
    this.root.visible = true;
  }

  hide() { this.root.visible = false; }

  dispose() {
    this.scene.remove(this.root);
    this.card.material.dispose();
  }
}
