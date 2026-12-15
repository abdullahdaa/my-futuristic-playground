import { STAGE_INFO, BUTTERFLY_NEEDS, PLANT_NEEDS, NEED_CARDS } from '../content.js';
import { KIDS } from '../config.js';

const GROW = [
  'The egg hatches. A caterpillar!',
  'The caterpillar makes a chrysalis!',
  'A butterfly comes out!',
  'The butterfly flies to the garden!',
];

// Team game state lives while the app is open.
const game = { stage: 0, turn: 0, cards: [], phase: 'spin', landed: -1, wins: 0 };

export function scienceStation(ctx) {
  const { h, icon, world, sound, speak, confetti, read, ar } = ctx;
  const garden = world.garden;
  let loopTimer = null;

  const stopLoop = () => { clearInterval(loopTimer); loopTimer = null; };

  const cycleTab = (body) => {
    let cur = 0;
    const cards = STAGE_INFO.map((s, i) => h('button', { class: `stage-card s${i}`, onclick: () => { stopLoop(); setCur(i); speak(`${i + 1}. ${s.name}. ${s.line}`); playBtn.classList.remove('on'); } },
      h('span', { class: 'stage-num' }, String(i + 1)),
      h('span', { class: 'stage-ico', html: icon(s.icon, s.name) }),
      h('span', { class: 'stage-name' }, s.name)));
    const center = h('div', { class: 'cycle-center' });
    const line = h('p', { class: 'stage-line' });
    const arLine = h('p', { class: 'ar', dir: 'rtl', lang: 'ar' });
    const setCur = (i) => {
      cur = i;
      cards.forEach((c, k) => c.classList.toggle('on', k === i));
      center.innerHTML = icon(STAGE_INFO[i].icon, STAGE_INFO[i].name);
      center.classList.remove('pop'); void center.offsetWidth; center.classList.add('pop');
      line.textContent = `${i + 1}. ${STAGE_INFO[i].name}: ${STAGE_INFO[i].line}`;
      arLine.textContent = STAGE_INFO[i].ar;
      garden.setStage(i);
    };
    const startLoop = () => { stopLoop(); loopTimer = setInterval(() => setCur((cur + 1) % 4), 2400); };
    const playBtn = h('button', { class: 'pill-btn on', onclick: () => { if (loopTimer) { stopLoop(); playBtn.classList.remove('on'); } else { startLoop(); playBtn.classList.add('on'); } sound.play('tap'); } }, h('span', { html: icon('turns') }), 'Play the cycle');
    const ring = h('div', { class: 'cycle' },
      cards[0], h('span', { class: 'arr a12' }), cards[1],
      h('span', { class: 'arr a41' }), center, h('span', { class: 'arr a23' }),
      cards[3], h('span', { class: 'arr a34' }), cards[2],
    );
    const txt = h('div', { class: 'big-text' }, h('p', {}, 'A butterfly has 4 stages.'), h('p', {}, 'The cycle starts again and again.'));
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Butterfly Life Cycle'), read('A butterfly has 4 stages. 1 egg. 2 caterpillar. 3 chrysalis. 4 butterfly. Then it starts again.', txt)),
      txt, ring, h('p', { class: 'back-note' }, h('span', { class: 'gold-arrow' }), '4 goes back to 1!'), line, arLine, playBtn, ar('science'),
    );
    setCur(0); startLoop();
  };

  const needsTab = (body) => {
    stopLoop(); garden.setStage(3);
    const tile = (n) => h('button', { class: 'need', onclick: () => { sound.play('tap'); speak(n.word); } }, h('span', { class: 'need-ico', html: icon(n.icon, n.word) }), h('span', {}, n.word));
    const t1 = h('h3', { class: 'need-title' }, h('span', { html: icon('butterfly') }), 'Butterflies need:');
    const t2 = h('h3', { class: 'need-title' }, h('span', { html: icon('flower') }), 'Flowering plants need:');
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Living Things Need'), read('Butterflies need nectar, water, air, sunlight and a safe place. Flowering plants need sunlight, water, air and soil.')),
      t1, h('div', { class: 'need-grid' }, ...BUTTERFLY_NEEDS.map(tile)),
      t2, h('div', { class: 'need-grid' }, ...PLANT_NEEDS.map(tile)),
      h('div', { class: 'note-card' }, h('span', { html: icon('leaf') }), h('span', {}, 'Our garden has flowers, water and sun.')),
      ar('needs'),
    );
  };

  const gameTab = (body) => {
    stopLoop();
    garden.setStage(game.stage);
    const wrap = h('div', { class: 'team-game' });
    body.append(
      h('div', { class: 'row-head' }, h('h3', {}, 'Life Cycle Team Game'), read('Sara, Omar and Adam play together. Spin the wheel. Say the stage. Collect cards together. Nobody loses.')),
      h('div', { class: 'big-text' }, h('p', {}, 'Spin. Say the stage. Collect cards.'), h('p', {}, 'Nobody loses. The team wins together!')),
      wrap, ar('game'),
    );
    const kidMode = () => KIDS.forEach((k, i) => { const m = world.kids[k.id]; if (!m.userData.wheelchair) m.userData.mode = i === game.turn ? 'wave' : 'idle'; });
    const render = () => {
      kidMode();
      const kid = KIDS[game.turn];
      const track = h('div', { class: 'stage-track' }, ...STAGE_INFO.map((s, i) => [
        h('span', { class: 'track-step' + (i === game.stage ? ' on' : '') + (i < game.stage ? ' done' : '') }, h('span', { html: icon(s.icon) }), h('small', {}, `${i + 1} ${s.name}`)),
        i < 3 ? h('span', { class: 'track-arrow' }, '›') : null,
      ]).flat());
      const turn = h('div', { class: 'turns' }, ...KIDS.map((k, i) => h('span', { class: 'kid-chip' + (i === game.turn ? ' on' : ''), style: { '--k': k.shirt } }, h('span', { class: 'kid-face', html: icon('kid') }), k.name)));
      const basket = h('div', { class: 'basket', 'aria-label': 'Team cards' }, h('span', { class: 'basket-label' }, 'Team cards'),
        ...NEED_CARDS.map((c) => h('span', { class: 'slot' + (game.cards.includes(c.id) ? ' full' : '') }, game.cards.includes(c.id) ? h('span', { html: icon(c.icon, c.word) }) : '')));
      const act = h('div', { class: 'game-act' });
      if (game.phase === 'spin') {
        act.append(
          h('p', { class: 'turn-text' }, `${kid.name}'s turn!`),
          h('button', { class: 'big-action', onclick: async (e) => {
            e.currentTarget.disabled = true;
            sound.play('tap');
            game.landed = Math.floor(Math.random() * 4);
            const ticks = setInterval(() => sound.play('tick'), 130);
            world.flyTo('science');
            await garden.spin(game.landed);
            clearInterval(ticks); sound.play('chime');
            game.phase = 'say'; render();
          } }, h('span', { html: icon('spin') }), 'Spin the wheel'),
        );
      } else if (game.phase === 'say') {
        const s = STAGE_INFO[game.landed];
        act.append(
          h('p', { class: 'turn-text' }, 'The wheel says:'),
          h('div', { class: 'landed' }, h('span', { html: icon(s.icon, s.name) }), h('b', {}, s.name)),
          h('p', {}, `${kid.name}, say it: “${s.name}!”`),
          h('div', { class: 'btn-row' },
            h('button', { class: 'pill-btn', onclick: () => speak(s.name) }, h('span', { html: icon('speaker') }), 'Hear it'),
            h('button', { class: 'big-action green', onclick: () => { sound.play('card'); game.phase = 'card'; render(); } }, h('span', { html: icon('check') }), 'I said it!')),
        );
      } else if (game.phase === 'card') {
        act.append(
          h('p', { class: 'turn-text' }, 'Pick a card for the team.'),
          h('div', { class: 'card-row' }, ...NEED_CARDS.map((c) => {
            const has = game.cards.includes(c.id);
            return h('button', { class: 'need-card' + (has ? ' has' : ''), disabled: has, onclick: () => {
              game.cards.push(c.id); sound.play('card'); speak(c.word);
              if (game.cards.length >= 4) game.phase = 'grow';
              else { game.turn = (game.turn + 1) % 3; game.phase = 'spin'; }
              render();
            } }, h('span', { html: icon(c.icon, c.word) }), c.word);
          })),
        );
      } else if (game.phase === 'grow') {
        const last = game.stage === 3;
        act.append(
          h('p', { class: 'turn-text' }, 'Great teamwork! 4 cards!'),
          h('p', { class: 'grow-text' }, GROW[game.stage]),
          h('button', { class: 'big-action green', onclick: () => {
            game.cards = []; game.turn = (game.turn + 1) % 3;
            if (last) {
              game.phase = 'win'; game.wins++;
              garden.setStage(3);
              garden.celebrateAt(world.garden.stageGroups[3].g.position.clone().setY(0.6), 8);
              world.flyTo('garden');
              Object.values(world.kids).forEach((k) => { if (!k.userData.wheelchair) k.userData.mode = 'cheer'; });
              sound.play('win'); confetti(220);
              speak('The team wins! The cycle starts again.');
            } else {
              game.stage++; game.phase = 'spin';
              garden.setStage(game.stage);
              sound.play('chime');
              speak(`${STAGE_INFO[game.stage].name}!`);
            }
            render();
          } }, h('span', { html: icon(last ? 'butterfly' : 'star') }), last ? 'Fly to the garden!' : `Grow to ${STAGE_INFO[game.stage + 1].name}`),
        );
      } else if (game.phase === 'win') {
        act.append(
          h('div', { class: 'win-box' }, h('span', { html: icon('butterfly') }), h('div', {}, h('b', {}, 'The team wins!'), h('p', {}, 'The cycle starts again.'))),
          h('button', { class: 'big-action', onclick: () => {
            game.stage = 0; game.phase = 'spin'; game.cards = [];
            garden.setStage(0); sound.play('start');
            Object.values(world.kids).forEach((k) => { if (!k.userData.wheelchair) k.userData.mode = 'idle'; });
            render();
          } }, h('span', { html: icon('egg') }), 'Play again: new egg'),
        );
      }
      wrap.replaceChildren(track, turn, act, basket);
    };
    render();
  };

  return {
    tabs: [
      { id: 'cycle', label: 'Life Cycle', icon: 'butterfly', render: cycleTab },
      { id: 'needs', label: 'Needs', icon: 'sun', render: needsTab },
      { id: 'game', label: 'Team Game', icon: 'spin', render: gameTab },
    ],
    leaveTab() { stopLoop(); },
    close() {
      stopLoop(); garden.setStage(-1);
      Object.values(world.kids).forEach((k) => { if (!k.userData.wheelchair) k.userData.mode = 'idle'; });
    },
  };
}
