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

// my-new-classmate, evening-after-work
export const tasks: ChapterTasks = {
  vocabulary: words('呢', 'en:也', '吗', 'en:我们', 'sound:你好', 'en:很'),
  translation: [
    meaning(
      'translation/and-you',
      ['你呢？', 'Nǐ ne?'],
      ['And you?', 'Who are you?', 'Are you well?', 'Is it you?'],
      {
        hint: 'It comes after your own answer.',
        why: '呢 after a person sends the same question back, so there is no need to repeat it.',
      },
    ),
    express(
      'translation/fine-too',
      'I am fine too.',
      ['我也很好。', '我很也好。', '也我很好。', '我很好吗？'],
      'Wǒ yě hěn hǎo.',
      {
        hint: '“Too” stands right after the person.',
        why: '也 goes after the subject and before 很.',
      },
    ),
    meaning(
      'translation/which-country',
      ['你是哪国人？', 'Nǐ shì nǎ guó rén?'],
      [
        'What country are you from?',
        'Are you Chinese?',
        'Who is that person?',
        'Which country do you like?',
      ],
      { why: '哪国人 is “a person of which country”.' },
    ),
    express(
      'translation/is-she-well',
      'Is she well?',
      ['她好吗？', '她呢好？', '她很好。', '她也好。'],
      'Tā hǎo ma?',
      { why: '吗 at the end turns a statement into a yes-or-no question.' },
    ),
  ],
  build: [
    build(
      'build/well-and-you',
      'I am well. And you?',
      '我|很|好。|你|呢？',
      'Wǒ hěn hǎo. Nǐ ne?',
      { extra: ['吗'], hint: 'Answer first, then ask back.' },
    ),
    build(
      'build/she-too',
      'She is well too.',
      '她|也|很|好。',
      'Tā yě hěn hǎo.',
      { hint: '也 comes before 很.' },
    ),
    build(
      'build/french-and-you',
      'I am French. What about you?',
      '我|是|法国人。|你|呢？',
      'Wǒ shì Fǎguó rén. Nǐ ne?',
      {
        extra: ['也'],
        why: 'After “I am French”, 你呢？ asks about the country, not about health.',
      },
    ),
  ],
  connection: [
    sameAs(
      'connection/ask-back',
      '我很好。你呢？',
      [4, 3, 8],
      'Anna answers first, then 你呢？ gives the question back. The topic is new, the move is the same.',
      'Look for an answer with a question after it.',
    ),
    sameAs(
      'connection/also',
      '我也很好。',
      [6, 2, 5],
      '也 adds one more person or thing that something is true of.',
      'Look for 也.',
    ),
    reply(
      'connection/ne-or-ma',
      '“I am not busy. And you?” Fill the gap: 我不忙。你＿＿？',
      ['呢', '吗', '也', '很'],
      {
        zh: '我不忙。你呢？',
        py: 'Wǒ bù máng. Nǐ ne?',
        en: 'I am not busy. And you?',
      },
      {
        why: '吗 needs a whole statement before it. 呢 needs only the person.',
      },
    ),
  ],
  plot: [
    about(
      'plot/anna-from',
      'Where is Anna from?',
      ['France', 'China', 'England', 'Germany'],
      4,
    ),
    about(
      'plot/what-she-asks',
      'What does Anna want to know when she says “你呢？”',
      [
        'Where the narrator is from',
        'How the narrator is feeling',
        'What the narrator is called',
        'If the narrator speaks French',
      ],
      4,
      { why: 'She returns the question she has just answered: 你是哪国人？' },
    ),
    about(
      'plot/li-yue',
      'Who is Li Yue?',
      [
        'Anna’s roommate and a friend of the narrator',
        'The Chinese teacher',
        'The narrator’s sister',
        'Another new student from France',
      ],
      6,
    ),
    about(
      'plot/afternoon',
      'What do they want to do in the afternoon?',
      [
        'Go to the library together',
        'Go home and rest',
        'Go to an English class',
        'Buy a dictionary',
      ],
      11,
    ),
  ],
  role: [
    say('role/anna', {
      scene:
        'You are Anna. Your new classmate asks where you are from. Say that you are French, and ask the same thing back.',
      before: [3],
      original: [4],
      hint: 'Your country with 人, then two characters that return the question.',
      tiles: '我|是|法国人|你|呢|也|吗',
      models: [
        [
          '我是法国人。你是哪国人？',
          'Wǒ shì Fǎguó rén. Nǐ shì nǎ guó rén?',
          'I am French. What country are you from?',
        ],
      ],
      needs: [
        ['Says where Anna is from', '法国'],
        ['Asks back', '你呢', '哪国人'],
      ],
    }),
    say('role/narrator', {
      scene:
        'Now you are the narrator, and you are Chinese. Answer the question that Anna has given back to you.',
      before: [4],
      original: [5],
      hint: 'The same pattern as Anna’s: 我是……人。',
      tiles: '我|是|中国人|也|不|呢',
      models: [
        ['我是中国人。', 'Wǒ shì Zhōngguó rén.', 'I am Chinese.'],
        [
          '我不是法国人，我是中国人。',
          'Wǒ bú shì Fǎguó rén, wǒ shì Zhōngguó rén.',
          'I am not French, I am Chinese.',
        ],
      ],
      needs: [['Says where you are from', '中国']],
    }),
  ],
  scene: [
    about(
      'scene/what-is-asked',
      'The narrator says “I’m not working. 你呢？” What is the question now?',
      [
        'Is the friend working tomorrow?',
        'How is the friend?',
        'Where does the friend work?',
        'Is the friend at home?',
      ],
      7,
      { why: '你呢？ always takes its meaning from the question before it.' },
    ),
    about(
      'scene/friend-answer',
      'What does the friend answer?',
      [
        'He is not working either',
        'He has to work on Saturday',
        'He is too tired to go out',
        'He does not know yet',
      ],
      8,
    ),
    reply(
      'scene/either',
      'Which word of his answer means “either”?',
      ['也', '不', '我', '好'],
      8,
      { why: 'With 不, 也 is “not … either”.' },
    ),
    reply(
      'scene/your-turn',
      'A colleague says: 我明天不上班。你呢？ You are not working either. What do you say?',
      ['我也不上班。', '我不也上班。', '我也上班。', '你也不上班。'],
      {
        zh: '我也不上班。',
        py: 'Wǒ yě bú shàngbān.',
        en: 'I’m not working either.',
      },
      { why: '也 comes before 不.' },
    ),
  ],
  challenge: [
    say('challenge/busy-tomorrow', {
      scene:
        'In the story the narrator was free on Saturday. Now a friend calls you, and you are busy tomorrow. Answer, and ask your friend the same thing.',
      cue: {
        zh: '你明天忙吗？',
        py: 'Nǐ míngtiān máng ma?',
        en: 'Are you busy tomorrow?',
      },
      hint: 'Use 很忙 for the answer. What returned the question in both stories?',
      tiles: '明天|我|很|忙|你|呢|也|不',
      models: [
        [
          '明天我很忙。你呢？',
          'Míngtiān wǒ hěn máng. Nǐ ne?',
          'I’m busy tomorrow. And you?',
        ],
        [
          '我明天很忙，你呢？',
          'Wǒ míngtiān hěn máng, nǐ ne?',
          'I’m busy tomorrow, and you?',
        ],
      ],
      needs: [
        [
          'Says that you are busy',
          '忙',
          '没空',
          '没有时间',
          '没时间',
          '!有空',
          '!有时间',
        ],
        ['Asks back', '你呢'],
      ],
    }),
    say('challenge/busy-too', {
      scene:
        'Your friend is busy as well. Now you are the friend: say that you are busy too, and ask how the other person is.',
      cue: {
        zh: '明天我很忙。你呢？',
        py: 'Míngtiān wǒ hěn máng. Nǐ ne?',
        en: 'I’m busy tomorrow. And you?',
      },
      hint: '也 for “too”, 吗 for the question.',
      tiles: '我|也|很|忙|你|好|吗|呢',
      models: [
        [
          '我也很忙。你好吗？',
          'Wǒ yě hěn máng. Nǐ hǎo ma?',
          'I’m busy too. How are you?',
        ],
      ],
      needs: [
        [
          'Says that you are busy',
          '忙',
          '没空',
          '没有时间',
          '没时间',
          '!有空',
          '!有时间',
        ],
        ['Says “too”', '也'],
        ['Asks a question', '吗', '呢'],
      ],
    }),
  ],
};
