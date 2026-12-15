// Ready answers (the parent asked for every question to be answered).
// They are saved on first start. Rakan can still change any of them.
import { store } from './ui/util.js';

const SEED_KEY = 'seededAnswers.v1';

export const READY = {
  choices: {
    name: 'Rakan', park: 'Star Park', theme: 'sky', butterfly: 'orange', tiles: 'rainbow',
    why: {
      park: 'stars are bright and happy',
      theme: 'blue is the color of the sky',
      butterfly: 'orange is bright and happy',
      tiles: 'many colors help us count',
    },
  },
  presentWhy: {
    buttons: 'big buttons are easy for all children',
    favorite: 'the garden, because the butterflies fly to me',
  },
  mathIdea: {
    pick: 0,
    own: 'We take turns. My friend counts with me.',
    share: 'I counted 4 rows of 6 tiles. 4 × 6 = 24.',
  },
  techTest: { who: 'My family', change: 'I made the buttons bigger.', ideas: ['big', 'sound'] },
  techCheck: [true, true, true, true, true],
  story: {
    name: 'Rakan',
    date: '',
    plan: { who: 'my friends', what: 'played hopscotch', where: 'Star Park', when: 'on Friday', why: 'I wanted to play' },
    s: {
      begin: 'One day, I went to Star Park with my friends because I wanted to play.',
      first: 'First, I hopped on the 24 colored tiles.',
      next: 'Next, I saw an orange butterfly on a pink flower.',
      then: 'Then, I pressed the big green button and found the garden.',
      end: 'I felt happy because it was fun, and I want to go back because I want to play again.',
    },
  },
  mathFound: ['3x8', '4x6', '6x4', '8x3'],
};

/** Save the ready answers once (never overwrites what Rakan already saved). */
export function seedAnswers() {
  if (store.get(SEED_KEY, false)) return;
  for (const [k, v] of Object.entries(READY)) {
    if (store.get(k, null) == null) store.set(k, v);
  }
  store.set(SEED_KEY, true);
}

/** The full sentence Rakan says on a Present stop. */
export function answerSentence(starter, reason) {
  const r = (reason || '').trim().replace(/[.!?]+$/, '');
  return r ? `${starter} ${r}.` : '';
}
