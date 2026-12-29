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

// the-invitation-i-cant-accept, what-time-shall-we-meet
export const tasks: ChapterTasks = {
  vocabulary: words(
    '恐怕',
    'en:抱歉',
    'sound:时间',
    '准备',
    'en:行',
    '遍',
    'en:等',
  ),
  translation: [
    meaning(
      'translation/have-time',
      ['您有时间吗？', 'Nín yǒu shíjiān ma?'],
      [
        'Do you have time?',
        'What time is it?',
        'When does it start?',
        'Have you been waiting long?',
      ],
      { why: 'To ask for the time of day you would say 几点.' },
    ),
    express(
      'translation/afraid-not',
      'I’m very sorry, I’m afraid I can’t today.',
      [
        '很抱歉，今天恐怕不行。',
        '很抱歉，今天不恐怕行。',
        '很抱歉，今天行恐怕。',
        '没关系，今天可以。',
      ],
      'Hěn bàoqiàn, jīntiān kǒngpà bù xíng.',
      {
        hint: 'First “I’m afraid”, then “won’t do”.',
        why: '恐怕 stands before the bad news: 恐怕不行.',
      },
    ),
    meaning(
      'translation/once-more',
      ['请再说一遍。', 'Qǐng zài shuō yí biàn.'],
      [
        'Please say it once more.',
        'Please speak more slowly.',
        'Please don’t say that.',
        'Please tell me the time.',
      ],
      {
        why: '遍 counts how many times something is done from start to finish.',
      },
    ),
    express(
      'translation/what-time',
      'What time shall we meet?',
      ['我们几点见？', '我们见几点？', '几点是我们见？', '我们在哪儿见？'],
      'Wǒmen jǐ diǎn jiàn?',
      { why: 'The time stands before the verb, in a question too.' },
    ),
  ],
  build: [
    build(
      'build/time-tomorrow',
      'Do you have time tomorrow? (politely)',
      '明天|您|有|时间|吗？',
      'Míngtiān nín yǒu shíjiān ma?',
      {
        also: ['您明天有时间吗'],
        hint: 'The day can come first.',
        why: 'Both 明天您…… and 您明天…… are right: the time stands before the verb.',
      },
    ),
    build(
      'build/not-free',
      'I’m not free at five.',
      '五点|我|没|空。',
      'Wǔ diǎn wǒ méi kòng.',
      {
        also: ['我五点没空'],
        extra: ['不'],
        why: '有空 becomes 没空, never 不空.',
      },
    ),
    build(
      'build/half-past-six',
      'Let’s meet at the cinema at half past six.',
      '我们|六点半|在|电影院|见。',
      'Wǒmen liù diǎn bàn zài diànyǐngyuàn jiàn.',
      {
        also: ['六点半我们在电影院见'],
        hint: 'When, where, and only then 见.',
      },
    ),
  ],
  connection: [
    sameAs(
      'connection/free',
      '您有时间吗？',
      [2, 4, 12],
      '有空 and 有时间 both ask if someone is free. 有空 is what friends say to each other.',
      'Who asks if the other one is free?',
    ),
    sameAs(
      'connection/refuse',
      '很抱歉，明天我很忙。',
      [5, 9, 13],
      'An apology, then the bad news. 恐怕 makes it softer still.',
      'Look for an apology.',
    ),
    sameAs(
      'connection/another-time',
      '星期天您有时间吗？',
      [10, 3, 8],
      '你方便吗？ asks if the time suits the other person.',
    ),
    notice(
      'connection/kongpa',
      'Why does the narrator say 恐怕不行, and not just 不行?',
      [
        'It makes the refusal softer',
        'It means that he is scared',
        'It means “maybe yes”',
        'It is needed before an exam',
      ],
      '恐怕 is “I’m afraid” in the polite sense. The answer is still no.',
      5,
    ),
  ],
  plot: [
    about(
      'plot/invitation',
      'What does Wang Ming invite the narrator to?',
      [
        'To play basketball at the gym',
        'To study in the library',
        'To see a film',
        'To drink juice',
      ],
      2,
    ),
    about(
      'plot/reason',
      'Why does the narrator say no?',
      [
        'There is a lot of homework, and an exam tomorrow',
        'The narrator does not like basketball',
        'The narrator has to work on Wednesday',
        'The gym is closed',
      ],
      4,
    ),
    about(
      'plot/disappointed',
      'Why is Wang Ming disappointed?',
      [
        'He was turned down last week too',
        'He has lost his ball',
        'He has failed the exam',
        'Nobody has heard him',
      ],
      8,
    ),
    about(
      'plot/another-day',
      'Why does the narrator suggest another day at once?',
      [
        'To show that the invitation is welcome',
        'To put an end to the talk',
        'To have more time for homework help',
        'To avoid Wang Ming',
      ],
      9,
      {
        why: 'A “no” with a new date is a “yes, but later”. 改天 alone would sound vague, so a day follows.',
      },
    ),
    about(
      'plot/agreed',
      'When do they play in the end?',
      [
        'On Saturday afternoon',
        'On Saturday morning',
        'On Wednesday evening',
        'On the day of the exam',
      ],
      22,
    ),
  ],
  role: [
    say('role/refuse', {
      scene:
        'You are the narrator. You would love to play, but there is an exam tomorrow. Turn Wang Ming down politely.',
      before: [2, 4],
      original: [5],
      hint: 'An apology, then 恐怕.',
      tiles: '很|抱歉|对不起|今天|我|恐怕|不行|没有|时间|很忙',
      models: [
        [
          '很抱歉，今天我没有时间。',
          'Hěn bàoqiàn, jīntiān wǒ méiyǒu shíjiān.',
          'I’m very sorry, I have no time today.',
        ],
        [
          '对不起，今天我很忙。',
          'Duìbuqǐ, jīntiān wǒ hěn máng.',
          'Sorry, I’m busy today.',
        ],
      ],
      needs: [
        ['Apologizes', '抱歉', '对不起', '不好意思'],
        ['Says no', '不行', '没有时间', '没时间', '没空', '忙', '不能'],
      ],
    }),
    say('role/another-day', {
      scene:
        'Wang Ming looks sad. You don’t want to lose the game or the friend: offer Saturday morning.',
      before: [8],
      original: [9, 10],
      hint: 'Name the day, then ask: 你方便吗？ 你有时间吗？',
      tiles: '我们|改天|去|这个|星期六|上午|你|方便|有时间|有空|吗|怎么样',
      models: [
        [
          '很抱歉，今天恐怕不行。这个星期六上午，你方便吗？',
          'Hěn bàoqiàn, jīntiān kǒngpà bù xíng. Zhège xīngqīliù shàngwǔ, nǐ fāngbiàn ma?',
          'I’m very sorry, I’m afraid I can’t today. Is this Saturday morning good for you?',
        ],
        [
          '星期六上午你有时间吗？',
          'Xīngqīliù shàngwǔ nǐ yǒu shíjiān ma?',
          'Do you have time on Saturday morning?',
        ],
      ],
      needs: [
        ['Names the day', '星期六'],
        [
          'Asks if it suits',
          '方便',
          '有时间',
          '有空',
          '怎么样',
          '好吗',
          '行吗',
        ],
      ],
    }),
  ],
  scene: [
    about(
      'scene/class',
      'When is Anna free?',
      ['After half past four', 'At two', 'Only tomorrow', 'All afternoon'],
      3,
    ),
    about(
      'scene/why-five',
      'Why does Li Yue suggest five o’clock?',
      [
        'Anna’s class will be over by then',
        'The film ends at five',
        'The cinema opens at five',
        'It will have stopped raining',
      ],
      4,
    ),
    about(
      'scene/still-open',
      'They agree on the time. What does Anna still ask?',
      [
        'Where to meet',
        'What to watch',
        'Who else is coming',
        'How much it costs',
      ],
      5,
    ),
    reply(
      'scene/agree',
      'Li Yue asks you: 那我们五点见，好吗？ It suits you well. What do you say?',
      ['好，五点见！', '很抱歉，恐怕不行。', '好，五点了！', '现在几点？'],
      {
        zh: '好，五点见！',
        py: 'Hǎo, wǔ diǎn jiàn!',
        en: 'Okay, see you at five!',
      },
      { why: 'A time with 见 says goodbye until then.' },
    ),
  ],
  challenge: [
    say('challenge/half-past-six', {
      scene:
        'Li Yue wants to meet at five. This time you can’t. Say so, and suggest half past six in the evening at the cinema.',
      cue: {
        zh: '那我们五点见，好吗？',
        py: 'Nà wǒmen wǔ diǎn jiàn, hǎo ma?',
        en: 'Then shall we meet at five?',
      },
      hint: 'Three things: not at five, the new time, the place. Then 好吗？',
      tiles: '很抱歉|五点|我|没空|恐怕|不行|我们|晚上|六点半|在|电影院|见|好吗',
      models: [
        [
          '五点我没空。我们晚上六点半在电影院门口见，好吗？',
          'Wǔ diǎn wǒ méi kòng. Wǒmen wǎnshang liù diǎn bàn zài diànyǐngyuàn ménkǒu jiàn, hǎo ma?',
          'I’m not free at five. Shall we meet in front of the cinema at half past six in the evening?',
        ],
        [
          '很抱歉，五点恐怕不行。六点半在电影院见，怎么样？',
          'Hěn bàoqiàn, wǔ diǎn kǒngpà bù xíng. Liù diǎn bàn zài diànyǐngyuàn jiàn, zěnmeyàng?',
          'I’m very sorry, I’m afraid five won’t work. How about meeting at the cinema at half past six?',
        ],
      ],
      needs: [
        [
          'Says that five won’t do',
          '没空',
          '不行',
          '没有时间',
          '没时间',
          '不能',
          '忙',
          '!五点可以',
          '!五点见',
        ],
        ['Gives the new time', '六点半', '六点三十', '6点半', '6:30', '18:30'],
        ['Gives the place', '电影院'],
      ],
    }),
    say('challenge/once-more', {
      scene:
        'It is noisy, and Li Yue did not catch it. Say it once more, as short as you can: only the time and the place.',
      cue: {
        zh: '什么？请再说一遍。',
        py: 'Shénme? Qǐng zài shuō yí biàn.',
        en: 'What? Please say that again.',
      },
      hint: 'When, where, 见.',
      tiles: '我们|晚上|六点半|在|电影院|见',
      models: [
        [
          '六点半，在电影院见！',
          'Liù diǎn bàn, zài diànyǐngyuàn jiàn!',
          'Half past six, see you at the cinema!',
        ],
      ],
      needs: [
        ['Gives the time', '六点半', '六点三十', '6点半', '6:30', '18:30'],
        ['Gives the place', '电影院'],
      ],
    }),
  ],
};
