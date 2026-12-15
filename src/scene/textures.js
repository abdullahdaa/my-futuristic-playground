import * as THREE from 'three';

// Seeded random so every load looks the same.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function tex(c, { repeat = 1, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function speckle(ctx, w, h, n, r, colors, rand, alpha = 0.25) {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = alpha * (0.4 + rand() * 0.6);
    ctx.fillStyle = colors[(rand() * colors.length) | 0];
    const rr = r * (0.3 + rand());
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Corrugated cardboard: color map + bump map. */
export function cardboard(base = '#d9b27c') {
  const rand = rng(7);
  const c = canvas(512); const x = c.getContext('2d');
  const b = canvas(512); const y = b.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  y.fillStyle = '#808080'; y.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 8) {
    const g = x.createLinearGradient(0, i, 0, i + 8);
    g.addColorStop(0, 'rgba(255,255,255,0.10)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.06)');
    g.addColorStop(1, 'rgba(255,255,255,0.10)');
    x.fillStyle = g; x.fillRect(0, i, 512, 8);
    const gb = y.createLinearGradient(0, i, 0, i + 8);
    gb.addColorStop(0, '#9a9a9a'); gb.addColorStop(0.5, '#6a6a6a'); gb.addColorStop(1, '#9a9a9a');
    y.fillStyle = gb; y.fillRect(0, i, 512, 8);
  }
  speckle(x, 512, 512, 2600, 1.4, ['#a57b45', '#f0d3a2', '#8d6535'], rand, 0.22);
  return { map: tex(c), bump: tex(b, { srgb: false }) };
}

/** Soft felt / foam: fine fibres. */
export function felt(base, dots = ['#ffffff', '#000000'], seed = 3, fibres = true) {
  const rand = rng(seed);
  const c = canvas(512); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 5000, 1.2, dots, rand, 0.12);
  if (fibres) {
    x.lineWidth = 0.8;
    for (let i = 0; i < 1600; i++) {
      x.globalAlpha = 0.07 + rand() * 0.07;
      x.strokeStyle = rand() > 0.5 ? '#ffffff' : '#000000';
      const px = rand() * 512, py = rand() * 512, a = rand() * Math.PI, l = 3 + rand() * 7;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
    x.globalAlpha = 1;
  }
  return tex(c);
}

/** Speckled EVA foam (bump only). */
export function foamBump(seed = 9) {
  const rand = rng(seed);
  const b = canvas(256); const y = b.getContext('2d');
  y.fillStyle = '#808080'; y.fillRect(0, 0, 256, 256);
  speckle(y, 256, 256, 2200, 1.3, ['#ffffff', '#000000'], rand, 0.35);
  return tex(b, { srgb: false });
}

/** Light oak table wood. */
export function wood() {
  const rand = rng(21);
  const c = canvas(1024, 512); const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#e9c99c'); g.addColorStop(1, '#dfba88');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  // planks
  for (let p = 0; p < 4; p++) {
    const y0 = p * 128;
    x.fillStyle = `rgba(${150 + rand() * 30},${100 + rand() * 20},60,0.08)`;
    x.fillRect(0, y0, 1024, 128);
    for (let i = 0; i < 46; i++) {
      x.strokeStyle = `rgba(140,92,48,${0.05 + rand() * 0.1})`;
      x.lineWidth = 0.6 + rand() * 1.6;
      x.beginPath();
      const yy = y0 + rand() * 128;
      x.moveTo(0, yy);
      for (let xx = 0; xx <= 1024; xx += 32) x.lineTo(xx, yy + Math.sin(xx * 0.006 + i) * 4 + Math.sin(xx * 0.03 + p) * 1.2);
      x.stroke();
    }
    x.fillStyle = 'rgba(110,70,35,0.22)';
    x.fillRect(0, y0, 1024, 2);
  }
  // knots
  for (let k = 0; k < 4; k++) {
    const kx = rand() * 1024, ky = rand() * 512;
    for (let r = 14; r > 2; r -= 3) {
      x.strokeStyle = `rgba(120,75,38,${0.10 + (14 - r) * 0.01})`;
      x.lineWidth = 1.2;
      x.beginPath(); x.ellipse(kx, ky, r * 2.2, r * 0.8, 0, 0, Math.PI * 2); x.stroke();
    }
  }
  const t = tex(c); t.repeat.set(2, 2);
  return t;
}

/** Moss: clustered green blobs. */
export function moss() {
  const rand = rng(33);
  const c = canvas(512); const x = c.getContext('2d');
  x.fillStyle = '#4f9a3c'; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 2200, 5, ['#6cbf4a', '#3d7d2d', '#86d15c', '#2f6a24'], rand, 0.45);
  speckle(x, 512, 512, 2600, 1.5, ['#b6e783', '#1f4d18'], rand, 0.35);
  return tex(c);
}

/** Solar panel cells. */
export function solar() {
  const c = canvas(256); const x = c.getContext('2d');
  x.fillStyle = '#1d3f8f'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const g = x.createLinearGradient(i * 32, j * 32, i * 32 + 32, j * 32 + 32);
    g.addColorStop(0, '#2d5fc4'); g.addColorStop(1, '#173477');
    x.fillStyle = g; x.fillRect(i * 32 + 2, j * 32 + 2, 28, 28);
  }
  x.strokeStyle = 'rgba(200,220,255,0.55)'; x.lineWidth = 1;
  for (let i = 0; i <= 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  const t = tex(c); t.repeat.set(2, 2);
  return t;
}

/** Building windows for the skyline. */
export function windows(base = '#b9d8f2') {
  const rand = rng(55);
  const c = canvas(256, 512); const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, base); g.addColorStop(1, base);
  x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 16; j++) {
    x.fillStyle = rand() > 0.7 ? 'rgba(255,240,190,0.95)' : 'rgba(40,70,130,0.35)';
    x.beginPath(); x.roundRect(16 + i * 40, 16 + j * 31, 22, 18, 6); x.fill();
  }
  return tex(c);
}

/** Sky / room gradient background. */
export function roomBackground() {
  const c = canvas(32, 512); const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#bfe6ff');
  g.addColorStop(0.45, '#e7f6ff');
  g.addColorStop(0.75, '#fff3e0');
  g.addColorStop(1, '#f7e3c6');
  x.fillStyle = g; x.fillRect(0, 0, 32, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft round glow sprite. */
export function glowTexture(color = '255,255,255') {
  const c = canvas(128); const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${color},1)`);
  g.addColorStop(0.35, `rgba(${color},0.45)`);
  g.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Contact shadow blob (for kids, posts…). */
export function shadowBlob() {
  const c = canvas(128); const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(40,30,20,0.55)');
  g.addColorStop(1, 'rgba(40,30,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export const FONT = '"Baloo Bhaijaan 2", "Arial Rounded MT Bold", system-ui, sans-serif';

/** Canvas helper for crisp text panels. */
export function textCanvas(w, h, draw) {
  const c = canvas(w, h); const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.canvas = c;
  t.userData.draw = draw;
  return t;
}

export function redraw(t, draw) {
  const c = t.userData.canvas; const x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  (draw || t.userData.draw)(x, c.width, c.height);
  t.needsUpdate = true;
}

export function roundRect(x, X, Y, W, H, R) {
  x.beginPath(); x.roundRect(X, Y, W, H, R);
}
