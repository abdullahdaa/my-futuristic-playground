import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { roomBackground } from './textures.js';
import { Diorama, STORY_POS, ACCESS_POS, SIGN_POS } from './diorama.js';
import { Hopscotch, HOP_CENTER } from './hopscotch.js';
import { Garden, GARDEN, RING, WHEEL_POS, stagePos, GATE_LEFT } from './garden.js';
import { ControlPanel, PANEL_POS } from './panel.js';
import { makeKid } from './kids.js';
import { KIDS, THEMES, BUTTERFLY_COLORS } from '../config.js';
import { ease } from './kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const VIEWS = {
  home:    { target: V(0, 0.4, -0.2), pos: V(0, 15.5, 19.5) },
  math:    { target: V(-3.6, 0.6, 0.9), pos: V(-3.6, 13.2, 13.4) },
  science: { target: V(7.0, 0.9, -1.0), pos: V(4.2, 8.2, 9.6) },
  tech:    { target: V(-0.8, 0.6, 2.0), pos: V(2.6, 8.8, 12.6) },
  english: { target: V(-8.6, 1.2, 2.6), pos: V(-5.4, 6.0, 10.6) },
  sign:    { target: V(-2.6, 2.6, -5.8), pos: V(-1.8, 5.2, 5.5) },
  access:  { target: V(-0.6, 0.3, 4.6), pos: V(0.4, 8.5, 16.5) },
  garden:  { target: V(6.4, 1.2, -1.0), pos: V(2.8, 6.0, 8.0) },
};

const VIEW_WIDTH = { home: 23.5, math: 10.5, science: 9.5, tech: 9.5, english: 8.5, sign: 9, access: 22, garden: 9.5 };

export class World {
  constructor(container) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.listeners = {};
    this.quality = { level: 2, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    this.isMobile = /iPad|iPhone|Android|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
    if (this.isMobile) this.quality.dpr = Math.min(this.quality.dpr, 1.75);

    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
    r.setPixelRatio(this.quality.dpr);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.92;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(r.domElement);
    this.renderer = r;

    const scene = new THREE.Scene();
    scene.background = roomBackground();
    scene.fog = new THREE.Fog('#f3ead9', 42, 85);
    const pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.38;
    this.scene = scene;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    this.camera.position.copy(VIEWS.home.pos);

    // Window light (warm key), sky fill and a soft rim.
    const hemi = new THREE.HemisphereLight('#dff1ff', '#f3d8b0', 0.55);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff1dc', 2.9);
    sun.position.set(-14, 22, 12);
    sun.castShadow = true;
    const sm = this.isMobile ? 1536 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    const sc = sun.shadow.camera;
    sc.left = -16; sc.right = 16; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 60;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    scene.add(sun);
    this.sun = sun;
    const rim = new THREE.DirectionalLight('#cfe6ff', 0.6);
    rim.position.set(12, 10, -14);
    scene.add(rim);

    // Post: bloom on glowing parts only (they exceed 1.0 before tone mapping).
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.42, 1.6);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    const ctr = new OrbitControls(this.camera, r.domElement);
    ctr.enableDamping = true; ctr.dampingFactor = 0.08;
    ctr.enablePan = false;
    ctr.minDistance = 6; ctr.maxDistance = 110;
    ctr.minPolarAngle = 0.32; ctr.maxPolarAngle = 1.2;
    ctr.minAzimuthAngle = -1.15; ctr.maxAzimuthAngle = 1.15;
    ctr.rotateSpeed = 0.6; ctr.zoomSpeed = 0.8;
    ctr.autoRotateSpeed = 0.35;
    ctr.target.copy(VIEWS.home.target);
    this.controls = ctr;
    this.idle = 0;
    this.autoDir = 1;
    ctr.addEventListener('start', () => { this.idle = 0; this.fly = null; this.emit('interact'); });

    // Content
    this.diorama = new Diorama(scene);
    this.hop = new Hopscotch(scene);
    this.garden = new Garden(scene, { butterflyA: '#ff8a1f', butterflyB: '#ffc14d' });
    this.panel = new ControlPanel(scene);

    this.kids = {};
    const kidSpots = { sara: [4.2, -3.5, 0.6], omar: [9.5, -2.9, -0.7], adam: [9.4, 1.8, -1.6] };
    for (const k of KIDS) {
      const kid = makeKid(k);
      const [x, z, ry] = kidSpots[k.id];
      kid.position.set(x, GARDEN.h, z); kid.rotation.y = ry;
      kid.userData.home = kid.position.clone();
      scene.add(kid);
      this.kids[k.id] = kid;
    }
    this.player = makeKid({ name: 'Me', shirt: '#2b7bd6', skin: '#e2a878', hair: '#2b1c14', star: true });
    scene.add(this.player);
    this.player.userData.mode = 'wave';
    this.resetPlayer();

    this.anchors = {
      math: HOP_CENTER.clone().add(V(0.2, 1.3, -3.4)),
      science: V(WHEEL_POS.x + 3.0, 3.2, WHEEL_POS.z - 0.6),
      tech: PANEL_POS.clone().add(V(1.6, 2.9, -0.6)),
      english: STORY_POS.clone().add(V(0, 2.4, 0)),
    };

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._bindPointer();
    this.viewOffset = { x: 0, y: 0 };
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.fps = 60; this._frames = 0; this._fpsT = 0; this._lowFor = 0;
    this.running = true;
    this.updaters = [];
    r.setAnimationLoop(() => this._tick());
  }

  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, ...a) { (this.listeners[ev] || []).forEach((f) => f(...a)); }

  applyChoices(ch) {
    const th = THEMES[ch.theme] || THEMES.sky;
    this.diorama.setTheme(th);
    this.diorama.setParkName(ch.park || '');
    const b = BUTTERFLY_COLORS[ch.butterfly] || BUTTERFLY_COLORS.orange;
    this.garden.setButterflyColors(b.a, b.b);
    this.hop.setTileSet(ch.tiles);
    this.player.userData.label.userData.setText(ch.name || 'Me');
  }

  resetPlayer() {
    const p = this.hop.tileWorld(1);
    this.player.position.set(p.x + 0.0, 0.06, p.z + 1.35);
    this.player.rotation.y = Math.PI;
    this.player.rotation.y = 0;
    this.player.userData.mode = 'wave';
    this.playerHop = null;
  }

  /** Animate the player hopping to a world point. */
  hopPlayerTo(v, dur = 0.55, height = 0.9) {
    return new Promise((res) => {
      const from = this.player.position.clone();
      this.player.userData.mode = 'idle';
      const dir = v.clone().sub(from); dir.y = 0;
      if (dir.lengthSq() > 0.001) this.player.rotation.y = Math.atan2(dir.x, dir.z);
      this.playerHop = { from, to: v.clone(), t: 0, dur, height, res };
    });
  }

  gardenWalkPoints() {
    const zc = (GATE_LEFT.z0 + GATE_LEFT.z1) / 2;
    return [V(1.6, 0.06, zc), V(GARDEN.x0 + 0.9, GARDEN.h, zc), V(RING.x - 0.2, GARDEN.h, RING.z + 0.1)];
  }

  stagePosition(i) { return stagePos(i); }

  /** Smooth camera flight to a named view. */
  flyTo(name, dur = 1.6) {
    const v = VIEWS[name] || VIEWS.home;
    const pos = this._fitPos(name);
    this.fly = { fromP: this.camera.position.clone(), fromT: this.controls.target.clone(), toP: pos, toT: v.target.clone(), t: 0, dur };
    this.controls.autoRotate = false;
    this.idle = -4;
    this.currentView = name;
  }

  /** Camera position that fits the view's width on this screen. */
  _fitPos(name) {
    const v = VIEWS[name] || VIEWS.home;
    const w = this.renderer.domElement.clientWidth || 1, h = this.renderer.domElement.clientHeight || 1;
    // the side panel / bottom sheet takes part of the screen
    const aspect = Math.max(0.3, (w - this.viewOffset.x * 2) / Math.max(1, h - this.viewOffset.y * 2));
    const dir = v.pos.clone().sub(v.target);
    if (aspect < 1) dir.y *= 1 + (1 - aspect) * 2.0; // look more from above on tall screens
    const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * aspect);
    const need = (VIEW_WIDTH[name] || 12) / 2 / Math.tan(half);
    const d = Math.max(dir.length(), need);
    return v.target.clone().add(dir.normalize().multiplyScalar(d));
  }

  /** Shift the scene so a panel on the right (x) or bottom (y) does not hide it. */
  setViewOffset(px, py) {
    this.viewOffset = { x: px || 0, y: py || 0 };
    this.resize();
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth, h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.composer.setPixelRatio(this.quality.dpr);
    this.bloom.resolution.set(w / 2, h / 2);
    this.camera.aspect = w / h;
    this.bloom.strength = w < 700 ? 0.3 : 0.5;
    const { x, y } = this.viewOffset;
    if (x || y) this.camera.setViewOffset(w, h, x, y, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  _bindPointer() {
    const el = this.renderer.domElement;
    let down = null;
    el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    el.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (moved < 10 && performance.now() - down.t < 600) this._pick(e);
      down = null;
    });
  }

  _pick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const ph = this.raycaster.intersectObjects(this.panel.pickables, false)[0];
    if (ph) { this.emit('panelButton', ph.object.userData.panelButton); return; }
    this.hop.tiles.computeBoundingSphere();
    const th = this.raycaster.intersectObject(this.hop.tiles, false)[0];
    if (th && th.instanceId != null) { const n = this.hop.hopNumberFor(th.instanceId); if (n) { this.emit('tile', n); return; } }
    const wheel = this.raycaster.intersectObject(this.garden.wheel.group, true)[0];
    if (wheel) { this.emit('wheel'); return; }
  }

  project(v) {
    const p = v.clone().project(this.camera);
    const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
    return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, behind: p.z > 1 };
  }

  setQuality(level) {
    this.quality.level = level;
    const max = Math.min(window.devicePixelRatio || 1, 2);
    this.quality.dpr = level >= 2 ? Math.min(max, this.isMobile ? 1.75 : 2) : level === 1 ? Math.min(max, 1.25) : 1;
    this.bloom.enabled = level >= 1;
    this.renderer.setPixelRatio(this.quality.dpr);
    this.resize();
  }

  _adapt(dt) {
    this._frames++; this._fpsT += dt;
    if (this._fpsT >= 1) {
      this.fps = this._frames / this._fpsT;
      this._frames = 0; this._fpsT = 0;
      if (document.hidden) return;
      if (this.fps < 40) this._lowFor++; else this._lowFor = 0;
      if (this._lowFor >= 3 && this.quality.level > 0) { this.setQuality(this.quality.level - 1); this._lowFor = 0; this.emit('quality', this.quality.level); }
    }
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    this._adapt(dt);
    // camera flight
    if (this.fly) {
      const f = this.fly; f.t += dt / f.dur;
      const k = ease.inOut(Math.min(1, f.t));
      const arcUp = Math.sin(Math.PI * k) * 1.2;
      this.camera.position.lerpVectors(f.fromP, f.toP, k); this.camera.position.y += arcUp;
      this.controls.target.lerpVectors(f.fromT, f.toT, k);
      if (f.t >= 1) this.fly = null;
    }
    // idle auto-rotate (gentle back and forth inside the limits)
    this.idle += dt;
    const auto = this.idle > 9 && !this.fly && !this.noAuto;
    this.controls.autoRotate = auto;
    if (auto) {
      const az = this.controls.getAzimuthalAngle();
      if (az > 0.55) this.autoDir = -1; else if (az < -0.55) this.autoDir = 1;
      this.controls.autoRotateSpeed = 0.35 * this.autoDir * -1;
    }
    this.controls.update(dt);
    const camD = this.camera.position.distanceTo(this.controls.target);
    this.scene.fog.near = camD + 18; this.scene.fog.far = camD + 60;

    // player hop
    const ph = this.playerHop;
    if (ph) {
      ph.t += dt / ph.dur;
      const k = Math.min(1, ph.t);
      this.player.position.lerpVectors(ph.from, ph.to, ease.inOut(k));
      this.player.position.y += Math.sin(Math.PI * k) * ph.height;
      if (k >= 1) { this.playerHop = null; ph.res(); }
    }
    this.player.userData.anim(t);
    for (const k of Object.values(this.kids)) k.userData.anim(t);

    this.diorama.update(dt);
    this.hop.update(dt);
    this.garden.update(dt);
    this.panel.update(dt);
    for (const u of this.updaters) u(dt, t);
    this.composer.render(dt);
  }
}

void ACCESS_POS; void SIGN_POS;
