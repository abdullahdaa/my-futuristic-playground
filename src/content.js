// All on-screen words. Rule: max 8 words per sentence, present or past simple.
// Arabic lines are short hints (shown with the عربي button).

export const STATIONS = {
  math: { title: 'Math', sub: 'Hopscotch Array', icon: 'math', color: '#2b7bd6', view: 'math' },
  science: { title: 'Science', sub: 'Butterfly Adventure', icon: 'science', color: '#2fbf71', view: 'science' },
  tech: { title: 'Technology', sub: 'Easy Play Panel', icon: 'tech', color: '#ff9f1c', view: 'tech' },
  english: { title: 'English', sub: 'My Day at the Playground', icon: 'english', color: '#8a5cf6', view: 'english' },
};

// Equations go after '||' and are shown on their own left-to-right line,
// so they never appear backwards inside Arabic text.
export const AR = {
  math: `نرتّب 24 بلاطة في صفوف. عدد الصفوف × عدد البلاطات في كل صف = 24.`,
  d1: `التصميم 1: أربعة صفوف، وفي كل صف ست بلاطات. || 4 × 6 = 24`,
  d2: `التصميم 2: ثلاثة صفوف، وفي كل صف ثماني بلاطات. || 3 × 8 = 24`,
  turn: `خاصية الإبدال: نُدير المصفوفة، ويبقى الناتج كما هو. || 4 × 6 = 6 × 4 = 24 || 3 × 8 = 8 × 3 = 24`,
  split: `خاصية التوزيع: نقسم المصفوفة إلى جزأين، ونضرب كل جزء، ثم نجمع. || (4 × 4) + (4 × 2) = 16 + 8 = 24`,
  build: 'ابنِ مصفوفة فيها 24 بلاطة. اختر عدد الصفوف وعدد البلاطات في كل صف.',
  together: 'فكرتي للعب مع أصدقائي: نتبادل الأدوار ونعدّ معًا.',
  science: 'دورة حياة الفراشة: البيضة، ثم اليرقة، ثم العذراء (الشرنقة)، ثم الفراشة، ثم تبدأ الدورة من جديد.',
  needs: 'تحتاج الفراشة إلى الرحيق والماء والهواء وضوء الشمس ومكان آمن. ويحتاج النبات المزهر إلى ضوء الشمس والماء والهواء والتربة.',
  game: 'لعبة جماعية: يتناوب سارة وعمر وآدم على تدوير العجلة، ويجمع الفريق البطاقات معًا. لا أحد يخسر، والفريق كله يفوز.',
  tech: 'لوحة اللعب: زر «ابدأ» يبدأ اللعبة، وزر «تلميح» يخبرك أين تقفز، وزر «إعادة» يُرجعك إلى البداية.',
  test: 'اطلب من صديق أن يجرّب لعبتك، ثم غيّر شيئًا واحدًا لتحسينها واكتب ما غيّرته.',
  checklist: 'قائمة المدرسة: ضع علامة ✓ عند إنجاز كل بند.',
  english: 'اكتب خمس جمل عن يومك في الملعب المستقبلي.',
  plan: 'خطّط لقصتك: مَن؟ ماذا؟ أين؟ متى؟ لماذا؟',
  begin: 'البداية: جملة تخبرنا أين ذهبت، ومع مَن، ولماذا.',
  middle: 'الوسط: ثلاث جمل بالترتيب: أولًا (First)، بعد ذلك (Next)، ثم (Then).',
  end: 'النهاية: لماذا كنت سعيدًا، ولماذا تريد العودة.',
  check: 'تأكد: خمس جمل، وحرف كبير في أول كل جملة، ونقطة في آخرها، وفعل في الزمن الماضي.',
  words: 'كلمات مهمة مع صورها ومعناها بالعربية.',
  choices: 'اختياراتي: أنا أختار، وأشرح السبب.',
  present: 'وضع العرض: اقرأ البطاقة ثم الجملة الصفراء بصوت عالٍ.',
};

export const STAGE_INFO = [
  { name: 'Egg', icon: 'egg', line: 'The egg is on a leaf.', ar: 'البيضة: تضع الفراشة البيض على ورقة نبات.' },
  { name: 'Caterpillar', icon: 'caterpillar', line: 'The caterpillar eats leaves. It grows.', ar: 'اليرقة: تأكل الأوراق وتكبر.' },
  { name: 'Chrysalis', icon: 'chrysalis', line: 'It makes a chrysalis. It changes inside.', ar: 'العذراء (الشرنقة): تتحول اليرقة داخلها.' },
  { name: 'Butterfly', icon: 'butterfly', line: 'A butterfly comes out. It lays eggs.', ar: 'الفراشة: تخرج الفراشة، وتضع البيض من جديد.' },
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
  { w: 'reset', icon: 'reset', s: 'Press RESET to play again.', ar: 'إعادة' },
];

/** Present mode: 6 stops, max 3 short sentences each. */
export function presentStops(ch) {
  const name = ch.name || 'my name';
  return [
    { view: 'home', icon: 'playground', title: 'Welcome',
      lines: [`Hello! My name is ${name}.`, 'This is my futuristic playground.', 'All children can play here.'],
      starter: `I chose the name ${ch.park ? '“' + ch.park + '”' : '___'} because`, whyKey: 'park',
      ar: `مرحبًا! اسمي ${ch.name === 'Rakan' ? 'راكان' : name}. هذا ملعبي المستقبلي، ويستطيع كل الأطفال اللعب هنا.` },
    { view: 'math', icon: 'math', title: 'Math', act: 'math',
      lines: ['My hopscotch has 24 tiles.', '4 × 6 = 24. 3 × 8 = 24.', 'Friends take turns and count.'],
      starter: `I chose ${labelOf('tiles', ch)} tiles because`, whyKey: 'tiles',
      ar: 'في الحجلة 24 بلاطة. يتبادل الأصدقاء الأدوار ويعدّون معًا. || 4 × 6 = 24 || 3 × 8 = 24' },
    { view: 'science', icon: 'science', title: 'Science', act: 'science',
      lines: ['This is the butterfly garden.', 'Egg, caterpillar, chrysalis, butterfly.', 'Butterflies need nectar, water and sun.'],
      starter: `I chose ${/^[aeiou]/.test(labelOf('butterfly', ch)) ? 'an' : 'a'} ${labelOf('butterfly', ch)} butterfly because`, whyKey: 'butterfly',
      ar: 'هذه حديقة الفراشات: بيضة، يرقة، عذراء، فراشة. تحتاج الفراشات إلى الرحيق والماء والشمس.' },
    { view: 'tech', icon: 'tech', title: 'Technology', act: 'tech',
      lines: ['This is my play panel.', 'It has START, CLUE and RESET.', 'Clues help you hop to the garden.'],
      starter: 'I chose big buttons because', whyKey: 'buttons',
      ar: 'هذه لوحة اللعب، وفيها أزرار: ابدأ، تلميح، إعادة. التلميحات تساعدك على القفز حتى الحديقة.' },
    { view: 'english', icon: 'english', title: 'English',
      lines: ['I wrote a story about my day.', 'It has five sentences.', 'I used went, saw and felt.'],
      starter: 'My favorite part is', whyKey: 'favorite',
      ar: 'كتبت قصة عن يومي، فيها خمس جمل، واستخدمت أفعالًا في الماضي.' },
    { view: 'access', icon: 'access', title: 'For All Children',
      lines: ['Everyone can play here.', 'There is a ramp and a wide path.', 'It helps Saudi Vision 2030.'],
      starter: `I chose the ${labelOf('theme', ch)} color because`, whyKey: 'theme',
      ar: 'يستطيع الجميع اللعب هنا: يوجد منحدر وممر واسع. وهذا يدعم رؤية السعودية 2030.' },
  ];
}

import { THEMES, BUTTERFLY_COLORS, TILE_SETS } from './config.js';
function labelOf(kind, ch) {
  if (kind === 'tiles') return (TILE_SETS[ch.tiles] || TILE_SETS.rainbow).label.toLowerCase();
  if (kind === 'butterfly') return (BUTTERFLY_COLORS[ch.butterfly] || BUTTERFLY_COLORS.orange).label.toLowerCase();
  if (kind === 'theme') return (THEMES[ch.theme] || THEMES.sky).label.toLowerCase();
  return '';
}

/** Arabic hint element: Arabic text, then each equation on its own LTR line. */
export function arHint(h, str) {
  const [text, ...eqs] = String(str).split('||').map((x) => x.trim());
  return h('div', { class: 'ar', dir: 'rtl', lang: 'ar' }, h('p', { class: 'ar-text' }, text),
    ...eqs.filter(Boolean).map((e) => h('p', { class: 'ar-eq', dir: 'ltr' }, e)));
}

/** The order Rakan follows: 1 Math, 2 Science, 3 Technology, 4 English, 5 Present. */
export const ORDER = ['math', 'science', 'tech', 'english'];
export const ORDER_AR = { math: 'الرياضيات', science: 'العلوم', tech: 'التقنية', english: 'الإنجليزي', present: 'العرض' };

/** "What I do" steps for every tab (short A1 English + Arabic). */
export const DO = {
  math: {
    d1: { en: ['Press 🔊 and listen.', 'Count 4 rows of 6 tiles.', 'Say: 4 × 6 = 24.'], ar: 'اضغط 🔊 واستمع، عُدّ 4 صفوف في كل صف 6، وقل: 4 × 6 = 24.' },
    d2: { en: ['Press 🔊 and listen.', 'Count 3 rows of 8 tiles.', 'Say: 3 × 8 = 24.'], ar: 'اضغط 🔊 واستمع، عُدّ 3 صفوف في كل صف 8، وقل: 3 × 8 = 24.' },
    turn: { en: ['Press a Turn button.', 'Watch the tiles turn.', 'Say: 4 × 6 = 6 × 4.'], ar: 'اضغط زر Turn، وشاهد البلاطات تدور، وقل: 4 × 6 = 6 × 4.' },
    split: { en: ['Look at the two colors.', 'Say: 16 + 8 = 24.'], ar: 'انظر إلى اللونين، وقل: 16 + 8 = 24.' },
    build: { en: ['Press + and − to build.', 'Find 4 arrays of 24.'], ar: 'اضغط + و − لتبني مصفوفة، وابحث عن 4 مصفوفات فيها 24.' },
    together: { en: ['Read my idea.', 'Press 🔊 and say it.'], ar: 'اقرأ فكرتي، واضغط 🔊 وقلها.' },
  },
  science: {
    cycle: { en: ['Press each stage.', 'Say: egg, caterpillar, chrysalis, butterfly.'], ar: 'اضغط كل مرحلة، وقل أسماء المراحل الأربع.' },
    needs: { en: ['Look at the pictures.', 'Say what butterflies need.'], ar: 'انظر إلى الصور، وقل ماذا تحتاج الفراشة.' },
    game: { en: ['Press Spin the wheel.', 'Say the stage name.', 'Pick a card for the team.'], ar: 'اضغط Spin، وقل اسم المرحلة، واختر بطاقة للفريق.' },
  },
  tech: {
    play: { en: ['Press START.', 'Press CLUE.', 'Hop to the next tile.', 'Hop to 24. Find the garden!'], ar: 'اضغط START ثم CLUE، واقفز إلى البلاطة التالية حتى 24.' },
    test: { en: ['Read who tested my game.', 'Read what I changed.'], ar: 'اقرأ من جرّب لعبتي، وماذا غيّرت.' },
    check: { en: ['All 5 boxes are ticked.', 'Say: I did it!'], ar: 'كل المربعات الخمسة عليها علامة. قل: I did it!' },
  },
  english: {
    plan: { en: ['Look at my plan.', 'Who? What? Where? When? Why?'], ar: 'انظر إلى خطتي: مَن؟ ماذا؟ أين؟ متى؟ لماذا؟' },
    begin: { en: ['Read sentence 1 out loud.'], ar: 'اقرأ الجملة الأولى بصوت عالٍ.' },
    middle: { en: ['Read sentences 2, 3 and 4.'], ar: 'اقرأ الجمل 2 و 3 و 4.' },
    end: { en: ['Read sentence 5 out loud.'], ar: 'اقرأ الجملة الخامسة بصوت عالٍ.' },
    check: { en: ['See 5 green ticks.', 'Read my story to the class.'], ar: 'انظر إلى العلامات الخضراء الخمس، واقرأ قصتي للصف.' },
  },
};
