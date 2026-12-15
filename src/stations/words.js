import { VOCAB, AR } from '../content.js';
import { modal } from './choices.js';

export function openWords(ctx) {
  const { h, icon, speak, sound } = ctx;
  const m = modal(h, icon, { title: 'My Words', iconName: 'words', wide: true });
  const grid = h('div', { class: 'vocab-grid' }, ...VOCAB.map((v) => h('button', { class: 'vocab', onclick: (e) => { sound.unlock(); speak(`${v.w}. ${v.s}`, e.currentTarget.querySelector('.v-s')); } },
    h('span', { class: 'v-ico', html: icon(v.icon, v.w) }),
    h('b', { class: 'v-w' }, v.w),
    h('span', { class: 'v-s' }, v.s),
    h('span', { class: 'v-ar ar', dir: 'rtl', lang: 'ar' }, v.ar),
    h('span', { class: 'v-say', html: icon('speaker') }))));
  m.body.append(h('p', { class: 'hint-line' }, 'Tap a card. Listen and say it.'), grid, h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, AR.words));
}
