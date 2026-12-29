import {
  about,
  build,
  express,
  meaning,
  notice,
  reply,
  sameAs,
  say,
  words,
  type ChapterTasks,
} from '@/entities/story-path/model/tasks.ts';

// dinner-with-my-chinese-friend, my-new-home-in-bangkok
export const tasks: ChapterTasks = {
  vocabulary: words('工作', 'en:做', 'en:喜欢', '住', 'sound:名字', 'en:学生'),
  translation: [
    meaning(
      'translation/what-job',
      ['你做什么工作？', 'Nǐ zuò shénme gōngzuò?'],
      [
        'What do you do for a living?',
        'Where do you work?',
        'Do you like your job?',
        'What are you doing now?',
      ],
      { why: 'Word for word: “you do what work?”' },
    ),
    express(
      'translation/at-school',
      'I work at a school.',
      ['我在学校工作。', '我工作在学校。', '我在工作学校。', '我学校在工作。'],
      'Wǒ zài xuéxiào gōngzuò.',
      {
        hint: 'The place comes earlier than in English.',
        why: '在 with the place stands before the verb.',
      },
    ),
    meaning(
      'translation/where-work',
      ['你在哪儿工作？', 'Nǐ zài nǎr gōngzuò?'],
      [
        'Where do you work?',
        'What is your job?',
        'Where do you live?',
        'Who do you work with?',
      ],
    ),
    express(
      'translation/like-my-job',
      'I like my job.',
      [
        '我喜欢我的工作。',
        '我的工作喜欢我。',
        '我喜欢我工作的。',
        '我工作我的喜欢。',
      ],
      'Wǒ xǐhuan wǒ de gōngzuò.',
    ),
  ],
  build: [
    build(
      'build/what-job',
      'What do you do for work?',
      '你|做|什么|工作？',
      'Nǐ zuò shénme gōngzuò?',
      { extra: ['吗'], why: '什么 already asks, so there is no 吗.' },
    ),
    build(
      'build/english-teacher',
      'I am an English teacher.',
      '我|是|英语|老师。',
      'Wǒ shì Yīngyǔ lǎoshī.',
      { extra: ['在'], hint: 'The subject taught stands before 老师.' },
    ),
    build(
      'build/at-home',
      'I work at home during the day.',
      '我|白天|在|家|工作。',
      'Wǒ báitiān zài jiā gōngzuò.',
      {
        also: ['白天我在家工作'],
        hint: 'Time, then place, then the action.',
        why: 'The time can stand before or after 我, but always before the place.',
      },
    ),
  ],
  connection: [
    sameAs(
      'connection/ask',
      '他做什么工作？',
      [14, 16, 7],
      'Xiaolin’s father asks the question of the lesson, word for word.',
      'Who asks about work?',
    ),
    sameAs(
      'connection/answer',
      '我是护士。',
      [15, 8, 17],
      'The simplest answer to 你做什么工作？ is 我是 and the profession.',
    ),
    notice(
      'connection/order',
      'You want to say that you work at a hospital. Which order is right?',
      [
        '我 + 在 + the place + 工作',
        '我 + 工作 + 在 + the place',
        '在 + 我 + the place + 工作',
        '我 + the place + 工作 + 在',
      ],
      'Chinese first says where, then what happens there.',
      {
        zh: '我在医院工作。',
        py: 'Wǒ zài yīyuàn gōngzuò.',
        en: 'I work at a hospital.',
      },
    ),
  ],
  plot: [
    about(
      'plot/father',
      'What does Xiaolin’s father do?',
      [
        'He is an engineer',
        'He is a teacher',
        'He is a cook',
        'He is a doctor',
      ],
      14,
    ),
    about(
      'plot/narrator',
      'What is the narrator’s job?',
      [
        'Teaching children English',
        'Teaching Chinese at a university',
        'Studying to be an engineer',
        'Cooking in a restaurant',
      ],
      15,
    ),
    about(
      'plot/more-questions',
      'What does the father ask about next?',
      [
        'Marriage and the size of the family',
        'The price of the chocolates',
        'The weather at home',
        'The way back to the hotel',
      ],
      16,
    ),
    about(
      'plot/strange',
      'The narrator finds this a little strange. How does Xiaolin explain it?',
      [
        'Many people in China ask such questions',
        'His father is only joking',
        'His father did not hear the answer',
        'His father is looking for a teacher',
      ],
      17,
      { why: 'The questions show interest in a guest.' },
    ),
  ],
  role: [
    say('role/father', {
      scene:
        'You are Xiaolin’s father. A foreign guest is sitting at your table for the first time. Ask what the guest does for work.',
      before: [13],
      original: [14],
      hint: 'You do what work?',
      tiles: '你|做|什么|工作|是|的|在|哪儿',
      models: [
        ['你做什么工作？', 'Nǐ zuò shénme gōngzuò?', 'What do you do?'],
        ['你的工作是什么？', 'Nǐ de gōngzuò shì shénme?', 'What is your job?'],
      ],
      needs: [['Asks about work', '~工作']],
    }),
    say('role/guest', {
      scene:
        'You are the guest. Answer the father: you are an English teacher, and you teach children.',
      before: [14],
      original: [15],
      hint: '我是……老师. “To teach” is 教.',
      tiles: '我|是|英语|老师|教|孩子|在|工作',
      models: [
        [
          '我是老师，我教孩子英语。',
          'Wǒ shì lǎoshī, wǒ jiāo háizi Yīngyǔ.',
          'I’m a teacher, I teach children English.',
        ],
        ['我是英语老师。', 'Wǒ shì Yīngyǔ lǎoshī.', 'I’m an English teacher.'],
      ],
      needs: [
        ['Names the profession', '老师'],
        ['Says what you teach', '英语'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/job',
      'What does the narrator in Bangkok do?',
      [
        'Develops software',
        'Teaches English',
        'Cooks in a café',
        'Studies Thai',
      ],
      13,
    ),
    about(
      'scene/where',
      'Where does the narrator usually work during the day?',
      ['At home', 'In an office', 'By the pool', 'At a school'],
      13,
    ),
    about(
      'scene/sometimes',
      'And sometimes?',
      [
        'At a coffee shop nearby',
        'At a friend’s home',
        'In the library',
        'On the rooftop',
      ],
      14,
      { why: '附近的咖啡店 is the place, so it stands before 工作.' },
    ),
    reply(
      'scene/which-question',
      'The narrator answers: 我在家工作。 What was the question?',
      ['你在哪儿工作？', '你做什么工作？', '你喜欢工作吗？', '你住在哪儿？'],
      {
        zh: '你在哪儿工作？',
        py: 'Nǐ zài nǎr gōngzuò?',
        en: 'Where do you work?',
      },
      { why: '在家 answers 在哪儿.' },
    ),
  ],
  challenge: [
    say('challenge/cook', {
      scene:
        'Not a teacher, and not at home: this time you are a cook, and you work at a restaurant. Answer the question at the table.',
      cue: {
        zh: '你做什么工作？',
        py: 'Nǐ zuò shénme gōngzuò?',
        en: 'What do you do?',
      },
      hint: 'A cook is 厨师. Say the place before 工作.',
      tiles: '我|是|厨师|在|餐厅|家|工作|老师',
      models: [
        [
          '我是厨师，我在餐厅工作。',
          'Wǒ shì chúshī, wǒ zài cāntīng gōngzuò.',
          'I’m a cook, I work at a restaurant.',
        ],
      ],
      needs: [
        ['Names the profession', '厨师'],
        ['Says where you work', '在餐厅', '在饭店', '在饭馆', '在一家'],
      ],
    }),
    say('challenge/ask-back', {
      scene: 'Now find out where the other person works.',
      hint: 'You can start with 你呢？ The question word is 哪儿.',
      tiles: '你|呢|在|哪儿|工作|做|什么',
      models: [
        [
          '你呢？你在哪儿工作？',
          'Nǐ ne? Nǐ zài nǎr gōngzuò?',
          'And you? Where do you work?',
        ],
        ['您在哪里工作？', 'Nín zài nǎlǐ gōngzuò?', 'Where do you work?'],
      ],
      needs: [
        ['Asks about the place', '哪儿', '哪里'],
        ['Is about work', '~工作'],
      ],
    }),
  ],
};
