import { THEMES, BUTTERFLY_COLORS, TILE_SETS, NAMED } from '../config.js';
import { AR } from '../content.js';

/** Modal dialog helper. */
export function modal(h, icon, { title, iconName, onClose, wide }) {
  const body = h('div', { class: 'modal-body' });
  const close = () => { wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 250); onClose && onClose(); };
  const wrap = h('div', { class: 'modal-wrap', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'modal' + (wide ? ' wide' : '') },
      h('div', { class: 'modal-head' }, h('span', { class: 'modal-ico', html: icon(iconName) }), h('h2', {}, title),
        h('button', { class: 'tool small', 'aria-label': 'Close', onclick: close, html: icon('close', 'Close') })),
      body));
  document.body.append(wrap);
  requestAnimationFrame(() => wrap.classList.add('in'));
  return { body, close, wrap };
}

/** "My Choices": the child decides and says why. */
export function openChoices(ctx, { first = false } = {}) {
  const { h, icon, app, sound, read } = ctx;
  const c = { ...app.choices, why: { ...(app.choices.why || {}) } };
  let step = 0;
  const m = modal(h, icon, { title: first ? 'Hello! Make your playground.' : 'My Choices', iconName: 'palette', onClose: () => app.saveChoices(c) });
  m.wrap.classList.add('choices');

  const why = (key) => {
    const inp = h('input', { class: 'field', type: 'text', placeholder: 'I chose it because…', 'aria-label': 'Why did you choose it?' });
    inp.value = c.why[key] || '';
    inp.addEventListener('input', () => (c.why[key] = inp.value));
    return h('div', { class: 'why' }, h('label', { class: 'lbl' }, h('span', { html: icon('question') }), 'Why? (you can write)'), inp);
  };

  const swatches = (obj, key, render) => {
    const row = h('div', { class: 'swatch-row' });
    const draw = () => row.replaceChildren(...Object.entries(obj).map(([id, v]) => h('button', { class: 'swatch-btn' + (c[key] === id ? ' on' : ''), 'aria-pressed': String(c[key] === id), 'aria-label': v.label, onclick: () => {
      c[key] = id; sound.play('pop'); draw();
      if (key !== 'name') { app.saveChoices({ [key]: id }); }
    } }, render(v), h('span', { class: 'sw-label' }, v.label))));
    draw();
    return row;
  };

  const steps = [
    { ttl: 'What is your name?', ic: 'kid', build: () => {
      const inp = h('input', { class: 'field big', type: 'text', placeholder: 'Type your name', 'aria-label': 'Your name', maxlength: 24, autocapitalize: 'words' });
      inp.value = c.name || '';
      inp.addEventListener('input', () => (c.name = inp.value.trim()));
      setTimeout(() => { if (!('ontouchstart' in window)) inp.focus(); }, 300);
      return [inp];
    } },
    { ttl: 'Name your playground.', ic: 'playground', build: () => {
      const inp = h('input', { class: 'field big', type: 'text', placeholder: 'Type a name', 'aria-label': 'Playground name', maxlength: 26 });
      inp.value = c.park || '';
      inp.addEventListener('input', () => (c.park = inp.value.trim()));
      const ideas = h('div', { class: 'word-bank' }, ...['Star Park', 'Future Park', 'Butterfly Park', 'Happy Park', 'Smart Park'].map((w) => h('button', { class: 'word', onclick: () => { inp.value = w; c.park = w; sound.play('pop'); } }, w)));
      return [inp, h('p', { class: 'bank-label' }, 'Ideas:'), ideas, why('park')];
    } },
    { ttl: 'Pick a color.', ic: 'palette', build: () => [swatches(THEMES, 'theme', (v) => h('span', { class: 'sw', style: { background: `linear-gradient(135deg, ${v.rim} 55%, ${v.rim2} 55%)` } })), why('theme')] },
    { ttl: 'Pick a butterfly color.', ic: 'butterfly', build: () => [swatches(BUTTERFLY_COLORS, 'butterfly', (v) => h('span', { class: 'sw bf', style: { '--a': v.a, '--b': v.b }, html: icon('butterfly') })), why('butterfly')] },
    { ttl: 'Pick tile colors.', ic: 'hopscotch', build: () => [swatches(TILE_SETS, 'tiles', (v) => h('span', { class: 'sw tiles' }, ...v.names.map((n) => h('i', { style: { background: NAMED[n] } })))), why('tiles')] },
  ];

  const render = () => {
    const s = steps[step];
    const dots = h('div', { class: 'step-dots' }, ...steps.map((_, i) => h('span', { class: i === step ? 'on' : i < step ? 'done' : '' })));
    const title = h('h3', { class: 'step-title' }, h('span', { html: icon(s.ic) }), s.ttl);
    const back = h('button', { class: 'nav-btn ghost', disabled: step === 0, onclick: () => { step--; sound.play('tap'); render(); } }, h('span', { html: icon('arrowBack') }), 'Back');
    const next = h('button', { class: 'nav-btn', onclick: () => {
      sound.play('tap');
      if (step < steps.length - 1) { step++; render(); } else { app.saveChoices(c); m.close(); sound.play('win'); ctx.confetti(140); ctx.toast(c.name ? `Welcome, ${c.name}!` : 'Welcome!', icon('star')); }
    } }, step < steps.length - 1 ? 'Next' : "Let's play!", h('span', { html: icon('arrowNext') }));
    m.body.replaceChildren(dots, h('div', { class: 'row-head' }, title, read(s.ttl)), ...s.build(), h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, AR.choices), h('div', { class: 'nav-row' }, back, next));
  };
  render();
}
