import * as THREE from 'three';
import { rbox, toy, mesh, roundedRectShape, slab, labelSprite, damp, glow } from './kit.js';
import { FONT, foamBump } from './textures.js';
import { NAMED, TILE_SETS, tileColorName } from '../config.js';
import { snakeOrder, multiply } from '../logic/math.js';

const MAX = 64;
const SP = 1.36; // tile spacing
export const HOP_CENTER = new THREE.Vector3(-3.6, 0, 0.9);
export const GAME_ROWS = 4, GAME_COLS = 6;

function numberAtlas() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let n = 1; n <= 64; n++) {
    const i = n - 1, cx = (i % 8) * 128 + 64, cy = Math.floor(i / 8) * 128 + 68;
    x.font = `800 ${n > 9 ? 70 : 80}px ${FONT}`;
    x.lineWidth = 14; x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineJoin = 'round';
    x.strokeText(String(n), cx, cy);
    x.fillStyle = '#1f3b63';
    x.fillText(String(n), cx, cy);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export class Hopscotch {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.copy(HOP_CENTER);
    scene.add(this.group);
    this.tileSet = 'rainbow';

    // Rubber pad under the game.
    const padShape = roundedRectShape(GAME_COLS * SP + 1.0, GAME_ROWS * SP + 1.0, 0.6);
    const pad = mesh(slab(padShape, 0.08, 0.03), toy('#2a4f86', { roughness: 0.85, bump: foamBump(4), bumpScale: 0.6 }), { cast: false });
    pad.position.copy(HOP_CENTER);
    scene.add(pad);
    // glowing outline
    const pts = padShape.getPoints(64).map((p) => new THREE.Vector3(p.x, 0, -p.y));
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const edge = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.035, 6, true), glow('#5ff0ff', 2.2));
    edge.position.copy(HOP_CENTER); edge.position.y = 0.1;
    scene.add(edge);
    this.padEdge = edge;

    // Tiles (one instanced mesh).
    const tileGeo = rbox(1.14, 0.2, 1.14, 0.1, 3);
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.0, envMapIntensity: 0.6 });
    tileMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vGlow;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vGlow;');
    };
    this.tiles = new THREE.InstancedMesh(tileGeo, tileMat, MAX);
    this.tiles.castShadow = true; this.tiles.receiveShadow = true; this.tiles.frustumCulled = false;
    this.glowAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1);
    this.glowAttr.setUsage(THREE.DynamicDrawUsage);
    tileGeo.setAttribute('aGlow', this.glowAttr);
    this.group.add(this.tiles);

    // Numbers (second instanced mesh using an atlas).
    const numGeo = new THREE.PlaneGeometry(0.78, 0.78);
    numGeo.rotateX(-Math.PI / 2); numGeo.translate(0, 0.106, 0);
    this.numAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1);
    this.numAttr.setUsage(THREE.DynamicDrawUsage);
    numGeo.setAttribute('aNum', this.numAttr);
    const numMat = new THREE.MeshBasicMaterial({ map: numberAtlas(), transparent: true, depthWrite: false });
    numMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aNum;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          float ni = max(aNum - 1.0, 0.0);
          vMapUv = (uv + vec2(mod(ni, 8.0), 7.0 - floor(ni / 8.0))) / 8.0;`);
    };
    this.nums = new THREE.InstancedMesh(numGeo, numMat, MAX);
    this.nums.renderOrder = 2; this.nums.frustumCulled = false;
    this.group.add(this.nums);

    // Per tile state.
    this.cur = []; this.tgt = [];
    for (let i = 0; i < MAX; i++) {
      this.cur.push({ x: 0, y: -1, z: 0, s: 0, ns: 0, c: new THREE.Color('#ffffff'), g: 0.1 });
      this.tgt.push({ x: 0, y: 0, z: 0, s: 0, ns: 0, c: new THREE.Color('#ffffff'), g: 0.1, delay: 0, num: 0 });
    }
    this.rotY = 0; this.rotYT = 0; this.scale = 1; this.scaleT = 1; this.lift = 0; this.liftT = 0;
    this.hopOrder = []; // hop number -> instance index
    this.highlight = 0; this.time = 0; this.layoutTime = 0;
    this.mode = 'game';
    this.bright = false;
    this.pulse = new Float32Array(MAX).fill(-99);

    // Labels for math mode.
    this.lblRows = labelSprite('4 rows', { bg: '#ff7a59', fg: '#fff', scale: 0.9 });
    this.lblCols = labelSprite('6 in a row', { bg: '#2b7bd6', fg: '#fff', scale: 0.9 });
    this.lblA = labelSprite('4 × 4 = 16', { bg: '#ff7a59', fg: '#fff', scale: 0.85 });
    this.lblB = labelSprite('4 × 2 = 8', { bg: '#2b7bd6', fg: '#fff', scale: 0.85 });
    for (const l of [this.lblRows, this.lblCols, this.lblA, this.lblB]) { l.visible = false; scene.add(l); }

    this.setGame();
  }

  colorFor(n) { return new THREE.Color(NAMED[tileColorName(this.tileSet, n)]); }

  setTileSet(set) { this.tileSet = TILE_SETS[set] ? set : 'rainbow'; if (this.mode === 'game') this.setGame(); }

  _hideFrom(k) { for (let i = k; i < MAX; i++) { this.tgt[i].s = 0; this.tgt[i].ns = 0; this.tgt[i].delay = 0; } }

  _labels(on) { for (const l of [this.lblRows, this.lblCols, this.lblA, this.lblB]) l.visible = false; return on; }

  /** Game layout: 4 x 6, snake hop order from front-right. */
  setGame() {
    this.mode = 'game';
    this._labels(false);
    const order = snakeOrder(GAME_ROWS, GAME_COLS);
    this.hopOrder = [];
    order.forEach(({ r, c }, k) => {
      const t = this.tgt[k];
      t.x = (c - (GAME_COLS - 1) / 2) * SP;
      t.z = ((GAME_ROWS - 1) / 2 - r) * SP; // row 0 at the front
      t.y = 0.12; t.s = 1; t.ns = 1; t.num = k + 1; t.delay = k * 0.02;
      t.c.copy(this.colorFor(k + 1)); t.g = this.bright ? 0.5 : 0.16;
      this.hopOrder[k + 1] = k;
    });
    this._hideFrom(GAME_ROWS * GAME_COLS);
    this.rotYT = 0; this.scaleT = 1; this.liftT = 0;
    this._commit();
  }

  /**
   * Math array layout. opts: { rotate, split, numbers, colorMode }
   * rows run back to front; numbers count in reading order.
   */
  setArray(rows, cols, opts = {}) {
    this.mode = 'array';
    const total = multiply(rows, cols);
    const rowColors = ['#ff7a59', '#2b7bd6', '#2fbf71', '#ffb31f', '#9b6cff', '#ff7eb6', '#16a3b8', '#e0574a'];
    let k = 0;
    const gap = opts.split ? 0.5 : 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, k++) {
        const t = this.tgt[k];
        const right = opts.split && c >= opts.split;
        t.x = (c - (cols - 1) / 2) * SP + (opts.split ? (right ? gap / 2 : -gap / 2) : 0);
        t.z = (r - (rows - 1) / 2) * SP;
        t.y = 0.12; t.s = 1; t.ns = opts.numbers === false ? 0 : 1; t.num = k + 1;
        if (opts.split) t.num = right ? r * (cols - opts.split) + (c - opts.split) + 1 : r * opts.split + c + 1;
        t.delay = k * 0.025;
        if (opts.split) t.c.set(right ? '#3aa8f0' : '#ff7a59');
        else t.c.set(rowColors[r % rowColors.length]);
        t.g = 0.22;
      }
    }
    this._hideFrom(total);
    const rot = !!opts.rotate;
    this.rotYT = rot ? -Math.PI / 2 : 0;
    const R = rot ? cols : rows, C = rot ? rows : cols;
    this.scaleT = Math.min(1, 8.8 / (C * SP + gap), 6.9 / (R * SP));
    this.liftT = 0.35;
    this._commit();

    // Labels
    this._labels(false);
    const s = this.scaleT, w = (C * SP + gap) * s, d = R * SP * s;
    const base = HOP_CENTER.clone().add(new THREE.Vector3(0, 0.9 + this.liftT, 0));
    const showMain = () => {
      this.lblRows.userData.setText(`${R} ${R === 1 ? 'row' : 'rows'}`);
      this.lblCols.userData.setText(`${C} in a row`);
      this.lblRows.position.copy(base).add(new THREE.Vector3(-w / 2 - 1.45, 0, 0));
      this.lblCols.position.copy(base).add(new THREE.Vector3(0, 0.2, -d / 2 - 0.75));
      this.lblRows.visible = this.lblCols.visible = !opts.split;
    };
    clearTimeout(this._lblTimer);
    if (rot) this._lblTimer = setTimeout(showMain, 1300); else showMain();
    if (opts.split) {
      const lc = opts.split, rc = cols - opts.split;
      this.lblA.userData.setText(`${rows} × ${lc} = ${multiply(rows, lc)}`);
      this.lblB.userData.setText(`${rows} × ${rc} = ${multiply(rows, rc)}`);
      const xa = ((lc / 2) - cols / 2) * SP * s - gap / 2, xb = ((lc + rc / 2) - cols / 2) * SP * s + gap / 2;
      this.lblA.position.copy(base).add(new THREE.Vector3(xa, 0.2, -d / 2 - 0.75));
      this.lblB.position.copy(base).add(new THREE.Vector3(xb, 0.2, -d / 2 - 0.75));
      this.lblA.visible = this.lblB.visible = true;
    }
  }

  _commit() { this.layoutTime = this.time; }

  setHighlight(n) { this.highlight = n; }

  /** Light the tiles one by one (counting). */
  count(total, step = 0.16) {
    this.pulse.fill(-99);
    for (let i = 0; i < total; i++) this.pulse[i] = this.time + i * step;
  }

  /** World position of the top of hop tile n (game mode). */
  tileWorld(n) {
    const i = this.hopOrder[n];
    const t = this.tgt[i];
    const v = new THREE.Vector3(t.x, 0.24, t.z);
    return this.group.localToWorld(v);
  }

  /** Hop number for an instance id, or 0. */
  hopNumberFor(instanceId) {
    if (this.mode !== 'game') return 0;
    return this.tgt[instanceId] && this.tgt[instanceId].s > 0 ? this.tgt[instanceId].num : 0;
  }

  update(dt) {
    this.time += dt;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const since = this.time - this.layoutTime;
    this.rotY = damp(this.rotY, this.rotYT, 3.2, dt);
    this.scale = damp(this.scale, this.scaleT, 4, dt);
    this.lift = damp(this.lift, this.liftT, 4, dt);
    this.group.rotation.y = this.rotY;
    this.group.scale.setScalar(this.scale);
    this.group.position.y = HOP_CENTER.y + this.lift + (this.mode === 'array' ? Math.sin(this.time * 1.6) * 0.05 : 0);
    const hiIdx = this.highlight ? this.hopOrder[this.highlight] : -1;
    for (let i = 0; i < MAX; i++) {
      const c = this.cur[i], t = this.tgt[i];
      const k = since > t.delay ? 9 : 0;
      c.x = damp(c.x, t.x, k, dt); c.z = damp(c.z, t.z, k, dt);
      c.y = damp(c.y, t.y, k, dt);
      c.s = damp(c.s, t.s, k * 0.9, dt); c.ns = damp(c.ns, t.ns, k * 0.9, dt);
      c.c.lerp(t.c, 1 - Math.exp(-6 * dt));
      let g = t.g;
      let pop = 0;
      if (i === hiIdx) { g = 0.9 + Math.sin(this.time * 6) * 0.45; pop = 0.08 + Math.sin(this.time * 6) * 0.05; }
      const pt = this.time - this.pulse[i];
      if (pt >= 0 && pt < 3) { g += 1.3 * Math.exp(-pt * 2.5); pop += 0.15 * Math.exp(-pt * 6); }
      c.g = damp(c.g, g, 8, dt);
      // a little arrival bounce
      const arrive = Math.max(0, 1 - Math.abs(since - t.delay - 0.2) * 4);
      p.set(c.x, c.y + arrive * 0.25 + pop, c.z);
      q.identity();
      const s = Math.max(c.s, 0.0001);
      sc.set(s, s, s);
      m.compose(p, q, sc);
      this.tiles.setMatrixAt(i, m);
      this.tiles.setColorAt(i, c.c);
      this.glowAttr.array[i] = c.g;
      sc.setScalar(Math.max(Math.min(c.s, c.ns), 0.0001));
      m.compose(p, q, sc);
      this.nums.setMatrixAt(i, m);
      this.numAttr.array[i] = t.num;
    }
    this.tiles.instanceMatrix.needsUpdate = true;
    if (this.tiles.instanceColor) this.tiles.instanceColor.needsUpdate = true;
    this.glowAttr.needsUpdate = true;
    this.nums.instanceMatrix.needsUpdate = true;
    this.numAttr.needsUpdate = true;
    this.padEdge.material.color.setHSL((0.5 + Math.sin(this.time * 0.5) * 0.04) % 1, 0.9, 0.6).multiplyScalar(3.4);
  }
}
