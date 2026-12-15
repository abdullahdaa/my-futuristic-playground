import * as THREE from 'three';
import { toy, mesh, labelSprite, contactShadow } from './kit.js';

const sph = new THREE.SphereGeometry(1, 28, 20);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 16);

/** Small rounded toy kid. Returns a group with .userData.anim(t, dt). */
export function makeKid({ name, shirt, skin, hair, girl = false, cap: capColor, wheelchair = false, star = false }) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const skinM = toy(skin, { roughness: 0.6 });
  const shirtM = toy(shirt, { roughness: 0.65 });
  const hairM = toy(hair, { roughness: 0.75 });
  const pantsM = toy('#38507a', { roughness: 0.7 });
  const dark = toy('#1d1a2b', { roughness: 0.3 });

  const seatY = wheelchair ? 0.42 : 0;
  // legs
  const legGeo = cap(0.09, 0.22);
  const legL = mesh(legGeo, pantsM, { x: -0.1, y: 0.2 + seatY });
  const legR = mesh(legGeo, pantsM, { x: 0.1, y: 0.2 + seatY });
  if (wheelchair) { legL.rotation.x = legR.rotation.x = -Math.PI / 2.2; legL.position.z = legR.position.z = 0.16; legL.position.y = legR.position.y = seatY + 0.08; }
  const shoeGeo = new THREE.SphereGeometry(0.1, 16, 12);
  const shoeL = mesh(shoeGeo, toy('#ffffff', { roughness: 0.4 }), { x: -0.1, y: wheelchair ? seatY - 0.02 : 0.06, z: wheelchair ? 0.32 : 0.04, s: [1, 0.7, 1.3] });
  const shoeR = shoeL.clone(); shoeR.position.x = 0.1;
  body.add(legL, legR, shoeL, shoeR);
  // torso
  const torso = mesh(cap(0.22, 0.24), shirtM, { y: 0.62 + seatY * 0.75, s: [1, 1, 0.85] });
  body.add(torso);
  if (girl) { // skirt
    const skirt = mesh(new THREE.ConeGeometry(0.3, 0.32, 24, 1, true), shirtM, { y: 0.48 + seatY * 0.75 });
    body.add(skirt);
  }
  // arms
  const armGeo = cap(0.065, 0.26);
  const armL = new THREE.Group(); armL.position.set(-0.25, 0.78 + seatY * 0.75, 0);
  const armR = new THREE.Group(); armR.position.set(0.25, 0.78 + seatY * 0.75, 0);
  armL.add(mesh(armGeo, shirtM, { y: -0.16 })); armR.add(mesh(armGeo, shirtM, { y: -0.16 }));
  armL.add(mesh(sph, skinM, { y: -0.34, s: 0.075 })); armR.add(mesh(sph, skinM, { y: -0.34, s: 0.075 }));
  armL.rotation.z = -0.25; armR.rotation.z = 0.25;
  body.add(armL, armR);
  // head
  const head = new THREE.Group(); head.position.y = 1.08 + seatY * 0.75;
  body.add(head);
  head.add(mesh(sph, skinM, { s: 0.27 }));
  const hairCap = mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM, { y: 0.02, s: 0.29, rx: -0.25 });
  head.add(hairCap);
  if (girl) {
    head.add(mesh(sph, hairM, { x: -0.28, y: -0.04, z: -0.06, s: 0.1 }));
    head.add(mesh(sph, hairM, { x: 0.28, y: -0.04, z: -0.06, s: 0.1 }));
    head.add(mesh(sph, toy('#ffd23f'), { x: 0.2, y: 0.22, z: 0.05, s: 0.06 }));
  }
  if (capColor) {
    const capM = toy(capColor, { roughness: 0.5 });
    head.add(mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), capM, { y: 0.06, s: 0.295 }));
    head.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), capM, { y: 0.08, z: 0.2, s: [1, 1, 0.8] }));
  }
  if (star) {
    const st = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.06 : 0.14; const a = Math.PI / 2 + (i * Math.PI) / 5; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new THREE.ExtrudeGeometry(st, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    head.add(mesh(sg, toy('#ffd23f', { emissive: '#ffb100', emissiveIntensity: 0.6 }), { y: 0.33, z: 0.0 }));
  }
  // face
  const eyeGeo = new THREE.SphereGeometry(0.035, 12, 10);
  head.add(mesh(eyeGeo, dark, { x: -0.09, y: 0.03, z: 0.245, cast: false }));
  head.add(mesh(eyeGeo, dark, { x: 0.09, y: 0.03, z: 0.245, cast: false }));
  const cheek = toy('#ff9aa2', { roughness: 0.8 });
  head.add(mesh(eyeGeo, cheek, { x: -0.15, y: -0.05, z: 0.22, s: [1.2, 0.7, 0.5], cast: false }));
  head.add(mesh(eyeGeo, cheek, { x: 0.15, y: -0.05, z: 0.22, s: [1.2, 0.7, 0.5], cast: false }));
  const smile = mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 16, Math.PI), dark, { y: -0.06, z: 0.25, rz: Math.PI, cast: false });
  head.add(smile);

  if (wheelchair) g.add(makeWheelchair());

  const shadow = contactShadow(0.45, 0.5);
  g.add(shadow);

  const label = labelSprite(name, { bg: shirt, fg: '#ffffff', scale: 0.8, fontSize: 72 });
  label.position.y = 1.7 + seatY * 0.75;
  g.add(label);

  const phase = Math.random() * 10;
  g.userData = {
    body, head, armL, armR, label, shadow, wheelchair,
    mode: wheelchair ? 'roll' : 'idle', // idle | hop | wave | cheer | roll
    anim(t) {
      const tt = t + phase;
      const m = this.mode;
      body.position.y = 0; head.rotation.z = Math.sin(tt * 1.3) * 0.06;
      armL.rotation.z = -0.25; armR.rotation.z = 0.25; armL.rotation.x = armR.rotation.x = 0;
      if (m === 'idle') {
        body.position.y = Math.abs(Math.sin(tt * 2)) * 0.03;
        armR.rotation.z = 0.25 + Math.sin(tt * 2) * 0.08;
      } else if (m === 'hop') {
        const h = Math.abs(Math.sin(tt * 4.2));
        body.position.y = h * 0.42;
        armL.rotation.z = -0.4 - h * 1.6; armR.rotation.z = 0.4 + h * 1.6;
        shadow.scale.setScalar(1 - h * 0.35);
      } else if (m === 'wave') {
        body.position.y = Math.abs(Math.sin(tt * 2)) * 0.03;
        armR.rotation.z = 2.6 + Math.sin(tt * 8) * 0.35;
      } else if (m === 'cheer') {
        const h = Math.abs(Math.sin(tt * 5));
        body.position.y = h * 0.3;
        armL.rotation.z = -2.6 - Math.sin(tt * 10) * 0.2; armR.rotation.z = 2.6 + Math.sin(tt * 10) * 0.2;
      } else if (m === 'roll') {
        armR.rotation.z = 0.25 + Math.max(0, Math.sin(tt * 1.2)) * 2.2;
        armR.rotation.x = -0.2;
      }
    },
  };
  return g;
}

function makeWheelchair() {
  const wc = new THREE.Group();
  const frame = toy('#3a4a66', { roughness: 0.35, metalness: 0.4 });
  const seat = toy('#2b7bd6', { roughness: 0.6 });
  const tyre = toy('#222833', { roughness: 0.8 });
  const hub = toy('#d9e2ef', { roughness: 0.3, metalness: 0.5 });
  wc.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.45), seat, { y: 0.4 }));
  wc.add(mesh(new THREE.BoxGeometry(0.5, 0.45, 0.06), seat, { y: 0.62, z: -0.22 }));
  const wheelGeo = new THREE.TorusGeometry(0.3, 0.045, 10, 32);
  const spokes = new THREE.CircleGeometry(0.26, 16);
  for (const sx of [-0.3, 0.3]) {
    wc.add(mesh(wheelGeo, tyre, { x: sx, y: 0.31, ry: Math.PI / 2 }));
    wc.add(mesh(spokes, toy('#9fb3cf', { transparent: true, opacity: 0.55, side: THREE.DoubleSide }), { x: sx, y: 0.31, ry: Math.PI / 2, cast: false }));
    wc.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), hub, { x: sx, y: 0.31, rz: Math.PI / 2 }));
    wc.add(mesh(new THREE.SphereGeometry(0.06, 12, 10), tyre, { x: sx * 0.8, y: 0.06, z: 0.24 }));
    wc.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), frame, { x: sx * 0.85, y: 0.62, z: -0.25 }));
  }
  wc.add(mesh(new THREE.BoxGeometry(0.4, 0.03, 0.14), frame, { y: 0.1, z: 0.32 }));
  return wc;
}
