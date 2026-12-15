import { h, store, speak, stopSpeaking, sound, toast, confetti } from './ui/util.js';
import { icon } from './ui/icons.js';
import { STATIONS, AR, arHint, ORDER, ORDER_AR, DO } from './content.js';
import { setArabic, tr } from './i18n.js';
import { DEFAULT_CHOICES, THEMES } from './config.js';
import { mathStation } from './stations/math.js';
import { scienceStation } from './stations/science.js';
import { techStation } from './stations/tech.js';
import { englishStation } from './stations/english.js';
import { PanelGame } from './stations/panelGame.js';
import { openChoices } from './stations/choices.js';
import { openWords } from './stations/words.js';
import { Present } from './stations/present.js';

export class App {
  constructor(world, root) {
    this.world = world;
    this.root = root;
    this.choices = { ...DEFAULT_CHOICES, ...store.get('choices', {}) };
    this.settings = { sound: true, music: false, ar: false, hc: false, big: false, bright: false, ...store.get('settings', {}) };
    // Music and Arabic start OFF (the parent asked). Settings and the عربي button turn them on.
    if (!store.get('defaults.v2', false)) { this.settings.music = false; this.settings.ar = false; store.set('defaults.v2', true); }
    window.__tr = tr;
    // Browsers only allow sound after the first tap, so music starts then.
    const firstTap = () => { sound.unlock(); this.applySettings(); window.removeEventListener('pointerdown', firstTap, true); };
    window.addEventListener('pointerdown', firstTap, true);
    this.visited = new Set(store.get('visited', []));
    this.open = null;
    this.game = new PanelGame(this);
    this.present = new Present(this);
    this._build();
    this.applySettings();
    this.applyChoices();
    world.on('panelButton', (id) => { sound.unlock(); this.game.button(id); });
    world.on('tile', (n) => { sound.unlock(); this.game.tapTile(n); });
    world.on('wheel', () => { if (!this.open) this.openStation('science', 'game'); });
    world.updaters.push(() => this._placeHotspots());
    window.addEventListener('resize', () => this._layoutSheet());
    document.addEventListener('pointerdown', () => sound.unlock(), { once: true });
  }

  ctx() {
    return {
      app: this, world: this.world, choices: this.choices, h, icon, store, sound, speak, toast, confetti,
      read: (text, el) => this.readButton(text, el),
      ar: (key) => arHint(h, AR[key] || key),
    };
  }

  /* ---------- layout ---------- */
  _build() {
    const r = this.root;
    // top bar
    this.titleEl = h('div', { class: 'brand-title' });
    this.byEl = h('div', { class: 'brand-by' });
    const brand = h('div', { class: 'brand', role: 'banner' },
      h('span', { class: 'brand-logo', html: icon('playground') }),
      h('div', {}, this.titleEl, this.byEl));
    this.arBtn = h('button', { class: 'tool ar-btn', 'data-keep': '1', 'aria-label': 'Arabic hints', 'aria-pressed': 'false', onclick: () => { this.settings.ar = !this.settings.ar; this.applySettings(); sound.play('tap'); } }, 'عربي');
    const camBtn = h('button', { class: 'tool', 'aria-label': 'Reset camera', title: 'Reset camera', onclick: () => { sound.play('tap'); this.world.flyTo(this.open ? STATIONS[this.open].view : (this.present.active ? this.present.view : 'home')); }, html: icon('camera', 'Reset camera') });
    const setBtn = h('button', { class: 'tool', 'aria-label': 'Settings', title: 'Settings', onclick: (e) => { e.stopPropagation(); this.toggleSettings(); }, html: icon('palette', 'Settings') });
    // Quick sound on/off: mutes clicks, music and read-aloud so he can read quietly.
    this.soundBtn = h('button', { class: 'tool sound-btn', 'aria-label': 'Sound on or off', onclick: () => {
      this.settings.sound = !this.settings.sound; if (!this.settings.sound) stopSpeaking();
      this.applySettings(); if (this.settings.sound) { sound.unlock(); sound.play('tap'); }
    } });
    r.append(h('header', { class: 'topbar' }, brand, h('div', { class: 'tools' }, this.soundBtn, this.arBtn, camBtn, setBtn)));

    // settings popover
    this.setPop = h('div', { class: 'popover', hidden: true, role: 'dialog', 'aria-label': 'Settings' });
    r.append(this.setPop);
    document.addEventListener('pointerdown', (e) => { if (!this.setPop.hidden && !this.setPop.contains(e.target) && !e.target.closest('.tool')) this.setPop.hidden = true; });

    // hotspots
    this.hotWrap = h('div', { class: 'hotspots' });
    this.hots = {};
    for (const [id, st] of Object.entries(STATIONS)) {
      const b = h('button', { class: 'hotspot', style: { '--c': st.color }, 'aria-label': st.title, onclick: () => { sound.unlock(); this.openStation(id); } },
        h('span', { class: 'hs-ring' }), h('span', { class: 'hs-ico', html: icon(st.icon) }), h('span', { class: 'hs-label' }, st.title));
      this.hots[id] = b; this.hotWrap.append(b);
    }
    r.append(this.hotWrap);

    // dock
    const dockBtn = (id, label, ic, color, fn, num) => h('button', { class: 'dock-btn', 'data-id': id, style: { '--c': color }, onclick: () => { sound.unlock(); fn(); } },
      num ? h('span', { class: 'dock-num', 'aria-hidden': 'true' }, String(num)) : null,
      h('span', { class: 'dock-ico', html: icon(ic, label) }), h('span', { class: 'dock-label' }, label));
    this.dock = h('nav', { class: 'dock', 'aria-label': 'Stations' },
      ...ORDER.map((id, i) => { const st = STATIONS[id]; return dockBtn(id, id === 'tech' ? 'Tech' : st.title, st.icon, st.color, () => this.openStation(id), i + 1); }),
      h('span', { class: 'dock-sep' }),
      dockBtn('present', 'Present', 'present', '#ff5a8a', () => { this._visit('present'); this.present.start(); }, 5),
      dockBtn('words', 'Words', 'words', '#16a3b8', () => openWords(this.ctx())),
    );
    r.append(this.dock);


    // game clue bubble (when the sheet is closed)
    this.clueBar = h('div', { class: 'cluebar', hidden: true, 'aria-live': 'polite' });
    r.append(this.clueBar);
    this.guide = h('button', { class: 'guide-bar', onclick: () => { sound.unlock(); const n = this._nextStep(); if (n === 'present') { this._visit('present'); this.present.start(); } else this.openStation(n); } });
    r.append(this.guide);
    this._refreshGuide();

    // station sheet
    this.sheet = h('aside', { class: 'sheet', hidden: true, role: 'dialog', 'aria-modal': 'false' });
    r.append(this.sheet);
  }

  toggleSettings() {
    sound.play('tap');
    if (!this.setPop.hidden) { this.setPop.hidden = true; return; }
    const s = this.settings;
    const row = (key, label, ic, on, fn) => h('button', { class: 'set-row' + (on ? ' on' : ''), role: 'switch', 'aria-checked': on ? 'true' : 'false', onclick: fn },
      h('span', { class: 'set-ico', html: icon(ic) }), h('span', { class: 'set-label' }, label), h('span', { class: 'switch' }, h('span')));
    const refresh = () => { this.setPop.hidden = true; this.toggleSettings(); };
    this.setPop.replaceChildren(
      h('div', { class: 'pop-title' }, 'Settings'),
      row('sound', 'Sound', s.sound ? 'speaker' : 'mute', s.sound, () => { s.sound = !s.sound; this.applySettings(); refresh(); }),
      row('music', 'Soft music', 'music', s.music, () => { s.music = !s.music; this.applySettings(); refresh(); }),
      row('hc', 'High contrast', 'eye', s.hc, () => { s.hc = !s.hc; this.applySettings(); refresh(); }),
      row('big', 'Bigger buttons', 'big', s.big, () => { s.big = !s.big; this.applySettings(); refresh(); }),
      h('button', { class: 'set-row', onclick: () => { this.setPop.hidden = true; openChoices(this.ctx()); } }, h('span', { class: 'set-ico', html: icon('palette') }), h('span', { class: 'set-label' }, 'My Choices'), h('span', { class: 'chev', html: icon('arrowNext') })),
    );
    this.setPop.hidden = false;
  }

  applySettings() {
    const s = this.settings;
    sound.enabled = s.sound;
    sound.setMusic(s.music && s.sound);
    setArabic(s.ar);
    if (this.soundBtn) { this.soundBtn.innerHTML = icon(s.sound ? 'speaker' : 'mute', s.sound ? 'Sound on' : 'Sound off'); this.soundBtn.classList.toggle('off', !s.sound); }
    document.querySelectorAll('.ar-btn').forEach((b) => { b.textContent = s.ar ? 'English' : 'عربي'; b.classList.toggle('on', s.ar); });
    document.body.classList.toggle('hc', s.hc);
    document.body.classList.toggle('big-ui', s.big);
    this.arBtn.setAttribute('aria-pressed', String(s.ar));
    this.arBtn.classList.toggle('on', s.ar);
    if (this.world.hop.bright !== !!s.bright) {
      this.world.hop.bright = !!s.bright;
      if (this.world.hop.mode === 'game') this.world.hop.setGame();
    }
    store.set('settings', s);
  }

  applyChoices() {
    const c = this.choices;
    const th = THEMES[c.theme] || THEMES.sky;
    document.documentElement.style.setProperty('--accent', th.accent);
    document.documentElement.style.setProperty('--accent-soft', th.soft);
    this.titleEl.textContent = c.park || 'My Futuristic Playground';
    this.byEl.textContent = c.name ? `by ${c.name}` : 'Saudi Vision 2030 project';
    this.world.applyChoices(c);
    this.game.refreshScreen();
  }

  saveChoices(next) {
    Object.assign(this.choices, next);
    store.set('choices', this.choices);
    this.applyChoices();
  }

  /* ---------- read aloud button ---------- */
  readButton(text, el) {
    return h('button', { class: 'read-btn', 'aria-label': 'Read aloud', title: 'Read aloud', onclick: (e) => {
      e.stopPropagation(); sound.unlock();
      const t = typeof text === 'function' ? text() : text;
      const target = typeof el === 'function' ? el() : el;
      speak(t, target);
    }, html: icon('speaker', 'Read aloud') });
  }

  /* ---------- station sheet ---------- */
  openStation(id, tab) {
    if (this.present.active) this.present.stop();
    if (this.open && this.open !== id) this.closeStation(true);
    const st = STATIONS[id];
    const def = { math: mathStation, science: scienceStation, tech: techStation, english: englishStation }[id](this.ctx());
    this.open = id; this.def = def;
    this._visit(id);
    sound.play('open');
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const body = h('div', { class: 'sheet-body' });
    const head = h('div', { class: 'sheet-head', style: { '--c': st.color } },
      h('span', { class: 'sheet-ico', html: icon(st.icon) }),
      h('div', { class: 'sheet-titles' }, h('h2', {}, st.title), h('p', {}, st.sub)),
      h('button', { class: 'tool small ar-btn' + (this.settings.ar ? ' on' : ''), 'data-keep': '1', 'aria-label': 'Arabic hints', onclick: (e) => { this.settings.ar = !this.settings.ar; this.applySettings(); } }, this.settings.ar ? 'English' : 'عربي'),
      h('button', { class: 'tool small', 'aria-label': 'Close', onclick: () => this.closeStation(), html: icon('close', 'Close') }),
    );
    const grip = h('div', { class: 'grip', 'aria-hidden': 'true' });
    this.sheet.replaceChildren(grip, head, tabs, body);
    this.sheet.style.setProperty('--c', st.color);
    const select = (tid) => {
      stopSpeaking();
      [...tabs.children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === tid)));
      body.replaceChildren();
      body.scrollTop = 0;
      if (def.leaveTab) def.leaveTab();
      const t = def.tabs.find((x) => x.id === tid);
      const steps = (DO[id] || {})[tid];
      if (steps) body.append(h('div', { class: 'do-box' },
        h('div', { class: 'do-head' }, h('span', { class: 'do-badge' }, 'What I do'), h('span', { class: 'do-ar', dir: 'rtl', lang: 'ar' }, 'ماذا أفعل؟')),
        h('ol', { class: 'do-list' }, ...steps.en.map((x) => h('li', {}, x))),
        h('p', { class: 'do-ar-line', dir: 'rtl', lang: 'ar' }, steps.ar)));
      t.render(body);
      body.append(this._nextButton(id, tid, def, select));
      this.tab = tid;
    };
    def.tabs.forEach((t) => tabs.append(h('button', { class: 'tab', role: 'tab', 'data-id': t.id, onclick: () => { sound.play('tap'); select(t.id); } },
      h('span', { class: 'tab-ico', html: icon(t.icon) }), h('span', {}, t.label))));
    this.sheet.hidden = false;
    requestAnimationFrame(() => this.sheet.classList.add('in'));
    document.body.classList.add('sheet-open');
    this.dock.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
    this._layoutSheet();
    this.world.flyTo(st.view);
    select(tab || def.tabs[0].id);
  }

  _visit(id) { this.visited.add(id); store.set('visited', [...this.visited]); this._refreshGuide(); }

  _nextStep() { return ORDER.find((x) => !this.visited.has(x)) || 'present'; }

  _refreshGuide() {
    if (!this.guide || !this.dock) return;
    const n = this._nextStep();
    const all = [...ORDER, 'present'];
    const num = all.indexOf(n) + 1;
    const title = n === 'present' ? 'Present' : STATIONS[n].title;
    this.guide.replaceChildren(
      h('span', { class: 'guide-num' }, String(num)),
      h('span', { class: 'guide-text' }, h('b', {}, num === 1 && !this.visited.size ? 'Start here: ' : 'Next: ', `Press ${title}`), h('small', { dir: 'rtl', lang: 'ar' }, `الخطوة ${num}: اضغط ${ORDER_AR[n]}`)),
      h('span', { class: 'guide-arrow', html: icon('arrowNext', 'Go') }));
    this.guide.style.setProperty('--c', n === 'present' ? '#ff5a8a' : STATIONS[n].color);
    this.dock.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('next-up', b.dataset.id === n));
  }

  /** Big "Next" button at the end of every tab: next tab, then next station, then Present. */
  _nextButton(id, tid, def, select) {
    const i = def.tabs.findIndex((x) => x.id === tid);
    const nextTab = def.tabs[i + 1];
    const si = ORDER.indexOf(id);
    let label, ar, go;
    if (nextTab) { label = `Next: ${nextTab.label}`; ar = 'التالي'; go = () => select(nextTab.id); }
    else if (si < ORDER.length - 1) { const n = ORDER[si + 1]; label = `Done! Next: ${STATIONS[n].title}`; ar = `انتهيت! التالي: ${ORDER_AR[n]}`; go = () => this.openStation(n); }
    else { label = 'Done! Now: Present'; ar = 'انتهيت! الآن: العرض'; go = () => { this.closeStation(true); this._visit('present'); this.present.start(); }; }
    return h('button', { class: 'next-step' + (nextTab ? '' : ' last'), onclick: () => { sound.play('tap'); go(); } },
      h('span', { class: 'ns-text' }, h('b', {}, label), h('small', { dir: 'rtl', lang: 'ar' }, ar)), h('span', { class: 'ns-arrow', html: icon('arrowNext', 'Next') }));
  }

  closeStation(silent) {
    if (!this.open) return;
    stopSpeaking();
    this.def && this.def.close && this.def.close();
    this.open = null; this.def = null;
    if (!silent) sound.play('close');
    this.sheet.classList.remove('in');
    document.body.classList.remove('sheet-open');
    setTimeout(() => { if (!this.open) this.sheet.hidden = true; }, 320);
    this.dock.querySelectorAll('.dock-btn').forEach((b) => b.classList.remove('active'));
    this.world.setViewOffset(0, 0);
    if (!silent) this.world.flyTo('home');
    this.game.refreshClueBar();
    this._refreshGuide();
  }

  isWide() { return window.innerWidth >= 860 && window.innerWidth > window.innerHeight * 0.9; }

  _layoutSheet() {
    if (!this.open && !this.present.active) { this.world.setViewOffset(0, 0); return; }
    if (this.present.active) { this.present.layout(); return; }
    const wide = this.isWide();
    this.sheet.classList.toggle('side', wide);
    this.sheet.classList.toggle('bottom', !wide);
    requestAnimationFrame(() => {
      const r = this.sheet.getBoundingClientRect();
      if (wide) this.world.setViewOffset(Math.round((r.width + 24) / 2), 0);
      else this.world.setViewOffset(0, Math.round(r.height / 2));
    });
  }

  _placeHotspots() {
    const hide = !!this.open || this.present.active;
    this.hotWrap.classList.toggle('hide', hide);
    if (hide) return;
    for (const [id, b] of Object.entries(this.hots)) {
      const p = this.world.project(this.world.anchors[id]);
      b.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      b.style.visibility = p.behind ? 'hidden' : 'visible';
    }
  }
}
