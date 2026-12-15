import { multiply, commutative, distributive, DESIGNS, factorPairs, TOTAL_TILES } from '../logic/math.js';
import { TOGETHER_IDEAS } from '../content.js';

function miniGrid(h, rows, cols, opts = {}) {
  const g = h('div', { class: 'mini-grid', style: { gridTemplateColumns: `repeat(${cols}, 1fr)` }, 'aria-hidden': 'true' });
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cls = opts.split ? (c < opts.split ? 'a' : 'b') : `r${r % 8}`;
    g.append(h('i', { class: cls, style: { animationDelay: `${(r * cols + c) * 22}ms` } }));
  }
  return g;
}

export function mathStation(ctx) {
  const { h, icon, world, sound, store, confetti, read, ar, toast } = ctx;
  const hop = world.hop;

  const eqCard = (lines, cls = '') => h('div', { class: 'eq-card ' + cls }, ...lines.map((l) => h('div', { class: 'eq' }, l)));

  const countBtn = (total) => h('button', { class: 'pill-btn', onclick: () => {
    sound.play('tap');
    hop.count(total, 0.16);
    const out = h('span', { class: 'count-out' }, '1');
    btn.replaceChildren(h('span', { html: icon('count') }), out);
    let i = 1;
    const iv = setInterval(() => { i++; out.textContent = String(Math.min(i, total)); sound.play('tick'); if (i >= total) { clearInterval(iv); sound.play('chime'); setTimeout(() => btn.replaceChildren(h('span', { html: icon('count') }), 'Count with me'), 1200); } }, 160);
  } }, h('span', { html: icon('count') }), 'Count with me');
  let btn;

  const designTab = (d, key) => (body) => {
    hop.setArray(d.rows, d.cols);
    const p = multiply(d.rows, d.cols);
    const lines = [`${d.rows} rows.`, `${d.cols} tiles in each row.`];
    const txt = h('div', { class: 'big-text' }, ...lines.map((l) => h('p', {}, l)));
    btn = countBtn(p);
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, `24 Tiles · Design ${key === 'd1' ? 1 : 2}`), read(() => `${lines.join(' ')} ${d.rows} times ${d.cols} is ${p}.`, txt)),
      txt,
      miniGrid(h, d.rows, d.cols),
      eqCard([`${d.rows} × ${d.cols} = ${p}`]),
      btn,
      ar(key),
    );
  };

  const turnTab = (body) => {
    const show = (d) => {
      hop.setArray(d.rows, d.cols);
      setTimeout(() => { if (ctx.app.tab === 'turn') { hop.setArray(d.rows, d.cols, { rotate: true, numbers: false }); sound.play('pop'); } }, 900);
    };
    const c1 = commutative(DESIGNS[0]), c2 = commutative(DESIGNS[1]);
    const txt = h('div', { class: 'big-text' }, h('p', {}, 'Turn the array.'), h('p', {}, 'The total stays the same.'));
    const b1 = h('button', { class: 'choice-btn on', onclick: () => { sound.play('tap'); show(DESIGNS[0]); b1.classList.add('on'); b2.classList.remove('on'); } }, h('span', { html: icon('turns') }), 'Turn 4 × 6');
    const b2 = h('button', { class: 'choice-btn', onclick: () => { sound.play('tap'); show(DESIGNS[1]); b2.classList.add('on'); b1.classList.remove('on'); } }, h('span', { html: icon('turns') }), 'Turn 3 × 8');
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Swap Rows and Columns'), read('Turn the array. The total stays the same. 4 times 6 equals 6 times 4. They both make 24.', txt)),
      h('span', { class: 'tag' }, 'Commutative'),
      txt,
      h('div', { class: 'btn-row' }, b1, b2),
      eqCard([c1.text, c2.text]),
      ar('turn'),
    );
    show(DESIGNS[0]);
  };

  const splitTab = (body) => {
    const d = distributive(DESIGNS[0], 4);
    hop.setArray(4, 6, { split: 4 });
    const txt = h('div', { class: 'big-text' }, h('p', {}, 'Split the array into two parts.'), h('p', {}, 'Multiply each part. Then add.'));
    const steps = [
      h('div', { class: 'eq step' }, h('b', { class: 'a' }, `${d.rows} × ${d.leftCols} = ${d.left}`)),
      h('div', { class: 'eq step' }, h('b', { class: 'b' }, `${d.rows} × ${d.rightCols} = ${d.right}`)),
      h('div', { class: 'eq step' }, `${d.left} + ${d.right} = ${d.total}`),
      h('div', { class: 'eq step final' }, d.text),
    ];
    steps.forEach((s, i) => (s.style.animationDelay = `${0.3 + i * 0.7}s`));
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Split and Add'), read('Split the array into two parts. 4 times 4 is 16. 4 times 2 is 8. 16 plus 8 is 24.', txt)),
      h('span', { class: 'tag' }, 'Distributive'),
      txt,
      miniGrid(h, 4, 6, { split: 4 }),
      h('div', { class: 'eq-card' }, ...steps),
      ar('split'),
    );
  };

  const buildTab = (body) => {
    const goal = factorPairs(TOTAL_TILES, 8);
    const found = new Set(store.get('mathFound', []));
    let rows = 2, cols = 5;
    const eq = h('div', { class: 'eq big' });
    const msg = h('p', { class: 'hint-line' });
    const stars = h('div', { class: 'found-row' });
    const drawStars = () => stars.replaceChildren(...goal.map(([r, c]) => h('span', { class: 'found' + (found.has(`${r}x${c}`) ? ' on' : '') }, h('span', { html: icon('star') }), found.has(`${r}x${c}`) ? `${r} × ${c}` : '? × ?')));
    const upd = (silent) => {
      const p = multiply(rows, cols);
      hop.setArray(rows, cols);
      eq.textContent = `${rows} × ${cols} = ${p}`;
      rv.textContent = rows; cv.textContent = cols;
      if (p === TOTAL_TILES) {
        const k = `${rows}x${cols}`;
        const isNew = !found.has(k);
        found.add(k); store.set('mathFound', [...found]);
        eq.classList.add('ok');
        msg.textContent = isNew ? `Yes! ${rows} × ${cols} = 24. New array!` : `Yes! ${rows} × ${cols} = 24.`;
        if (!silent) { sound.play('win'); confetti(isNew ? 120 : 50); }
        if (found.size === goal.length && isNew) toast('You found all 4 arrays!', icon('star'));
      } else {
        eq.classList.remove('ok');
        msg.textContent = p < TOTAL_TILES ? `${p} tiles. Add more!` : `${p} tiles. Too many!`;
        if (!silent) sound.play('tap');
      }
      drawStars();
    };
    const stepper = (label, ic, get, set) => {
      const v = h('span', { class: 'step-val' });
      const el = h('div', { class: 'stepper' },
        h('span', { class: 'step-label' }, h('span', { html: icon(ic) }), label),
        h('button', { class: 'step-btn', 'aria-label': `Less ${label}`, onclick: () => { if (get() > 1) { set(get() - 1); upd(); } } }, '−'),
        v,
        h('button', { class: 'step-btn', 'aria-label': `More ${label}`, onclick: () => { if (get() < 8) { set(get() + 1); upd(); } } }, '+'),
      );
      return [el, v];
    };
    const [rEl, rv] = stepper('Rows', 'row', () => rows, (x) => (rows = x));
    const [cEl, cv] = stepper('In each row', 'tile', () => cols, (x) => (cols = x));
    const txt = h('div', { class: 'big-text' }, h('p', {}, 'Build an array of 24 tiles.'), h('p', {}, 'Find all 4 arrays!'));
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Build the Array'), read('Build an array of 24 tiles. Find all 4 arrays!', txt)),
      txt, rEl, cEl, eq, msg, stars, ar('build'),
    );
    upd(true);
  };

  const togetherTab = (body) => {
    hop.setGame();
    const saved = store.get('mathIdea', { pick: -1, own: '', share: '' });
    const opts = h('div', { class: 'idea-list' });
    const draw = () => opts.replaceChildren(...TOGETHER_IDEAS.map((idea, i) => h('button', { class: 'idea' + (saved.pick === i ? ' on' : ''), 'aria-pressed': String(saved.pick === i), onclick: () => { saved.pick = saved.pick === i ? -1 : i; store.set('mathIdea', saved); sound.play('card'); draw(); } },
      h('span', { class: 'idea-ico', html: icon(idea.icon) }), h('span', {}, idea.text), h('span', { class: 'tick', html: icon('check') }))));
    draw();
    const own = h('textarea', { class: 'field', rows: 2, placeholder: 'My own idea…', 'aria-label': 'My own idea' });
    own.value = saved.own || '';
    own.addEventListener('input', () => { saved.own = own.value; store.set('mathIdea', saved); });
    const share = h('textarea', { class: 'field', rows: 2, placeholder: 'I counted ___ rows of ___ tiles.', 'aria-label': 'How I counted' });
    share.value = saved.share || '';
    share.addEventListener('input', () => { saved.share = share.value; store.set('mathIdea', saved); });
    const txt = h('div', { class: 'big-text' }, h('p', {}, 'How can friends play together?'), h('p', {}, 'Pick an idea or write yours.'));
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'My Idea for Playing Together'), read('How can friends play together? Pick an idea or write yours.', txt)),
      txt, opts,
      h('label', { class: 'lbl' }, h('span', { html: icon('pencil') }), 'My own idea'), own,
      h('label', { class: 'lbl' }, h('span', { html: icon('count') }), 'Tell the class: how did you count?'), share,
      ar('together'),
    );
  };

  return {
    tabs: [
      { id: 'd1', label: '4 × 6', icon: 'array', render: designTab(DESIGNS[0], 'd1') },
      { id: 'd2', label: '3 × 8', icon: 'row', render: designTab(DESIGNS[1], 'd2') },
      { id: 'turn', label: 'Turn', icon: 'turns', render: turnTab },
      { id: 'split', label: 'Split', icon: 'array', render: splitTab },
      { id: 'build', label: 'Build', icon: 'tile', render: buildTab },
      { id: 'together', label: 'Together', icon: 'friends', render: togetherTab },
    ],
    close() { hop.setGame(); },
  };
}
