import { h, speak, stopSpeaking, sound, store } from '../ui/util.js';
import { icon } from '../ui/icons.js';
import { presentStops } from '../content.js';
import { answerSentence } from '../answers.js';

/** Guided tour with 6 stops. Rakan reads each card aloud. */
export class Present {
  constructor(app) {
    this.app = app;
    this.active = false;
    this.i = 0;
    this.view = 'home';
    this.el = h('div', { class: 'present', hidden: true, role: 'dialog', 'aria-label': 'Present mode' });
    app.root.append(this.el);
  }

  start(i = 0) {
    if (this.app.open) this.app.closeStation(true);
    this.active = true; this.i = i;
    document.body.classList.add('presenting');
    this.el.hidden = false;
    requestAnimationFrame(() => this.el.classList.add('in'));
    sound.play('open');
    this.app.game.refreshClueBar();
    this.show();
  }

  stop() {
    this.active = false;
    stopSpeaking();
    this._cleanup();
    this.el.classList.remove('in');
    document.body.classList.remove('presenting');
    setTimeout(() => { if (!this.active) this.el.hidden = true; }, 300);
    this.app.world.setViewOffset(0, 0);
    this.app.world.flyTo('home');
    this.app.game.refreshClueBar();
  }

  _cleanup() {
    const w = this.app.world;
    if (w.hop.mode !== 'game') w.hop.setGame();
    w.garden.setStage(-1);
    w.panel.setAttention(this.app.game.state === 'idle' ? 'start' : null);
  }

  layout() {
    requestAnimationFrame(() => {
      const r = this.el.getBoundingClientRect();
      const top = window.innerHeight - r.top;
      this.app.world.setViewOffset(0, Math.round(top / 2));
      this.app.world.flyTo(this.view, 1.4);
    });
  }

  show() {
    const ch = this.app.choices;
    const stops = presentStops(ch);
    const s = stops[this.i];
    const w = this.app.world;
    this._cleanup();
    if (s.act === 'math') w.hop.setArray(4, 6);
    if (s.act === 'science') w.garden.setStage(-1);
    if (s.act === 'tech') w.panel.setAttention('start');
    this.view = s.view;
    const whyStore = store.get('presentWhy', {});
    const pre = whyStore[s.whyKey] || (ch.why || {})[s.whyKey] || '';
    const inp = h('input', { class: 'field', type: 'text', placeholder: 'Write your reason', 'aria-label': 'Finish the sentence' });
    inp.value = pre;
    const say = h('p', { class: 'say-text' }, answerSentence(s.starter, pre) || `${s.starter} …`);
    inp.addEventListener('input', () => { whyStore[s.whyKey] = inp.value; store.set('presentWhy', whyStore); say.textContent = answerSentence(s.starter, inp.value) || `${s.starter} …`; });
    const allText = () => `${s.lines.join(' ')} ${say.textContent}`;
    const script = h('div', { class: 'script' }, ...s.lines.map((l) => h('p', {}, l)));
    const dots = h('div', { class: 'step-dots' }, ...stops.map((_, k) => h('button', { class: k === this.i ? 'on' : k < this.i ? 'done' : '', 'aria-label': `Stop ${k + 1}`, onclick: () => { this.i = k; sound.play('tap'); this.show(); } })));
    this.el.replaceChildren(
      h('div', { class: 'present-card' },
        h('div', { class: 'pc-head' },
          h('span', { class: 'pc-ico', html: icon(s.icon) }),
          h('div', { class: 'pc-titles' }, h('small', {}, `Stop ${this.i + 1} of 6`), h('h2', {}, s.title)),
          h('button', { class: 'read-btn big', 'aria-label': 'Read aloud', onclick: () => { sound.unlock(); speak(allText(), script); }, html: icon('speaker', 'Read aloud') }),
          h('button', { class: 'tool small', 'aria-label': 'Close', onclick: () => this.stop(), html: icon('close', 'Close') })),
        script,
        h('div', { class: 'say-bubble' }, h('span', { class: 'say-label' }, 'I say:'), say,
          h('button', { class: 'read-btn', 'aria-label': 'Read my sentence', onclick: () => { sound.unlock(); speak(say.textContent, say); }, html: icon('speaker', 'Read') })),
        h('details', { class: 'change-why' }, h('summary', {}, 'Change my reason'), h('div', { class: 'starter' }, h('span', { class: 'st-pre' }, 'because'), inp)),
        h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, s.ar),
        h('div', { class: 'nav-row' },
          h('button', { class: 'nav-btn ghost', disabled: this.i === 0, onclick: () => { this.i--; sound.play('tap'); this.show(); } }, h('span', { html: icon('arrowBack') }), 'Back'),
          dots,
          this.i < stops.length - 1
            ? h('button', { class: 'nav-btn', onclick: () => { this.i++; sound.play('tap'); this.show(); } }, 'Next', h('span', { html: icon('arrowNext') }))
            : h('button', { class: 'nav-btn', onclick: () => { sound.play('win'); this.stop(); } }, 'The end', h('span', { html: icon('star') }))),
      ),
    );
    this.layout();
  }
}
