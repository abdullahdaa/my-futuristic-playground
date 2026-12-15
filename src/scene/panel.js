import * as THREE from 'three';
import { toy, mesh, rbox, glow, damp } from './kit.js';
import { textCanvas, redraw, FONT, foamBump } from './textures.js';

export const PANEL_POS = new THREE.Vector3(1.95, 0, 3.8);

function capTexture(label, color, kind) {
  return textCanvas(256, 256, (x) => {
    const g = x.createRadialGradient(110, 100, 10, 128, 128, 140);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, color); g.addColorStop(1, color);
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; x.lineWidth = 16; x.lineCap = 'round'; x.lineJoin = 'round';
    x.save(); x.translate(128, 104);
    if (kind === 'start') { x.beginPath(); x.moveTo(-26, -36); x.lineTo(38, 0); x.lineTo(-26, 36); x.closePath(); x.fill(); }
    if (kind === 'clue') { x.beginPath(); x.arc(0, -8, 30, 0, Math.PI * 2); x.fill(); x.fillRect(-15, 18, 30, 22); }
    if (kind === 'reset') { x.beginPath(); x.arc(0, 0, 32, -0.3, Math.PI * 1.5); x.stroke(); x.beginPath(); x.moveTo(0, -50); x.lineTo(16, -32); x.lineTo(-4, -18); x.closePath(); x.fill(); }
    x.restore();
    x.fillStyle = '#ffffff'; x.font = `800 44px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label, 128, 196);
  });
}

export class ControlPanel {
  constructor(scene) {
    const g = new THREE.Group();
    g.position.copy(PANEL_POS);
    g.rotation.y = -0.42;
    g.scale.setScalar(1.3);
    scene.add(g);
    this.group = g;
    const yellow = toy('#ffcf2e', { roughness: 0.45, bump: foamBump(2), bumpScale: 0.4 });
    // base pedestal + body
    g.add(mesh(rbox(1.5, 0.12, 1.0, 0.05), toy('#2b7bd6', { roughness: 0.5 }), { y: 0.06 }));
    g.add(mesh(rbox(1.15, 0.9, 0.55, 0.12), yellow, { y: 0.55 }));
    const top = new THREE.Group(); top.position.set(0, 1.08, 0.05); top.rotation.x = 0.6; g.add(top);
    top.add(mesh(rbox(1.75, 0.18, 1.15, 0.09), yellow));
    // screen
    this.lines = ['PRESS', 'START'];
    this.screenColor = '#5ff0ff';
    this.screenTex = textCanvas(512, 256, (x, w, h) => this._drawScreen(x, w, h));
    redraw(this.screenTex);
    const bezel = mesh(rbox(1.3, 0.05, 0.42, 0.04), toy('#1f2a44', { roughness: 0.3 }), { y: 0.1, z: -0.3 });
    top.add(bezel);
    const scrMat = new THREE.MeshBasicMaterial({ map: this.screenTex, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) });
    const scr = mesh(new THREE.PlaneGeometry(1.2, 0.36), scrMat, { y: 0.128, z: -0.3, rx: -Math.PI / 2, cast: false });
    top.add(scr);
    // speaker grille
    const grille = toy('#1f2a44', { roughness: 0.4 });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) top.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 8), grille, { x: 0.66 + i * 0.06, y: 0.095, z: 0.32 + j * 0.06, cast: false }));
    // buttons
    this.buttons = {};
    const defs = [['start', 'START', '#22b765', -0.5], ['clue', 'CLUE', '#f2b600', 0], ['reset', 'RESET', '#f0464c', 0.5]];
    for (const [id, label, color, x] of defs) {
      const holder = new THREE.Group(); holder.position.set(x, 0.09, 0.2); top.add(holder);
      holder.add(mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 32), toy('#ffffff', { roughness: 0.3 }), { y: 0.02 }));
      const btn = new THREE.Group(); holder.add(btn);
      const side = toy(color, { roughness: 0.3, emissive: color, emissiveIntensity: 0.25, unique: true });
      const body = mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.12, 32), side, { y: 0.09 });
      const cap = mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshStandardMaterial({ map: capTexture(label, color, id), roughness: 0.25, emissive: new THREE.Color(color), emissiveIntensity: 0.15 }), { y: 0.151, rx: -Math.PI / 2, cast: false });
      cap.rotation.z = 0;
      btn.add(body, cap);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.018, 8, 40), glow(color, 2.2));
      halo.rotation.x = -Math.PI / 2; halo.position.y = 0.06; holder.add(halo);
      body.userData.panelButton = id; cap.userData.panelButton = id;
      this.buttons[id] = { btn, side, halo, press: 0, color };
    }
    this.pickables = Object.values(this.buttons).flatMap((b) => b.btn.children);
    this.time = 0;
    this.attention = null;
  }

  _drawScreen(x, w, h) {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0f2246'); g.addColorStop(1, '#0a1730');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(95,240,255,0.12)'; x.lineWidth = 2;
    for (let i = 0; i < w; i += 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    x.fillStyle = this.screenColor; x.textAlign = 'center'; x.textBaseline = 'middle';
    const [a, b] = this.lines;
    x.font = `800 ${b ? 78 : 96}px ${FONT}`;
    x.fillText(a, w / 2, b ? h * 0.32 : h / 2);
    if (b) { x.font = `800 84px ${FONT}`; x.fillText(b, w / 2, h * 0.7); }
  }

  setScreen(a, b = '', color = '#5ff0ff') {
    this.lines = [a, b]; this.screenColor = color;
    redraw(this.screenTex);
  }

  press(id) { if (this.buttons[id]) this.buttons[id].press = 1; }

  setAttention(id) { this.attention = id; }

  update(dt) {
    this.time += dt;
    for (const [id, b] of Object.entries(this.buttons)) {
      b.press = Math.max(0, b.press - dt * 3.5);
      b.btn.position.y = -Math.sin(Math.min(1, b.press) * Math.PI) * 0.07;
      const att = this.attention === id ? 1 + Math.sin(this.time * 6) * 0.5 : 0;
      b.halo.material.color.set(b.color).multiplyScalar(2.6 + att * 3);
      b.halo.scale.setScalar(1 + att * 0.12);
    }
  }
}
