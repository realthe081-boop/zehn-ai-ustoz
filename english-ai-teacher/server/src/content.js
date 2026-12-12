/* Curated learning content used by lessons, homework and offline fallbacks. */

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

const LEVEL_CONTENT = {
  A1: {
    name: 'Beginner',
    grammar: [
      {
        title: 'Verb "to be": am / is / are',
        body: 'Use am with I, is with he/she/it, and are with you/we/they. In Uzbek "men o\'quvchiman" = "I am a student".',
        examples: [
          { en: 'I am a student.', uz: 'Men o\'quvchiman.' },
          { en: 'She is my teacher.', uz: 'U mening o\'qituvchim.' },
          { en: 'They are at school.', uz: 'Ular maktabda.' }
        ],
        quiz: [
          { q: 'I ___ happy today.', options: ['am', 'is', 'are', 'be'], a: 0, explain_uz: '“I” bilan “am” ishlatiladi.' },
          { q: 'She ___ a doctor.', options: ['am', 'is', 'are', 'be'], a: 1, explain_uz: '“She” bilan “is” ishlatiladi.' },
          { q: 'We ___ friends.', options: ['am', 'is', 'are', 'be'], a: 2, explain_uz: '“We” bilan “are” ishlatiladi.' }
        ]
      },
      {
        title: 'Present Simple',
        body: 'Use the Present Simple for habits and facts. Add -s for he/she/it: "He works". Use do/does for questions and don\'t/doesn\'t for negatives.',
        examples: [
          { en: 'I drink tea every morning.', uz: 'Men har kuni ertalab choy ichaman.' },
          { en: 'She works in a bank.', uz: 'U bankda ishlaydi.' },
          { en: 'They do not live here.', uz: 'Ular bu yerda yashamaydi.' }
        ],
        quiz: [
          { q: 'He ___ English every day.', options: ['study', 'studies', 'studying', 'studied'], a: 1, explain_uz: 'he/she/it uchun fe\'lga -s qo\'shiladi.' },
          { q: 'They ___ like coffee.', options: ['does not', 'do not', 'is not', 'are not'], a: 1, explain_uz: '“They” bilan “do not” ishlatiladi.' },
          { q: '___ she play tennis?', options: ['Do', 'Does', 'Is', 'Are'], a: 1, explain_uz: '“She” bilan savolda “Does” ishlatiladi.' }
        ]
      }
    ],
    vocab: [
      { word: 'apple', uz: 'olma', example: 'I eat an apple every day.' },
      { word: 'water', uz: 'suv', example: 'Please give me some water.' },
      { word: 'book', uz: 'kitob', example: 'This book is interesting.' },
      { word: 'school', uz: 'maktab', example: 'My school is near the park.' },
      { word: 'friend', uz: 'do\'st', example: 'He is my best friend.' },
      { word: 'family', uz: 'oila', example: 'My family is big.' },
      { word: 'house', uz: 'uy', example: 'Their house is white.' },
      { word: 'food', uz: 'ovqat', example: 'The food is delicious.' },
      { word: 'teacher', uz: 'o\'qituvchi', example: 'Our teacher is kind.' },
      { word: 'student', uz: 'o\'quvchi', example: 'I am a student.' },
      { word: 'morning', uz: 'ertalab', example: 'I wake up early in the morning.' },
      { word: 'happy', uz: 'xursand', example: 'She is happy today.' }
    ],
    reading: {
      title: 'My Day',
      text: 'My name is Aziz. I am a student. I get up at seven o\'clock in the morning. I eat bread and eggs for breakfast. Then I go to school with my friend. We study English, math and history. In the evening I do my homework and read a book. I go to bed at ten o\'clock.',
      questions: [
        { q: 'What time does Aziz get up?', options: ['At six', 'At seven', 'At eight', 'At ten'], a: 1, explain_uz: 'Matnda “I get up at seven o\'clock” deyilgan.' },
        { q: 'What does he eat for breakfast?', options: ['Rice and meat', 'Bread and eggs', 'Fruit', 'Soup'], a: 1, explain_uz: '“I eat bread and eggs for breakfast.”' },
        { q: 'When does he do his homework?', options: ['In the morning', 'At school', 'In the evening', 'At noon'], a: 2, explain_uz: '“In the evening I do my homework.”' }
      ]
    },
    listening: {
      title: 'At the Shop',
      passage: 'Good morning. I would like two apples and one bottle of water, please. How much is it? Two thousand som. Here you are. Thank you very much.',
      questions: [
        { q: 'What does the customer buy?', options: ['Bread', 'Two apples and water', 'Milk', 'Tea'], a: 1, explain_uz: 'Xaridor ikki olma va bir shisha suv so\'raydi.' },
        { q: 'How much does it cost?', options: ['One thousand som', 'Two thousand som', 'Three thousand som', 'Five thousand som'], a: 1, explain_uz: 'Narx — ikki ming so\'m.' }
      ]
    },
    speaking: [
      'Introduce yourself: your name, age and city.',
      'Talk about your favourite food and why you like it.',
      'Describe your family in three sentences.'
    ],
    writing: { prompt: 'Write 5 sentences about your family.', minWords: 30 },
    dialogue: {
      title: 'At a Cafe',
      lines: [
        { who: 'Waiter', en: 'Good afternoon! What would you like?', uz: 'Xayrli kun! Nima buyurtma qilasiz?' },
        { who: 'You', en: 'I would like a cup of tea, please.', uz: 'Bir piyola choy iltimos.' },
        { who: 'Waiter', en: 'Anything else?', uz: 'Yana biror narsa?' },
        { who: 'You', en: 'No, thank you. How much is it?', uz: 'Yo\'q, rahmat. Qancha?' },
        { who: 'Waiter', en: 'It is five thousand som.', uz: 'Besh ming so\'m.' },
        { who: 'You', en: 'Here you are.', uz: 'Mana, oling.' }
      ]
    }
  },

  A2: {
    name: 'Elementary',
    grammar: [
      {
        title: 'Past Simple',
        body: 'Use the Past Simple for finished actions: "I visited Samarkand last year." Regular verbs add -ed; irregular verbs change (go → went, see → saw).',
        examples: [
          { en: 'We visited Samarkand last summer.', uz: 'Biz o\'tgan yozda Samarqandga bordik.' },
          { en: 'She bought a new phone.', uz: 'U yangi telefon sotib oldi.' },
          { en: 'Did you watch the film?', uz: 'Filmni ko\'rdingizmi?' }
        ],
        quiz: [
          { q: 'Yesterday I ___ to the market.', options: ['go', 'went', 'gone', 'going'], a: 1, explain_uz: '“Yesterday” o\'tgan zamon — go → went.' },
          { q: 'She ___ a beautiful dress.', options: ['buy', 'buys', 'bought', 'buying'], a: 2, explain_uz: 'buy → bought (noto\'g\'ri fe\'l).' },
          { q: '___ they finish the work?', options: ['Do', 'Did', 'Are', 'Was'], a: 1, explain_uz: 'Past Simple savolida “Did” ishlatiladi.' }
        ]
      },
      {
        title: 'Comparatives and Superlatives',
        body: 'Short adjectives: -er/-est (cheaper, the cheapest). Long adjectives: more/most (more expensive, the most expensive).',
        examples: [
          { en: 'This bag is cheaper than that one.', uz: 'Bu sumka undan arzonroq.' },
          { en: 'Tashkent is the largest city in Uzbekistan.', uz: 'Toshkent O\'zbekistondagi eng katta shahar.' },
          { en: 'English is more useful for my job.', uz: 'Ingliz tili ishim uchun foydaliroq.' }
        ],
        quiz: [
          { q: 'This book is ___ than that one.', options: ['interesting', 'more interesting', 'most interesting', 'the interesting'], a: 1, explain_uz: 'Uzun sifat bilan “more” ishlatiladi.' },
          { q: 'He is the ___ student in the class.', options: ['tall', 'taller', 'tallest', 'more tall'], a: 2, explain_uz: 'Qisqa sifatga “the -est” qo\'shiladi.' },
          { q: 'My car is ___ than yours.', options: ['fast', 'faster', 'fastest', 'more fast'], a: 1, explain_uz: 'fast → faster.' }
        ]
      }
    ],
    vocab: [
      { word: 'journey', uz: 'sayohat', example: 'The journey took four hours.' },
      { word: 'weather', uz: 'ob-havo', example: 'The weather is sunny today.' },
      { word: 'healthy', uz: 'sog\'lom', example: 'Fruit is a healthy snack.' },
      { word: 'invite', uz: 'taklif qilmoq', example: 'I will invite my friends.' },
      { word: 'borrow', uz: 'qarz olmoq', example: 'Can I borrow your pen?' },
      { word: 'cheap', uz: 'arzon', example: 'This restaurant is cheap.' },
      { word: 'expensive', uz: 'qimmat', example: 'That watch is very expensive.' },
      { word: 'arrive', uz: 'yetib kelmoq', example: 'We arrive at nine.' },
      { word: 'decide', uz: 'qaror qilmoq', example: 'She decided to study abroad.' },
      { word: 'improve', uz: 'yaxshilamoq', example: 'Practice improves your English.' },
      { word: 'possible', uz: 'mumkin', example: 'Is it possible to change the date?' },
      { word: 'foreign', uz: 'xorijiy', example: 'He speaks two foreign languages.' }
    ],
    reading: {
      title: 'A Trip to Samarkand',
      text: 'Last month my family travelled to Samarkand by train. The journey took about four hours. We visited the Registan and took many photos. The weather was warm and sunny. In the evening we ate traditional food in a small restaurant. The people were friendly and the city was beautiful. We decided to come back next spring.',
      questions: [
        { q: 'How did the family travel?', options: ['By bus', 'By plane', 'By train', 'By car'], a: 2, explain_uz: '“...travelled to Samarkand by train.”' },
        { q: 'What did they visit?', options: ['The Registan', 'A museum', 'A park', 'A stadium'], a: 0, explain_uz: 'Ular Registonni ko\'rgan.' },
        { q: 'When will they return?', options: ['Next winter', 'Next spring', 'Next summer', 'Next year'], a: 1, explain_uz: '“...come back next spring.”' }
      ]
    },
    listening: {
      title: 'At the Train Station',
      passage: 'Excuse me, what time does the train to Bukhara leave? It leaves at half past three from platform two. How long does the journey take? About three hours. Thank you. You are welcome. Have a nice trip.',
      questions: [
        { q: 'What time does the train leave?', options: ['At three o\'clock', 'At half past three', 'At four o\'clock', 'At half past two'], a: 1, explain_uz: 'Poyezd 3:30 da jo\'naydi.' },
        { q: 'Which platform?', options: ['Platform one', 'Platform two', 'Platform three', 'Platform four'], a: 1, explain_uz: '“...from platform two.”' }
      ]
    },
    speaking: [
      'Describe your last weekend.',
      'Talk about a city you want to visit and why.',
      'Explain how you usually travel to school or work.'
    ],
    writing: { prompt: 'Write about your last holiday (60 words).', minWords: 60 },
    dialogue: {
      title: 'Buying a Train Ticket',
      lines: [
        { who: 'Clerk', en: 'Good morning. How can I help you?', uz: 'Xayrli tong. Qanday yordam beraman?' },
        { who: 'You', en: 'I would like a ticket to Bukhara, please.', uz: 'Buxoroga bitta chipta iltimos.' },
        { who: 'Clerk', en: 'One way or return?', uz: 'Bir tomonlama yoki qaytish?' },
        { who: 'You', en: 'Return, please. For tomorrow morning.', uz: 'Qaytish bilan, ertaga ertalabga.' },
        { who: 'Clerk', en: 'That will be eighty thousand som.', uz: 'Sakson ming so\'m bo\'ladi.' },
        { who: 'You', en: 'Here you are. Thank you.', uz: 'Mana. Rahmat.' }
      ]
    }
  },

  B1: {
    name: 'Intermediate',
    grammar: [
      {
        title: 'Present Perfect',
        body: 'Use have/has + past participle for life experience or results now: "I have visited London." Use "for" and "since" for duration.',
        examples: [
          { en: 'I have studied English for five years.', uz: 'Men besh yildan beri ingliz tilini o\'rganaman.' },
          { en: 'She has just finished her homework.', uz: 'U hozirgina uy vazifasini tugatdi.' },
          { en: 'Have you ever been to Turkey?', uz: 'Turkiyaga hech borganmisiz?' }
        ],
        quiz: [
          { q: 'I ___ this film three times.', options: ['saw', 'have seen', 'see', 'seeing'], a: 1, explain_uz: 'Tajriba uchun Present Perfect ishlatiladi.' },
          { q: 'She ___ in Tashkent since 2020.', options: ['lives', 'lived', 'has lived', 'is living'], a: 2, explain_uz: '“since” bilan Present Perfect.' },
          { q: 'They ___ finished the project yet.', options: ['did not', 'have not', 'are not', 'do not'], a: 1, explain_uz: '“yet” bilan “have not” ishlatiladi.' }
        ]
      },
      {
        title: 'First and Second Conditionals',
        body: 'First conditional: If + present, will + verb (real future). Second conditional: If + past, would + verb (unreal or imagined).',
        examples: [
          { en: 'If it rains, we will stay at home.', uz: 'Yomg\'ir yog\'sa, uyda qolamiz.' },
          { en: 'If I had more time, I would learn Spanish.', uz: 'Agar ko\'proq vaqtim bo\'lsa, ispan tilini o\'rgangan bo\'lardim.' },
          { en: 'She would travel more if she earned more.', uz: 'Agar ko\'proq ishlasa, u ko\'proq sayohat qilardi.' }
        ],
        quiz: [
          { q: 'If you study hard, you ___ pass the exam.', options: ['would', 'will', 'did', 'are'], a: 1, explain_uz: 'Birinchi shart gapda “will” ishlatiladi.' },
          { q: 'If I ___ rich, I would buy a house.', options: ['am', 'was/were', 'will be', 'have been'], a: 1, explain_uz: 'Ikkinchi shart gapda o\'tgan zamon ishlatiladi.' },
          { q: 'We would go out if it ___ raining.', options: ['stops', 'stopped', 'will stop', 'has stopped'], a: 1, explain_uz: 'Ikkinchi shart gap: if + past simple.' }
        ]
      }
    ],
    vocab: [
      { word: 'achieve', uz: 'erishmoq', example: 'She achieved her goal.' },
      { word: 'opportunity', uz: 'imkoniyat', example: 'This is a great opportunity.' },
      { word: 'environment', uz: 'atrof-muhit', example: 'We must protect the environment.' },
      { word: 'responsible', uz: 'mas\'uliyatli', example: 'He is responsible for the project.' },
      { word: 'influence', uz: 'ta\'sir qilmoq', example: 'Friends influence our choices.' },
      { word: 'confident', uz: 'ishonchli', example: 'She feels confident speaking English.' },
      { word: 'experience', uz: 'tajriba', example: 'Work experience is important.' },
      { word: 'require', uz: 'talab qilmoq', example: 'The job requires good English.' },
      { word: 'suggest', uz: 'taklif qilmoq', example: 'I suggest practising daily.' },
      { word: 'prevent', uz: 'oldini olmoq', example: 'Sleep prevents stress.' },
      { word: 'advantage', uz: 'afzallik', example: 'One advantage is flexibility.' },
      { word: 'maintain', uz: 'saqlab turmoq', example: 'Maintain a healthy routine.' }
    ],
    reading: {
      title: 'Learning a Language as an Adult',
      text: 'Many adults believe that learning a new language is impossible after childhood. However, research suggests that adults can learn languages very effectively when they practise regularly and use the right methods. Adults often understand grammar faster and can connect new words to real-life experience. The biggest challenge is time: work and family leave little space for study. Experts recommend short daily sessions instead of long weekly ones, because the brain remembers information better when it meets it often. Speaking from the first day also builds confidence, even when mistakes happen.',
      questions: [
        { q: 'What is the main challenge for adult learners?', options: ['Grammar', 'Memory', 'Time', 'Pronunciation'], a: 2, explain_uz: 'Matnda “The biggest challenge is time” deyilgan.' },
        { q: 'What do experts recommend?', options: ['One long weekly lesson', 'Short daily sessions', 'Only reading', 'Waiting for childhood'], a: 1, explain_uz: 'Mutaxassislar qisqa kunlik mashg\'ulotlarni tavsiya qiladi.' },
        { q: 'Why is speaking from day one useful?', options: ['It builds confidence', 'It saves money', 'It is easier than listening', 'It replaces grammar'], a: 0, explain_uz: '“Speaking from the first day also builds confidence.”' }
      ]
    },
    listening: {
      title: 'A Podcast About Habits',
      passage: 'Welcome to the show. Today we are talking about small habits. A habit is something you do automatically, without thinking. The good news is that you can build a new habit in about three weeks if you repeat it every day. Start with something very small, like five minutes of English practice. If you miss one day, do not stop. Simply continue the next day. Consistency matters more than perfection.',
      questions: [
        { q: 'How long can it take to build a habit?', options: ['Three days', 'One week', 'About three weeks', 'Three months'], a: 2, explain_uz: '“...in about three weeks...”' },
        { q: 'What should you do if you miss a day?', options: ['Give up', 'Start again in a month', 'Continue the next day', 'Practise double'], a: 2, explain_uz: '“Simply continue the next day.”' }
      ]
    },
    speaking: [
      'What are the advantages and disadvantages of online learning?',
      'Describe a difficult situation and how you handled it.',
      'What advice would you give to someone starting to learn English?'
    ],
    writing: { prompt: 'Write an opinion paragraph: Is online learning as effective as classroom learning? (100 words)', minWords: 100 },
    dialogue: {
      title: 'A Job Interview',
      lines: [
        { who: 'Interviewer', en: 'Tell me a little about yourself.', uz: 'O\'zingiz haqingizda qisqacha gapirib bering.' },
        { who: 'You', en: 'I am a recent graduate and I have strong communication skills.', uz: 'Men yaqinda bitirganman va muloqot ko\'nikmalarim kuchli.' },
        { who: 'Interviewer', en: 'Why do you want this job?', uz: 'Nega aynan bu ishni xohlaysiz?' },
        { who: 'You', en: 'It matches my experience and I want to grow with the company.', uz: 'Bu tajribamga mos va kompaniya bilan o\'sishni xohlayman.' },
        { who: 'Interviewer', en: 'What is your biggest weakness?', uz: 'Eng katta kamchiligingiz nima?' },
        { who: 'You', en: 'I sometimes focus too much on details, but I am learning to prioritise.', uz: 'Ba\'zan tafsilotlarga ortiqcha e\'tibor beraman, lekin ustuvorlikni o\'rganyapman.' }
      ]
    }
  },

  B2: {
    name: 'Upper Intermediate',
    grammar: [
      {
        title: 'Passive Voice',
        body: 'Use be + past participle when the action matters more than the doer: "The report was written by the team."',
        examples: [
          { en: 'English is spoken all over the world.', uz: 'Ingliz tilida butun dunyoda gaplashiladi.' },
          { en: 'The results were published last week.', uz: 'Natijalar o\'tgan hafta e\'lon qilindi.' },
          { en: 'The problem is being solved.', uz: 'Muammo hal qilinmoqda.' }
        ],
        quiz: [
          { q: 'This bridge ___ in 1990.', options: ['built', 'was built', 'is building', 'has build'], a: 1, explain_uz: 'O\'tgan zamondagi passive: was built.' },
          { q: 'New solutions ___ every day.', options: ['find', 'are found', 'finding', 'found'], a: 1, explain_uz: 'Hozirgi zamondagi passive: are found.' },
          { q: 'The email ___ by the manager yesterday.', options: ['sent', 'was sent', 'is sent', 'sends'], a: 1, explain_uz: '“yesterday” — was sent.' }
        ]
      },
      {
        title: 'Reported Speech',
        body: 'When reporting, shift tenses back: "I am tired" → "She said she was tired". Pronouns and time words also change.',
        examples: [
          { en: 'He said he would call later.', uz: 'U keyinroq qo\'ng\'iroq qilishini aytdi.' },
          { en: 'She told me she had finished.', uz: 'U menga tugatganini aytdi.' },
          { en: 'They asked if I was ready.', uz: 'Ular tayyormisiz deb so\'rashdi.' }
        ],
        quiz: [
          { q: '"I will help you," he said.', options: ['He said he will help me.', 'He said he would help me.', 'He said he helps me.', 'He says he helped me.'], a: 1, explain_uz: 'will → would ga o\'zgaradi.' },
          { q: 'She told me she ___ the film.', options: ['has seen', 'had seen', 'sees', 'will see'], a: 1, explain_uz: 'Present Perfect → Past Perfect.' },
          { q: 'They asked me where I ___.', options: ['live', 'lived', 'am living', 'will live'], a: 1, explain_uz: 'Savol o\'tgan zamonga o\'tadi.' }
        ]
      }
    ],
    vocab: [
      { word: 'substantial', uz: 'sezilarli', example: 'There was a substantial increase in sales.' },
      { word: 'inevitable', uz: 'muqarrar', example: 'Change is inevitable.' },
      { word: 'reinforce', uz: 'mustahkamlamoq', example: 'Practice reinforces learning.' },
      { word: 'controversial', uz: 'munozarali', example: 'It is a controversial topic.' },
      { word: 'comprehensive', uz: 'keng qamrovli', example: 'We need a comprehensive plan.' },
      { word: 'perceive', uz: 'idrok qilmoq', example: 'People perceive risk differently.' },
      { word: 'justify', uz: 'asoslamoq', example: 'Can you justify your decision?' },
      { word: 'reluctant', uz: 'istamay', example: 'She was reluctant to speak.' },
      { word: 'innovative', uz: 'innovatsion', example: 'They offer innovative solutions.' },
      { word: 'sustainable', uz: 'barqaror', example: 'We need sustainable energy.' },
      { word: 'ambiguous', uz: 'noaniq', example: 'The instructions were ambiguous.' },
      { word: 'deteriorate', uz: 'yomonlashmoq', example: 'The situation began to deteriorate.' }
    ],
    reading: {
      title: 'The Future of Work',
      text: 'Automation is often described as a threat, but its effect on employment is more complex. While some routine jobs are disappearing, new roles are being created in areas such as data analysis, care and creative work. The key question is not whether machines will replace people, but how quickly workers can adapt. Governments and companies are therefore investing in retraining programmes. However, access to these programmes is unequal, and without support many employees may be left behind. A sustainable approach combines technological investment with strong social protection.',
      questions: [
        { q: 'What is the key question according to the text?', options: ['Whether machines will replace people', 'How quickly workers can adapt', 'How much automation costs', 'Why new roles appear'], a: 1, explain_uz: 'Matn: “...how quickly workers can adapt.”' },
        { q: 'What problem with retraining is mentioned?', options: ['It is too expensive', 'Access is unequal', 'It is unnecessary', 'It is too short'], a: 1, explain_uz: '“...access to these programmes is unequal.”' },
        { q: 'What approach is described as sustainable?', options: ['Only technology', 'Only social protection', 'Technology and social protection together', 'Stopping automation'], a: 2, explain_uz: 'Matnda ikkalasi birgalikda tavsiya qilinadi.' }
      ]
    },
    listening: {
      title: 'A Lecture on Sleep',
      passage: 'Good evening. Today I want to challenge a common belief: that sleep is simply a period when the brain switches off. In fact, during sleep the brain is highly active. It consolidates memories, removes waste products and regulates emotions. Studies show that adults who regularly sleep less than six hours perform worse on attention tasks and are more likely to make poor decisions. The good news is that the effects can often be reversed within a few nights of proper rest. So the next time you consider staying up late to finish work, remember that sleep is part of the work.',
      questions: [
        { q: 'What belief does the speaker challenge?', options: ['That sleep is important', 'That the brain switches off during sleep', 'That adults need eight hours', 'That naps are useful'], a: 1, explain_uz: 'Ma\'ruzachi “the brain switches off” degan fikrni rad etadi.' },
        { q: 'What happens during sleep?', options: ['The brain rests completely', 'Memories are consolidated', 'Heart rate increases', 'Nothing measurable'], a: 1, explain_uz: '“It consolidates memories...”' },
        { q: 'How quickly can effects be reversed?', options: ['In a few nights', 'In a month', 'In a year', 'They cannot be'], a: 0, explain_uz: '“...within a few nights of proper rest.”' }
      ]
    },
    speaking: [
      'Do you think technology makes people more or less social?',
      'Describe a trend in education or work that you have noticed.',
      'Evaluate a decision you made recently. What did you learn?'
    ],
    writing: { prompt: 'Write an essay (140 words): Should companies allow employees to work from home permanently?', minWords: 140 },
    dialogue: {
      title: 'Negotiating a Project',
      lines: [
        { who: 'Client', en: 'We need the project delivered by the end of the month.', uz: 'Loyihani oy oxirigacha topshirish kerak.' },
        { who: 'You', en: 'That timeline is tight. Could we agree on a two-week extension?', uz: 'Bu muddat juda qisqa. Ikki hafta uzaytirishga kelishsak bo\'ladimi?' },
        { who: 'Client', en: 'What would you deliver in that time?', uz: 'Shu vaqt ichida nima topshirasiz?' },
        { who: 'You', en: 'We would complete the core features and postpone the optional ones.', uz: 'Asosiy funksiyalarni tugatib, ixtiyoriylarini keyinga qoldiramiz.' },
        { who: 'Client', en: 'That sounds reasonable. Send me the revised plan.', uz: 'Bu mantiqan to\'g\'ri. Yangilangan rejani yuboring.' },
        { who: 'You', en: 'I will send it by tomorrow morning.', uz: 'Ertaga ertalabgacha yuboraman.' }
      ]
    }
  },

  C1: {
    name: 'Advanced',
    grammar: [
      {
        title: 'Inversion for Emphasis',
        body: 'After negative or restrictive adverbials at the start of a sentence, invert subject and auxiliary: "Never have I seen such a thing."',
        examples: [
          { en: 'Rarely does she make mistakes.', uz: 'U kamdan-kam xato qiladi.' },
          { en: 'Not only did he apologise, but he also fixed the problem.', uz: 'U nafaqat kechirim so\'radi, balki muammoni ham hal qildi.' },
          { en: 'Under no circumstances should you share the password.', uz: 'Hech qanday holatda parolni bermang.' }
        ],
        quiz: [
          { q: 'Never ___ such a beautiful sunset.', options: ['I have seen', 'have I seen', 'I saw', 'did I saw'], a: 1, explain_uz: '“Never” boshida inversiya talab qiladi.' },
          { q: 'Not only ___ late, but he also forgot the files.', options: ['he was', 'was he', 'he is', 'did he'], a: 1, explain_uz: '“Not only” dan keyin inversiya.' },
          { q: 'Rarely ___ so confident.', options: ['she feels', 'does she feel', 'she feel', 'is she feel'], a: 1, explain_uz: 'Inversiya: does she feel.' }
        ]
      },
      {
        title: 'Mixed Conditionals',
        body: 'Mixed conditionals combine different times: If + past perfect, would + verb (past cause, present result) or If + past, would have + participle (present state, past result).',
        examples: [
          { en: 'If I had studied medicine, I would be a doctor now.', uz: 'Agar tibbiyot o\'qiganimda, hozir shifokor bo\'lardim.' },
          { en: 'If she were more organised, she would have finished on time.', uz: 'Agar u tartibliroq bo\'lganida, o\'z vaqtida tugatgan bo\'lardi.' },
          { en: 'Had we left earlier, we would not be stuck in traffic.', uz: 'Agar ertaroq chiqqanimizda, tirbandlikka qolmasdik.' }
        ],
        quiz: [
          { q: 'If I ___ more, I would speak fluently now.', options: ['practised', 'had practised', 'practise', 'will practise'], a: 1, explain_uz: 'O\'tmish sabab, hozirgi natija: had practised.' },
          { q: 'If he were careful, he ___ broken the vase.', options: ['would not have', 'will not have', 'would not', 'did not'], a: 0, explain_uz: 'Hozirgi xususiyat, o\'tmish natija: would not have broken.' },
          { q: 'Had I known, I ___ differently.', options: ['would act', 'would have acted', 'will act', 'acted'], a: 1, explain_uz: '“Had I known” = If I had known → would have acted.' }
        ]
      }
    ],
    vocab: [
      { word: 'alleviate', uz: 'yengillashtirmoq', example: 'The medicine alleviated the pain.' },
      { word: 'coherent', uz: 'izchil', example: 'She gave a coherent explanation.' },
      { word: 'discrepancy', uz: 'nomuvofiqlik', example: 'There is a discrepancy between the reports.' },
      { word: 'elaborate', uz: 'batafsil tushuntirmoq', example: 'Could you elaborate on that point?' },
      { word: 'feasible', uz: 'amalga oshirish mumkin', example: 'The plan is feasible within a year.' },
      { word: 'implicit', uz: 'yashirin', example: 'There was an implicit warning in his tone.' },
      { word: 'notorious', uz: 'yomon nom chiqargan', example: 'The road is notorious for accidents.' },
      { word: 'paradox', uz: 'paradoks', example: 'It is a paradox that less choice can mean more satisfaction.' },
      { word: 'profound', uz: 'chuqur', example: 'The book had a profound effect on me.' },
      { word: 'scrutiny', uz: 'sinchkovlik bilan tekshirish', example: 'The policy is under public scrutiny.' },
      { word: 'undermine', uz: 'zaiflashtirmoq', example: 'Constant criticism can undermine confidence.' },
      { word: 'viable', uz: 'hayotga tatbiq etsa bo\'ladigan', example: 'Solar power is a viable alternative.' }
    ],
    reading: {
      title: 'Language and Identity',
      text: 'The relationship between language and identity is rarely straightforward. A person may speak one language at home, another at work, and a third online, shifting not only vocabulary but also tone, humour and even personality. Linguists describe this as code-switching, and it is not a sign of confusion but of skill. Yet societies often rank languages, attaching prestige to some and stigma to others. Such hierarchies can make speakers feel that part of their identity must be hidden. Recognising the value of every variety, while still teaching standard forms, allows learners to add a language without losing themselves.',
      questions: [
        { q: 'What does the text say code-switching indicates?', options: ['Confusion', 'Skill', 'Poor education', 'Disloyalty'], a: 1, explain_uz: 'Matn: “...not a sign of confusion but of skill.”' },
        { q: 'How do societies often treat languages?', options: ['Equally', 'By ranking them', 'By banning them', 'By simplifying them'], a: 1, explain_uz: '“...societies often rank languages...”' },
        { q: 'What is the author\'s conclusion?', options: ['Learners should abandon their first language', 'Learners can add a language without losing themselves', 'Standard forms are harmful', 'Language and identity are unrelated'], a: 1, explain_uz: 'Yakuniy fikr shu.' }
      ]
    },
    listening: {
      title: 'A Talk on Cognitive Bias',
      passage: 'Consider how quickly we form judgements about strangers. Within seconds, we infer intelligence, trustworthiness and even competence from a face. These inferences feel objective, yet decades of research show they are shaped by bias. One well-known effect is confirmation bias: we notice evidence that supports what we already believe and overlook what contradicts it. This is not a character flaw; it is an efficiency strategy that sometimes misfires. The remedy is not to eliminate intuition but to build routines that force us to consider alternatives. In decision-making, a deliberate pause is often worth more than additional information.',
      questions: [
        { q: 'What is confirmation bias?', options: ['Judging faces quickly', 'Noticing supporting evidence and ignoring contradictions', 'Avoiding decisions', 'Trusting experts'], a: 1, explain_uz: 'Ta\'rif matnda berilgan.' },
        { q: 'How does the speaker describe bias?', options: ['As a character flaw', 'As an efficiency strategy that can misfire', 'As a rare problem', 'As something to eliminate completely'], a: 1, explain_uz: '“...an efficiency strategy that sometimes misfires.”' },
        { q: 'What is the suggested remedy?', options: ['More information', 'Faster decisions', 'Routines that consider alternatives', 'Ignoring intuition entirely'], a: 2, explain_uz: '“...build routines that force us to consider alternatives.”' }
      ]
    },
    speaking: [
      'To what extent does language shape the way we think?',
      'Summarise the listening talk in your own words.',
      'Discuss a situation where first impressions proved wrong.'
    ],
    writing: { prompt: 'Write an argumentative essay (180 words): Is social media a net positive for society?', minWords: 180 },
    dialogue: {
      title: 'An Academic Discussion',
      lines: [
        { who: 'Tutor', en: 'Your argument would be stronger with a counterexample.', uz: 'Dalilingiz qarshi misol bilan kuchliroq bo\'lardi.' },
        { who: 'You', en: 'I see your point, but wouldn\'t that weaken the central claim?', uz: 'Fikringizni tushundim, lekin bu asosiy fikrni zaiflashtirmaydimi?' },
        { who: 'Tutor', en: 'Not necessarily. Acknowledging complexity can strengthen it.', uz: 'Shart emas. Murakkablikni tan olish uni kuchaytirishi mumkin.' },
        { who: 'You', en: 'So instead of ignoring the objection, I should address it directly.', uz: 'Ya\'ni e\'tirozni chetlab o\'tish o\'rniga, to\'g\'ridan-to\'g\'ri javob berishim kerak.' },
        { who: 'Tutor', en: 'Exactly. What evidence could you use?', uz: 'Aynan. Qanday dalil ishlatardingiz?' },
        { who: 'You', en: 'I could cite a longitudinal study that compares both outcomes.', uz: 'Ikkala natijani solishtiruvchi uzoq muddatli tadqiqotni keltirishim mumkin.' }
      ]
    }
  }
};

function sectionsFor(level, part) {
  const c = LEVEL_CONTENT[level];
  if (part === 1) {
    return [
      { key: 'grammar', title: `Grammar: ${c.grammar[0].title}`, body: c.grammar[0].body, examples: c.grammar[0].examples, quiz: c.grammar[0].quiz },
      { key: 'vocab', title: 'Vocabulary', items: c.vocab },
      { key: 'dialogue', title: `Dialogue: ${c.dialogue.title}`, lines: c.dialogue.lines }
    ];
  }
  return [
    { key: 'grammar', title: `Grammar: ${c.grammar[1].title}`, body: c.grammar[1].body, examples: c.grammar[1].examples, quiz: c.grammar[1].quiz },
    { key: 'reading', title: `Reading: ${c.reading.title}`, text: c.reading.text, questions: c.reading.questions },
    { key: 'listening', title: `Listening: ${c.listening.title}`, passage: c.listening.passage, questions: c.listening.questions },
    { key: 'speaking', title: 'Speaking Practice', prompts: c.speaking },
    { key: 'writing', title: 'Writing Task', prompt: c.writing.prompt, minWords: c.writing.minWords }
  ];
}

const LESSON_TITLES = {
  A1: ['First Steps', 'Daily Life'],
  A2: ['Telling Stories', 'Travel and Plans'],
  B1: ['Experience and Choices', 'Ideas and Habits'],
  B2: ['Work and Systems', 'Opinions and Reports'],
  C1: ['Nuance and Emphasis', 'Identity and Argument']
};

export const LESSONS = LEVELS.flatMap(level =>
  [1, 2].map(part => ({
    id: `${level}-${part}`,
    level,
    levelName: LEVEL_CONTENT[level].name,
    title: LESSON_TITLES[level][part - 1],
    subtitle: part === 1 ? 'Grammar, vocabulary and a real dialogue' : 'Reading, listening, speaking and writing',
    minutes: part === 1 ? 20 : 30,
    sections: sectionsFor(level, part)
  }))
);

export function lessonById(id) {
  return LESSONS.find(l => l.id === id) || null;
}

/* ---------- Listening bank (offline fallback) ---------- */
export const LISTENING_BANK = LEVELS.reduce((acc, level) => {
  const c = LEVEL_CONTENT[level];
  acc[level] = [
    { title: c.listening.title, passage: c.listening.passage, questions: c.listening.questions },
    { title: `${level} — Short Story`, passage: c.reading.text, questions: c.reading.questions.slice(0, 2) }
  ];
  return acc;
}, {});

/* ---------- Homework banks ---------- */
export const HOMEWORK_BANK = {
  A1: {
    translate: [
      { uz: 'Men har kuni maktabga boraman.', en: 'I go to school every day.' },
      { uz: 'U mening eng yaxshi do\'stim.', en: 'He is my best friend.' },
      { uz: 'Bizning oilamiz katta.', en: 'Our family is big.' },
      { uz: 'Bu kitob juda qiziqarli.', en: 'This book is very interesting.' }
    ],
    fill: [
      { sentence: 'She ___ a student.', answer: 'is' },
      { sentence: 'They ___ at school.', answer: 'are' },
      { sentence: 'I ___ tea every morning.', answer: 'drink' },
      { sentence: 'He ___ English every day.', answer: 'studies' }
    ],
    grammar: [
      { q: 'I ___ from Uzbekistan.', options: ['am', 'is', 'are', 'be'], a: 0, explain_uz: '“I” bilan “am”.' },
      { q: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'went'], a: 1, explain_uz: 'he/she/it + -s.' },
      { q: '___ you like apples?', options: ['Does', 'Do', 'Is', 'Are'], a: 1, explain_uz: '“you” bilan “Do”.' }
    ],
    speaking: [
      { prompt: 'Introduce yourself in English.', expected: 'My name is ... I am a student. I live in ...' },
      { prompt: 'Talk about your family.', expected: 'I have a mother, a father and ...' }
    ],
    pronunciation: [
      { target: 'I am a student and I love learning English.' },
      { target: 'She works in a bank in the city centre.' }
    ],
    writing: [{ prompt: 'Write 5 sentences about your day.', minWords: 30 }]
  },
  A2: {
    translate: [
      { uz: 'O\'tgan hafta biz Samarqandga bordik.', en: 'Last week we went to Samarkand.' },
      { uz: 'U yangi telefon sotib oldi.', en: 'She bought a new phone.' },
      { uz: 'Ob-havo bugun quyoshli.', en: 'The weather is sunny today.' },
      { uz: 'Men ingliz tilini yaxshilamoqchiman.', en: 'I want to improve my English.' }
    ],
    fill: [
      { sentence: 'Yesterday I ___ to the market.', answer: 'went' },
      { sentence: 'She ___ a beautiful dress.', answer: 'bought' },
      { sentence: 'This bag is ___ than that one.', answer: 'cheaper' },
      { sentence: 'They ___ not come to the party.', answer: 'did' }
    ],
    grammar: [
      { q: 'I ___ my homework yesterday.', options: ['do', 'did', 'done', 'doing'], a: 1, explain_uz: '“yesterday” — did.' },
      { q: 'He is the ___ student in the class.', options: ['tall', 'taller', 'tallest', 'more tall'], a: 2, explain_uz: 'Superlative: tallest.' },
      { q: 'We ___ to the cinema last night.', options: ['go', 'went', 'gone', 'going'], a: 1, explain_uz: 'Past Simple: went.' }
    ],
    speaking: [
      { prompt: 'Describe your last weekend.', expected: 'Last weekend I ...' },
      { prompt: 'Talk about a city you want to visit.', expected: 'I want to visit ... because ...' }
    ],
    pronunciation: [
      { target: 'Last summer we travelled to Samarkand by train.' },
      { target: 'The weather was warm and the people were friendly.' }
    ],
    writing: [{ prompt: 'Write about your last holiday (60 words).', minWords: 60 }]
  },
  B1: {
    translate: [
      { uz: 'Men besh yildan beri ingliz tilini o\'rganaman.', en: 'I have studied English for five years.' },
      { uz: 'Agar yomg\'ir yog\'sa, biz uyda qolamiz.', en: 'If it rains, we will stay at home.' },
      { uz: 'U hozirgina uy vazifasini tugatdi.', en: 'She has just finished her homework.' },
      { uz: 'Menga bu film juda yoqdi.', en: 'I really liked this film.' }
    ],
    fill: [
      { sentence: 'I have ___ English for five years.', answer: 'studied' },
      { sentence: 'If it rains, we ___ stay at home.', answer: 'will' },
      { sentence: 'She ___ lived in Tashkent since 2020.', answer: 'has' },
      { sentence: 'If I had more time, I ___ learn Spanish.', answer: 'would' }
    ],
    grammar: [
      { q: 'I ___ this film three times.', options: ['saw', 'have seen', 'see', 'seeing'], a: 1, explain_uz: 'Tajriba — Present Perfect.' },
      { q: 'If you study hard, you ___ pass.', options: ['would', 'will', 'did', 'are'], a: 1, explain_uz: 'Birinchi shart gap — will.' },
      { q: 'She ___ in Tashkent since 2020.', options: ['lives', 'lived', 'has lived', 'is living'], a: 2, explain_uz: 'since → Present Perfect.' }
    ],
    speaking: [
      { prompt: 'What are the advantages of learning English?', expected: 'One advantage is ... Another is ...' },
      { prompt: 'Give advice to a beginner English learner.', expected: 'You should ... Try to ...' }
    ],
    pronunciation: [
      { target: 'I have studied English for five years and I still practise every day.' },
      { target: 'If I had more time, I would read more books in English.' }
    ],
    writing: [{ prompt: 'Is online learning as effective as classroom learning? (100 words)', minWords: 100 }]
  },
  B2: {
    translate: [
      { uz: 'Ingliz tilida butun dunyoda gaplashiladi.', en: 'English is spoken all over the world.' },
      { uz: 'Hisobot o\'tgan hafta e\'lon qilindi.', en: 'The report was published last week.' },
      { uz: 'U keyinroq qo\'ng\'iroq qilishini aytdi.', en: 'He said he would call later.' },
      { uz: 'Muammo hozir hal qilinmoqda.', en: 'The problem is being solved.' }
    ],
    fill: [
      { sentence: 'This bridge ___ built in 1990.', answer: 'was' },
      { sentence: 'The email ___ sent by the manager.', answer: 'was' },
      { sentence: 'He said he ___ help me.', answer: 'would' },
      { sentence: 'English ___ spoken all over the world.', answer: 'is' }
    ],
    grammar: [
      { q: 'This bridge ___ in 1990.', options: ['built', 'was built', 'is building', 'has build'], a: 1, explain_uz: 'Passive: was built.' },
      { q: '"I will help you," he said.', options: ['He said he will help me.', 'He said he would help me.', 'He said he helps me.', 'He says he helped me.'], a: 1, explain_uz: 'will → would.' },
      { q: 'New solutions ___ every day.', options: ['find', 'are found', 'finding', 'found'], a: 1, explain_uz: 'Passive present: are found.' }
    ],
    speaking: [
      { prompt: 'Do you think technology makes people more or less social?', expected: 'In my opinion ... On the one hand ...' },
      { prompt: 'Describe a trend in education or work.', expected: 'One trend I have noticed is ...' }
    ],
    pronunciation: [
      { target: 'The results were published and the problem is being solved.' },
      { target: 'He said that he would send the revised plan by tomorrow morning.' }
    ],
    writing: [{ prompt: 'Should companies allow permanent remote work? (140 words)', minWords: 140 }]
  },
  C1: {
    translate: [
      { uz: 'Hech qachon bunday go\'zal quyosh botishini ko\'rmaganman.', en: 'Never have I seen such a beautiful sunset.' },
      { uz: 'Agar tibbiyot o\'qiganimda, hozir shifokor bo\'lardim.', en: 'If I had studied medicine, I would be a doctor now.' },
      { uz: 'Bu siyosat jamoatchilik nazorati ostida.', en: 'The policy is under public scrutiny.' },
      { uz: 'Doimiy tanqid ishonchni zaiflashtirishi mumkin.', en: 'Constant criticism can undermine confidence.' }
    ],
    fill: [
      { sentence: 'Never ___ I seen such a beautiful sunset.', answer: 'have' },
      { sentence: 'Not only ___ he apologise, but he also fixed the problem.', answer: 'did' },
      { sentence: 'If I ___ studied medicine, I would be a doctor now.', answer: 'had' },
      { sentence: 'Had I known, I would have ___ differently.', answer: 'acted' }
    ],
    grammar: [
      { q: 'Never ___ such a beautiful sunset.', options: ['I have seen', 'have I seen', 'I saw', 'did I saw'], a: 1, explain_uz: 'Inversiya: have I seen.' },
      { q: 'If I ___ more, I would speak fluently now.', options: ['practised', 'had practised', 'practise', 'will practise'], a: 1, explain_uz: 'Mixed conditional: had practised.' },
      { q: 'Had I known, I ___ differently.', options: ['would act', 'would have acted', 'will act', 'acted'], a: 1, explain_uz: 'would have acted.' }
    ],
    speaking: [
      { prompt: 'To what extent does language shape the way we think?', expected: 'To a certain extent ... However ...' },
      { prompt: 'Summarise a talk or article you recently heard.', expected: 'The speaker argued that ...' }
    ],
    pronunciation: [
      { target: 'Rarely does she make mistakes, and never has she avoided a challenge.' },
      { target: 'A deliberate pause is often worth more than additional information.' }
    ],
    writing: [{ prompt: 'Is social media a net positive for society? (180 words)', minWords: 180 }]
  }
};

export const DAILY_CHALLENGES = [
  { key: 'learn_words', title: 'Learn 10 new words', titleUz: '10 ta yangi so\'z o\'rganing', icon: '📚', xp: 30, path: '/lessons' },
  { key: 'speak_5min', title: 'Speak English for 5 minutes', titleUz: '5 daqiqa inglizcha gapiring', icon: '🎙️', xp: 40, path: '/voice' },
  { key: 'grammar_test', title: 'Complete one grammar test', titleUz: 'Bitta grammatika testini yeching', icon: '✅', xp: 25, path: '/homework' },
  { key: 'pronunciation', title: 'Practise pronunciation', titleUz: 'Talaffuzni mashq qiling', icon: '🗣️', xp: 20, path: '/pronunciation' },
  { key: 'conversation', title: 'Complete one conversation', titleUz: 'Bitta suhbatni yakunlang', icon: '💬', xp: 35, path: '/chat' }
];

export function levelContent(level) {
  return LEVEL_CONTENT[level] || LEVEL_CONTENT.A2;
}

export function getHomeworkTasks(level, type) {
  const bank = HOMEWORK_BANK[level] || HOMEWORK_BANK.A2;
  const lv = LEVELS.includes(level) ? level : 'A2';
  if (!bank[type]) return [];
  if (type === 'translate') {
    return bank.translate.slice(0, 4).map((t, i) => ({
      id: `${lv}-translate-${i}`, type, prompt: `Translate into English: "${t.uz}"`, expected: t.en, tts: t.en
    }));
  }
  if (type === 'fill') {
    return bank.fill.slice(0, 4).map((t, i) => ({
      id: `${lv}-fill-${i}`, type, prompt: t.sentence, expected: t.answer
    }));
  }
  if (type === 'grammar') {
    return bank.grammar.slice(0, 3).map((t, i) => ({
      id: `${lv}-grammar-${i}`, type, prompt: t.q, options: t.options, expected: t.options[t.a], explain_uz: t.explain_uz
    }));
  }
  if (type === 'listening') {
    const item = LISTENING_BANK[lv][0];
    return item.questions.map((q, i) => ({
      id: `${lv}-listening-${i}`, type, prompt: q.q, options: q.options, expected: q.options[q.a], tts: item.passage, explain_uz: q.explain_uz
    }));
  }
  if (type === 'speaking') {
    return bank.speaking.map((t, i) => ({
      id: `${lv}-speaking-${i}`, type, prompt: t.prompt, expected: t.expected
    }));
  }
  if (type === 'pronunciation') {
    return bank.pronunciation.map((t, i) => ({
      id: `${lv}-pronunciation-${i}`, type, prompt: 'Listen and repeat the sentence.', target: t.target, tts: t.target
    }));
  }
  if (type === 'writing') {
    return bank.writing.map((t, i) => ({
      id: `${lv}-writing-${i}`, type, prompt: t.prompt, minWords: t.minWords
    }));
  }
  return [];
}
