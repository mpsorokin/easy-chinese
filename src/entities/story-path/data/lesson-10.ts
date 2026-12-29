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

// the-gift-with-the-wrong-name, the-silent-day-in-bali
export const tasks: ChapterTasks = {
  vocabulary: words('新年', 'en:快乐', 'sound:礼物', '送', 'en:祝', '还是'),
  translation: [
    meaning(
      'translation/happy-new-year',
      ['祝你新年快乐！', 'Zhù nǐ xīnnián kuàilè!'],
      [
        'I wish you a happy New Year!',
        'Are you happy this year?',
        'See you next year!',
        'The New Year is almost here!',
      ],
      { why: '祝, the person, the wish: this order fits every occasion.' },
    ),
    express(
      'translation/gift-for-you',
      'This gift is for you.',
      [
        '这个礼物送给你。',
        '这个礼物给送你。',
        '你送给这个礼物。',
        '这个礼物送你给。',
      ],
      'Zhège lǐwù sòng gěi nǐ.',
      { why: '送给 stays together, and the person follows it.' },
    ),
    meaning(
      'translation/tea-or-coffee',
      ['你喝茶还是喝咖啡？', 'Nǐ hē chá háishi hē kāfēi?'],
      [
        'Will you have tea or coffee?',
        'Do you still drink tea and coffee?',
        'Is the tea better than the coffee?',
        'You have had tea and coffee.',
      ],
      { why: '还是 between two choices is the “or” of a question.' },
    ),
    express(
      'translation/dont-forget',
      'Don’t forget the gift!',
      ['别忘了礼物！', '不忘了礼物！', '忘别了礼物！', '没忘礼物吗？'],
      'Bié wàngle lǐwù!',
      { why: '别 before a verb asks someone not to do it.' },
    ),
  ],
  build: [
    build(
      'build/gifts',
      'Happy New Year! These gifts are for you all.',
      '新年|快乐！|这些|礼物|送|给|你们。',
      'Xīnnián kuàilè! Zhèxiē lǐwù sòng gěi nǐmen.',
      { hint: 'The wish comes first.' },
    ),
    build(
      'build/me-or-him',
      'Is this for me or for him?',
      '这|是|给|我|的，|还是|给|他|的？',
      'Zhè shì gěi wǒ de, háishi gěi tā de?',
      {
        also: ['这是给他的还是给我的'],
        extra: ['吗'],
        why: 'A question with 还是 takes no 吗.',
      },
    ),
    build(
      'build/wish',
      'I wish your daughter good health and happiness!',
      '祝|你|女儿|健康、|快乐！',
      'Zhù nǐ nǚ’ér jiànkāng, kuàilè!',
      { also: ['祝你女儿快乐健康'] },
    ),
  ],
  connection: [
    sameAs(
      'connection/wish',
      '祝你生日快乐！',
      [17, 19, 12],
      'The card has the same frame, 祝 with a person and a wish. Only the person and the wish are different.',
      'Look for 祝.',
    ),
    sameAs(
      'connection/give',
      '我送你一个礼物。',
      [8, 11, 24],
      '送给你们 gives the gifts away. 收到 in the other lines is the opposite, “to receive”.',
    ),
    sameAs(
      'connection/or',
      '你喝茶还是喝咖啡？',
      [14, 15, 13],
      'Wang Ming offers a choice as a joke: for me, or for an elephant?',
      'Look for a question with two choices.',
    ),
  ],
  plot: [
    about(
      'plot/gloves',
      'Why do the gloves look funny on Wang Ming?',
      [
        'His hands are small, and the gloves are huge',
        'They are made for a child',
        'They are of two colours',
        'There is only one of them',
      ],
      13,
    ),
    about(
      'plot/joke',
      'What does he ask as a joke?',
      [
        'If the gloves are for an elephant',
        'If the gloves are for the teddy bear',
        'If he has to cook in them',
        'If he can sell them',
      ],
      14,
    ),
    about(
      'plot/teddy',
      'How do the friends find out who should get the teddy bear?',
      [
        'The card is for a daughter, and only Wang Ming has one',
        'Lin Na tells them',
        'His name is on the box',
        'Anna says that she is too old for it',
      ],
      18,
    ),
    about(
      'plot/wrong-names',
      'Why did everybody get the wrong box?',
      [
        'Lin Na was so sleepy that she mixed up the names',
        'Lin Na planned it as a game',
        'The shop packed the gifts wrong',
        'The friends changed the cards',
      ],
      15,
    ),
  ],
  role: [
    say('role/lin-na', {
      scene:
        'You are Lin Na. The dumplings are eaten, and your friends are looking at the boxes. Wish them a happy New Year and give them the gifts.',
      before: [7],
      original: [8],
      hint: 'A wish with 快乐, then 送给.',
      tiles: '祝|你们|新年|快乐|这些|礼物|送|给|是',
      models: [
        [
          '祝你们新年快乐！这些礼物送给你们。',
          'Zhù nǐmen xīnnián kuàilè! Zhèxiē lǐwù sòng gěi nǐmen.',
          'I wish you all a happy New Year! These gifts are for you.',
        ],
        [
          '新年快乐！这是给你们的礼物。',
          'Xīnnián kuàilè! Zhè shì gěi nǐmen de lǐwù.',
          'Happy New Year! These are gifts for you.',
        ],
      ],
      needs: [
        ['Wishes a happy New Year', '新年快乐', '新年好'],
        ['Gives the gifts', '送', '给'],
      ],
    }),
    say('role/wang-ming', {
      scene:
        'You are Wang Ming. The gloves are much too big for you. Make a joke of it: are they for you or for an elephant (大象)?',
      before: [13],
      original: [14],
      hint: 'Two choices with 还是 between them.',
      tiles: '这|是|给|我|的|还是|大象|吗',
      models: [
        [
          '这是我的，还是大象的？',
          'Zhè shì wǒ de, háishi dàxiàng de?',
          'Is this mine or the elephant’s?',
        ],
        [
          '这是送给我的，还是送给大象的？',
          'Zhè shì sòng gěi wǒ de, háishi sòng gěi dàxiàng de?',
          'Is this a gift for me or for an elephant?',
        ],
      ],
      needs: [
        ['Offers a choice', '还是'],
        ['Names the elephant', '大象'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/which-holiday',
      'Which holiday does the narrator celebrate in Bali?',
      [
        'The Balinese New Year',
        'The Chinese New Year',
        'A friend’s birthday',
        'The first day of summer',
      ],
      2,
    ),
    notice(
      'scene/guo',
      'In 过了一个特别的节日, what does 过 mean?',
      ['To celebrate', 'To forget', 'To go across', 'To wait for'],
      'With a holiday 过 is “to celebrate, to spend”: 过新年, 过生日.',
      1,
    ),
    about(
      'scene/not-allowed',
      'What can’t people do on this day?',
      [
        'Go out, work or turn on the lights',
        'Sleep, eat or talk to anyone',
        'Give gifts or write cards',
        'Read or listen to the rain',
      ],
      7,
    ),
    reply(
      'scene/right-wish',
      'A friend from Bali is celebrating this day. Which wish is the right one?',
      ['新年快乐！', '春节快乐！', '生日快乐！', '周末快乐！'],
      2,
      { why: '春节 is only the Chinese New Year. 新年 fits any New Year.' },
    ),
  ],
  challenge: [
    say('challenge/birthday', {
      scene:
        'It is not New Year this time: it is your friend’s birthday. Wish your friend well, and give the present.',
      hint: 'What changes in 祝你新年快乐？',
      tiles: '祝|你|生日|新年|快乐|这个|礼物|送|给',
      models: [
        [
          '祝你生日快乐！这个礼物送给你。',
          'Zhù nǐ shēngrì kuàilè! Zhège lǐwù sòng gěi nǐ.',
          'Happy birthday to you! This gift is for you.',
        ],
        [
          '生日快乐！这是给你的礼物。',
          'Shēngrì kuàilè! Zhè shì gěi nǐ de lǐwù.',
          'Happy birthday! This is a gift for you.',
        ],
      ],
      needs: [
        ['Wishes a happy birthday', '生日快乐'],
        ['Gives the present', '送', '给你'],
      ],
    }),
    say('challenge/choice', {
      scene:
        'After the cake, ask your friend what to do next: stay at home (在家), or go and watch the fireworks (看烟花)?',
      hint: 'One 你想, two choices, 还是 between them.',
      tiles: '你|想|在家|还是|去|看|烟花|吗',
      models: [
        [
          '你想在家，还是想去看烟花？',
          'Nǐ xiǎng zài jiā, háishi xiǎng qù kàn yānhuā?',
          'Do you want to stay at home or go and watch the fireworks?',
        ],
      ],
      needs: [
        ['Offers a choice', '还是'],
        ['Names the fireworks', '烟花'],
      ],
    }),
  ],
};
