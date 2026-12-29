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

// room-204-doesnt-exist, the-elevator-that-goes-nowhere
export const tasks: ChapterTasks = {
  vocabulary: words('层', 'en:号', 'sound:四', 'sound:十', 'en:二', '晚'),
  translation: [
    meaning(
      'translation/floor-room',
      ['二层十号', 'èr céng shí hào'],
      [
        'Second floor, number ten',
        'Tenth floor, number two',
        'Number two hundred and four',
        'First floor, number twelve',
      ],
      { why: '层 counts floors, 号 numbers rooms. The floor comes first.' },
    ),
    express(
      'translation/where-204',
      'Excuse me, where is Room 204?',
      [
        '请问，二零四号在哪儿？',
        '请问，哪儿在二零四号？',
        '请问，二零四号是谁？',
        '请问，二零四层在哪儿？',
      ],
      'Qǐngwèn, èr líng sì hào zài nǎr?',
      { why: 'What you are looking for comes first, 在哪儿 last.' },
    ),
    meaning(
      'translation/dining-hall',
      ['餐厅在二层。', 'Cāntīng zài èr céng.'],
      [
        'The dining hall is on the second floor.',
        'There are two dining halls.',
        'Is the dining hall on the second floor?',
        'The dining hall is in Room 2.',
      ],
    ),
    express(
      'translation/which-floor',
      'Which floor are you on?',
      ['你在几层？', '你几在层？', '你在几号？', '你有几层？'],
      'Nǐ zài jǐ céng?',
      { why: '几 asks for a number, and the word that is counted follows it.' },
    ),
  ],
  build: [
    build(
      'build/your-room',
      'Your room is number ten on the second floor.',
      '你|的|房间|是|二|层|十|号。',
      'Nǐ de fángjiān shì èr céng shí hào.',
      { extra: ['四'], hint: 'The floor comes before the room.' },
    ),
    build(
      'build/no-204',
      'There is no Room 204 here.',
      '这儿|没有|二|零|四|号。',
      'Zhèr méiyǒu èr líng sì hào.',
      { hint: 'Read the number digit by digit.' },
    ),
    build(
      'build/which-floor-now',
      'Which floor are you on now?',
      '你|现在|在|几|层？',
      'Nǐ xiànzài zài jǐ céng?',
      { also: ['现在你在几层'] },
    ),
  ],
  connection: [
    sameAs(
      'connection/floor',
      '餐厅在二层。',
      [18, 21, 19],
      'The teacher gives the floor with 层 and adds the room with 号.',
      'Look for 层.',
    ),
    sameAs(
      'connection/where',
      '请问，餐厅在哪儿？',
      [7, 12, 3],
      'Sasha asks a stranger with 请问 and 在哪儿, exactly like in the lesson.',
    ),
    reply(
      'connection/room-305',
      'How do you read “Room 305”?',
      ['三零五号', '三百五号', '三十五号', '三零五层'],
      { zh: '三零五号', py: 'sān líng wǔ hào', en: 'Room 305' },
      { why: 'Room numbers are read digit by digit, and zero is 零.' },
    ),
  ],
  plot: [
    about(
      'plot/no-204',
      'Why can’t Sasha find Room 204?',
      [
        'There is no such room in the building',
        'It is in another building',
        'It is locked',
        'It is on the top floor',
      ],
      14,
    ),
    about(
      'plot/really-said',
      'What did the teacher really say on the phone?',
      [
        'Number ten on the second floor',
        'Number four on the second floor',
        'Number two on the tenth floor',
        'Number five on the third floor',
      ],
      18,
    ),
    about(
      'plot/mistake',
      'What was Sasha’s mistake?',
      [
        'He heard “four” instead of “ten”',
        'He went to the wrong building',
        'He wrote down the wrong phone number',
        'He mixed up left and right',
      ],
      19,
      { why: '四 sì and 十 shí differ in one sound and in the tone.' },
    ),
    about(
      'plot/why-no-four',
      'Why are there no number four rooms?',
      [
        '“Four” sounds like “death”',
        'The rooms are being repaired',
        'Four is a teacher’s number',
        'The building has only three floors',
      ],
      16,
    ),
  ],
  role: [
    say('role/sasha', {
      scene:
        'You are Sasha. You have looked everywhere. Call the teacher and say what is wrong.',
      before: [14],
      original: [17],
      hint: 'Start with 老师. “There is no …” is 没有.',
      tiles: '老师|这儿|没有|二零四|号|在|哪儿|请问',
      models: [
        [
          '老师，没有二零四号！',
          'Lǎoshī, méiyǒu èr líng sì hào!',
          'Teacher, there is no Room 204!',
        ],
        [
          '老师，二零四号在哪儿？',
          'Lǎoshī, èr líng sì hào zài nǎr?',
          'Teacher, where is Room 204?',
        ],
      ],
      needs: [
        ['Names the room', '~二零四', '~204'],
        ['Says what is wrong', '没有', '哪儿', '哪里'],
      ],
    }),
    say('role/teacher', {
      scene:
        'You are the teacher. Now you understand: Sasha heard “four”, but you said “ten”. Put it right and give the room again.',
      before: [17],
      original: [18],
      hint: '不是……，是…… Then the floor and the number.',
      tiles: '不|是|四|十|你的房间|二|层|号',
      models: [
        [
          '不是二零四号，是二层十号！',
          'Bú shì èr líng sì hào, shì èr céng shí hào!',
          'Not Room 204, number ten on the second floor!',
        ],
        [
          '你的房间在二层，是十号。',
          'Nǐ de fángjiān zài èr céng, shì shí hào.',
          'Your room is on the second floor, it’s number ten.',
        ],
      ],
      needs: [
        ['Gives the floor', '二层'],
        ['Gives the number', '十号'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/why-call',
      'Why does the narrator call Wang Ming?',
      [
        'The elevator does not seem to work',
        'The narrator has forgotten the floor',
        'Nobody opens the door',
        'The chocolates are gone',
      ],
      10,
    ),
    about(
      'scene/asks',
      'What does Wang Ming need to know?',
      [
        'Which floor the narrator is on',
        'Which button is broken',
        'What time it is',
        'Which room the narrator wants',
      ],
      11,
    ),
    about(
      'scene/answer',
      'What is the answer?',
      [
        'Still on the first floor',
        'On the eighteenth floor',
        'Between two floors',
        'On the stairs',
      ],
      12,
      { why: '一层 is the ground floor: Chinese counts it as the first.' },
    ),
    reply(
      'scene/fifth-floor',
      'Wang Ming asks you: 你现在在几层？ You are on the fifth floor.',
      ['我在五层。', '我在五号。', '我是五层。', '我有五层。'],
      {
        zh: '我在五层。',
        py: 'Wǒ zài wǔ céng.',
        en: 'I’m on the fifth floor.',
      },
      { why: 'Where you are takes 在, and a floor takes 层.' },
    ),
  ],
  challenge: [
    say('challenge/third-floor', {
      scene:
        'You are not in the elevator this time. You are standing at Room 8 on the third floor when Wang Ming calls. Tell him where you are.',
      cue: {
        zh: '你现在在哪儿？',
        py: 'Nǐ xiànzài zài nǎr?',
        en: 'Where are you now?',
      },
      hint: '在, the floor, the number.',
      tiles: '我|现在|在|三|八|层|号|房间',
      models: [
        [
          '我在三层八号。',
          'Wǒ zài sān céng bā hào.',
          'I’m at number eight on the third floor.',
        ],
        [
          '我现在在三层，八号房间。',
          'Wǒ xiànzài zài sān céng, bā hào fángjiān.',
          'I’m on the third floor now, Room 8.',
        ],
      ],
      needs: [
        ['Gives the floor', '三层', '3层'],
        ['Gives the room', '八号', '8号'],
      ],
    }),
    say('challenge/ask-308', {
      scene:
        'Next week you have to find Room 308 on your own. Ask a stranger in the corridor.',
      hint: '请问, then the number digit by digit.',
      tiles: '请问|三|零|八|号|层|在|哪儿',
      models: [
        [
          '请问，三零八号在哪儿？',
          'Qǐngwèn, sān líng bā hào zài nǎr?',
          'Excuse me, where is Room 308?',
        ],
      ],
      needs: [
        ['Is polite', '请问', '你好', '您好'],
        ['Names the room', '~三零八', '~308'],
        ['Asks where', '哪儿', '哪里', '怎么走'],
      ],
    }),
  ],
};
