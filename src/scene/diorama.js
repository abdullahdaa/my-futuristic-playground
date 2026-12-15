import * as THREE from 'three';
import { toy, mesh, rbox, roundedRectShape, slab, glow, labelSprite } from './kit.js';
import { cardboard, felt, foamBump, wood, solar, windows, textCanvas, redraw, FONT, rng } from './textures.js';
import { icon } from '../ui/icons.js';

export const TRAY = { w: 23, d: 16 };
export const STORY_POS = new THREE.Vector3(-9.3, 0, 2.6);
export const ACCESS_POS = new THREE.Vector3(-8.6, 0, 5.75);
export const SIGN_POS = new THREE.Vector3(-2.6, 0, -6.0);

export class Diorama {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.time = 0;
    this._table();
    this._tray();
    this._path();
    this._access();
    this._story();
    this._skyline();
    this._sign();
    this._vision();
    this._palms();
    this._canopies();
    this._bushes();
    this._lamps();
    this._clouds();
  }

  _table() {
    const t = wood();
    t.repeat.set(3, 3);
    const top = mesh(rbox(64, 1, 44, 0.4, 2), toy('#ffffff', { map: t, roughness: 0.55 }), { y: -0.85, cast: false });
    this.root.add(top);
  }

  _tray() {
    const cb = cardboard('#dcb47e');
    cb.map.repeat.set(0.08, 0.08); cb.bump.repeat.set(0.08, 0.08);
    // floor (soft mint felt)
    const floorTex = felt('#8fdcc0', ['#ffffff', '#4fb895'], 4);
    floorTex.repeat.set(0.25, 0.25);
    const floor = mesh(slab(roundedRectShape(TRAY.w, TRAY.d, 1.2), 0.35, 0.02), toy('#ffffff', { map: floorTex, roughness: 0.95, bump: foamBump(1), bumpScale: 0.8 }), { y: -0.35, cast: false });
    this.root.add(floor);
    // cardboard outer wall
    const ring = roundedRectShape(TRAY.w + 1.3, TRAY.d + 1.3, 1.75);
    ring.holes.push(roundedRectShape(TRAY.w, TRAY.d, 1.2));
    const wall = mesh(slab(ring, 0.95, 0.12), toy('#ffffff', { map: cb.map, bump: cb.bump, bumpScale: 1.5, roughness: 0.85 }), { y: -0.35 });
    this.root.add(wall);
    // colorful foam edge on top
    const ring2 = roundedRectShape(TRAY.w + 1.45, TRAY.d + 1.45, 1.8);
    ring2.holes.push(roundedRectShape(TRAY.w - 0.1, TRAY.d - 0.1, 1.15));
    this.rimMat = toy('#3aa8f0', { roughness: 0.5, bump: foamBump(8), bumpScale: 0.8, unique: true });
    const rim = mesh(slab(ring2, 0.22, 0.09), this.rimMat, { y: 0.55 });
    this.root.add(rim);
    // dotted stripe of the second color
    this.rim2Mat = toy('#ffd23f', { roughness: 0.4, unique: true });
    const rand = rng(3);
    const outer = roundedRectShape(TRAY.w + 0.68, TRAY.d + 0.68, 1.47).getSpacedPoints(110);
    const dot = new THREE.SphereGeometry(0.13, 12, 8).scale(1, 0.45, 1);
    const dots = new THREE.InstancedMesh(dot, this.rim2Mat, outer.length);
    const m = new THREE.Matrix4();
    outer.forEach((p, i) => { m.makeTranslation(p.x, 0.77, -p.y); dots.setMatrixAt(i, m); });
    dots.castShadow = true;
    this.root.add(dots);
    void rand;
  }

  setTheme(th) {
    this.rimMat.color.set(th.rim);
    this.rim2Mat.color.set(th.rim2);
  }

  _path() {
    const pathTex = felt('#f6e3c2', ['#ffffff', '#c9a36b'], 6, false);
    pathTex.repeat.set(0.3, 0.3);
    const mat = toy('#ffffff', { map: pathTex, roughness: 0.9, bump: foamBump(3), bumpScale: 0.7 });
    const parts = [
      { w: 21.6, d: 2.3, x: 0, z: 5.75 },          // wide front path
      { w: 2.2, d: 8.6, x: -9.6, z: 0.6 },          // left lane to the shade
    ];
    const glowM = glow('#5ff0ff', 1.6);
    for (const p of parts) {
      const shape = roundedRectShape(p.w, p.d, 0.9);
      this.root.add(mesh(slab(shape, 0.05, 0.02), mat, { x: p.x, z: p.z, cast: false }));
      const pts = shape.getPoints(48).map((v) => new THREE.Vector3(v.x * 0.97, 0, -v.y * 0.95));
      const edge = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.022, 5, true), glowM);
      edge.position.set(p.x, 0.065, p.z);
      this.root.add(edge);
    }
    // footprints guiding to the start tile
    const fp = textCanvas(128, 128, (x) => {
      x.fillStyle = '#ff7a59';
      x.beginPath(); x.ellipse(64, 74, 22, 34, 0, 0, Math.PI * 2); x.fill();
      for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(46 + i * 12, 30 - Math.abs(i - 1.5) * 4, 6, 0, Math.PI * 2); x.fill(); }
    });
    const fpMat = new THREE.MeshBasicMaterial({ map: fp, transparent: true, depthWrite: false });
    const fpGeo = new THREE.PlaneGeometry(0.34, 0.34); fpGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(fpGeo, fpMat);
      f.position.set(-0.05 + (i % 2 ? 0.16 : -0.16), 0.07, 6.3 - i * 0.55);
      f.rotation.y = Math.PI;
      this.root.add(f);
    }
    // START decal in front of tile 1
    const st = textCanvas(512, 160, (x, w, h) => {
      x.fillStyle = '#22b765'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 60); x.fill();
      x.fillStyle = '#fff'; x.font = `800 96px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('START', w / 2, h / 2 + 4);
    });
    const sd = mesh(new THREE.PlaneGeometry(1.25, 0.39), new THREE.MeshStandardMaterial({ map: st, roughness: 0.5, transparent: true }), { x: -0.2, y: 0.11, z: 3.83, rx: -Math.PI / 2, cast: false });
    this.root.add(sd);
  }

  _access() {
    // Wheelchair-friendly area: blue pad with a big symbol, a bench and space to turn.
    const pad = roundedRectShape(3.6, 2.0, 0.6);
    this.root.add(mesh(slab(pad, 0.08, 0.02), toy('#2f6fd6', { roughness: 0.7, bump: foamBump(7), bumpScale: 0.5 }), { x: ACCESS_POS.x, z: ACCESS_POS.z, cast: false }));
    const sym = textCanvas(256, 256, (x, w) => {
      x.fillStyle = '#ffffff';
      const img = new Image();
      void img;
      // drawn shapes of the access symbol
      x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#ffffff'; x.lineWidth = 20;
      x.beginPath(); x.arc(118, 46, 20, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(112, 80); x.lineTo(112, 140); x.lineTo(168, 140); x.lineTo(190, 196); x.stroke();
      x.beginPath(); x.moveTo(112, 108); x.lineTo(156, 108); x.stroke();
      x.beginPath(); x.arc(118, 170, 52, Math.PI * 0.15, Math.PI * 1.25); x.stroke();
      void w;
    });
    const s = mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: sym, transparent: true, depthWrite: false }), { x: ACCESS_POS.x - 0.75, y: 0.09, z: ACCESS_POS.z, rx: -Math.PI / 2, cast: false });
    this.root.add(s);
    // sign post with the symbol
    const post = new THREE.Group(); post.position.set(ACCESS_POS.x + 1.25, 0, ACCESS_POS.z - 0.7); this.root.add(post);
    post.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 10), toy('#ffffff'), { y: 0.8 }));
    post.add(mesh(rbox(0.7, 0.7, 0.08, 0.1), toy('#2f6fd6', { roughness: 0.4 }), { y: 1.75 }));
    post.add(mesh(new THREE.PlaneGeometry(0.58, 0.58), new THREE.MeshBasicMaterial({ map: sym, transparent: true }), { y: 1.75, z: 0.045, cast: false }));
    // bench
    this.root.add(bench(ACCESS_POS.x + 0.55, ACCESS_POS.z + 0.55, 0, '#ff7a59'));
  }

  _story() {
    // Story corner: open book on a stand (English station).
    const g = new THREE.Group(); g.position.copy(STORY_POS); g.rotation.y = 0.5; g.scale.setScalar(1.3); this.root.add(g);
    g.add(mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.1, 32), toy('#8a5cf6', { roughness: 0.6 }), { y: 0.05 }));
    g.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.9, 12), toy('#ffffff'), { y: 0.5 }));
    const book = new THREE.Group(); book.position.y = 1.0; book.rotation.x = 0.5; g.add(book);
    const pageTex = textCanvas(256, 192, (x, w, h) => {
      x.fillStyle = '#fffdf5'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#c8d6ea'; x.lineWidth = 3;
      for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(16, 30 + i * 22); x.lineTo(w - 16, 30 + i * 22); x.stroke(); }
      x.fillStyle = '#8a5cf6'; x.font = `800 30px ${FONT}`; x.fillText('My Story', 30, 24);
    });
    for (const s of [-1, 1]) {
      book.add(mesh(rbox(0.62, 0.06, 0.82, 0.03), toy(s < 0 ? '#42b4f5' : '#ff7a59'), { x: s * 0.33, y: -0.02, rz: s * 0.12 }));
      book.add(mesh(new THREE.PlaneGeometry(0.56, 0.76), new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.8 }), { x: s * 0.31, y: 0.03 + 0.03, rx: -Math.PI / 2, rz: 0, ry: 0, cast: false }));
    }
    // floating pencil
    const pencil = new THREE.Group(); pencil.position.set(0.6, 1.5, 0.2); g.add(pencil);
    pencil.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), toy('#ffd23f'), { rz: 0.9 }));
    pencil.add(mesh(new THREE.ConeGeometry(0.05, 0.14, 6), toy('#f2c094'), { x: 0.29, y: -0.21, rz: 0.9 + Math.PI }));
    this.pencil = pencil;
  }

  _skyline() {
    const rand = rng(12);
    const cols = ['#8fc4f2', '#b5a6ff', '#ffc98f', '#8fe0c8', '#ffb3c6', '#a8d0ff'];
    const g = new THREE.Group(); this.root.add(g);
    let x = -11.2;
    const texCache = {};
    while (x < 11.2) {
      const w = 0.9 + rand() * 1.0, h = 2.0 + rand() * 3.8;
      const c = cols[(rand() * cols.length) | 0];
      texCache[c] = texCache[c] || windows(c);
      const t = texCache[c].clone(); t.needsUpdate = true; t.repeat.set(w / 1.6, h / 4.5);
      const z = -7.35 + rand() * 0.35;
      const b = mesh(rbox(w, h, 0.7, 0.12, 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), { x: x + w / 2, y: h / 2, z });
      g.add(b);
      const r = rand();
      if (r < 0.3) g.add(mesh(new THREE.SphereGeometry(w * 0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), toy(rand() > 0.5 ? '#ffe39a' : '#9fe8d4', { roughness: 0.3, metalness: 0.1 }), { x: x + w / 2, y: h, z }));
      else if (r < 0.5) g.add(mesh(new THREE.ConeGeometry(0.06, 1.2, 8), toy('#e6eefc', { roughness: 0.3, metalness: 0.4 }), { x: x + w / 2, y: h + 0.6, z }));
      else if (r < 0.62) g.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), glow('#ff5a5f', 3), { x: x + w / 2, y: h + 0.1, z, cast: false }));
      x += w + 0.12 + rand() * 0.3;
    }
  }

  _sign() {
    const g = new THREE.Group(); g.position.copy(SIGN_POS); this.root.add(g);
    const postM = toy('#ffffff', { roughness: 0.35 });
    for (const s of [-1, 1]) {
      g.add(mesh(new THREE.CylinderGeometry(0.12, 0.15, 3.4, 16), postM, { x: s * 3.2, y: 1.7 }));
      g.add(mesh(new THREE.SphereGeometry(0.2, 16, 12), toy('#ffd23f', { roughness: 0.3 }), { x: s * 3.2, y: 3.45 }));
    }
    g.add(mesh(rbox(7.9, 1.9, 0.3, 0.3, 4), toy('#ffffff', { roughness: 0.4 }), { y: 2.75 }));
    this.signTex = textCanvas(2048, 480, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#2b7bd6'); gr.addColorStop(0.55, '#3aa8f0'); gr.addColorStop(1, '#2cc6a0');
      x.fillStyle = gr; x.beginPath(); x.roundRect(0, 0, w, h, 120); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.14)';
      for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(120 + i * 130, 60 + (i % 3) * 140, 30 + (i % 4) * 10, 0, Math.PI * 2); x.fill(); }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 150px ${FONT}`;
      x.lineWidth = 22; x.strokeStyle = '#1b4f9c'; x.lineJoin = 'round';
      x.strokeText('MY FUTURISTIC', w / 2, h * 0.34);
      x.strokeText('PLAYGROUND', w / 2, h * 0.72);
      x.fillStyle = '#ffffff';
      x.fillText('MY FUTURISTIC', w / 2, h * 0.34);
      x.fillStyle = '#ffe066';
      x.fillText('PLAYGROUND', w / 2, h * 0.72);
    });
    g.add(mesh(new THREE.PlaneGeometry(7.55, 1.77), new THREE.MeshStandardMaterial({ map: this.signTex, roughness: 0.35, emissive: new THREE.Color('#ffffff'), emissiveMap: this.signTex, emissiveIntensity: 0.18 }), { y: 2.75, z: 0.16, cast: false }));
    // marquee bulbs around the board
    const pts = roundedRectShape(7.9, 1.9, 0.35).getSpacedPoints(46);
    this.signBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), pts.length);
    const m = new THREE.Matrix4();
    pts.forEach((p, i) => { m.makeTranslation(p.x, 2.75 + p.y, 0.2); this.signBulbs.setMatrixAt(i, m); });
    this.signBulbs.frustumCulled = false;
    g.add(this.signBulbs);
    // plaque for the playground name
    this.plaqueTex = textCanvas(1024, 160, (x, w, h) => {
      x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(0, 0, w, h, 70); x.fill();
      x.fillStyle = '#7a4a00'; x.font = `800 84px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(this.plaqueText || '', w / 2, h / 2 + 4);
    });
    this.plaque = mesh(rbox(4.2, 0.66, 0.16, 0.2), toy('#ffd23f', { roughness: 0.4 }), { y: 1.45 });
    const plaqueFace = mesh(new THREE.PlaneGeometry(4.0, 0.62), new THREE.MeshStandardMaterial({ map: this.plaqueTex, roughness: 0.4 }), { y: 1.45, z: 0.085, cast: false });
    g.add(this.plaque, plaqueFace);
    this.plaqueFace = plaqueFace;
  }

  setParkName(name) {
    this.plaqueText = name || '';
    redraw(this.plaqueTex);
    this.plaque.visible = this.plaqueFace.visible = !!name;
  }

  _vision() {
    // Plain text board (no official logo).
    const g = new THREE.Group(); g.position.set(-7.4, 0, -4.2); g.rotation.y = 0.3; this.root.add(g);
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.6, 10), toy('#ffffff'), { y: 0.8 }));
    g.add(mesh(rbox(2.1, 1.05, 0.14, 0.18), toy('#006c35', { roughness: 0.45 }), { y: 1.95 }));
    const t = textCanvas(512, 256, (x, w, h) => {
      x.fillStyle = '#006c35'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 84px ${FONT}`; x.fillText('VISION', w / 2, h * 0.33);
      x.font = `800 104px ${FONT}`; x.fillText('2030', w / 2, h * 0.72);
    });
    g.add(mesh(new THREE.PlaneGeometry(1.9, 0.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }), { y: 1.95, z: 0.075, cast: false }));
  }

  _palms() {
    for (const [x, z, h, r] of [[-10.6, -4.8, 4.4, 0.2], [1.9, -6.4, 5.0, -0.1], [10.9, -6.5, 4.6, 0.5], [-5.6, -6.6, 3.8, 0.9], [11.0, 4.6, 3.6, 2.0]]) {
      this.root.add(palm(x, z, h, r));
    }
  }

  _canopies() {
    for (const [x, z, r, h] of [[-9.7, -0.6, 1.3, 2.7], [-9.3, -3.9, 1.55, 3.2]]) {
      this.root.add(solarTree(x, z, r, h));
      this.root.add(bench(x + 0.1, z + 0.35, 0, '#2cc6a0'));
    }
  }

  _bushes() {
    const rand = rng(41);
    const spots = [];
    for (let i = 0; i < 40; i++) {
      const side = i % 4; let x, z;
      if (side === 0) { x = -11 + rand() * 22; z = -7.7 + rand() * 0.3; }
      else if (side === 1) { x = -11.1 + rand() * 0.4; z = -7 + rand() * 9; }
      else if (side === 2) { x = 10.9 + rand() * 0.4; z = -4 + rand() * 7.5; }
      else { x = -11 + rand() * 0.6; z = -7.6 + rand() * 1.2; }
      if (x > 3 && x < 10.7 && z > -5.2 && z < 4) continue;
      spots.push([x, z, 0.4 + rand() * 0.45]);
    }
    const t = felt('#4caf50', ['#8be07a', '#2e7d32'], 11);
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toy('#ffffff', { map: t, roughness: 0.95 }), spots.length);
    const m = new THREE.Matrix4();
    spots.forEach(([x, z, s], i) => {
      m.compose(new THREE.Vector3(x, s * 0.55, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.85, s));
      im.setMatrixAt(i, m);
      im.setColorAt(i, new THREE.Color().setHSL(0.28 + rand() * 0.07, 0.5, 0.55 + rand() * 0.15));
    });
    im.castShadow = true; im.receiveShadow = true;
    this.root.add(im);
  }

  _lamps() {
    this.lampHeads = [];
    for (const [x, z] of [[-6.4, 7.0], [-1.6, 7.0], [4.6, 7.0], [10.4, 7.0]]) {
      const g = new THREE.Group(); g.position.set(x, 0, z); this.root.add(g);
      g.add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.9, 10), toy('#ffffff', { roughness: 0.3 }), { y: 0.95 }));
      g.add(mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 24), toy('#ffffff', { roughness: 0.3 }), { y: 2.0, rx: Math.PI / 2 }));
      const head = mesh(new THREE.SphereGeometry(0.16, 16, 12), glow('#c8f7ff', 2.6), { y: 2.0, cast: false });
      g.add(head);
      this.lampHeads.push(head);
    }
  }

  _clouds() {
    const m = toy('#ffffff', { roughness: 0.9, map: felt('#ffffff', ['#dfe9f5', '#ffffff'], 13) });
    this.clouds = [];
    for (const [x, y, z, s] of [[-6.5, 5.6, -7.6, 0.9], [6.0, 6.0, -7.6, 1.1]]) {
      const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); this.root.add(g);
      for (const [dx, dy, r] of [[0, 0, 0.7], [0.75, -0.1, 0.55], [-0.75, -0.15, 0.5], [0.3, 0.35, 0.5]]) g.add(mesh(new THREE.SphereGeometry(r, 20, 14), m, { x: dx, y: dy, s: [1, 0.85, 0.7] }));
      this.clouds.push(g);
    }
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    const c = new THREE.Color();
    const n = this.signBulbs.count;
    for (let i = 0; i < n; i++) {
      const on = Math.sin(t * 3 - i * 0.6) > 0;
      c.set(i % 2 ? '#fff1b8' : '#ffd1e8').multiplyScalar(on ? 4.2 : 1.1);
      this.signBulbs.setColorAt(i, c);
    }
    this.signBulbs.instanceColor.needsUpdate = true;
    this.pencil.position.y = 1.5 + Math.sin(t * 2) * 0.08;
    this.pencil.rotation.y = t * 0.8;
    this.clouds.forEach((g, i) => (g.position.x += Math.sin(t * 0.2 + i) * 0.002));
  }
}

export function bench(x, z, ry, color) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const m = toy(color, { roughness: 0.5 });
  g.add(mesh(rbox(1.2, 0.1, 0.42, 0.04), m, { y: 0.42 }));
  g.add(mesh(rbox(1.2, 0.36, 0.08, 0.04), m, { y: 0.66, z: -0.2 }));
  for (const s of [-1, 1]) g.add(mesh(rbox(0.08, 0.42, 0.38, 0.03), toy('#ffffff'), { x: s * 0.5, y: 0.21 }));
  return g;
}

function palm(x, z, h, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const trunkM = toy('#b07d4a', { roughness: 0.85 });
  const ringM = toy('#946238', { roughness: 0.9 });
  const segs = 9;
  let top = new THREE.Vector3();
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const r = 0.22 - t * 0.08;
    const px = Math.sin(t * 1.4) * 0.35;
    const seg = mesh(new THREE.CylinderGeometry(r * 0.92, r, h / segs + 0.02, 12), i % 2 ? trunkM : ringM, { x: px, y: (i + 0.5) * (h / segs), rz: -0.08 });
    g.add(seg);
    top.set(px, h, 0);
  }
  const leafM = new THREE.MeshStandardMaterial({ color: '#3fae4f', roughness: 0.6, side: THREE.DoubleSide });
  const leafM2 = new THREE.MeshStandardMaterial({ color: '#2f9142', roughness: 0.6, side: THREE.DoubleSide });
  const N = 9;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const len = 1.9 + (k % 3) * 0.25;
    const geo = frondGeometry(len, 0.42);
    const f = new THREE.Mesh(geo, k % 2 ? leafM : leafM2);
    f.position.copy(top);
    f.rotation.y = a;
    f.castShadow = true;
    g.add(f);
  }
  g.add(mesh(new THREE.SphereGeometry(0.28, 14, 10), toy('#7a5230'), { x: top.x, y: top.y - 0.05 }));
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), toy('#8a4b1f', { roughness: 0.4 }), { x: top.x + Math.cos(k * 1.6) * 0.22, y: top.y - 0.25, z: Math.sin(k * 1.6) * 0.22 }));
  return g;
}

function frondGeometry(len, width) {
  // ribbon along an arc, with a jagged leaf edge
  const seg = 14;
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const x = t * len;
    const y = Math.sin(t * Math.PI * 0.85) * 0.55 - t * t * 0.9;
    const w = Math.sin(Math.PI * Math.min(1, t * 1.15)) * width * (i % 2 ? 1 : 0.8);
    pos.push(x, y, -w, x, y + 0.04, 0, x, y, w);
    if (i < seg) {
      const b = i * 3;
      idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function solarTree(x, z, r, h) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const white = toy('#ffffff', { roughness: 0.3, metalness: 0.1 });
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, h, 14), white, { y: h / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.12, 20), white, { y: 0.06 }));
  const head = new THREE.Group(); head.position.y = h; head.rotation.x = -0.12; head.rotation.z = 0.08; g.add(head);
  const st = solar();
  const panel = mesh(new THREE.CylinderGeometry(r, r * 0.92, 0.12, 6), [
    toy('#ffffff', { roughness: 0.3 }),
    new THREE.MeshStandardMaterial({ map: st, roughness: 0.25, metalness: 0.4 }),
    toy('#e9eef6', { roughness: 0.4 }),
  ]);
  head.add(panel);
  head.add(mesh(new THREE.TorusGeometry(r * 0.98, 0.035, 6, 6), glow('#5ff0ff', 1.6), { y: 0.07, rx: Math.PI / 2, rz: Math.PI / 6, cast: false }));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    head.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, r * 0.95, 6), white, { x: Math.cos(a) * r * 0.45, y: -0.25, z: Math.sin(a) * r * 0.45, rz: Math.PI / 2 - 0.35, ry: -a }));
  }
  return g;
}

void icon; void labelSprite; void cardboard;
