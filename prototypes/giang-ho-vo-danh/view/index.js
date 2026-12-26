// PROTOTYPE - NOT FOR PRODUCTION
// Vẽ trạng thái luật chơi. Chỉ đọc state, không sửa.
import * as THREE from 'three';
import { loadDragonHead, loadPortrait, loadSprites } from './sprites.js';
import { Figure } from './figures.js';
import { buildScene } from './scene.js';
import { COLORS, ShapePool } from './shapes.js';
import { createEffects } from './effects.js';
import { createNumbers } from './numbers.js';
import { Dragon } from './dragon.js';

const RAD = Math.PI / 180;

export async function createView(canvas, cfg, hud, audio) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, cfg.view.pixelRatio.value));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(cfg.camera.fov.value, 1, 0.5, 80);
  const focus = new THREE.Vector3();
  const updateScene = buildScene(scene, cfg);
  const sprites = await loadSprites();
  const shapes = new ShapePool(scene);
  const numbers = createNumbers(scene, cfg, renderer);
  const dragon = new Dragon(scene, cfg, await loadDragonHead());
  const guest = new Figure(scene, sprites);
  guest.hide();
  let guestWalk = 0;
  let dim = 0;
  hud.portrait(loadPortrait());
  const ringGeometry = new THREE.TorusGeometry(1, 0.17, 8, 28).rotateX(Math.PI / 2);
  const ringMaterial = new THREE.MeshBasicMaterial({ color: '#ffd35e' });
  const wheels = [];
  let bursts = []; // vòng nổ khi đòn trùm rơi xuống
  const arrows = [];
  const arrowGeometry = new THREE.BoxGeometry(1, 0.06, 0.06);
  const arrowMaterial = new THREE.MeshBasicMaterial({ color: '#ffe9d2' });

  let hero = new Figure(scene, sprites);
  const enemies = new Map();
  const ghosts = Array.from({ length: 6 }, () => ({ figure: new Figure(scene, sprites, true), left: 0 }));
  let slashes = [];
  let ghostTimer = 0;
  let clock = 0;
  let shake = 0;
  let predicted = new Map(); // lính đã được phát hiệu ứng trước lúc đòn chạm

  function placeCamera() {
    const c = cfg.camera;
    if (camera.fov !== c.fov.value) { camera.fov = c.fov.value; camera.updateProjectionMatrix(); }
    camera.position.set(focus.x + c.x.value, c.y.value, focus.z + c.z.value);
    camera.lookAt(focus.x, 0, focus.z);
    const f = clock * cfg.shake.frequency.value;
    const a = shake * hud.shakeFactor();
    camera.position.x += Math.sin(f * 6.1) * a;
    camera.position.y += Math.sin(f * 7.7 + 1) * a;
    camera.updateMatrixWorld();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  placeCamera();

  // Đưa sẵn mọi hình và shader lên card đồ hoạ khi còn ở màn hình tải.
  for (const poses of Object.values(sprites)) for (const t of Object.values(poses)) renderer.initTexture(t);
  hero.show({ kind: 'hiep', pose: 'dung', x: 0, z: 0, dir: 0, tilt: 0 });
  shapes.begin();
  shapes.fan({ x: 0, y: 0.05, z: 0, dir: 0, range: 1, arc: 90, k: 0, color: COLORS.danger });
  shapes.line({ x: 0, y: 0.05, z: 0, dir: 0, length: 1, width: 0.1, k: 0, color: COLORS.danger });
  numbers.add(0, 0, 10, '#fff6e2', 0.6);
  numbers.update(0);
  for (const v of [cfg.palm.damage, cfg.palm.wallDamage]) numbers.prepare(v.value, COLORS.counter);
  for (const b of cfg.attack.beats) {
    numbers.prepare(b.damage.value, '#fff6e2');
    numbers.prepare(b.damage.value * cfg.counter.multiplier.value, COLORS.counter);
  }
  dragon.fire(0, 0, 0);
  dragon.update(0.01, camera);
  const effects = await createEffects(renderer, scene, camera);
  numbers.clear();
  dragon.clear();

  const bump = (amount) => { shake = Math.max(shake, amount.value); };
  const flash = (figure) => { if (figure) figure.flash = 1; };
  const boom = (x, z, scale) => effects.play('ToonHit', x, cfg.view.hitHeight.value, z, scale.value);

  /** Phát hiệu ứng nổ sớm ở những lính sắp trúng, vì hiệu ứng thư viện phình ra chậm. */
  function foresee(s, ids, scale) {
    predicted = new Map();
    for (const id of ids.slice(0, cfg.view.maxHitEffects.value)) {
      const target = s.enemies.find((o) => o.id === id);
      if (target) predicted.set(id, boom(target.x, target.z, scale));
    }
  }

  const on = {
    swing(e, s) {
      audio.play('swing');
      const range = e.counter ? cfg.counter.radius.value : cfg.attack.range.value + cfg.player.radius.value;
      slashes.push({ dir: e.dir, range, beat: e.beat, counter: e.counter, t: 0 });
      foresee(s, e.soon, e.counter ? cfg.view.counterHitScale : cfg.view.hitScale);
    },
    palmStart(e) {
      audio.play('palmStart');
      predicted = new Map();
      predicted.set('feet', effects.play('Light', e.x, 0.1, e.z, 0.7));
    },
    palmSoon(e, s) {
      const feet = predicted.get('feet');
      foresee(s, e.soon, cfg.view.palmHitScale);
      if (feet) predicted.set('feet', feet);
    },
    palm(e) {
      audio.play('palm');
      dragon.fire(e.x, e.z, e.dir);
      hud.skillName();
      dim = 1;
      bump(cfg.shake.palm);
    },
    slam(e) { flash(enemies.get(e.id)); numbers.add(e.x, e.z, e.damage, COLORS.counter, 0.7); bump(cfg.shake.slam); return 'slam'; },
    empty() { audio.play('empty'); hud.empty(); },
    dot() { audio.play('dot'); },
    talk() { audio.play('talk'); guestWalk = 1; },
    learned() { audio.play('dot'); },
    intro() { audio.play('gong'); },
    tell() { audio.play('tell'); },
    bossHit(e) {
      if (e.move === 'phiLuan') audio.play('ring');
      if (e.move === 'quet' || e.move === 'tuong') { audio.play('quake'); bump(cfg.shake.boss); }
      if (e.move === 'quet') bursts.push({ x: e.x, z: e.z, range: cfg.quet.radius.value, t: 0 });
    },
    circleFall(e) { audio.play('quake'); bump(cfg.shake.boss); bursts.push({ x: e.x, z: e.z, range: e.r, t: 0 }); },
    bossDead(e) { audio.play('gong'); dim = 1; bump(cfg.shake.palm); boom(e.x, e.z, cfg.view.bossSize); },
    cancel() { for (const h of predicted.values()) h?.stop(); predicted = new Map(); slashes = []; },
    hit(e) {
      flash(enemies.get(e.id));
      if (e.palm) {
        numbers.add(e.x, e.z, e.damage, COLORS.counter, 0.75);
        return null;
      }
      numbers.add(e.x, e.z, e.damage, e.counter ? COLORS.counter : '#fff6e2', e.counter ? 0.95 : e.beat === 2 ? 0.8 : 0.62);
      if (!predicted.has(e.id) && predicted.size < cfg.view.maxHitEffects.value) {
        predicted.set(e.id, boom(e.x, e.z, e.counter ? cfg.view.counterHitScale : cfg.view.hitScale));
      }
      bump(e.counter ? cfg.shake.counter : e.beat === 2 ? cfg.shake.heavy : cfg.shake.hit);
      return e.counter ? 'counter' : e.beat === 2 ? 'heavy' : 'hit';
    },
    counter(e) { effects.play('Light', e.x, 0.1, e.z, 0.5); },
    dodge() { audio.play('dodge'); flash(hero); },
    dash() { audio.play('dash'); ghostTimer = 0; },
    arrow() { audio.play('arrow'); },
    chop() { audio.play('chop'); },
    playerHit(e) { audio.play('hurt'); flash(hero); hud.hurt(); bump(cfg.shake.hurt); numbers.add(e.x, e.z, e.damage, '#ff8f7a', 0.7); },
    wave(e) { hud.banner(`Đợt ${e.wave}`); },
    win() { audio.play('win'); },
    lose() { audio.play('lose'); },
  };

  /** Đổi các sự kiện của luật chơi thành hình và tiếng. */
  function consume(s) {
    const loud = new Set(); // một nhát trúng nhiều người chỉ kêu một lần
    for (const e of s.events.splice(0)) {
      const sound = on[e.type]?.(e, s);
      if (sound) loud.add(sound);
    }
    for (const name of loud) audio.play(name);
  }

  const heroPose = (p) => {
    if (p.mode === 'dead' || p.mode === 'hurt') return 'trung';
    if (p.mode === 'dash') return 'da';
    if (p.mode === 'palm') return p.palm.out ? 'danh' : 'da';
    if (p.mode === 'attack') return p.attack.landed ? 'danh' : 'da';
    return 'dung';
  };
  function bossPose(e) {
    if (e.mode === 'dead') return 'trung';
    if (e.mode === 'tell') return 'da';
    return e.mode === 'act' || (e.mode === 'rest' && e.last && e.t < 0.3) ? 'danh' : 'dung';
  }
  const enemyPose = (e) => ({ windup: 'da', recover: 'danh', stun: 'trung', dead: 'trung' })[e.mode] ?? 'dung';

  function drawHero(s, at, dt, tilt) {
    const p = s.player;
    const o = {
      kind: 'hiep', pose: heroPose(p), tilt, x: at(p, 'x'), z: at(p, 'z'),
      dir: p.mode === 'dash' ? Math.atan2(p.dirZ, p.dirX) : p.attack?.dir ?? p.palm?.dir ?? p.facing,
      lean: p.mode === 'dead' ? 1.15 : p.mode === 'dash' ? -0.42 : p.moving ? -0.12 : 0,
      bob: p.mode === 'dead' ? 0.45 : p.moving ? Math.abs(Math.sin(clock * 13)) * 0.09 : 0,
      glow: p.mode === 'palm' && !p.palm.out ? 0.25 + 0.5 * Math.min(1, p.t / cfg.palm.windup.value) : p.counter > 0 ? 0.38 + 0.2 * Math.sin(clock * 16) : 0,
    };
    hero.show(o);
    if (p.mode === 'palm' && !p.palm.out) { // vạch vàng cho thấy chưởng sẽ đi đâu
      const c = cfg.palm;
      shapes.line({ x: o.x, y: 0.04, z: o.z, dir: p.palm.dir, length: Math.min(c.length.value, toWall(o.x, o.z, p.palm.dir)), width: c.width.value, k: p.t / c.windup.value, color: COLORS.counter, alpha: 0.4 });
    }
    ghostTimer -= dt;
    if (p.mode === 'dash' && ghostTimer <= 0 && cfg.view.ghostTime.value > 0) {
      ghostTimer = cfg.view.ghostEvery.value;
      const g = ghosts.reduce((a, b) => (b.left < a.left ? b : a));
      g.left = 1;
      g.o = { ...o, ghost: true, glow: 0.85 };
    }
    for (const g of ghosts) {
      if (g.left <= 0) { g.figure.hide(); continue; }
      g.figure.show({ ...g.o, alpha: g.left * 0.5 });
      g.left -= dt / cfg.view.ghostTime.value;
    }
  }

  /** Từ (x, z) đi theo hướng dir thì bao xa nữa chạm tường. */
  function toWall(x, z, dir) {
    const reach = (p, d, half) => (Math.abs(d) < 1e-6 ? Infinity : (Math.sign(d) * half - p) / d);
    return Math.min(reach(x, Math.cos(dir), cfg.arena.width.value / 2), reach(z, Math.sin(dir), cfg.arena.depth.value / 2));
  }

  function drawEnemies(s, at, tilt) {
    const seen = new Set();
    for (const e of s.enemies) {
      seen.add(e.id);
      if (!enemies.has(e.id)) enemies.set(e.id, new Figure(scene, sprites));
      const f = enemies.get(e.id);
      if (e.boss) { drawBoss(e, f, at, tilt); continue; }
      const dead = e.mode === 'dead' ? Math.min(1, e.t / cfg.enemies.deathTime.value) : 0;
      const x = at(e, 'x');
      const z = at(e, 'z');
      f.show({
        kind: e.kind, pose: enemyPose(e), x, z, dir: e.dir, tilt,
        lean: dead * 1.4, alpha: 1 - dead ** 3,
        // ngã xuống thì nâng lên để mặt đất không cắt mất nửa người
        bob: dead ? dead * 0.45 : e.mode === 'move' ? Math.abs(Math.sin(clock * 10 + e.id)) * 0.06 : 0,
      });
      if (e.mode !== 'windup') continue;
      const c = cfg[e.kind];
      const k = Math.min(1, e.t / c.windup.value);
      if (e.kind === 'dao') shapes.fan({ x, y: 0.05, z, dir: e.dir, range: c.reach.value, arc: c.arc.value, k, color: COLORS.danger });
      else {
        const locked = e.t >= c.windup.value - c.aimLock.value;
        shapes.line({ x, y: 0.05, z, dir: e.dir, length: Math.min(c.arrowRange.value, toWall(x, z, e.dir)), width: locked ? 0.34 : 0.16, k, color: COLORS.danger, alpha: locked ? 1 : 0.65 });
      }
    }
    for (const [id, f] of enemies) if (!seen.has(id)) { f.dispose(); enemies.delete(id); }
  }

  function drawBoss(e, f, at, tilt) {
    const x = at(e, 'x');
    const z = at(e, 'z');
    const dead = e.mode === 'dead' ? Math.min(1, clock - (f.deadAt ??= clock)) : 0;
    f.show({
      kind: 'boss', pose: bossPose(e), x, z, dir: e.dir, tilt, size: cfg.view.bossSize.value,
      lean: dead * 1.4, bob: dead ? dead * 0.6 : e.mode === 'walk' ? Math.abs(Math.sin(clock * 8)) * 0.1 : 0,
    });
    if (e.mode === 'tell' && e.move !== 'loanVu') {
      const c = cfg[e.move];
      const k = Math.min(1, e.t / c.tell.value);
      if (e.move === 'quet') shapes.fan({ x, y: 0.05, z, dir: 0, range: c.radius.value, arc: 360, k, color: COLORS.danger });
      else shapes.line({ x, y: 0.05, z, dir: e.dir, length: Math.min(c.length.value, toWall(x, z, e.dir)), width: c.width?.value ?? c.radius.value * 2, k, color: COLORS.danger });
    }
  }

  /** Vòng vàng: vòng đang bay, và năm vòng sắp rơi của loạn vũ. */
  function drawWheels(s, at) {
    let used = 0;
    const wheel = (x, y, z, r) => {
      if (used === wheels.length) {
        const m = new THREE.Mesh(ringGeometry, ringMaterial);
        scene.add(m);
        wheels.push(m);
      }
      const m = wheels[used++];
      m.visible = true;
      m.position.set(x, y, z);
      m.scale.setScalar(r);
      m.rotation.set(Math.sin(clock * 19) * 0.35, 0, Math.cos(clock * 19) * 0.35);
    };
    for (const r of s.rings) {
      const c = cfg.phiLuan;
      wheel(at(r, 'x'), 1, at(r, 'z'), c.radius.value);
      // Còn quay về nên vạch báo vẫn nằm đó cho tới khi vòng về tay trùm.
      shapes.line({ x: s.boss.x, y: 0.05, z: s.boss.z, dir: r.dir, length: Math.min(c.length.value, toWall(s.boss.x, s.boss.z, r.dir)), width: c.radius.value * 2, k: 1, color: COLORS.danger, alpha: 0.5 });
    }
    for (const c of s.circles) {
      shapes.fan({ x: c.x, y: 0.05, z: c.z, dir: 0, range: c.r, arc: 360, k: Math.min(1, c.t / c.fall), color: COLORS.danger });
      const left = c.fall - c.t;
      if (left < 0.3) wheel(c.x, 0.4 + left * 14, c.z, c.r * 0.75);
    }
    for (let i = used; i < wheels.length; i++) wheels[i].visible = false;
  }

  function drawBursts(dt) {
    for (const b of bursts) {
      b.t += dt / cfg.view.ringTime.value;
      if (b.t < 1) shapes.fan({ x: b.x, y: 0.3, z: b.z, dir: 0, range: b.range, arc: 360, mode: 2, k: b.t, color: COLORS.danger });
    }
    bursts = bursts.filter((b) => b.t < 1);
  }

  function drawArrows(s, at) {
    while (arrows.length < s.arrows.length) {
      const m = new THREE.Mesh(arrowGeometry, arrowMaterial);
      scene.add(m);
      arrows.push(m);
    }
    arrows.forEach((m, i) => {
      const a = s.arrows[i];
      m.visible = !!a;
      if (!a) return;
      m.position.set(at(a, 'x'), 1.1, at(a, 'z'));
      m.rotation.y = -a.dir;
      // vệt đỏ dưới đất cho thấy tên đang ở đâu
      shapes.line({ x: m.position.x - Math.cos(a.dir) * 1.3, y: 0.06, z: m.position.z - Math.sin(a.dir) * 1.3, dir: a.dir, length: 1.5, width: 0.22, k: 1, color: COLORS.danger });
    });
  }

  function drawSlashes(s, at, dt) {
    const x = at(s.player, 'x');
    const z = at(s.player, 'z');
    for (const a of slashes) {
      a.t += dt / (a.counter ? cfg.view.ringTime.value : cfg.view.slashTime.value);
      if (a.t >= 1) continue;
      const common = { x, y: 1, z, dir: a.dir, range: a.range, k: a.t };
      if (a.counter) {
        shapes.fan({ ...common, y: 0.5, arc: 360, mode: 2, color: COLORS.counter });
        shapes.fan({ ...common, arc: 360, mode: 1, color: COLORS.counter });
      } else shapes.fan({ ...common, arc: cfg.attack.arc.value, mode: 1, color: COLORS.slash, flip: a.beat === 1, alpha: a.beat === 2 ? 1.3 : 1 });
    }
    slashes = slashes.filter((a) => a.t < 1);
  }

  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const point = new THREE.Vector3();

  return {
    renderer,
    /** Điểm chuột (toạ độ màn hình) chiếu xuống sân. */
    aimAt(clientX, clientY) {
      mouse.set((clientX / innerWidth) * 2 - 1, 1 - (clientY / innerHeight) * 2);
      ray.setFromCamera(mouse, camera);
      ground.constant = -cfg.camera.aimHeight.value;
      return ray.ray.intersectPlane(ground, point) ?? point;
    },
    /** Dọn sạch hình của trận cũ. */
    reset(s) {
      for (const f of enemies.values()) f.dispose();
      enemies.clear();
      hero.flash = 0;
      ghosts.forEach((g) => { g.left = 0; });
      slashes = [];
      shake = 0;
      dim = 0;
      bursts = [];
      dragon.clear();
      guest.hide();
      numbers.clear();
      effects.stopAll();
      focus.set(s.player.x, 0, s.player.z);
    },
    /** Vẽ một khung hình. `alpha` là vị trí giữa hai bước luật chơi. */
    render(s, alpha, dt) {
      const at = (o, axis) => { const prev = o[`p${axis}`]; return prev + (o[axis] - prev) * alpha; };
      clock += dt;
      consume(s);
      shapes.begin();
      const tilt = cfg.view.tilt.value * RAD;
      drawHero(s, at, dt, tilt);
      drawEnemies(s, at, tilt);
      drawArrows(s, at);
      if (s.guest) {
        guestWalk = Math.max(0, guestWalk - dt * 1.6); // bước ra từ phía quán
        guest.show({ kind: 'kieu', pose: 'dung', size: 1.18, tilt, x: s.guest.x, z: s.guest.z - guestWalk * 4, dir: s.player.x < s.guest.x ? Math.PI : 0, alpha: 1 - guestWalk, bob: guestWalk > 0 ? Math.abs(Math.sin(clock * 11)) * 0.08 : 0 });
      } else guest.hide();
      drawWheels(s, at);
      drawBursts(dt);
      drawSlashes(s, at, dt);
      shapes.end();
      numbers.update(dt);
      for (const f of [hero, ...enemies.values()]) f.flash = Math.max(0, f.flash - dt / cfg.view.flash.value);
      const follow = 1 - Math.exp(-cfg.camera.follow.value * dt);
      focus.x += (at(s.player, 'x') - focus.x) * follow;
      focus.z += (at(s.player, 'z') - focus.z) * follow;
      shake *= Math.exp(-cfg.shake.decay.value * dt);
      placeCamera();
      dragon.update(dt, camera);
      dim = cfg.view.dimTime.value > 0 ? Math.max(0, dim - dt / cfg.view.dimTime.value) : 0;
      updateScene(clock, focus.x, focus.z, 1 - (1 - cfg.view.dimLevel.value) * Math.min(1, dim * 4));
      effects.render(dt);
    },
  };
}
