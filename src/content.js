// All on-screen words. Rule: max 8 words per sentence, present or past simple.
// Arabic lines are short hints (shown with the عربي button).

export const STATIONS = {
  math: { title: 'Math', sub: 'Hopscotch Array', icon: 'math', color: '#2b7bd6', view: 'math' },
  science: { title: 'Science', sub: 'Butterfly Adventure', icon: 'science', color: '#2fbf71', view: 'science' },
  tech: { title: 'Technology', sub: 'Easy Play Panel', icon: 'tech', color: '#ff9f1c', view: 'tech' },
  english: { title: 'English', sub: 'My Day at the Playground', icon: 'english', color: '#8a5cf6', view: 'english' },
};

export const AR = {
  math: 'نرتّب 24 بلاطة في صفوف. عدد الصفوف × عدد البلاطات في كل صف = 24.',
  d1: 'التصميم 1: أربعة صفوف، في كل صف ست بلاطات. 4 × 6 = 24',
  d2: 'التصميم 2: ثلاثة صفوف، في كل صف ثماني بلاطات. 3 × 8 = 24',
  turn: 'خاصية الإبدال: نُدير المصفوفة فيبقى الناتج كما هو.',
  split: 'خاصية التوزيع: نقسم المصفوفة جزأين، نضرب كل جزء ثم نجمع.',
  build: 'ابنِ مصفوفة فيها 24 بلاطة. اختر عدد الصفوف وعدد البلاطات في كل صف.',
  together: 'فكرتي للعب مع أصدقائي: كيف نلعب معًا؟',
  science: 'دورة حياة الفراشة: بيضة، يرقة، عذراء (شرنقة)، فراشة، ثم تعود من جديد.',
  needs: 'تحتاج الفراشة إلى الرحيق والماء والهواء وضوء الشمس ومكان آمن. ويحتاج النبات المزهر إلى ضوء الشمس والماء والهواء والتربة.',
  game: 'لعبة جماعية: سارة وعمر وآدم يتناوبون على تدوير العجلة. يجمع الفريق البطاقات معًا. لا أحد يخسر.',
  tech: 'لوحة اللعب: زر ابدأ يبدأ اللعبة، وزر التلميح يرشدك، وزر الإعادة يرجعك إلى البداية.',
  test: 'اطلب من صديق أن يجرب لعبتك، ثم اكتب ما غيّرته.',
  checklist: 'قائمة المدرسة: ضع علامة عند إنجاز كل بند.',
  english: 'اكتب خمس جمل عن يومك في الملعب.',
  plan: 'خطّط لقصتك: من؟ ماذا؟ أين؟ متى؟ لماذا؟',
  begin: 'البداية: جملة تخبرنا أين ذهبت، ومع من، ولماذا.',
  middle: 'الوسط: ثلاث جمل بالترتيب: أولًا، بعد ذلك، ثم.',
  end: 'النهاية: لماذا كنت سعيدًا، ولماذا تريد العودة.',
  check: 'تأكد: خمس جمل، حرف كبير في أول الجملة، نقطة في آخرها، وفعل في الماضي.',
  words: 'كلمات مهمة مع صورها ومعناها بالعربية.',
  choices: 'اختياراتي: أنا أختار وأشرح السبب.',
  present: 'وضع العرض: اقرأ البطاقة بصوت عالٍ، ثم أكمل الجملة.',
};

export const STAGE_INFO = [
  { name: 'Egg', icon: 'egg', line: 'The egg is on a leaf.', ar: 'بيضة: تضع الفراشة البيض على ورقة نبات.' },
  { name: 'Caterpillar', icon: 'caterpillar', line: 'The caterpillar eats leaves. It grows.', ar: 'يرقة: تأكل اليرقة الأوراق وتكبر.' },
  { name: 'Chrysalis', icon: 'chrysalis', line: 'It makes a chrysalis. It changes inside.', ar: 'عذراء (شرنقة): تتحول اليرقة داخلها.' },
  { name: 'Butterfly', icon: 'butterfly', line: 'A butterfly comes out. It lays eggs.', ar: 'فراشة: تخرج الفراشة وتضع البيض من جديد.' },
];

export const BUTTERFLY_NEEDS = [
  { word: 'nectar', icon: 'nectar' }, { word: 'water', icon: 'water' }, { word: 'air', icon: 'air' },
  { word: 'sunlight', icon: 'sun' }, { word: 'a safe place', icon: 'safe' },
];
export const PLANT_NEEDS = [
  { word: 'sunlight', icon: 'sun' }, { word: 'water', icon: 'water' }, { word: 'air', icon: 'air' }, { word: 'soil', icon: 'soil' },
];
export const NEED_CARDS = [
  { id: 'sun', word: 'Sun', icon: 'sun' }, { id: 'water', word: 'Water', icon: 'water' },
  { id: 'flower', word: 'Flower', icon: 'flower' }, { id: 'leaf', word: 'Leaf', icon: 'leaf' },
];

export const TOGETHER_IDEAS = [
  { icon: 'turns', text: 'We take turns. A friend helps count.' },
  { icon: 'friends', text: 'Two friends hop. They say the numbers.' },
  { icon: 'clue', text: 'One friend hops. One friend reads clues.' },
];

export const IMPROVE_IDEAS = [
  { id: 'big', icon: 'big', text: 'Bigger buttons', live: true },
  { id: 'sound', icon: 'speaker', text: 'Add sound', live: true },
  { id: 'bright', icon: 'sun', text: 'Brighter tiles', live: true },
  { id: 'clue', icon: 'clue', text: 'Clearer clue' },
  { id: 'pictures', icon: 'eye', text: 'More pictures' },
  { id: 'numbers', icon: 'tile', text: 'Bigger numbers' },
];

export const TECH_CHECKLIST = [
  'I designed and labelled my play panel.',
  'I used big buttons and clear pictures.',
  'I have buttons to start and reset.',
  'My panel gives clues to the garden.',
  'A friend tested it. I improved it.',
];

export const PLAN_CARDS = [
  { id: 'who', q: 'Who?', icon: 'friends', ask: 'Who went with you?', options: ['my friends', 'my family', 'my class', 'Sara, Omar and Adam'] },
  { id: 'what', q: 'What?', icon: 'hopscotch', ask: 'What did you do?', options: ['played hopscotch', 'saw butterflies', 'pressed the buttons', 'spun the wheel'] },
  { id: 'where', q: 'Where?', icon: 'playground', ask: 'Where did you go?', options: ['the futuristic playground'] },
  { id: 'when', q: 'When?', icon: 'calendar', ask: 'When did you go?', options: ['on Friday', 'on Saturday', 'in the morning', 'after school'] },
  { id: 'why', q: 'Why?', icon: 'question', ask: 'Why did you go?', options: ['I wanted to play', 'I wanted to learn', 'it was sunny', 'I love butterflies'] },
];

export const STORY_STEPS = [
  { id: 'begin', label: 'Beginning', frames: ['One day, I went to ___ with ___ because ___.'], hint: 'Say where, who and why.' },
  { id: 'first', label: 'First', frames: ['First, I ___.'], hint: 'What did you do first?' },
  { id: 'next', label: 'Next', frames: ['Next, I ___.'], hint: 'What did you do next?' },
  { id: 'then', label: 'Then', frames: ['Then, I ___.'], hint: 'What did you do then?' },
  { id: 'end', label: 'End', frames: ['I felt happy because ___, and I want to go back because ___.'], hint: 'Why happy? Why go back?' },
];

export const PAST_WORDS = ['went', 'saw', 'played', 'felt', 'was'];
export const MIDDLE_WORDS = ['hopped on 24 tiles', 'saw butterflies', 'played with my friends', 'spun the wheel', 'pressed the green button', 'counted the rows', 'felt excited', 'was very happy'];
export const END_WORDS = ['it was fun', 'I played with my friends', 'I learned new things', 'I saw butterflies', 'I want to play again', 'it is for all children'];

export const VOCAB = [
  { w: 'playground', icon: 'playground', s: 'We play at the playground.', ar: 'ساحة اللعب' },
  { w: 'hopscotch', icon: 'hopscotch', s: 'I hop on the hopscotch.', ar: 'لعبة الحجلة' },
  { w: 'tile', icon: 'tile', s: 'I stand on a tile.', ar: 'بلاطة' },
  { w: 'row', icon: 'row', s: 'The tiles are in a row.', ar: 'صف' },
  { w: 'array', icon: 'array', s: 'An array has rows of tiles.', ar: 'مصفوفة' },
  { w: 'egg', icon: 'egg', s: 'The egg is on a leaf.', ar: 'بيضة' },
  { w: 'caterpillar', icon: 'caterpillar', s: 'The caterpillar eats leaves.', ar: 'يرقة' },
  { w: 'chrysalis', icon: 'chrysalis', s: 'The chrysalis hangs on a twig.', ar: 'عذراء (شرنقة)' },
  { w: 'butterfly', icon: 'butterfly', s: 'The butterfly flies to a flower.', ar: 'فراشة' },
  { w: 'nectar', icon: 'nectar', s: 'Butterflies drink nectar from flowers.', ar: 'رحيق' },
  { w: 'sunlight', icon: 'sun', s: 'Plants need sunlight.', ar: 'ضوء الشمس' },
  { w: 'water', icon: 'water', s: 'Plants need water.', ar: 'ماء' },
  { w: 'button', icon: 'button', s: 'I press a big button.', ar: 'زر' },
  { w: 'start', icon: 'start', s: 'Press START to play.', ar: 'ابدأ' },
  { w: 'clue', icon: 'clue', s: 'The clue helps me.', ar: 'تلميح' },
  { w: 'reset', icon: 'reset', s: 'Press RESET to play again.', ar: 'إعادة من البداية' },
];

/** Present mode: 6 stops, max 3 short sentences each. */
export function presentStops(ch) {
  const name = ch.name || 'my name';
  return [
    { view: 'home', icon: 'playground', title: 'Welcome',
      lines: [`Hello! My name is ${name}.`, 'This is my futuristic playground.', 'All children can play here.'],
      starter: `I chose the name ${ch.park ? '“' + ch.park + '”' : '___'} because`, whyKey: 'park',
      ar: 'مرحبًا! هذا ملعبي المستقبلي. كل الأطفال يستطيعون اللعب هنا.' },
    { view: 'math', icon: 'math', title: 'Math', act: 'math',
      lines: ['My hopscotch has 24 tiles.', '4 × 6 = 24. 3 × 8 = 24.', 'Friends take turns and count.'],
      starter: `I chose ${labelOf('tiles', ch)} tiles because`, whyKey: 'tiles',
      ar: 'الحجلة فيها 24 بلاطة. 4 × 6 = 24 و 3 × 8 = 24.' },
    { view: 'science', icon: 'science', title: 'Science', act: 'science',
      lines: ['This is the butterfly garden.', 'Egg, caterpillar, chrysalis, butterfly.', 'Butterflies need nectar, water and sun.'],
      starter: `I chose ${/^[aeiou]/.test(labelOf('butterfly', ch)) ? 'an' : 'a'} ${labelOf('butterfly', ch)} butterfly because`, whyKey: 'butterfly',
      ar: 'هذه حديقة الفراشات. بيضة، يرقة، عذراء، فراشة.' },
    { view: 'tech', icon: 'tech', title: 'Technology', act: 'tech',
      lines: ['This is my play panel.', 'It has START, CLUE and RESET.', 'Clues help you hop to the garden.'],
      starter: 'I chose big buttons because', whyKey: 'buttons',
      ar: 'هذه لوحة اللعب: ابدأ، تلميح، إعادة.' },
    { view: 'english', icon: 'english', title: 'English',
      lines: ['I wrote a story about my day.', 'It has five sentences.', 'I used went, saw and played.'],
      starter: 'My favorite part is', whyKey: 'favorite',
      ar: 'كتبت قصة عن يومي. فيها خمس جمل.' },
    { view: 'access', icon: 'access', title: 'For All Children',
      lines: ['Everyone can play here.', 'There is a ramp and a wide path.', 'It helps Saudi Vision 2030.'],
      starter: `I chose the ${labelOf('theme', ch)} color because`, whyKey: 'theme',
      ar: 'الجميع يستطيع اللعب هنا: منحدر وممر واسع. يدعم رؤية السعودية 2030.' },
  ];
}

import { THEMES, BUTTERFLY_COLORS, TILE_SETS } from './config.js';
function labelOf(kind, ch) {
  if (kind === 'tiles') return (TILE_SETS[ch.tiles] || TILE_SETS.rainbow).label.toLowerCase();
  if (kind === 'butterfly') return (BUTTERFLY_COLORS[ch.butterfly] || BUTTERFLY_COLORS.orange).label.toLowerCase();
  if (kind === 'theme') return (THEMES[ch.theme] || THEMES.sky).label.toLowerCase();
  return '';
}
