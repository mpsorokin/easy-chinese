import {
  about,
  build,
  express,
  meaning,
  reply,
  sameAs,
  say,
  words,
  type ChapterTasks,
} from '@/entities/story-path/model/tasks.ts';

// whose-textbook, the-wrong-chinese-notebook
export const tasks: ChapterTasks = {
  vocabulary: words('什么', 'en:书', '课本', 'sound:词典', 'en:汉语', '本'),
  translation: [
    meaning(
      'translation/whose-book',
      ['这是谁的书？', 'Zhè shì shéi de shū?'],
      [
        'Whose book is this?',
        'What book is this?',
        'Who is reading this book?',
        'Is this your book?',
      ],
      { why: '谁 is “who”, 谁的 is “whose”.' },
    ),
    express(
      'translation/mine',
      'It’s mine.',
      ['是我的。', '是我。', '我是的。', '我的是谁？'],
      'Shì wǒ de.',
      {
        hint: '“Me” and “mine” differ by one character.',
        why: '是我 is “it’s me”. 的 makes it “mine”.',
      },
    ),
    meaning(
      'translation/what-book',
      ['那是什么书？', 'Nà shì shénme shū?'],
      [
        'What kind of book is that?',
        'Whose book is that?',
        'Where is that book?',
        'Is that a book?',
      ],
      { why: '什么 before a noun asks what kind of thing it is.' },
    ),
    express(
      'translation/not-mine',
      'This dictionary is not mine.',
      [
        '这本词典不是我的。',
        '这本词典不是我。',
        '这词典本不是我的。',
        '这本词典是不我的。',
      ],
      'Zhè běn cídiǎn bú shì wǒ de.',
      { why: 'Books are counted with 本, also after 这 and 那.' },
    ),
  ],
  build: [
    build(
      'build/whose-textbook',
      'Whose textbook is this?',
      '这|是|谁|的|课本？',
      'Zhè shì shéi de kèběn?',
      {
        also: ['这课本是谁的'],
        extra: ['吗'],
        why: 'A question with 谁 or 什么 does not take 吗.',
      },
    ),
    build(
      'build/my-textbook',
      'That is my Chinese textbook.',
      '那|是|我|的|汉语|课本。',
      'Nà shì wǒ de Hànyǔ kèběn.',
      { also: ['那汉语课本是我的'] },
    ),
    build(
      'build/dictionary-mine',
      'This dictionary is mine.',
      '这|本|词典|是|我|的。',
      'Zhè běn cídiǎn shì wǒ de.',
      {
        also: ['这本是我的词典'],
        hint: '这 needs a measure word before 词典.',
      },
    ),
  ],
  connection: [
    sameAs(
      'connection/whose',
      '这是谁的书？',
      [3, 6, 5],
      'Anna uses the same frame, 这是谁的……？, for a textbook.',
      'Look for 谁的.',
    ),
    sameAs(
      'connection/noun-missing',
      '这本书是我的。',
      [11, 4, 7],
      'After 我的 the noun is gone: the dictionary has just been named.',
      'In which line does 我的 stand at the end, without a noun?',
    ),
    sameAs(
      'connection/what-kind',
      '这是什么？',
      [6, 8, 12],
      '什么 alone asks “what”. Before 书 it asks what kind of book.',
    ),
  ],
  plot: [
    about(
      'plot/li-yues',
      'Which of the two books belongs to Li Yue?',
      [
        'The Chinese textbook',
        'The Chinese dictionary',
        'Both of them',
        'Neither of them',
      ],
      4,
    ),
    about(
      'plot/second-book',
      'What is the second book?',
      [
        'A Chinese dictionary',
        'Another textbook',
        'A French novel',
        'A magazine',
      ],
      7,
    ),
    about(
      'plot/classmate',
      'How does the classmate know that the dictionary is somebody else’s?',
      [
        'The classmate’s own one is at home',
        'There is a name in it',
        'The classmate has no dictionary',
        'It is the wrong colour',
      ],
      9,
    ),
    about(
      'plot/thanks',
      'Why does the teacher thank them?',
      [
        'They have found his dictionary',
        'They have bought him a coffee',
        'They have cleaned the table',
        'They have learned the new words',
      ],
      11,
    ),
  ],
  role: [
    say('role/anna', {
      scene:
        'You are Anna. The class is over, and there are two books on the table. Point at the first one and ask Li Yue whose it is.',
      before: [2],
      original: [3],
      hint: '这是……的……？ The question word is 谁.',
      tiles: '这|本|是|谁|的|书|课本|吗',
      models: [
        ['这是谁的书？', 'Zhè shì shéi de shū?', 'Whose book is this?'],
        ['这本书是谁的？', 'Zhè běn shū shì shéi de?', 'Whose is this book?'],
      ],
      needs: [['Asks whose it is', '谁的', '你的吗']],
    }),
    say('role/teacher', {
      scene:
        'You are Teacher Wang. Two students bring you a dictionary and ask if it is yours. It is. Tell them so, and thank them.',
      before: [10],
      cue: {
        zh: '这是您的词典吗？',
        py: 'Zhè shì nín de cídiǎn ma?',
        en: 'Is this your dictionary?',
      },
      original: [11],
      hint: '“Mine” is 我的, and there is more than one student: 你们.',
      tiles: '是|这|本|词典|我|的|谢谢|你们',
      models: [
        [
          '是我的。谢谢你们！',
          'Shì wǒ de. Xièxie nǐmen!',
          'It’s mine. Thank you both!',
        ],
      ],
      needs: [
        ['Says that it is yours', '我的'],
        ['Says thank you', '谢谢'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/annas-question',
      'What does Anna want to find out at first?',
      [
        'Whose notebook she has',
        'Who the teacher in the drawing is',
        'Where she can buy a cake',
        'What the new words mean',
      ],
      8,
    ),
    about(
      'scene/check-the-bag',
      'What does she ask Dawei to check?',
      [
        'If the notebook in his bag is his',
        'If his homework is done',
        'If her drawings are in his bag',
        'If he has a dictionary',
      ],
      10,
    ),
    about(
      'scene/not-his',
      'How does Dawei see that the notebook is not his?',
      [
        'The writing is neat, and there are no drawings',
        'It is red, and his is black',
        'Anna’s name is on it',
        'It has no new words in it',
      ],
      11,
    ),
    reply(
      'scene/that-one',
      'Dawei holds up the neat notebook. Whose is it? Answer as Anna.',
      ['那是我的！', '那是我！', '那是你的！', '那是谁的？'],
      12,
      { why: '那是我 would mean “that is me”, as if she were in a photo.' },
    ),
  ],
  challenge: [
    say('challenge/library', {
      scene:
        'Not a notebook this time: you find a dictionary on a table in the library. Li Yue is sitting next to you. Find out whose it is.',
      hint: 'Ask whose it is, or ask if it is hers.',
      tiles: '这|本|词典|是|谁|你|的|吗',
      models: [
        [
          '这是谁的词典？',
          'Zhè shì shéi de cídiǎn?',
          'Whose dictionary is this?',
        ],
        [
          '这本词典是你的吗？',
          'Zhè běn cídiǎn shì nǐ de ma?',
          'Is this dictionary yours?',
        ],
      ],
      needs: [
        ['Names the thing', '~词典'],
        ['Asks about the owner', '谁的', '~你的'],
      ],
    }),
    say('challenge/the-teachers', {
      scene:
        'Li Yue thinks that the dictionary is yours. It isn’t: it is the teacher’s. Tell her.',
      cue: {
        zh: '这是你的词典吗？',
        py: 'Zhè shì nǐ de cídiǎn ma?',
        en: 'Is this your dictionary?',
      },
      hint: '老师 with 的 is “the teacher’s”.',
      tiles: '不|是|我|的|老师|这|本|词典',
      models: [
        [
          '不是我的，是老师的。',
          'Bú shì wǒ de, shì lǎoshī de.',
          'It’s not mine, it’s the teacher’s.',
        ],
      ],
      needs: [
        ['Says that it is not yours', '不是', '!是我的'],
        ['Says whose it is', '老师的'],
      ],
    }),
  ],
};
