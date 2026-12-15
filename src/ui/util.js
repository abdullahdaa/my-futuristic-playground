// Small UI helpers: DOM builder, storage, speech, sound, confetti.

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

/* ---------- storage (never throws) ---------- */
const KEY = 'mfp.v1.';
export const store = {
  get(k, def) {
    try { const v = localStorage.getItem(KEY + k); return v == null ? def : JSON.parse(v); } catch { return def; }
  },
  set(k, v) {
    try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; }
  },
};

/* ---------- speech ---------- */
let voice = null;
function pickVoice() {
  try {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /en[-_](US|GB)/i.test(v.lang) && /female|samantha|karen|serena|zira|aria|jenny|google/i.test(v.name))
      || vs.find((v) => /^en/i.test(v.lang)) || null;
  } catch { voice = null; }
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  try { speechSynthesis.onvoiceschanged = pickVoice; } catch { /* ignore */ }
}

/**
 * Read text aloud in English (rate 0.8). If speech is not available,
 * highlight the words one by one so a grown-up can read along.
 */
export function speak(text, el) {
  if (!sound.enabled) return false; // sound is off: he reads by himself
  if (document.body.classList.contains('lang-ar') && window.__tr) { const a = window.__tr(text); if (a) text = a; }
  const isAr = /[\u0600-\u06FF]/.test(String(text));
  const clean = String(text).replace(/\s+/g, ' ').replace(/[_]{2,}/g, 'blank').trim();
  const fallback = () => {
    if (el) karaoke(el);
    sound.play('chime');
    return false;
  };
  try {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return fallback();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    if (isAr) {
      const arVoice = speechSynthesis.getVoices().find((v) => /^ar/i.test(v.lang));
      u.lang = (arVoice && arVoice.lang) || 'ar-SA';
      if (arVoice) u.voice = arVoice;
    } else {
      u.lang = (voice && voice.lang) || 'en-US';
      if (voice) u.voice = voice;
    }
    u.rate = 0.8; u.pitch = 1.05;
    u.onerror = () => fallback();
    if (el) { el.classList.add('reading'); u.onend = () => el.classList.remove('reading'); }
    speechSynthesis.speak(u);
    return true;
  } catch {
    return fallback();
  }
}
export function stopSpeaking() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch { /* ignore */ } }

function karaoke(el) {
  if (el.dataset.karaoke) return;
  const words = el.textContent.split(/(\s+)/);
  const orig = [...el.childNodes];
  el.dataset.karaoke = '1';
  el.innerHTML = words.map((w) => (/\s+/.test(w) ? w : `<span class="kw">${w.replace(/</g, '&lt;')}</span>`)).join('');
  const spans = [...el.querySelectorAll('.kw')];
  let i = 0;
  const step = () => {
    spans.forEach((s, k) => s.classList.toggle('on', k === i));
    i++;
    if (i <= spans.length) setTimeout(step, 520);
    else { el.replaceChildren(...orig); delete el.dataset.karaoke; }
  };
  step();
}

/* ---------- sound (WebAudio, generated) ---------- */
export const sound = {
  ctx: null, master: null, enabled: true, musicOn: false, musicNodes: null,
  init() {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
    return this.ctx;
  },
  unlock() { const c = this.init(); if (c && c.state === 'suspended') c.resume().catch(() => {}); },
  tone(freq, start, dur, type = 'sine', vol = 0.25, slideTo) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(this.master);
    o.start(start); o.stop(start + dur + 0.05);
  },
  play(name) {
    if (!this.enabled) return;
    const c = this.init(); if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const t = c.currentTime + 0.01;
    switch (name) {
      case 'tap': this.tone(660, t, 0.09, 'sine', 0.18, 880); break;
      case 'open': this.tone(520, t, 0.12, 'triangle', 0.18); this.tone(780, t + 0.07, 0.16, 'triangle', 0.16); break;
      case 'close': this.tone(700, t, 0.1, 'triangle', 0.14, 420); break;
      case 'hop': this.tone(300, t, 0.22, 'sine', 0.3, 720); this.tone(900, t + 0.12, 0.1, 'triangle', 0.08); break;
      case 'chime': [784, 988, 1175].forEach((f, i) => this.tone(f, t + i * 0.09, 0.5, 'sine', 0.15)); break;
      case 'clue': [659, 880, 1319].forEach((f, i) => this.tone(f, t + i * 0.1, 0.45, 'triangle', 0.14)); break;
      case 'start': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.08, 0.3, 'triangle', 0.16)); break;
      case 'reset': [784, 659, 523].forEach((f, i) => this.tone(f, t + i * 0.08, 0.25, 'sine', 0.15)); break;
      case 'soft': this.tone(392, t, 0.18, 'sine', 0.16); this.tone(330, t + 0.12, 0.22, 'sine', 0.14); break;
      case 'tick': this.tone(1400, t, 0.03, 'square', 0.05); break;
      case 'card': this.tone(880, t, 0.08, 'triangle', 0.16); this.tone(1320, t + 0.06, 0.18, 'sine', 0.14); break;
      case 'win': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, t + i * 0.09, 0.6, 'triangle', 0.15)); this.tone(262, t, 1.0, 'sine', 0.12); break;
      case 'pop': this.tone(500, t, 0.07, 'sine', 0.2, 1200); break;
      default: break;
    }
  },
  setMusic(on) {
    this.musicOn = on;
    const c = this.init(); if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    if (on && !this.musicNodes) this._startMusic();
    if (!on && this.musicNodes) { this.musicNodes.stop(); this.musicNodes = null; }
  },
  _startMusic() {
    const c = this.ctx;
    const bus = c.createGain(); bus.gain.value = 0.0001; bus.connect(this.master);
    bus.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 2);
    const delay = c.createDelay(); delay.delayTime.value = 0.38;
    const fb = c.createGain(); fb.gain.value = 0.32;
    delay.connect(fb); fb.connect(delay); delay.connect(bus);
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const chords = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]];
    let step = 0, alive = true;
    const pad = (freqs, at) => {
      freqs.forEach((f) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f / 2;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.05, at + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, at + 3.9);
        o.connect(g); g.connect(bus); o.start(at); o.stop(at + 4);
      });
    };
    const loop = () => {
      if (!alive) return;
      const at = c.currentTime + 0.05;
      pad(chords[step % 4], at);
      for (let i = 0; i < 4; i++) {
        if (Math.random() < 0.7) {
          const f = scale[(Math.random() * scale.length) | 0];
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'triangle'; o.frequency.value = f;
          const s = at + i * 1.0 + (Math.random() < 0.3 ? 0.5 : 0);
          g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.045, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.9);
          o.connect(g); g.connect(bus); g.connect(delay); o.start(s); o.stop(s + 1);
        }
      }
      step++;
      timer = setTimeout(loop, 4000);
    };
    let timer = setTimeout(loop, 10);
    this.musicNodes = { stop: () => { alive = false; clearTimeout(timer); bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setTargetAtTime(0.0001, c.currentTime, 0.3); setTimeout(() => bus.disconnect(), 1500); } };
  },
};

/* ---------- confetti (2D overlay) ---------- */
let confCanvas, confParts = [], confRunning = false;
export function confetti(n = 160) {
  if (!confCanvas) {
    confCanvas = h('canvas', { class: 'confetti', 'aria-hidden': 'true' });
    document.body.append(confCanvas);
  }
  const W = (confCanvas.width = innerWidth * Math.min(devicePixelRatio, 2));
  const H = (confCanvas.height = innerHeight * Math.min(devicePixelRatio, 2));
  const cols = ['#ff5a5f', '#ffd23f', '#2fbf71', '#3aa8f0', '#9b6cff', '#ff7eb6', '#ffffff'];
  for (let i = 0; i < n; i++) {
    confParts.push({
      x: W * (0.2 + Math.random() * 0.6), y: H * 0.35, vx: (Math.random() - 0.5) * W * 0.012, vy: -Math.random() * H * 0.022 - H * 0.006,
      r: (6 + Math.random() * 8) * Math.min(devicePixelRatio, 2), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
      c: cols[i % cols.length], life: 1, shape: i % 3,
    });
  }
  if (!confRunning) { confRunning = true; requestAnimationFrame(confStep); }
}
function confStep() {
  const x = confCanvas.getContext('2d');
  const W = confCanvas.width, H = confCanvas.height;
  x.clearRect(0, 0, W, H);
  confParts.forEach((p) => {
    p.vy += H * 0.0006; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life -= 0.004;
    x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    x.fillStyle = p.c;
    if (p.shape === 0) x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
    else if (p.shape === 1) { x.beginPath(); x.arc(0, 0, p.r / 2.6, 0, Math.PI * 2); x.fill(); }
    else { x.beginPath(); x.moveTo(0, -p.r / 2); x.lineTo(p.r / 2, p.r / 2); x.lineTo(-p.r / 2, p.r / 2); x.fill(); }
    x.restore();
  });
  confParts = confParts.filter((p) => p.life > 0 && p.y < H + 40);
  if (confParts.length) requestAnimationFrame(confStep); else { confRunning = false; x.clearRect(0, 0, W, H); }
}

/* ---------- toast ---------- */
export function toast(text, iconHtml = '') {
  let wrap = document.querySelector('.toasts');
  if (!wrap) { wrap = h('div', { class: 'toasts', 'aria-live': 'polite' }); document.body.append(wrap); }
  const t = h('div', { class: 'toast' });
  t.innerHTML = `${iconHtml}<span>${text}</span>`;
  wrap.append(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3100);
}
