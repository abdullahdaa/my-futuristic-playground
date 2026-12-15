import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toy, mesh, rbox, roundedRectShape, slab, labelSprite, glow, damp, ease } from './kit.js';
import { moss as mossTex, felt, rng, FONT, textCanvas, foamBump } from './textures.js';
import { makeButterfly } from './butterfly.js';

export const GARDEN = { x0: 3.2, x1: 10.6, z0: -5.0, z1: 3.8, h: 0.26 };
export const RING = { x: 7.0, z: -0.2, r: 1.85 };
export const WHEEL_POS = new THREE.Vector3(7.0, 0, -4.0);
export const STAGES = ['Egg', 'Caterpillar', 'Chrysalis', 'Butterfly'];
const STAGE_COLORS = ['#fff1c9', '#9be15d', '#4fd1a5', '#ff9f43'];
const gcx = (GARDEN.x0 + GARDEN.x1) / 2, gcz = (GARDEN.z0 + GARDEN.z1) / 2;
const GW = GARDEN.x1 - GARDEN.x0, GD = GARDEN.z1 - GARDEN.z0;
export const GATE_LEFT = { z0: -2.15, z1: -0.15 };
export const GATE_FRONT = { x0: 6.0, x1: 8.0 };

function stageAngle(i) { return Math.PI + i * (Math.PI / 2); } // 1 left, 2 back, 3 right, 4 front
export function stagePos(i, y = GARDEN.h) {
  const a = stageAngle(i);
  return new THREE.Vector3(RING.x + Math.cos(a) * RING.r, y, RING.z + Math.sin(a) * RING.r);
}

function drawStageIcon(x, i, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  if (i === 0) {
    x.fillStyle = '#5cbf4a'; x.beginPath(); x.ellipse(0, 16, 46, 16, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fffaf0'; x.strokeStyle = '#d9c08a'; x.lineWidth = 3;
    for (const [ex, ey] of [[-16, 2], [2, -2], [18, 4]]) { x.beginPath(); x.ellipse(ex, ey, 10, 13, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
  } else if (i === 1) {
    const cols = ['#8fd35b', '#ffd23f'];
    for (let k = 0; k < 6; k++) { x.fillStyle = cols[k % 2]; x.beginPath(); x.arc(-36 + k * 13, Math.sin(k) * 4, 11, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#4fa64a'; x.beginPath(); x.arc(42, -6, 14, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#173'; x.beginPath(); x.arc(46, -9, 3, 0, Math.PI * 2); x.fill();
  } else if (i === 2) {
    x.strokeStyle = '#8b5e34'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-40, -42); x.lineTo(40, -42); x.stroke();
    x.fillStyle = '#4fc79a'; x.strokeStyle = '#2f9e76'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(0, -36); x.bezierCurveTo(26, -24, 22, 26, 0, 44); x.bezierCurveTo(-22, 26, -26, -24, 0, -36); x.fill(); x.stroke();
    x.fillStyle = '#ffd23f'; for (const [dx, dy] of [[-6, -6], [6, 6], [-4, 18]]) { x.beginPath(); x.arc(dx, dy, 3, 0, Math.PI * 2); x.fill(); }
  } else {
    x.fillStyle = '#ff8a3d';
    x.beginPath(); x.ellipse(-22, -12, 24, 18, -0.5, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(22, -12, 24, 18, 0.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffb14d';
    x.beginPath(); x.ellipse(-16, 16, 15, 13, 0.5, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(16, 16, 15, 13, -0.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#3b2b4f'; x.beginPath(); x.roundRect(-4, -28, 8, 54, 4); x.fill();
  }
  x.restore();
}

export class Garden {
  constructor(scene, { butterflyA, butterflyB }) {
    this.scene = scene;
    this.time = 0;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.bA = butterflyA; this.bB = butterflyB;
    this._bed();
    this._fence();
    this._flowers();
    this._moss();
    this._lights();
    this._wheel();
    this._stages();
    this._arrows();
    this._butterflies();
    this.stageLoop = true; this.activeStage = 0; this.stageTimer = 0;
    this.celebrate = 0; this.celebrateTarget = new THREE.Vector3(gcx, 2, gcz);
  }

  _bed() {
    const shape = roundedRectShape(GW, GD, 0.7);
    const top = mossTex(); top.repeat.set(0.18, 0.18);
    const bed = mesh(slab(shape, GARDEN.h, 0.08), toy('#5aa845', { map: top, roughness: 0.95, bump: foamBump(12), bumpScale: 1.5 }), { x: gcx, z: gcz, cast: false });
    this.root.add(bed);
    // soil border lip (cardboard look)
    const lip = roundedRectShape(GW + 0.3, GD + 0.3, 0.8);
    lip.holes.push(roundedRectShape(GW - 0.05, GD - 0.05, 0.68));
    this.root.add(mesh(slab(lip, GARDEN.h + 0.08, 0.04), toy('#c98d5f', { roughness: 0.8 }), { x: gcx, z: gcz }));
    // ramp up into the front gate (wheelchair access)
    const rampLen = 1.9, rampW = 2.0;
    const rampGeo = new THREE.BoxGeometry(rampW, 0.08, rampLen);
    const rampMat = toy('#ffd23f', { roughness: 0.6, bump: foamBump(5), bumpScale: 1.2 });
    const ang = Math.atan2(GARDEN.h, rampLen);
    const ramp = mesh(rampGeo, rampMat, { x: (GATE_FRONT.x0 + GATE_FRONT.x1) / 2, y: GARDEN.h / 2 + 0.02, z: GARDEN.z1 + rampLen / 2 - 0.05, rx: ang });
    this.root.add(ramp);
    // stripes on ramp
    for (let i = 0; i < 4; i++) {
      const zz = GARDEN.z1 + 0.25 + i * 0.45;
      const yy = GARDEN.h - (zz - GARDEN.z1) * Math.tan(ang) + 0.07;
      this.root.add(mesh(new THREE.BoxGeometry(rampW - 0.2, 0.012, 0.12), toy('#ffffff', { roughness: 0.6 }), { x: ramp.position.x, y: yy, z: zz, rx: ang, cast: false }));
    }
    // handrails
    const railM = toy('#2b7bd6', { roughness: 0.3, metalness: 0.3 });
    for (const sx of [-1, 1]) {
      const x = ramp.position.x + sx * (rampW / 2 + 0.06);
      const a = new THREE.Vector3(x, 0.75, GARDEN.z1 + rampLen + 0.05);
      const b = new THREE.Vector3(x, 0.75 + GARDEN.h, GARDEN.z1 - 0.1);
      const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 4, 0.045, 8), railM);
      rail.castShadow = true; this.root.add(rail);
      for (const t of [0, 0.5, 1]) {
        const p = a.clone().lerp(b, t);
        this.root.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, p.y, 8), railM, { x: p.x, y: p.y / 2, z: p.z }));
      }
    }
    this.rampTop = new THREE.Vector3(ramp.position.x, 0.6, GARDEN.z1 + rampLen / 2);
  }

  _fence() {
    const picket = mergeGeometries([rbox(0.13, 0.62, 0.06, 0.03, 2).clone().translate(0, 0.31, 0), new THREE.ConeGeometry(0.075, 0.12, 4).rotateY(Math.PI / 4).translate(0, 0.66, 0)].map((g) => g.toNonIndexed()));
    const mat = toy('#fff7ea', { roughness: 0.7 });
    const pts = [];
    const inset = 0.22, y = GARDEN.h;
    const x0 = GARDEN.x0 + inset, x1 = GARDEN.x1 - inset, z0 = GARDEN.z0 + inset, z1 = GARDEN.z1 - inset;
    const step = 0.3;
    const rails = [];
    const addSide = (ax, az, bx, bz, skip) => {
      const len = Math.hypot(bx - ax, bz - az), n = Math.floor(len / step);
      let runStart = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n, px = ax + (bx - ax) * t, pz = az + (bz - az) * t;
        const sk = skip && skip(px, pz);
        if (!sk) { pts.push([px, pz, Math.atan2(bx - ax, bz - az)]); if (!runStart) runStart = [px, pz]; }
        if ((sk || i === n) && runStart) {
          const end = sk ? pts[pts.length - 1] : [px, pz];
          rails.push([runStart, end]); runStart = null;
        }
      }
    };
    addSide(x0, z0, x1, z0); // back
    addSide(x1, z0, x1, z1); // right
    addSide(x1, z1, x0, z1, (px) => px > GATE_FRONT.x0 - 0.1 && px < GATE_FRONT.x1 + 0.1); // front
    addSide(x0, z1, x0, z0, (px, pz) => pz > GATE_LEFT.z0 && pz < GATE_LEFT.z1); // left
    const inst = new THREE.InstancedMesh(picket, mat, pts.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    pts.forEach(([px, pz, a], i) => {
      q.setFromEuler(e.set(0, a + Math.PI / 2, 0));
      m.compose(new THREE.Vector3(px, y, pz), q, new THREE.Vector3(1, 0.9 + ((i * 7) % 5) * 0.03, 1));
      inst.setMatrixAt(i, m);
    });
    inst.castShadow = true; inst.receiveShadow = true;
    this.root.add(inst);
    const railMat = toy('#ffe2b8', { roughness: 0.7 });
    for (const [[ax, az], [bx, bz]] of rails) {
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.2) continue;
      for (const hh of [0.2, 0.45]) {
        const r = mesh(rbox(len, 0.06, 0.05, 0.02, 1), railMat, { x: (ax + bx) / 2, y: y + hh, z: (az + bz) / 2, ry: -Math.atan2(bz - az, bx - ax) });
        this.root.add(r);
      }
    }
    // gate arches with a soft glow
    const archM = glow('#7ff7d4', 1.6);
    const addArch = (p, rotY, w) => {
      const a = new THREE.Mesh(new THREE.TorusGeometry(w / 2, 0.06, 10, 32, Math.PI), toy('#ffffff', { roughness: 0.4 }));
      a.position.copy(p); a.position.y = y + 1.05; a.rotation.y = rotY; a.castShadow = true;
      this.root.add(a);
      const g2 = new THREE.Mesh(new THREE.TorusGeometry(w / 2 + 0.09, 0.02, 6, 32, Math.PI), archM);
      g2.position.copy(a.position); g2.rotation.y = rotY; this.root.add(g2);
      for (const s of [-1, 1]) {
        const post = mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 10), toy('#ffffff', { roughness: 0.4 }), { y: y + 0.52 });
        post.position.x = p.x + Math.cos(rotY) * s * (w / 2); post.position.z = p.z - Math.sin(rotY) * s * (w / 2);
        this.root.add(post);
      }
    };
    addArch(new THREE.Vector3(x0, 0, (GATE_LEFT.z0 + GATE_LEFT.z1) / 2), Math.PI / 2, GATE_LEFT.z1 - GATE_LEFT.z0);
    addArch(new THREE.Vector3((GATE_FRONT.x0 + GATE_FRONT.x1) / 2, 0, z1), 0, GATE_FRONT.x1 - GATE_FRONT.x0);
  }

  _flowers() {
    const rand = rng(77);
    const spots = [];
    const ok = (x, z) => {
      if (Math.hypot(x - RING.x, z - RING.z) < RING.r + 0.75) return false;
      if (Math.abs(x - WHEEL_POS.x) < 1.6 && z < -2.8) return false;
      if (x < GARDEN.x0 + 1.2 && z > GATE_LEFT.z0 - 0.4 && z < GATE_LEFT.z1 + 0.4) return false;
      if (x > GATE_FRONT.x0 - 0.3 && x < GATE_FRONT.x1 + 0.3 && z > GARDEN.z1 - 1.3) return false;
      return x > GARDEN.x0 + 0.4 && x < GARDEN.x1 - 0.4 && z > GARDEN.z0 + 0.4 && z < GARDEN.z1 - 0.4;
    };
    let guard = 0;
    while (spots.length < 90 && guard++ < 4000) {
      const x = GARDEN.x0 + rand() * GW, z = GARDEN.z0 + rand() * GD;
      if (ok(x, z)) spots.push([x, z]);
    }
    // ring of flowers around the pedestals too
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      if (i % 4 === 0) continue;
      spots.push([RING.x + Math.cos(a) * (RING.r + 0.95), RING.z + Math.sin(a) * (RING.r + 0.95)]);
    }
    const stem = mergeGeometries([
      new THREE.CylinderGeometry(0.025, 0.03, 1, 6).translate(0, 0.5, 0),
      new THREE.SphereGeometry(0.12, 8, 6).scale(1, 0.25, 0.5).translate(0.1, 0.35, 0),
    ].map((g) => g.toNonIndexed()));
    const petals = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      petals.push(new THREE.SphereGeometry(0.1, 10, 8).scale(1, 0.35, 0.6).translate(0.1, 0, 0).rotateY(a).toNonIndexed());
    }
    const head = mergeGeometries(petals);
    const center = new THREE.SphereGeometry(0.06, 10, 8).scale(1, 0.6, 1);
    const n = spots.length;
    this.fStem = new THREE.InstancedMesh(stem, toy('#3fa34d', { roughness: 0.7 }), n);
    this.fHead = new THREE.InstancedMesh(head, toy('#ffffff', { roughness: 0.5, map: felt('#ffffff', ['#ffffff', '#000000'], 5) }), n);
    this.fCenter = new THREE.InstancedMesh(center, toy('#ffcc33', { roughness: 0.6, emissive: '#ffb100', emissiveIntensity: 0.25 }), n);
    const palette = ['#ff6f91', '#ff9f1c', '#ffd23f', '#c77dff', '#ff5a5f', '#ffffff', '#7ab8ff', '#ff8fab'];
    this.flowers = spots.map(([x, z], i) => {
      this.fHead.setColorAt(i, new THREE.Color(palette[i % palette.length]));
      return { x, z, h: 0.45 + rand() * 0.45, s: 0.85 + rand() * 0.6, ph: rand() * 10, tilt: rand() * 0.3 };
    });
    for (const im of [this.fStem, this.fHead, this.fCenter]) { im.castShadow = true; im.frustumCulled = false; this.root.add(im); }
    this.fStem.receiveShadow = true;
    this._updateFlowers(0);
  }

  _updateFlowers(t) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const up = new THREE.Vector3();
    this.flowers.forEach((f, i) => {
      const sway = Math.sin(t * 1.4 + f.ph) * 0.12 + Math.sin(t * 2.3 + f.ph * 2) * 0.04;
      e.set(sway * 0.6, f.ph, sway + f.tilt * 0.3);
      q.setFromEuler(e);
      p.set(f.x, GARDEN.h, f.z);
      s.set(f.s, f.h * f.s, f.s);
      m.compose(p, q, s); this.fStem.setMatrixAt(i, m);
      up.set(0, f.h * f.s, 0).applyQuaternion(q).add(p);
      s.setScalar(f.s * 1.5);
      m.compose(up, q, s); this.fHead.setMatrixAt(i, m);
      up.y += 0.02;
      m.compose(up, q, s); this.fCenter.setMatrixAt(i, m);
    });
    this.fStem.instanceMatrix.needsUpdate = this.fHead.instanceMatrix.needsUpdate = this.fCenter.instanceMatrix.needsUpdate = true;
  }

  _moss() {
    const rand = rng(91);
    const geo = new THREE.IcosahedronGeometry(0.3, 2);
    const t = mossTex(); t.repeat.set(1, 1);
    const im = new THREE.InstancedMesh(geo, toy('#5aa845', { map: t, roughness: 1 }), 46);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    let k = 0, guard = 0;
    while (k < 46 && guard++ < 2000) {
      const x = GARDEN.x0 + 0.5 + rand() * (GW - 1), z = GARDEN.z0 + 0.5 + rand() * (GD - 1);
      if (Math.hypot(x - RING.x, z - RING.z) < RING.r + 0.5 && Math.hypot(x - RING.x, z - RING.z) > RING.r - 0.6) continue;
      if (x > GATE_FRONT.x0 - 0.2 && x < GATE_FRONT.x1 + 0.2 && z > GARDEN.z1 - 1.4) continue;
      const sc = 0.5 + rand() * 0.9;
      s.set(sc * (1 + rand() * 0.5), sc * 0.45, sc);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6);
      m.compose(new THREE.Vector3(x, GARDEN.h - 0.02, z), q, s);
      im.setMatrixAt(k, m);
      im.setColorAt(k, new THREE.Color().setHSL(0.27 + rand() * 0.06, 0.55, 0.42 + rand() * 0.15));
      k++;
    }
    im.count = k;
    im.receiveShadow = true; im.castShadow = true;
    this.root.add(im);
  }

  _lights() {
    const corners = [
      [GARDEN.x0 + 0.15, GARDEN.z0 + 0.15], [GARDEN.x1 - 0.15, GARDEN.z0 + 0.15],
      [GARDEN.x1 - 0.15, GARDEN.z1 - 0.15], [GARDEN.x0 + 0.15, GARDEN.z1 - 0.15],
    ];
    const poleM = toy('#ffffff', { roughness: 0.35 });
    const top = 2.6;
    for (const [x, z] of corners) {
      this.root.add(mesh(new THREE.CylinderGeometry(0.05, 0.07, top, 10), poleM, { x, y: GARDEN.h + top / 2, z }));
      this.root.add(mesh(new THREE.SphereGeometry(0.12, 14, 10), glow('#fff3c4', 3), { x, y: GARDEN.h + top + 0.05, z, cast: false }));
    }
    const bulbs = [];
    const wireM = toy('#40506a', { roughness: 0.6 });
    for (let s = 0; s < 4; s++) {
      const [ax, az] = corners[s], [bx, bz] = corners[(s + 1) % 4];
      const pts = [];
      const len = Math.hypot(bx - ax, bz - az);
      const N = 24;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        pts.push(new THREE.Vector3(ax + (bx - ax) * t, GARDEN.h + top - 0.05 - Math.sin(Math.PI * t) * 0.55, az + (bz - az) * t));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      this.root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.012, 4), wireM));
      const nb = Math.floor(len / 0.42);
      for (let i = 1; i < nb; i++) bulbs.push(curve.getPoint(i / nb));
    }
    const bulbGeo = new THREE.SphereGeometry(0.065, 10, 8).scale(1, 1.3, 1);
    this.bulbs = new THREE.InstancedMesh(bulbGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbs.length);
    const m = new THREE.Matrix4();
    const cols = ['#fff1b8', '#ffd1e8', '#c8f7ff', '#fff1b8', '#d9ffc8'];
    this.bulbBase = bulbs.map((p, i) => { m.makeTranslation(p.x, p.y - 0.07, p.z); this.bulbs.setMatrixAt(i, m); return new THREE.Color(cols[i % cols.length]); });
    this.bulbs.frustumCulled = false;
    this.root.add(this.bulbs);
    this._twinkle(0);
  }

  _twinkle(t) {
    const c = new THREE.Color();
    this.bulbBase.forEach((b, i) => {
      const k = 2.6 + Math.sin(t * 2.2 + i * 1.7) * 1.1 + Math.sin(t * 5.3 + i * 0.37) * 0.5;
      c.copy(b).multiplyScalar(k);
      this.bulbs.setColorAt(i, c);
    });
    this.bulbs.instanceColor.needsUpdate = true;
  }

  _wheel() {
    const g = new THREE.Group();
    g.position.set(WHEEL_POS.x, GARDEN.h, WHEEL_POS.z);
    this.root.add(g);
    const standM = toy('#ffffff', { roughness: 0.35 });
    g.add(mesh(rbox(1.6, 0.18, 0.8, 0.08), toy('#2b7bd6', { roughness: 0.5 }), { y: 0.09 }));
    for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.1, 12), standM, { x: s * 0.55, y: 1.05, rz: -s * 0.22 }));
    const R = 1.15;
    const disc = new THREE.Group(); disc.position.set(0, 2.05, 0.12); g.add(disc);
    const t = textCanvas(1024, 1024, (x, w) => {
      const c = w / 2;
      for (let i = 0; i < 4; i++) {
        const a0 = -Math.PI / 2 + (i * Math.PI) / 2, a1 = a0 + Math.PI / 2;
        x.fillStyle = STAGE_COLORS[i];
        x.beginPath(); x.moveTo(c, c); x.arc(c, c, c, a0, a1); x.closePath(); x.fill();
        x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.stroke();
        const am = (a0 + a1) / 2;
        drawStageIcon(x, i, c + Math.cos(am) * 300, c + Math.sin(am) * 300 - 30, 2.1);
        x.save(); x.translate(c + Math.cos(am) * 300, c + Math.sin(am) * 300 + 110);
        x.fillStyle = '#1f3b63'; x.font = `800 64px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(`${i + 1} ${STAGES[i]}`, 0, 0);
        x.restore();
      }
    });
    const face = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }));
    face.position.z = 0.068;
    disc.add(face);
    const rim = mesh(new THREE.TorusGeometry(R, 0.08, 12, 64), toy('#ffd23f', { roughness: 0.3, metalness: 0.3 }));
    disc.add(rim);
    disc.add(mesh(new THREE.CylinderGeometry(R, R, 0.12, 64), toy('#fff7ea'), { rx: Math.PI / 2 }));
    // rim bulbs
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      disc.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), glow(i % 2 ? '#fff1b8' : '#ffb3d1', 2.4), { x: Math.cos(a) * R, y: Math.sin(a) * R, z: 0.08, cast: false }));
    }
    disc.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 20), toy('#ff5a5f', { roughness: 0.3 }), { z: 0.1, rx: Math.PI / 2 }));
    // pointer at top
    const ptr = new THREE.Shape(); ptr.moveTo(0, -0.22); ptr.lineTo(0.17, 0.12); ptr.lineTo(-0.17, 0.12); ptr.closePath();
    const pointer = mesh(new THREE.ExtrudeGeometry(ptr, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), toy('#ff5a5f', { roughness: 0.3 }), { y: 2.05 + R + 0.12, z: 0.2 });
    g.add(pointer);
    this.wheel = { group: g, disc, angle: 0, from: 0, to: 0, t0: 0, dur: 0, resolve: null };
  }

  /** Spin so that sector `index` (0..3) ends under the pointer. */
  spin(index) {
    const w = this.wheel;
    const sector = (index * Math.PI) / 2 + Math.PI / 4 + (Math.random() - 0.5) * 0.9;
    const base = w.angle - (w.angle % (Math.PI * 2));
    w.from = w.angle;
    w.to = base + Math.PI * 2 * 4 + sector;
    if (w.to - w.from < Math.PI * 6) w.to += Math.PI * 2;
    w.t0 = this.time; w.dur = 3.2;
    return new Promise((res) => (w.resolve = res));
  }

  _stages() {
    this.stageGroups = [];
    const pedM = toy('#fff7ea', { roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const p = stagePos(i);
      const g = new THREE.Group(); g.position.copy(p); this.root.add(g);
      g.add(mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.3, 32), pedM, { y: 0.15 }));
      g.add(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.02, 32), toy(STAGE_COLORS[i], { roughness: 0.6 }), { y: 0.31, cast: false }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 8, 48), glow('#fff3a0', 2.5));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; ring.visible = false; g.add(ring);
      const model = new THREE.Group(); model.position.y = 0.32; g.add(model);
      this['_stage' + i](model);
      const label = labelSprite(`${i + 1} ${STAGES[i]}`, { bg: '#ffffff', fg: '#1f3b63', scale: 0.9, border: STAGE_COLORS[i] });
      label.position.y = 1.3; g.add(label);
      this.stageGroups.push({ g, model, ring, label, base: p.clone() });
    }
  }

  _stage0(m) { // eggs on a leaf
    const leaf = mesh(new THREE.SphereGeometry(0.42, 24, 12), toy('#5cbf4a', { roughness: 0.6 }), { y: 0.03, s: [1, 0.08, 0.62], ry: 0.4 });
    m.add(leaf);
    const eggM = toy('#fffaf0', { roughness: 0.25 });
    for (const [x, z] of [[-0.12, 0.02], [0.03, -0.06], [0.15, 0.06], [0.0, 0.12]]) m.add(mesh(new THREE.SphereGeometry(0.07, 16, 12), eggM, { x, y: 0.1, z, s: [1, 1.3, 1] }));
    m.userData.anim = (t) => { m.children.slice(1).forEach((e, k) => (e.position.y = 0.1 + Math.max(0, Math.sin(t * 3 + k)) * 0.02)); };
  }

  _stage1(m) { // caterpillar
    const segs = [];
    const cols = ['#8fd35b', '#ffd23f'];
    for (let k = 0; k < 8; k++) {
      const s = mesh(new THREE.SphereGeometry(0.085 + (k > 5 ? 0.01 : 0), 14, 10), toy(cols[k % 2], { roughness: 0.5 }), { x: -0.34 + k * 0.09, y: 0.09 });
      m.add(s); segs.push(s);
    }
    const head = segs[7]; head.material = toy('#5cbf4a', { roughness: 0.5 }); head.scale.setScalar(1.25);
    const dark = toy('#1d1a2b');
    for (const z of [-0.05, 0.05]) {
      head.add(mesh(new THREE.SphereGeometry(0.018, 8, 6), dark, { x: 0.07, y: 0.03, z }));
      head.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), dark, { y: 0.1, z, rz: -0.3 }));
    }
    m.rotation.y = -0.5;
    m.userData.anim = (t) => segs.forEach((s, k) => { s.position.y = 0.09 + Math.max(0, Math.sin(t * 4 - k * 0.8)) * 0.06; });
  }

  _stage2(m) { // chrysalis hanging from a twig
    const twigM = toy('#8b5e34', { roughness: 0.8 });
    for (const s of [-1, 1]) m.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.9, 8), twigM, { x: s * 0.3, y: 0.45 }));
    m.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), twigM, { y: 0.88, rz: Math.PI / 2 }));
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(Math.sin(Math.PI * Math.pow(t, 0.8)) * 0.12 * (1 - t * 0.3), -t * 0.5)); }
    const pivot = new THREE.Group(); pivot.position.y = 0.86; m.add(pivot);
    pivot.add(mesh(new THREE.LatheGeometry(pts, 24), toy('#4fd1a5', { roughness: 0.25, emissive: '#1d8f6b', emissiveIntensity: 0.15 })));
    for (const [y, a] of [[-0.12, 0], [-0.2, 2], [-0.28, 4]]) pivot.add(mesh(new THREE.SphereGeometry(0.018, 8, 6), glow('#ffd23f', 1.5), { x: Math.cos(a) * 0.11, y, z: Math.sin(a) * 0.11, cast: false }));
    m.userData.anim = (t) => { pivot.rotation.z = Math.sin(t * 1.5) * 0.12; };
  }

  _stage3(m) { // butterfly on a flower
    m.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.4, 6), toy('#3fa34d'), { y: 0.2 }));
    m.add(mesh(new THREE.SphereGeometry(0.2, 16, 8), toy('#ff6f91'), { y: 0.42, s: [1, 0.3, 1] }));
    const b = makeButterfly(this.bA, this.bB, 1.1);
    b.position.y = 0.52; b.rotation.y = 0.6;
    m.add(b);
    this.stageButterfly = b;
    m.userData.anim = (t) => b.userData.flap(t, 2.5, 0.8);
  }

  _arrows() {
    // Cycle arrows between the four stages (with a return arrow 4 -> 1).
    const gap = 0.42;
    this.arrowMats = [];
    for (let i = 0; i < 4; i++) {
      const a0 = stageAngle(i) + gap, a1 = stageAngle(i) + Math.PI / 2 - gap;
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const a = a0 + (a1 - a0) * (k / 20);
        pts.push(new THREE.Vector3(RING.x + Math.cos(a) * RING.r, GARDEN.h + 0.12, RING.z + Math.sin(a) * RING.r));
      }
      const mat = glow(i === 3 ? '#ffd23f' : '#5ff0ff', 2.2);
      this.arrowMats.push(mat);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.06, 8), mat);
      this.root.add(tube);
      const end = pts[pts.length - 1], prev = pts[pts.length - 3];
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 16), mat);
      cone.position.copy(end);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(prev).normalize());
      this.root.add(cone);
    }
    // Chevrons from the last hopscotch tile into the garden gate.
    const chev = new THREE.Shape();
    chev.moveTo(-0.2, -0.3); chev.lineTo(0.15, 0); chev.lineTo(-0.2, 0.3); chev.lineTo(-0.05, 0.3); chev.lineTo(0.3, 0); chev.lineTo(-0.05, -0.3); chev.closePath();
    const cg = new THREE.ShapeGeometry(chev); cg.rotateX(-Math.PI / 2);
    const n = 5;
    this.chevrons = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n);
    const m = new THREE.Matrix4();
    const zc = (GATE_LEFT.z0 + GATE_LEFT.z1) / 2;
    for (let i = 0; i < n; i++) { m.makeTranslation(0.75 + i * 0.52, 0.03, zc); this.chevrons.setMatrixAt(i, m); }
    this.chevrons.frustumCulled = false;
    this.root.add(this.chevrons);
    this._chev(0);
  }

  _chev(t) {
    const c = new THREE.Color();
    for (let i = 0; i < 5; i++) {
      const k = 0.9 + Math.max(0, Math.sin(t * 4 - i * 0.9)) * 3.4;
      c.set('#5ff0ff').multiplyScalar(k);
      this.chevrons.setColorAt(i, c);
    }
    this.chevrons.instanceColor.needsUpdate = true;
  }

  _butterflies() {
    this.flyers = [];
    for (let i = 0; i < 7; i++) {
      const b = makeButterfly(this.bA, this.bB, 0.9 + (i % 3) * 0.12);
      this.root.add(b);
      this.flyers.push({
        b, ph: i * 1.7, ax: 2.2 + (i % 3) * 0.8, az: 2.6 + (i % 2) * 0.9,
        w1: 0.23 + i * 0.03, w2: 0.31 + i * 0.025, y: 1.4 + (i % 4) * 0.35,
        cx: gcx + ((i % 3) - 1) * 0.6, cz: gcz + ((i % 2) - 0.5) * 0.8,
        pos: new THREE.Vector3(gcx, 2, gcz), prev: new THREE.Vector3(),
      });
    }
  }

  setButterflyColors(a, b) {
    this.bA = a; this.bB = b;
    for (const f of this.flyers) f.b.userData.setColors(a, b);
    this.stageButterfly.userData.setColors(a, b);
  }

  /** Show one stage strongly (0..3) or -1 to resume the loop. */
  setStage(i) {
    if (i < 0) { this.stageLoop = true; return; }
    this.stageLoop = false; this.activeStage = i;
  }

  celebrateAt(v, seconds = 6) { this.celebrate = seconds; this.celebrateTarget.copy(v); }

  update(dt) {
    this.time += dt;
    const t = this.time;
    this._updateFlowers(t);
    this._twinkle(t);
    this._chev(t);
    // wheel
    const w = this.wheel;
    if (w.dur > 0) {
      const k = Math.min(1, (t - w.t0) / w.dur);
      w.angle = w.from + (w.to - w.from) * (1 - Math.pow(1 - k, 4));
      if (k >= 1) { w.dur = 0; const r = w.resolve; w.resolve = null; r && r(); }
    } else {
      w.angle += dt * 0.15;
    }
    w.disc.rotation.z = w.angle;
    // stage loop
    if (this.stageLoop) {
      this.stageTimer += dt;
      if (this.stageTimer > 2.4) { this.stageTimer = 0; this.activeStage = (this.activeStage + 1) % 4; }
    }
    this.stageGroups.forEach((s, i) => {
      const on = i === this.activeStage;
      s.ring.visible = on;
      const target = on ? 1.22 : 1;
      s.model.scale.setScalar(damp(s.model.scale.x, target, 6, dt));
      s.model.position.y = 0.32 + (on ? Math.abs(Math.sin(t * 3)) * 0.06 : 0);
      s.model.userData.anim && s.model.userData.anim(t);
      s.ring.scale.setScalar(1 + Math.sin(t * 5) * 0.05);
    });
    this.arrowMats.forEach((m, i) => {
      const base = new THREE.Color(i === 3 ? '#ffd23f' : '#5ff0ff');
      const lit = i === (this.activeStage + 3) % 4 ? 5.0 : 2.6;
      m.color.copy(base).multiplyScalar(lit);
    });
    // flyers
    this.celebrate = Math.max(0, this.celebrate - dt);
    for (const f of this.flyers) {
      f.prev.copy(f.pos);
      let tx, ty, tz;
      if (this.celebrate > 0) {
        const a = t * 1.8 + f.ph;
        tx = this.celebrateTarget.x + Math.cos(a) * (0.9 + (f.ph % 1) * 0.6);
        tz = this.celebrateTarget.z + Math.sin(a) * (0.9 + (f.ph % 1) * 0.6);
        ty = this.celebrateTarget.y + 1.2 + Math.sin(t * 3 + f.ph) * 0.5;
      } else {
        tx = f.cx + Math.sin(t * f.w1 * 2 + f.ph) * f.ax;
        tz = f.cz + Math.sin(t * f.w2 * 2 + f.ph * 1.3) * f.az;
        ty = f.y + Math.sin(t * 1.3 + f.ph) * 0.35;
      }
      f.pos.x = damp(f.pos.x, tx, 2.2, dt); f.pos.y = damp(f.pos.y, ty, 2.2, dt); f.pos.z = damp(f.pos.z, tz, 2.2, dt);
      f.b.position.copy(f.pos);
      const dir = f.pos.clone().sub(f.prev);
      if (dir.lengthSq() > 1e-7) f.b.lookAt(f.pos.clone().add(dir));
      f.b.userData.flap(t + f.ph, 15);
    }
  }
}
