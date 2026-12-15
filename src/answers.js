// Ready answers (the parent asked for every question to be answered).
// They are saved on first start. Rakan can still change any of them.
import { store } from './ui/util.js';

const SEED_KEY = 'seededAnswers.v2';

export const READY = {
  choices: {
    name: 'Rakan', park: 'Happy Park', theme: 'sky', butterfly: 'orange', tiles: 'rainbow',
    why: {
      park: 'it makes all children happy',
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
    plan: { who: 'my friends', what: 'played hopscotch', where: 'Happy Park', when: 'after school', why: 'I wanted to play' },
    s: {
      begin: 'One day after school, I went to Happy Park with my friends because I wanted to play.',
      first: 'First, I hopped on the 24 colored tiles.',
      next: 'Next, I saw an orange butterfly on a pink flower.',
      then: 'Then, I pressed the big green button and found the garden.',
      end: 'I felt happy because it was fun, and I want to go back because I want to play again.',
    },
  },
  mathFound: ['3x8', '4x6', '6x4', '8x3'],
};

const isEmpty = (v) => v == null || v === '' || v === -1 || (Array.isArray(v) && (v.length === 0 || v.every((x) => x === false)));
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Fill every empty answer with the ready one. Words Rakan already wrote stay. */
function fillEmpty(saved, ready) {
  if (isEmpty(saved)) return ready;
  if (!isObj(saved) || !isObj(ready)) return saved;
  const out = { ...saved };
  for (const [k, v] of Object.entries(ready)) out[k] = fillEmpty(saved[k], v);
  return out;
}

/** Runs once per device (also on phones that opened an older version). */
/** One-time fix for phones that saved the old ready answers: the park is "Happy Park" everywhere. Words Rakan wrote himself stay. */
const FIX_KEY = 'parkFix.v1';
function fixParkName() {
  try {
    if (store.get(FIX_KEY, false)) return;
    const c = store.get('choices', null);
    if (c && typeof c === 'object') {
      if (c.park === 'Star Park') c.park = 'Happy Park';
      if (c.why && c.why.park === 'stars are bright and happy') c.why.park = READY.choices.why.park;
      store.set('choices', c);
    }
    const s = store.get('story', null);
    if (s && typeof s === 'object') {
      if (s.plan) {
        if (s.plan.where === 'Star Park') s.plan.where = 'Happy Park';
        if (s.plan.when === 'on Friday') s.plan.when = 'after school';
      }
      if (s.s && s.s.begin === 'One day, I went to Star Park with my friends because I wanted to play.') s.s.begin = READY.story.s.begin;
      store.set('story', s);
    }
    store.set(FIX_KEY, true);
  } catch { /* keep going */ }
}

export function seedAnswers() {
  fixParkName();
  if (store.get(SEED_KEY, false)) return;
  for (const [k, v] of Object.entries(READY)) store.set(k, fillEmpty(store.get(k, null), v));
  store.set(SEED_KEY, true);
}

/** Arabic meaning of the ready "I say" sentences (shown small, he says the English). */
export const SAY_AR = {
  park: 'اخترت اسم «Happy Park» (الحديقة السعيدة) لأنها تُفرح كل الأطفال.',
  tiles: 'اخترت بلاطات بألوان قوس قزح لأن الألوان الكثيرة تساعدنا على العدّ.',
  butterfly: 'اخترت فراشة برتقالية لأن البرتقالي لون لامع ومُفرح.',
  buttons: 'اخترت أزرارًا كبيرة لأنها سهلة لكل الأطفال.',
  favorite: 'الجزء المفضّل عندي هو الحديقة، لأن الفراشات تطير نحوي.',
  theme: 'اخترت لون السماء لأن الأزرق هو لون السماء.',
};

/** The full sentence Rakan says on a Present stop. */
export function answerSentence(starter, reason) {
  const r = (reason || '').trim().replace(/[.!?]+$/, '');
  return r ? `${starter} ${r}.` : '';
}
