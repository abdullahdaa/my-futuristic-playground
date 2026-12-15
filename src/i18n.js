// Full Arabic mode. The عربي button switches every on-screen text to Arabic
// (right-to-left). Off = English only. His English writing (word banks, his
// story, vocabulary words) stays English so he learns and presents in English.

const COLORS = { Red: 'الأحمر', Orange: 'البرتقالي', Yellow: 'الأصفر', Green: 'الأخضر', Blue: 'الأزرق', Purple: 'البنفسجي', Pink: 'الوردي', White: 'الأبيض' };
const STAGES = { Egg: 'البيضة', Caterpillar: 'اليرقة', Chrysalis: 'العذراء', Butterfly: 'الفراشة' };
const KIDS = { Sara: 'سارة', Omar: 'عمر', Adam: 'آدم', Rakan: 'راكان' };
const kid = (n) => KIDS[n] || n;
const ORD = { first: 'الأولى', second: 'الثانية', third: 'الثالثة', fourth: 'الرابعة', fifth: 'الخامسة', 1: 'الأولى', 2: 'الثانية', 3: 'الثالثة', 4: 'الرابعة', 5: 'الخامسة' };

export const DICT = {
  // top bar, dock, guide, settings
  'My Futuristic Playground': 'ملعبي المستقبلي',
  'Building the playground…': 'نبني الملعب…',
  'Math': 'الرياضيات', 'Science': 'العلوم', 'Technology': 'التقنية', 'English': 'الإنجليزي', 'Tech': 'التقنية',
  'Present': 'العرض', 'Words': 'كلماتي', 'Aa': 'Aa',
  'Start here:': 'ابدأ من هنا:', 'Next:': 'التالي:',
  'Sound': 'الأصوات', 'Soft music': 'موسيقى هادئة', 'High contrast': 'ألوان واضحة جدًا', 'Bigger buttons': 'أزرار أكبر', 'My Choices': 'اختياراتي',
  'Settings': 'الإعدادات', 'Close': 'إغلاق', 'Next': 'التالي', 'Back': 'رجوع', 'The end': 'النهاية', 'Read': 'اقرأ', 'Go': 'هيا',
  // station subtitles + tabs
  'Hopscotch Array': 'مصفوفة الحجلة', 'Butterfly Adventure': 'مغامرة الفراشة', 'Easy Play Panel': 'لوحة اللعب السهلة', 'My Day at the Playground': 'يومي في الملعب',
  'Turn': 'تدوير', 'Split': 'تقسيم', 'Build': 'ابنِ', 'Together': 'معًا',
  'Life Cycle': 'دورة الحياة', 'Needs': 'الاحتياجات', 'Team Game': 'لعبة الفريق',
  'Play': 'العب', 'Test & Improve': 'جرّب وحسّن', 'Checklist': 'قائمة المهام',
  'Plan': 'الخطة', 'Beginning': 'البداية', 'Middle': 'الوسط', 'End': 'النهاية', 'Check': 'التحقق',
  // what I do
  'What I do': 'ماذا أفعل؟',
  'Press 🔊 and listen.': 'اضغط 🔊 واستمع.',
  'Count 4 rows of 6 tiles.': 'عُدّ 4 صفوف، في كل صف 6 بلاطات.',
  'Say: 4 × 6 = 24.': 'قل: 4 × 6 = 24.',
  'Count 3 rows of 8 tiles.': 'عُدّ 3 صفوف، في كل صف 8 بلاطات.',
  'Say: 3 × 8 = 24.': 'قل: 3 × 8 = 24.',
  'Press a Turn button.': 'اضغط زر التدوير.',
  'Watch the tiles turn.': 'شاهد البلاطات وهي تدور.',
  'Say: 4 × 6 = 6 × 4.': 'قل: 4 × 6 = 6 × 4.',
  'Look at the two colors.': 'انظر إلى اللونين.',
  'Say: 16 + 8 = 24.': 'قل: 16 + 8 = 24.',
  'Press + and − to build.': 'اضغط + و − لتبني.',
  'Find 4 arrays of 24.': 'ابحث عن 4 مصفوفات فيها 24.',
  'Read my idea.': 'اقرأ فكرتي.',
  'Press 🔊 and say it.': 'اضغط 🔊 وقُلها.',
  'Press each stage.': 'اضغط كل مرحلة.',
  'Say: egg, caterpillar, chrysalis, butterfly.': 'قل: بيضة، يرقة، عذراء، فراشة.',
  'Look at the pictures.': 'انظر إلى الصور.',
  'Say what butterflies need.': 'قل ماذا تحتاج الفراشات.',
  'Press Spin the wheel.': 'اضغط «أدِر العجلة».',
  'Say the stage name.': 'قل اسم المرحلة.',
  'Pick a card for the team.': 'اختر بطاقة للفريق.',
  'Press START.': 'اضغط ابدأ.', 'Press CLUE.': 'اضغط تلميح.',
  'Hop to the next tile.': 'اقفز إلى البلاطة التالية.',
  'Hop to 24. Find the garden!': 'اقفز حتى 24. اعثر على الحديقة!',
  'Read who tested my game.': 'اقرأ مَن جرّب لعبتي.',
  'Read what I changed.': 'اقرأ ماذا غيّرت.',
  'All 5 boxes are ticked.': 'المربعات الخمسة عليها علامة.',
  'Say: I did it!': 'قل: لقد فعلتها!',
  'Look at my plan.': 'انظر إلى خطتي.',
  'Who? What? Where? When? Why?': 'مَن؟ ماذا؟ أين؟ متى؟ لماذا؟',
  'Read sentence 1 out loud.': 'اقرأ الجملة 1 بصوت عالٍ.',
  'Read sentences 2, 3 and 4.': 'اقرأ الجمل 2 و 3 و 4.',
  'Read sentence 5 out loud.': 'اقرأ الجملة 5 بصوت عالٍ.',
  'See 5 green ticks.': 'انظر إلى العلامات الخضراء الخمس.',
  'Read my story to the class.': 'اقرأ قصتي للصف.',
  // math
  '4 rows.': '4 صفوف.', '3 rows.': '3 صفوف.', '6 tiles in each row.': '6 بلاطات في كل صف.', '8 tiles in each row.': '8 بلاطات في كل صف.',
  'Count with me': 'عُدّ معي',
  'Swap Rows and Columns': 'نبدّل الصفوف والأعمدة', 'Commutative': 'خاصية الإبدال',
  'Turn the array.': 'أدِر المصفوفة.', 'The total stays the same.': 'المجموع يبقى كما هو.',
  'Turn 4 × 6': 'أدِر 4 × 6', 'Turn 3 × 8': 'أدِر 3 × 8',
  'Split and Add': 'قسّم واجمع', 'Distributive': 'خاصية التوزيع',
  'Split the array into two parts.': 'قسّم المصفوفة إلى جزأين.', 'Multiply each part. Then add.': 'اضرب كل جزء، ثم اجمع.',
  'Build the Array': 'ابنِ المصفوفة', 'Build an array of 24 tiles.': 'ابنِ مصفوفة فيها 24 بلاطة.', 'Find all 4 arrays!': 'اعثر على المصفوفات الأربع!',
  'Rows': 'الصفوف', 'In each row': 'في كل صف', 'You found all 4 arrays!': 'وجدت المصفوفات الأربع كلها!',
  'My Idea for Playing Together': 'فكرتي للّعب معًا', 'How can friends play together?': 'كيف يلعب الأصدقاء معًا؟', 'Pick an idea or write yours.': 'اختر فكرة أو اكتب فكرتك.',
  'We take turns. A friend helps count.': 'نتبادل الأدوار، وصديق يساعد في العدّ.',
  'Two friends hop. They say the numbers.': 'صديقان يقفزان ويقولان الأرقام.',
  'One friend hops. One friend reads clues.': 'صديق يقفز، وصديق يقرأ التلميحات.',
  'My own idea': 'فكرتي الخاصة', 'My own idea…': 'فكرتي الخاصة…',
  'Tell the class: how did you count?': 'أخبر الصف: كيف عددت؟',
  'I counted ___ rows of ___ tiles.': 'عددت ___ صفوف، في كل صف ___ بلاطات.',
  'How I counted': 'كيف عددت',
  // science
  'Butterfly Life Cycle': 'دورة حياة الفراشة', 'A butterfly has 4 stages.': 'للفراشة 4 مراحل.', 'The cycle starts again and again.': 'تبدأ الدورة من جديد مرة بعد مرة.',
  'Egg': 'بيضة', 'Caterpillar': 'يرقة', 'Chrysalis': 'عذراء (شرنقة)', 'Butterfly': 'فراشة',
  '4 goes back to 1!': 'من 4 نعود إلى 1!', 'Play the cycle': 'شغّل الدورة',
  '1. Egg: The egg is on a leaf.': '1. البيضة: البيضة على ورقة نبات.',
  '2. Caterpillar: The caterpillar eats leaves. It grows.': '2. اليرقة: تأكل اليرقة الأوراق، وتكبر.',
  '3. Chrysalis: It makes a chrysalis. It changes inside.': '3. العذراء: تصنع اليرقة شرنقة، وتتغير داخلها.',
  '4. Butterfly: A butterfly comes out. It lays eggs.': '4. الفراشة: تخرج الفراشة، وتضع البيض.',
  'Living Things Need': 'ماذا تحتاج الكائنات الحية', 'Butterflies need:': 'تحتاج الفراشات إلى:', 'Flowering plants need:': 'تحتاج النباتات المزهرة إلى:',
  'nectar': 'الرحيق', 'water': 'الماء', 'air': 'الهواء', 'sunlight': 'ضوء الشمس', 'a safe place': 'مكان آمن', 'soil': 'التربة',
  'Our garden has flowers, water and sun.': 'في حديقتنا أزهار وماء وشمس.',
  'Life Cycle Team Game': 'لعبة الفريق لدورة الحياة', 'Spin. Say the stage. Get a card.': 'أدِر العجلة، وقل المرحلة، وخذ بطاقة.',
  'Nobody loses. The team wins together!': 'لا أحد يخسر. الفريق يفوز معًا!',
  '1 Egg': '1 بيضة', '2 Caterpillar': '2 يرقة', '3 Chrysalis': '3 عذراء', '4 Butterfly': '4 فراشة',
  'Sara': 'سارة', 'Omar': 'عمر', 'Adam': 'آدم', 'Rakan': 'راكان',
  'Spin the wheel': 'أدِر العجلة', 'Team cards': 'بطاقات الفريق', 'The wheel says:': 'العجلة تقول:', 'Hear it': 'استمع',
  'The egg hatches. A caterpillar!': 'فقست البيضة. يرقة!', 'The caterpillar makes a chrysalis!': 'اليرقة تصنع شرنقة!',
  'A butterfly comes out!': 'خرجت فراشة!', 'The butterfly flies to the garden!': 'الفراشة تطير إلى الحديقة!',
  'Great teamwork! 4 cards!': 'عمل جماعي رائع! 4 بطاقات!', 'The team wins! The cycle starts again.': 'الفريق يفوز! تبدأ الدورة من جديد.',
  'The team wins!': 'الفريق يفوز!', 'The cycle starts again.': 'تبدأ الدورة من جديد.', 'Fly to the garden!': 'طِر إلى الحديقة!',
  // tech
  'My Play Panel': 'لوحة اللعب', 'START': 'ابدأ', 'CLUE': 'تلميح', 'RESET': 'إعادة',
  'Hop to the next tile': 'اقفز إلى البلاطة التالية', 'Tip: tap the shiny tile in 3D.': 'نصيحة: المس البلاطة اللامعة في المجسم.',
  'begins the game.': 'يبدأ اللعبة.', 'shows where to hop.': 'يُريك أين تقفز.', 'goes back to the start.': 'يُرجعك إلى البداية.',
  'Press START first!': 'اضغط ابدأ أولًا!', 'Press START to play.': 'اضغط ابدأ لتلعب.',
  'You are on tile 1. Press CLUE!': 'أنت على البلاطة 1. اضغط تلميح!',
  'Back to the start. Press START!': 'رجعت إلى البداية. اضغط ابدأ!',
  'You are in the garden! Press RESET.': 'أنت في الحديقة! اضغط إعادة.',
  'Follow the arrows to the garden!': 'اتبع الأسهم إلى الحديقة!',
  'You made it! The butterflies say hello!': 'وصلت! الفراشات تقول لك مرحبًا!',
  'Hop': 'اقفز', 'Clue': 'تلميح', 'Reset': 'إعادة',
  'Test and Improve': 'جرّب وحسّن', 'Ask a friend to play.': 'اطلب من صديق أن يلعب.', 'What was hard? Change one thing.': 'ما الصعب؟ غيّر شيئًا واحدًا.',
  'Who tested my game?': 'مَن جرّب لعبتي؟', 'What did I change?': 'ماذا غيّرت؟', 'Ideas to make it better:': 'أفكار لتحسينها:',
  'try it': 'جرّبها', 'Bigger buttons ': 'أزرار أكبر', 'Add sound': 'أضف صوتًا', 'Brighter tiles': 'بلاطات أكثر إضاءة', 'Clearer clue': 'تلميح أوضح', 'More pictures': 'صور أكثر', 'Bigger numbers': 'أرقام أكبر',
  'Write a name': 'اكتب اسمًا', 'I changed…': 'غيّرت…',
  'My Checklist': 'قائمة مهامي', 'Tick a box when it is done.': 'ضع علامة عند إنجاز كل مهمة.',
  '1. I designed and labelled my play panel.': '1. صمّمت لوحة اللعب وكتبت أسماء أجزائها.',
  '2. I used big buttons and clear pictures.': '2. استخدمت أزرارًا كبيرة وصورًا واضحة.',
  '3. I have buttons to start and reset.': '3. عندي زر للبدء وزر للإعادة.',
  '4. My panel gives clues to the garden.': '4. لوحتي تعطي تلميحات للوصول إلى الحديقة.',
  '5. A friend tested it. I improved it.': '5. جرّبها صديق، وحسّنتها.',
  '1 point': 'درجة واحدة',
  // english
  'Plan My Story': 'خطة قصتي', 'Tap your answers.': 'المس إجاباتك.', 'You write the story.': 'أنت تكتب القصة.',
  'Who?': 'مَن؟', 'What?': 'ماذا؟', 'Where?': 'أين؟', 'When?': 'متى؟', 'Why?': 'لماذا؟',
  'Who went with you?': 'مَن ذهب معك؟', 'What did you do?': 'ماذا فعلت؟', 'Where did you go?': 'أين ذهبت؟', 'When did you go?': 'متى ذهبت؟', 'Why did you go?': 'لماذا ذهبت؟',
  'Sentences written': 'الجمل المكتوبة',
  'Say where, who and why.': 'قل أين، ومع مَن، ولماذا.',
  'One day, I went to ___ with ___ because ___.': 'في يوم من الأيام، ذهبت إلى ___ مع ___ لأن ___.',
  'Looks great!': 'رائع!', 'Help me start': 'ساعدني أبدأ', 'Clear': 'امسح', 'My plan words': 'كلمات خطتي',
  'Where': 'أين', 'Who': 'مَن', 'Why': 'لماذا', 'What': 'ماذا', 'When': 'متى',
  'Your words are safe. Tap Clear first, then Help me start.': 'كلماتك محفوظة. اضغط امسح أولًا، ثم ساعدني أبدأ.',
  'End with . or ! or ?': 'اختم بـ . أو ! أو ؟', 'Start with a big letter.': 'ابدأ بحرف كبير.', 'Fill all the blanks.': 'املأ كل الفراغات.',
  'Middle: First, Next, Then': 'الوسط: أولًا، بعد ذلك، ثم', 'Past words:': 'أفعال الماضي:', 'Past words': 'أفعال الماضي', 'Ideas': 'أفكار',
  'First': 'أولًا', 'Then': 'ثم',
  'What did you do first?': 'ماذا فعلت أولًا؟', 'What did you do next?': 'ماذا فعلت بعد ذلك؟', 'What did you do then?': 'ماذا فعلت ثم؟',
  'First, I ___.': 'أولًا، أنا ___.', 'Next, I ___.': 'بعد ذلك، أنا ___.', 'Then, I ___.': 'ثم، أنا ___.',
  'Why happy? Why go back?': 'لماذا كنت سعيدًا؟ ولماذا تعود؟',
  'I felt happy because ___, and I want to go back because ___.': 'شعرت بالسعادة لأن ___، وأريد أن أعود لأن ___.',
  'Check My Story': 'تحقق من قصتي', 'My Day at the Futuristic Playground': 'يومي في الملعب المستقبلي',
  '5 sentences': '5 جمل', 'Big letter at the start': 'حرف كبير في البداية', 'Put . or ! at the end': 'ضع . أو ! في النهاية', 'A past word': 'فعل في الماضي', 'Fill all the blanks': 'املأ كل الفراغات',
  'Five sentences. Great!': 'خمس جمل. رائع!', 'Big letters. Great!': 'حروف كبيرة. رائع!', 'End marks. Great!': 'علامات النهاية. رائع!',
  'Use a past word: went, saw, played.': 'استخدم فعلًا في الماضي: went، saw، played.',
  'Fill all the blanks with your words.': 'املأ كل الفراغات بكلماتك.', 'No blanks. Great!': 'لا توجد فراغات. رائع!',
  'Save my story': 'احفظ قصتي', 'Saved on this device!': 'حُفظت في هذا الجهاز!', 'Could not save here.': 'لم أستطع الحفظ هنا.',
  'Write your sentences first.': 'اكتب جملك أولًا.', 'Super writing!': 'كتابة رائعة!', 'Read it to a friend.': 'اقرأها لصديق.',
  'Name': 'الاسم', 'Date': 'التاريخ',
  // words modal
  'My Words': 'كلماتي', 'Tap a card. Listen and say it.': 'المس بطاقة، واستمع، وقُلها.',
  // present
  'Welcome': 'مرحبًا', 'I say:': 'أقول:', 'Change my reason': 'غيّر السبب', 'because': 'لأن',
  'Write your reason': 'اكتب السبب', 'Finish the sentence': 'أكمل الجملة',
  'This is my futuristic playground.': 'هذا ملعبي المستقبلي.', 'All children can play here.': 'يستطيع كل الأطفال اللعب هنا.',
  'My hopscotch has 24 tiles.': 'في الحجلة 24 بلاطة.', '4 × 6 = 24. 3 × 8 = 24.': '4 × 6 = 24. 3 × 8 = 24.', 'Friends take turns and count.': 'يتبادل الأصدقاء الأدوار ويعدّون.',
  'This is the butterfly garden.': 'هذه حديقة الفراشات.', 'Egg, caterpillar, chrysalis, butterfly.': 'بيضة، يرقة، عذراء، فراشة.', 'Butterflies need nectar, water and sun.': 'تحتاج الفراشات إلى الرحيق والماء والشمس.',
  'This is my play panel.': 'هذه لوحة اللعب.', 'It has START, CLUE and RESET.': 'فيها: ابدأ، تلميح، إعادة.', 'Clues help you hop to the garden.': 'التلميحات تساعدك على القفز إلى الحديقة.',
  'I wrote a story about my day.': 'كتبت قصة عن يومي.', 'It has five sentences.': 'فيها خمس جمل.', 'I used went, saw and felt.': 'استخدمت went و saw و felt.',
  'For All Children': 'لكل الأطفال', 'Everyone can play here.': 'يستطيع الجميع اللعب هنا.', 'There is a ramp and a wide path.': 'يوجد منحدر وممر واسع.', 'It helps Saudi Vision 2030.': 'وهذا يدعم رؤية السعودية 2030.',
  // ready reasons
  'it makes all children happy': 'تُفرح كل الأطفال', 'many colors help us count': 'الألوان الكثيرة تساعدنا على العدّ',
  'orange is bright and happy': 'البرتقالي لون لامع ومُفرح', 'big buttons are easy for all children': 'الأزرار الكبيرة سهلة لكل الأطفال',
  'the garden, because the butterflies fly to me': 'الحديقة، لأن الفراشات تطير نحوي', 'blue is the color of the sky': 'الأزرق هو لون السماء',
  // choices
  'What is your name?': 'ما اسمك؟', 'Type your name': 'اكتب اسمك', 'Name your playground.': 'سمِّ ملعبك.', 'Ideas:': 'أفكار:',
  'Why? (you can write)': 'لماذا؟ (يمكنك أن تكتب)', 'Type a name': 'اكتب اسمًا', 'I chose it because…': 'اخترته لأن…',
  'Pick a color.': 'اختر لونًا.', 'Pick a butterfly color.': 'اختر لون الفراشة.', 'Pick tile colors.': 'اختر ألوان البلاطات.',
  'Sky': 'السماء', 'Mint': 'النعناع', 'Coral': 'المرجان', 'Sun': 'الشمس', 'Green': 'أخضر', 'Orange': 'برتقالي', 'Blue': 'أزرق', 'Pink': 'وردي', 'Purple': 'بنفسجي', 'Yellow': 'أصفر',
  'Rainbow': 'قوس قزح', 'Ocean': 'البحر', 'Candy': 'الحلوى', "Let's play!": 'هيا نلعب!',
  'Future Park': 'Future Park', 'Star Park': 'Star Park',
};

const PATTERNS = [
  [/^by (.+)$/, (m) => `من تصميم ${kid(m[1])}`],
  [/^Welcome, (.+)!$/, (m) => `أهلًا يا ${kid(m[1])}!`],
  [/^Hello! My name is (.+)\.$/, (m) => `مرحبًا! اسمي ${kid(m[1])}.`],
  [/^Press (.+)$/, (m) => `اضغط ${tr(m[1]) || m[1]}`],
  [/^Done! Next: (.+)$/, (m) => `انتهيت! التالي: ${tr(m[1]) || m[1]}`],
  [/^Done! Now: (.+)$/, (m) => `انتهيت! الآن: ${tr(m[1]) || m[1]}`],
  [/^Next: (.+)$/, (m) => `التالي: ${tr(m[1]) || m[1]}`],
  [/^Stop (\d) of 6$/, (m) => `المحطة ${m[1]} من 6`],
  [/^Stop (\d)$/, (m) => `المحطة ${m[1]}`],
  [/^(\d) of 5$/, (m) => `${m[1]} من 5`],
  [/^24 Tiles · Design (\d)$/, (m) => `24 بلاطة · التصميم ${m[1]}`],
  [/^Tile (\d+) of 24$/, (m) => `البلاطة ${m[1]} من 24`],
  [/^Great! You are on (\d+)\.$/, (m) => `أحسنت! أنت على ${m[1]}.`],
  [/^Hop to number (\d+)\. (\w+) tile!$/, (m) => `اقفز إلى الرقم ${m[1]}. البلاطة ${COLORS[m[2]] || m[2]}!`],
  [/^Oops! Find number (\d+)\.$/, (m) => `أوه! ابحث عن الرقم ${m[1]}.`],
  [/^(\d+) tiles\. Add more!$/, (m) => `${m[1]} بلاطة. أضف المزيد!`],
  [/^(\d+) tiles\. Too many!$/, (m) => `${m[1]} بلاطة. هذا كثير!`],
  [/^Yes! (\d+ × \d+ = 24)\. New array!$/, (m) => `نعم! ${m[1]}. مصفوفة جديدة!`],
  [/^Yes! (\d+ × \d+ = 24)\.$/, (m) => `نعم! ${m[1]}.`],
  [/^(Less|More) (.+)$/, (m) => `${m[1] === 'Less' ? 'أقل' : 'أكثر'} ${tr(m[2]) || m[2]}`],
  [/^(\w+)'s turn!$/, (m) => `دور ${kid(m[1])}!`],
  [/^(\w+), say it: “(\w+)!”$/, (m) => `${kid(m[1])}، قلها: «${m[2]}!»`],
  [/^Grow to (\w+)$/, (m) => `انمُ إلى ${STAGES[m[1]] || m[1]}`],
  [/^(Egg|Caterpillar|Chrysalis|Butterfly)!$/, (m) => `${STAGES[m[1]]}!`],
  [/^You have (\d)\. Write (\d) more\.$/, (m) => `عندك ${m[1]}. اكتب ${m[2]} أخرى.`],
  [/^You have (\d)\. Five is the goal\.$/, (m) => `عندك ${m[1]}. الهدف خمس جمل.`],
  [/^Sentence (\w+): start with a big letter\.$/, (m) => `الجملة ${ORD[m[1]] || m[1]}: ابدأ بحرف كبير.`],
  [/^Sentence (\w+): add \. or ! or \?$/, (m) => `الجملة ${ORD[m[1]] || m[1]}: أضف . أو ! أو ؟`],
  [/^You used: (.+)\. Great!$/, (m) => `استخدمت: ${m[1]}. رائع!`],
  [/^(\d+) × (\d+) = (\d+)$/, (m) => m[0]],
  // "I say" sentences: translate the start, then his reason if known
  [/^I chose the name “(.+)” because (.+?)\.?$/, (m) => `اخترت اسم «${m[1]}» لأن ${reason(m[2])}.`],
  [/^I chose (\w+) tiles because (.+?)\.?$/, (m) => `اخترت بلاطات ${tr(m[1]) || m[1]} لأن ${reason(m[2])}.`],
  [/^I chose an? (\w+) butterfly because (.+?)\.?$/, (m) => `اخترت فراشة ${(tr(m[1]) || m[1]).replace(/ي$/, 'ية')} لأن ${reason(m[2])}.`],
  [/^I chose big buttons because (.+?)\.?$/, (m) => `اخترت أزرارًا كبيرة لأن ${reason(m[1])}.`],
  [/^My favorite part is (.+?)\.?$/, (m) => `الجزء المفضّل عندي هو ${reason(m[1])}.`],
  [/^I chose the (\w+) color because (.+?)\.?$/, (m) => `اخترت لون ${tr(m[1]) || m[1]} لأن ${reason(m[2])}.`],
  [/^(I chose .*|My favorite part is) …$/, () => 'أكمل الجملة…'],
];

const reason = (r) => DICT[r.trim()] || r.trim();

/** Arabic for one English string, or null if unknown. */
export function tr(s) {
  const t = String(s).trim();
  if (!t) return null;
  if (DICT[t] != null) return DICT[t];
  for (const [re, fn] of PATTERNS) { const m = t.match(re); if (m) return fn(m); }
  // several sentences: translate each one
  const parts = t.split(/(?<=[.!?])\s+/);
  if (parts.length > 1) {
    const out = parts.map((p) => DICT[p] ?? PATTERNS.reduce((acc, [re, fn]) => acc ?? (p.match(re) ? fn(p.match(re)) : null), null));
    if (out.every((x) => x != null)) return out.join(' ');
  }
  return null;
}

/* ---------- live DOM switch ---------- */
const KEEP = '[data-keep], .word, .past, .story-sheet, .v-w, .v-s, svg, script, style, textarea, .kw, .eq, .ar-eq';
const EN = new WeakMap();        // text node -> original English
const AR = new WeakMap();        // text node -> Arabic we wrote
const touched = new Set();
let on = false, busy = false, observer = null;

function doNode(n) {
  const el = n.parentElement;
  if (!el || el.closest(KEEP)) return;
  const cur = n.nodeValue;
  if (AR.get(n) === cur) return;          // already ours
  const en = cur;
  if (!/[A-Za-z]/.test(en)) return;
  const ar = tr(en);
  if (ar == null) return;
  const lead = en.match(/^\s*/)[0], tail = en.match(/\s*$/)[0];
  const full = lead + ar + tail;
  EN.set(n, en); AR.set(n, full); touched.add(n);
  n.nodeValue = full;
}

function doAttrs(root) {
  const els = root.querySelectorAll ? root.querySelectorAll('[placeholder]') : [];
  for (const el of els) {
    if (el.closest('[data-keep]')) continue;
    const v = el.getAttribute('placeholder');
    if (el.dataset.phEn == null || (v !== el.dataset.phAr)) {
      const ar = tr(v); if (ar == null) continue;
      el.dataset.phEn = v; el.dataset.phAr = ar; el.setAttribute('placeholder', ar);
    }
  }
}

function walk(root) {
  if (root.nodeType === 3) { doNode(root); return; }
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) doNode(n);
  doAttrs(root);
}

function restore() {
  for (const n of touched) if (AR.get(n) === n.nodeValue) { n.nodeValue = EN.get(n); AR.delete(n); }
  touched.clear();
  document.querySelectorAll('[data-ph-en]').forEach((el) => { el.setAttribute('placeholder', el.dataset.phEn); delete el.dataset.phEn; delete el.dataset.phAr; });
}

export function setArabic(v) {
  on = !!v;
  document.documentElement.lang = on ? 'ar' : 'en';
  document.body.classList.toggle('lang-ar', on);
  busy = true;
  if (on) walk(document.body); else restore();
  busy = false;
  if (on && !observer) {
    observer = new MutationObserver((list) => {
      if (!on || busy) return;
      busy = true;
      for (const m of list) {
        if (m.type === 'characterData') doNode(m.target);
        else if (m.type === 'attributes') doAttrs(m.target.parentElement || m.target);
        else m.addedNodes.forEach(walk);
      }
      busy = false;
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
  }
}
export const isArabic = () => on;
