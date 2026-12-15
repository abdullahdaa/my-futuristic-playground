import { IMPROVE_IDEAS, TECH_CHECKLIST } from '../content.js';
import { NAMED } from '../config.js';

export function techStation(ctx) {
  const { h, icon, world, sound, store, read, ar, app } = ctx;
  const game = app.game;
  let off = null;

  const playTab = (body) => {
    world.panel.setAttention(game.state === 'idle' ? 'start' : null);
    const status = h('div', { class: 'clue-card', 'aria-live': 'polite' });
    const draw = () => {
      const m = game.msg;
      const sw = m.tile ? h('span', { class: 'swatch big', style: { background: NAMED[m.tile.col] } }, String(m.tile.n)) : h('span', { class: 'clue-pic', html: icon(m.icon || 'clue') });
      status.replaceChildren(sw, h('div', {}, h('p', { class: 'clue-text' }, m.text), h('p', { class: 'clue-sub' }, game.state === 'idle' ? 'Tile 0 of 24' : `Tile ${game.current} of 24`)));
      prog.style.setProperty('--p', `${(game.current / 24) * 100}%`);
    };
    const prog = h('div', { class: 'progress', 'aria-hidden': 'true' }, h('span'));
    const big = (id, label, ic, cls) => h('button', { class: `panel-btn ${cls}`, 'aria-label': label, onclick: () => { ctx.sound.unlock(); game.button(id); } },
      h('span', { class: 'pb-ico', html: icon(ic, label) }), h('span', { class: 'pb-label' }, label));
    const rules = h('div', { class: 'rules' },
      h('div', { class: 'rule' }, h('span', { html: icon('start') }), h('p', {}, h('b', {}, 'START'), ' begins the game.')),
      h('div', { class: 'rule' }, h('span', { html: icon('clue') }), h('p', {}, h('b', {}, 'CLUE'), ' shows where to hop.')),
      h('div', { class: 'rule' }, h('span', { html: icon('reset') }), h('p', {}, h('b', {}, 'RESET'), ' goes back to the start.')),
    );
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'My Play Panel'), read('START begins the game. CLUE shows where to hop. RESET goes back to the start. Hop to the garden!', rules)),
      h('div', { class: 'panel-face' },
        h('div', { class: 'screen' }, status),
        h('div', { class: 'panel-row' }, big('start', 'START', 'start', 'green'), big('clue', 'CLUE', 'clue', 'yellow'), big('reset', 'RESET', 'reset', 'red')),
        h('div', { class: 'speaker-row', 'aria-hidden': 'true' }, h('span', { html: icon('speaker') }), h('span', { class: 'grille' }))),
      prog,
      h('button', { class: 'hop-btn', onclick: () => game.hop() }, h('span', { html: icon('hop') }), 'Hop to the next tile'),
      h('p', { class: 'hint-line' }, 'Tip: tap the glowing tile in 3D.'),
      rules,
      ar('tech'),
    );
    off = game.onChange(draw);
    draw();
  };

  const testTab = (body) => {
    const saved = store.get('techTest', { who: '', change: '', ideas: [] });
    const who = h('input', { class: 'field', type: 'text', placeholder: 'Write a name', 'aria-label': 'Who tested my game?' });
    const change = h('textarea', { class: 'field', rows: 3, placeholder: 'I changed…', 'aria-label': 'What did I change?' });
    who.value = saved.who || ''; change.value = saved.change || '';
    const save = () => store.set('techTest', saved);
    who.addEventListener('input', () => { saved.who = who.value; save(); });
    change.addEventListener('input', () => { saved.change = change.value; save(); });
    const chips = h('div', { class: 'chip-grid' });
    const s = app.settings;
    const isOn = (id) => saved.ideas.includes(id);
    const drawChips = () => chips.replaceChildren(...IMPROVE_IDEAS.map((idea) => h('button', { class: 'chip' + (isOn(idea.id) ? ' on' : ''), 'aria-pressed': String(isOn(idea.id)), onclick: () => {
      if (isOn(idea.id)) saved.ideas = saved.ideas.filter((x) => x !== idea.id); else saved.ideas.push(idea.id);
      // live ideas really change the game
      if (idea.id === 'big') s.big = isOn('big');
      if (idea.id === 'sound') s.sound = isOn('sound') || s.sound;
      if (idea.id === 'bright') s.bright = isOn('bright');
      app.applySettings();
      save(); sound.play('card'); drawChips();
    } }, h('span', { html: icon(idea.icon) }), idea.text, idea.live ? h('small', { class: 'live' }, 'try it') : null)));
    drawChips();
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Test and Improve'), read('Ask a friend to play. Watch them. What was hard? Change one thing.')),
      h('div', { class: 'big-text' }, h('p', {}, 'Ask a friend to play.'), h('p', {}, 'What was hard? Change one thing.')),
      h('label', { class: 'lbl' }, h('span', { html: icon('friends') }), 'Who tested my game?'), who,
      h('label', { class: 'lbl' }, h('span', { html: icon('pencil') }), 'What did I change?'), change,
      h('label', { class: 'lbl' }, h('span', { html: icon('clue') }), 'Ideas to make it better:'), chips,
      ar('test'),
    );
  };

  const checkTab = (body) => {
    const saved = store.get('techCheck', [false, false, false, false, false]);
    const list = h('div', { class: 'checklist' }, ...TECH_CHECKLIST.map((t, i) => {
      const b = h('button', { class: 'check-item' + (saved[i] ? ' on' : ''), role: 'checkbox', 'aria-checked': String(!!saved[i]), onclick: () => {
        saved[i] = !saved[i]; store.set('techCheck', saved);
        b.classList.toggle('on', saved[i]); b.setAttribute('aria-checked', String(saved[i]));
        sound.play(saved[i] ? 'card' : 'tap');
      } }, h('span', { class: 'box', html: icon('check') }), h('span', { class: 'ci-text' }, `${i + 1}. ${t}`), h('span', { class: 'pt' }, '1 point'));
      return b;
    }));
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'My Checklist'), read(TECH_CHECKLIST.join(' '))),
      h('p', { class: 'hint-line' }, 'Tick a box when it is done.'),
      list, ar('checklist'),
    );
  };

  return {
    tabs: [
      { id: 'play', label: 'Play', icon: 'start', render: playTab },
      { id: 'test', label: 'Test & Improve', icon: 'pencil', render: testTab },
      { id: 'check', label: 'Checklist', icon: 'check', render: checkTab },
    ],
    leaveTab() { off && off(); off = null; },
    close() { off && off(); off = null; },
  };
}
