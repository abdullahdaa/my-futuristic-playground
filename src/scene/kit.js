import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { textCanvas, redraw, FONT, shadowBlob } from './textures.js';

const matCache = new Map();

/** Toy-like standard material (cached by key). */
export function toy(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.unique && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0,
    ...(opts.map ? { map: opts.map } : {}),
    ...(opts.bump ? { bumpMap: opts.bump, bumpScale: opts.bumpScale ?? 1 } : {}),
    ...(opts.emissive ? { emissive: new THREE.Color(opts.emissive), emissiveIntensity: opts.emissiveIntensity ?? 1 } : {}),
    ...(opts.transparent ? { transparent: true, opacity: opts.opacity ?? 1 } : {}),
    side: opts.side ?? THREE.FrontSide,
  });
  if (!opts.unique) matCache.set(key, m);
  return m;
}

/** Bright unlit material that blooms. */
export function glow(color, intensity = 2.5) {
  const c = new THREE.Color(color).multiplyScalar(intensity * 1.6);
  return new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
}

const boxCache = new Map();
export function rbox(w, h, d, r = 0.08, seg = 3) {
  const key = [w, h, d, r, seg].join();
  if (!boxCache.has(key)) boxCache.set(key, new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2)));
  return boxCache.get(key);
}

export function mesh(geo, mat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s);
  m.castShadow = cast; m.receiveShadow = receive;
  return m;
}

/** Rounded rectangle shape (centered). */
export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Flat slab from a shape, lying on the floor (top at y = height). */
export function slab(shape, height, bevel = 0.06, curveSegments = 12) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2 > 0.001 ? height - bevel * 2 : 0.001,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/** Floating name / label pill as a sprite. */
export function labelSprite(text, { bg = '#ffffff', fg = '#1f3b63', scale = 1, border = '#ffffff', fontSize = 64 } = {}) {
  const draw = (x, w, h) => {
    const label = x.canvas._label || text;
    x.font = `800 ${fontSize}px ${FONT}`;
    const tw = Math.min(w - 40, x.measureText(label).width + 70);
    const left = (w - tw) / 2;
    x.shadowColor = 'rgba(20,40,80,0.25)'; x.shadowBlur = 14; x.shadowOffsetY = 6;
    x.fillStyle = bg;
    x.beginPath(); x.roundRect(left, 18, tw, h - 40, (h - 40) / 2); x.fill();
    x.shadowColor = 'transparent';
    x.lineWidth = 6; x.strokeStyle = border; x.stroke();
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label, w / 2, h / 2 - 2);
  };
  const t = textCanvas(512, 128, draw);
  t.userData.canvas._label = text;
  redraw(t);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  sp.scale.set(2.4 * scale, 0.6 * scale, 1);
  sp.renderOrder = 5;
  sp.userData.setText = (s) => { t.userData.canvas._label = s; redraw(t); };
  return sp;
}

let blobTex;
export function contactShadow(r = 0.6, opacity = 0.6) {
  blobTex = blobTex || shadowBlob();
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2, r * 2),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  m.renderOrder = 1;
  return m;
}

export const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};

export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
