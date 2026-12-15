import { NAMED, tileColorName } from '../config.js';
import { sound, speak, confetti, h } from '../ui/util.js';
import { icon } from '../ui/icons.js';

const LAST = 24;

/** The play panel game. Works from the 3D buttons and from the Tech sheet. */
export class PanelGame {
  constructor(app) {
    this.app = app;
    this.state = 'idle'; // idle | ready | busy | won
    this.current = 0;
    this.msg = { icon: 'start', text: 'Press START to play.' };
    this.listeners = [];
  }

  get world() { return this.app.world; }
  onChange(fn) { this.listeners.push(fn); return () => (this.listeners = this.listeners.filter((f) => f !== fn)); }
  _emit() { this.listeners.forEach((f) => f(this)); this.refreshClueBar(); }

  colorOf(n) { return tileColorName(this.app.choices.tiles, n); }

  button(id) {
    this.world.panel.press(id);
    if (id === 'start') this.start();
    else if (id === 'clue') this.clue();
    else if (id === 'reset') this.reset();
  }

  refreshScreen() {
    const p = this.world.panel;
    if (this.state === 'idle') p.setScreen('PRESS', 'START', '#5ff0ff');
    else if (this.state === 'won') p.setScreen('YOU WIN!', 'GARDEN', '#ffe066');
  }

  _say(text, ic, { speakIt = false, snd } = {}) {
    this.msg = { icon: ic, text };
    if (snd) sound.play(snd);
    if (speakIt) speak(text);
    this._emit();
  }

  async start() {
    if (this.state === 'busy') return;
    if (this.app.open && this.app.open !== 'tech') this.app.closeStation(true);
    if (this.world.hop.mode !== 'game') this.world.hop.setGame();
    this.world.panel.press('start');
    sound.play('start');
    this.state = 'busy';
    this.world.resetPlayer();
    this.world.noAuto = true;
    await this.world.hopPlayerTo(this.world.hop.tileWorld(1), 0.6, 0.8);
    sound.play('hop');
    this.current = 1;
    this.state = 'ready';
    this.world.player.userData.mode = 'idle';
    this.world.hop.setHighlight(2);
    this.world.panel.setScreen('TILE 1', 'PRESS CLUE', '#5ff0ff');
    this.world.panel.setAttention('clue');
    this._say('You are on tile 1. Press CLUE!', 'clue');
  }

  clue() {
    this.world.panel.press('clue');
    if (this.state === 'idle') { this._say('Press START first!', 'start', { snd: 'soft', speakIt: true }); this.world.panel.setAttention('start'); return; }
    if (this.state === 'won') { this._say('You are in the garden! Press RESET.', 'reset', { snd: 'clue', speakIt: true }); return; }
    if (this.state === 'busy') return;
    const n = this.current + 1;
    const col = this.colorOf(n);
    this.world.hop.setHighlight(n);
    this.world.panel.setScreen(`HOP TO ${n}`, col.toUpperCase(), NAMED[col] === '#f4f7fb' ? '#ffffff' : NAMED[col]);
    this.world.panel.setAttention(null);
    this._say(`Hop to number ${n}. ${col} tile!`, 'clue', { snd: 'clue', speakIt: true });
    this.msg.tile = { n, col };
    this._emit();
  }

  async tapTile(n) {
    if (this.state === 'idle') { this._say('Press START first!', 'start', { snd: 'soft' }); this.world.panel.setAttention('start'); return; }
    if (this.state !== 'ready') return;
    if (n === this.current) { sound.play('pop'); return; }
    if (n !== this.current + 1) { this._say(`Oops! Find number ${this.current + 1}.`, 'question', { snd: 'soft' }); return; }
    await this.hop();
  }

  /** Hop to the next tile (also used by the big HOP button). */
  async hop() {
    if (this.state === 'idle') { this._say('Press START first!', 'start', { snd: 'soft' }); return; }
    if (this.state !== 'ready') return;
    const n = this.current + 1;
    this.state = 'busy';
    this.world.hop.setHighlight(0);
    await this.world.hopPlayerTo(this.world.hop.tileWorld(n), 0.5, 0.8);
    sound.play('hop');
    this.current = n;
    this.world.player.userData.mode = 'idle';
    if (n >= LAST) { await this._toGarden(); return; }
    this.state = 'ready';
    this.world.hop.setHighlight(n + 1);
    this.world.panel.setScreen(`TILE ${n}`, 'GREAT!', '#7dffb0');
    this._say(`Great! You are on ${n}.`, 'star');
  }

  async _toGarden() {
    if (!this.app.open) this.world.flyTo('garden', 2.2);
    this.world.panel.setScreen('TILE 24', 'TO GARDEN', '#ffe066');
    this._say('Follow the arrows to the garden!', 'butterfly', { snd: 'clue', speakIt: true });
    for (const p of this.world.gardenWalkPoints()) {
      await this.world.hopPlayerTo(p, 0.6, 0.45);
      sound.play('pop');
    }
    this.state = 'won';
    if (this.app.open === 'tech') this.world.flyTo('garden', 1.8);
    this.world.player.userData.mode = 'cheer';
    Object.values(this.world.kids).forEach((k) => { if (!k.userData.wheelchair) k.userData.mode = 'cheer'; });
    this.world.garden.celebrateAt(this.world.player.position, 8);
    this.world.panel.setScreen('YOU WIN!', 'GARDEN', '#ffe066');
    this.world.panel.setAttention('reset');
    sound.play('win');
    confetti(200);
    this._say('You made it! The butterflies say hello!', 'butterfly', { speakIt: true });
    setTimeout(() => Object.values(this.world.kids).forEach((k) => { if (!k.userData.wheelchair) k.userData.mode = 'idle'; }), 6000);
  }

  reset() {
    this.world.panel.press('reset');
    sound.play('reset');
    this.state = 'idle';
    this.current = 0;
    this.world.hop.setHighlight(0);
    this.world.resetPlayer();
    this.world.noAuto = false;
    this.world.panel.setAttention('start');
    this.world.garden.celebrate = 0;
    this.refreshScreen();
    this._say('Back to the start. Press START!', 'start');
  }

  refreshClueBar() {
    const bar = this.app.clueBar;
    if (!bar) return;
    const show = this.state !== 'idle' && this.app.open !== 'tech' && !this.app.present.active;
    bar.hidden = !show;
    if (!show) return;
    const m = this.msg;
    const sw = m.tile ? h('span', { class: 'swatch', style: { background: NAMED[m.tile.col] } }, String(m.tile.n)) : null;
    bar.replaceChildren(
      h('span', { class: 'cb-ico', html: icon(m.icon || 'clue') }),
      sw,
      h('span', { class: 'cb-text' }, m.text),
      h('button', { class: 'mini-btn green', onclick: () => this.hop(), 'aria-label': 'Hop' }, 'Hop'),
      h('button', { class: 'mini-btn yellow', onclick: () => this.clue(), 'aria-label': 'Clue' }, 'Clue'),
      h('button', { class: 'mini-btn red', onclick: () => this.reset(), 'aria-label': 'Reset' }, 'Reset'),
    );
    if (m.tile && m.text.indexOf(String(m.tile.n)) < 0) m.tile = null;
  }
}
