import { PLAN_CARDS, STORY_STEPS, PAST_WORDS, MIDDLE_WORDS, END_WORDS } from '../content.js';
import { checkStory } from '../logic/story.js';

export function englishStation(ctx) {
  const { h, icon, sound, store, speak, read, ar, toast, choices, confetti } = ctx;
  const story = store.get('story', { plan: {}, s: {}, date: '' });
  story.plan ||= {}; story.s ||= {};
  const save = () => store.set('story', story);
  /** Speaker buttons read the frame, then his answer (if he wrote one). */
  const withAnswer = (frame, ...answers) => [frame, ...answers.map((a) => (a || '').trim())].filter(Boolean).join(' ');
  const fullText = () => STORY_STEPS.map((st) => (story.s[st.id] || '').trim()).filter(Boolean).join(' ');

  const meter = h('div', { class: 'meter', 'aria-label': 'Sentences written' });
  const drawMeter = () => {
    const n = STORY_STEPS.filter((st) => (story.s[st.id] || '').trim()).length;
    meter.replaceChildren(...STORY_STEPS.map((st, i) => h('span', { class: 'dot' + (i < n ? ' on' : '') })), h('small', {}, `${n} of 5`));
  };
  drawMeter();

  /** Insert a word into the textarea: fill the next ___ or add at the cursor. */
  const insert = (ta, word) => {
    const v = ta.value;
    const i = v.indexOf('___');
    if (i >= 0) ta.value = v.slice(0, i) + word + v.slice(i + 3);
    else {
      const pos = ta.selectionStart ?? v.length;
      const pre = v.slice(0, pos), post = v.slice(pos);
      const sp = pre && !/\s$/.test(pre) ? ' ' : '';
      ta.value = pre + sp + word + (post && !/^\s/.test(post) ? ' ' : '') + post;
    }
    ta.dispatchEvent(new Event('input'));
    sound.play('pop');
  };

  const chipRow = (words, ta, cls = '') => h('div', { class: 'word-bank ' + cls }, ...words.map((w) => h('button', { class: 'word', onclick: () => insert(ta, w) }, w)));

  const liveHint = (ta) => {
    const el = h('div', { class: 'live-hints' });
    const upd = () => {
      const t = ta.value.trim();
      if (!t) { el.replaceChildren(); return; }
      const hints = [];
      if (/_{2,}/.test(t)) hints.push(['pencil', 'Fill all the blanks.']);
      if (/^[a-z]/.test(t)) hints.push(['big', 'Start with a big letter.']);
      if (!/[.!?]$/.test(t)) hints.push(['star', 'End with . or ! or ?']);
      if (!hints.length) hints.push(['check', 'Looks great!']);
      el.replaceChildren(...hints.map(([ic, tx]) => h('span', { class: 'hint' + (ic === 'check' ? ' ok' : '') }, h('span', { html: icon(ic) }), tx)));
    };
    ta.addEventListener('input', upd); upd();
    return el;
  };

  const sentenceBox = (step, banks) => {
    const ta = h('textarea', { class: 'field story-field', rows: 3, placeholder: step.frames[0], 'aria-label': step.label, spellcheck: 'true', autocapitalize: 'sentences' });
    ta.value = story.s[step.id] || '';
    ta.addEventListener('input', () => { story.s[step.id] = ta.value; save(); drawMeter(); });
    const frameBtn = h('button', { class: 'pill-btn', onclick: () => { if (!ta.value.trim()) { ta.value = step.frames[0]; ta.dispatchEvent(new Event('input')); sound.play('tap'); ta.focus(); } else { toast('Your words are safe. Tap Clear first, then Help me start.', icon('pencil')); } } }, h('span', { html: icon('pencil') }), 'Help me start');
    const clearBtn = h('button', { class: 'pill-btn ghost', onclick: () => { ta.value = ''; ta.dispatchEvent(new Event('input')); sound.play('tap'); } }, 'Clear');
    return h('div', { class: 'sentence-box' },
      h('div', { class: 'sb-head' }, h('b', {}, step.label), h('span', { class: 'sb-hint' }, step.hint)),
      h('div', { class: 'frame' }, step.frames[0], read(() => withAnswer(step.frames[0].replace(/___/g, 'blank'), story.s[step.id]))),
      ta, liveHint(ta),
      h('div', { class: 'btn-row' }, frameBtn, clearBtn),
      ...banks.map(([label, words, cls]) => [h('p', { class: 'bank-label' }, label), chipRow(words, ta, cls)]).flat(),
    );
  };

  const planTab = (body) => {
    const cards = PLAN_CARDS.map((pc) => {
      const opts = pc.id === 'where' && choices.park ? [choices.park, ...pc.options] : pc.options;
      const row = h('div', { class: 'plan-opts' });
      const draw = () => row.replaceChildren(...opts.map((o) => h('button', { class: 'word' + (story.plan[pc.id] === o ? ' on' : ''), onclick: () => { story.plan[pc.id] = story.plan[pc.id] === o ? '' : o; save(); sound.play('pop'); draw(); } }, o)));
      draw();
      return h('div', { class: 'plan-card' }, h('div', { class: 'plan-q' }, h('span', { html: icon(pc.icon) }), h('b', {}, pc.q), h('span', {}, pc.ask)), row);
    });
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Plan My Story'), meter, read('Plan your story. Who? What? Where? When? Why? Tap your answers.')),
      h('div', { class: 'big-text' }, h('p', {}, 'Tap your answers.'), h('p', {}, 'You write the story.')),
      ...cards, ar('plan'),
    );
  };

  const planWords = () => Object.values(story.plan).filter(Boolean);

  const beginTab = (body) => {
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Beginning'), meter, read(() => withAnswer('One day, I went to blank with blank because blank.', story.s.begin))),
      sentenceBox(STORY_STEPS[0], [
        ['My plan words', planWords().length ? planWords() : ['the futuristic playground', 'my friends', 'I wanted to play'], 'plan'],
        ['Where', [choices.park || 'the futuristic playground', 'the new playground']],
        ['Who', ['my friends', 'my family', 'my class', 'Sara, Omar and Adam']],
        ['Why', ['I wanted to play', 'I wanted to learn', 'it was sunny', 'I love butterflies']],
      ]),
      ar('begin'),
    );
  };

  const middleTab = (body) => {
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Middle: First, Next, Then'), meter, read(() => withAnswer('First. Next. Then. Tell three things in order.', story.s.first, story.s.next, story.s.then))),
      h('div', { class: 'past-bank' }, h('span', { class: 'bank-title' }, 'Past words:'), ...PAST_WORDS.map((w) => h('span', { class: 'past' }, w))),
      ...STORY_STEPS.slice(1, 4).map((st) => sentenceBox(st, [['Past words', PAST_WORDS, 'past'], ['Ideas', MIDDLE_WORDS]])),
      ar('middle'),
    );
  };

  const endTab = (body) => {
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'End'), meter, read(() => withAnswer('I felt happy because blank, and I want to go back because blank.', story.s.end))),
      sentenceBox(STORY_STEPS[4], [['Ideas', END_WORDS]]),
      ar('end'),
    );
  };

  const checkTab = (body) => {
    const text = fullText();
    const res = checkStory(text);
    const nameIn = h('input', { class: 'field slim', type: 'text', placeholder: 'Name', 'aria-label': 'Name' });
    nameIn.value = story.name || choices.name || '';
    nameIn.addEventListener('input', () => { story.name = nameIn.value; save(); });
    const dateIn = h('input', { class: 'field slim', type: 'text', placeholder: 'Date', 'aria-label': 'Date' });
    dateIn.value = story.date || '';
    dateIn.addEventListener('input', () => { story.date = dateIn.value; save(); });
    const para = h('p', { class: 'paragraph' }, text || 'Your story shows here. Write your sentences first.');
    if (!text) para.classList.add('empty');
    const labels = { five: '5 sentences', cap: 'Big letter at the start', end: 'Put . or ! at the end', past: 'A past word', gaps: 'Fill all the blanks' };
    const checks = h('div', { class: 'checks' }, ...res.checks.map((c) => h('div', { class: 'check' + (c.ok ? ' ok' : '') },
      h('span', { class: 'ck-ico', html: icon(c.ok ? 'check' : 'star') }),
      h('div', {}, h('b', {}, labels[c.id]), h('small', {}, c.hint)))));
    const saveBtn = h('button', { class: 'big-action', onclick: () => {
      story.saved = new Date().toISOString(); const ok = store.set('story', story);
      sound.play(ok ? 'chime' : 'soft');
      toast(ok ? 'Saved on this device!' : 'Could not save here.', icon('save'));
      if (ok && res.allOk) confetti(120);
    } }, h('span', { html: icon('save') }), 'Save my story');
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Check My Story'), meter, read(() => fullText() || 'Write your sentences first.', para)),
      h('div', { class: 'story-sheet' },
        h('div', { class: 'ss-title' }, 'My Day at the Futuristic Playground'),
        h('div', { class: 'ss-meta' }, nameIn, dateIn),
        para),
      res.allOk ? h('div', { class: 'win-box' }, h('span', { html: icon('star') }), h('div', {}, h('b', {}, 'Super writing!'), h('p', {}, 'Read it to a friend.'))) : '',
      checks,
      saveBtn,
      ar('check'),
    );
  };

  return {
    tabs: [
      { id: 'plan', label: 'Plan', icon: 'question', render: planTab },
      { id: 'begin', label: 'Beginning', icon: 'book', render: beginTab },
      { id: 'middle', label: 'Middle', icon: 'turns', render: middleTab },
      { id: 'end', label: 'End', icon: 'heart', render: endTab },
      { id: 'check', label: 'Check', icon: 'check', render: checkTab },
    ],
    close() {},
  };
  void speak;
}
