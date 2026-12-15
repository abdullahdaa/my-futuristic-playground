import * as THREE from 'three';
import { toy, mesh } from './kit.js';

function wingTexture(a, b) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(0, 128, 10, 0, 128, 250);
  g.addColorStop(0, b); g.addColorStop(0.55, a); g.addColorStop(0.85, a); g.addColorStop(1, '#2b1b3a');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(43,27,58,0.45)'; x.lineWidth = 3;
  for (let i = -4; i <= 4; i++) {
    x.beginPath(); x.moveTo(0, 128);
    x.quadraticCurveTo(110, 128 + i * 18, 250, 128 + i * 42); x.stroke();
  }
  x.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [px, py, r] of [[180, 60, 9], [205, 92, 7], [210, 170, 8], [175, 200, 6], [150, 40, 5]]) {
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function wingGeometry() {
  const fore = new THREE.Shape();
  fore.moveTo(0.02, 0.04);
  fore.bezierCurveTo(0.12, 0.36, 0.46, 0.46, 0.56, 0.3);
  fore.bezierCurveTo(0.62, 0.16, 0.5, 0.02, 0.3, 0.0);
  fore.lineTo(0.02, -0.02);
  const hind = new THREE.Shape();
  hind.moveTo(0.02, -0.02);
  hind.bezierCurveTo(0.3, -0.02, 0.44, -0.18, 0.36, -0.34);
  hind.bezierCurveTo(0.28, -0.46, 0.1, -0.4, 0.04, -0.14);
  hind.lineTo(0.02, -0.02);
  const geos = [new THREE.ShapeGeometry(fore, 16), new THREE.ShapeGeometry(hind, 16)];
  const out = geos.map((g) => {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.62, (p.getY(i) + 0.46) / 0.92);
    g.rotateX(Math.PI / 2);
    return g;
  });
  return out;
}

let wingGeos;
const matCache = {};

export function wingMaterial(a, b) {
  const k = a + b;
  if (!matCache[k]) {
    matCache[k] = new THREE.MeshStandardMaterial({ map: wingTexture(a, b), side: THREE.DoubleSide, roughness: 0.5, emissive: new THREE.Color(a), emissiveIntensity: 0.12 });
  }
  return matCache[k];
}

/** A butterfly. Forward is +z. userData.flap(t, speed) animates wings. */
export function makeButterfly(a = '#ff8a1f', b = '#ffc14d', size = 1) {
  wingGeos = wingGeos || wingGeometry();
  const g = new THREE.Group();
  const mat = wingMaterial(a, b);
  const bodyM = toy('#2b1b3a', { roughness: 0.4 });
  const body = mesh(new THREE.CapsuleGeometry(0.035, 0.26, 4, 8), bodyM, { rx: Math.PI / 2 });
  g.add(body);
  g.add(mesh(new THREE.SphereGeometry(0.05, 12, 10), bodyM, { z: 0.17 }));
  for (const s of [-1, 1]) {
    const ant = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.18, 4), bodyM, { x: s * 0.04, y: 0.06, z: 0.24, rx: 1.0, rz: -s * 0.35, cast: false });
    g.add(ant);
  }
  const L = new THREE.Group(), R = new THREE.Group();
  for (const geo of wingGeos) {
    const r = new THREE.Mesh(geo, mat); r.castShadow = true;
    const l = new THREE.Mesh(geo, mat); l.scale.x = -1; l.castShadow = true;
    R.add(r); L.add(l);
  }
  g.add(L, R);
  g.scale.setScalar(size);
  g.userData = {
    L, R,
    setColors(na, nb) { const m = wingMaterial(na, nb); [...L.children, ...R.children].forEach((w) => (w.material = m)); },
    flap(t, speed = 14, open = 1) {
      const f = 0.15 + Math.abs(Math.sin(t * speed)) * 1.05 * open;
      R.rotation.z = f; L.rotation.z = -f;
    },
  };
  return g;
}
