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

// the-coffee-nobody-wants, at-the-coffee-shop
export const tasks: ChapterTasks = {
  vocabulary: words('要', 'en:喝', 'sound:咖啡', 'en:忙', '不', 'en:都'),
  translation: [
    meaning(
      'translation/want-coffee',
      ['你要咖啡吗？', 'Nǐ yào kāfēi ma?'],
      [
        'Do you want coffee?',
        'Is this your coffee?',
        'Where is the coffee?',
        'Is the coffee good?',
      ],
      { why: '要 with a thing is “to want” it. 吗 makes it a question.' },
    ),
    express(
      'translation/no-coffee',
      'I don’t want coffee.',
      ['我不要咖啡。', '我要不咖啡。', '不我要咖啡。', '我要咖啡吗？'],
      'Wǒ bú yào kāfēi.',
      {
        hint: 'What stands right before the verb to make it negative?',
        why: '不 goes before the verb: 不要.',
      },
    ),
    meaning(
      'translation/too-busy',
      ['我太忙了。', 'Wǒ tài máng le.'],
      [
        'I’m too busy.',
        'I’m not busy.',
        'Are you too busy?',
        'We are all busy.',
      ],
      { why: '太……了 goes around the word: “too …”.' },
    ),
    express(
      'translation/like-water',
      'Would you like some water?',
      ['你想喝水吗？', '你喝想水吗？', '你想水喝吗？', '你想喝水。'],
      'Nǐ xiǎng hē shuǐ ma?',
      { why: '想 (would like to) comes before the action, 喝.' },
    ),
  ],
  build: [
    build(
      'build/coffee-for-dad',
      'Dad, would you like a cup of coffee?',
      '爸爸，|你|想|喝|一杯|咖啡|吗？',
      'Bàba, nǐ xiǎng hē yì bēi kāfēi ma?',
      { hint: 'Call him first. The number and 杯 stand before the drink.' },
    ),
    build(
      'build/too-busy',
      'I’m too busy. I don’t want coffee.',
      '我|太|忙|了。|我|不|要|咖啡。',
      'Wǒ tài máng le. Wǒ bú yào kāfēi.',
      { hint: 'Start with the reason: 太……了.' },
    ),
    build(
      'build/hot-water',
      'I’d like to drink hot water.',
      '我|想|喝|热水。',
      'Wǒ xiǎng hē rèshuǐ.',
      { extra: ['吗'] },
    ),
  ],
  connection: [
    sameAs(
      'connection/offer',
      '你要咖啡吗？',
      [3, 14, 4],
      'Both offer a coffee. 你想喝……吗？ asks what the other person would like.',
      'Who offers something?',
    ),
    sameAs(
      'connection/refuse',
      '我不要咖啡。',
      [5, 3, 7],
      'Mom says 我也不要 and leaves 咖啡 out: everybody knows what they are talking about.',
      'Look for 不要.',
    ),
    notice(
      'connection/softer',
      '你要咖啡吗？ and 你想喝咖啡吗？ both offer a coffee. What is the difference?',
      [
        '想喝 asks what you feel like, so it is softer',
        '想喝 is about yesterday',
        '要 is only for tea',
        '想喝 is an order',
      ],
      '要 asks directly: do you want it? 想 is “would like to”.',
      3,
    ),
  ],
  plot: [
    about(
      'plot/dad',
      'Why does Dad say no to coffee?',
      [
        'He is busy with an email',
        'He does not like coffee',
        'He has a cold',
        'He is going out',
      ],
      4,
    ),
    about(
      'plot/mom',
      'What does Mom ask for?',
      ['A cup of green tea', 'Hot water', 'Coffee with milk', 'Nothing at all'],
      5,
    ),
    about(
      'plot/brother',
      'Why does the younger brother want hot water?',
      [
        'He has a cold, and coffee is too bitter for him',
        'He is cold after a walk',
        'He is too young for tea',
        'He wants to make tea himself',
      ],
      6,
    ),
    about(
      'plot/really-wanted',
      'What did the family really want, and why didn’t they say so?',
      [
        'Coffee, but they did not want to trouble Xiao Ming',
        'Coffee, but there was only one cup in the house',
        'Tea, but it had gone cold',
        'Nothing, they were only joking',
      ],
      20,
      { why: 'A polite “no” in the story hides a “yes”.' },
    ),
  ],
  role: [
    say('role/xiao-ming', {
      scene:
        'You are Xiao Ming. Dad is working in his study. Go in and offer him a cup of coffee.',
      before: [2],
      original: [3],
      hint: '你想喝……吗？ A cup of is 一杯.',
      tiles: '爸爸|你|想|要|喝|一杯|咖啡|吗',
      models: [
        [
          '爸爸，你要咖啡吗？',
          'Bàba, nǐ yào kāfēi ma?',
          'Dad, do you want coffee?',
        ],
        [
          '你想喝咖啡吗？',
          'Nǐ xiǎng hē kāfēi ma?',
          'Would you like some coffee?',
        ],
      ],
      needs: [
        ['Names the drink', '~咖啡'],
        ['Is an offer', '吗', '吧', '怎么样'],
      ],
    }),
    say('role/mom', {
      scene:
        'You are Mom. Dad has just said no to coffee. Say that you don’t want any either, and ask for green tea.',
      before: [4],
      original: [5],
      hint: '也 comes before 不要. For the tea you can say 我想喝……',
      tiles: '我|也|不|要|咖啡|想|喝|给我|一杯|绿茶',
      models: [
        [
          '我也不要咖啡。我想喝绿茶。',
          'Wǒ yě bú yào kāfēi. Wǒ xiǎng hē lǜchá.',
          'I don’t want coffee either. I’d like green tea.',
        ],
      ],
      needs: [
        ['Refuses the coffee', '不要', '不想', '不喝', '!要咖啡', '!喝咖啡'],
        ['Asks for tea', '茶'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/narrator',
      'What would the narrator like?',
      ['A cup of coffee', 'A cup of tea', 'Only a cake', 'Hot water'],
      2,
    ),
    about(
      'scene/friend',
      'What does the friend say no to?',
      ['Coffee', 'Tea', 'The cake', 'Reading'],
      3,
    ),
    reply(
      'scene/same-meaning',
      'Which sentence says the same about the friend?',
      [
        '她不要咖啡，她要茶。',
        '她要咖啡，不要茶。',
        '她也要咖啡。',
        '她不喝茶。',
      ],
      3,
      { why: 'In a café 想喝茶 and 要茶 lead to the same cup.' },
    ),
    reply(
      'scene/offer',
      'You are buying the drinks, and you know what this friend likes. What do you ask?',
      ['你想喝茶吗？', '你想喝咖啡吗？', '你不要茶吗？', '茶想喝你吗？'],
      {
        zh: '你想喝茶吗？',
        py: 'Nǐ xiǎng hē chá ma?',
        en: 'Would you like some tea?',
      },
    ),
  ],
  challenge: [
    say('challenge/no-tea', {
      scene:
        'You are at the same coffee shop. Your friend does not drink coffee, but today there is no tea. Offer something else.',
      hint: '水 is in your lesson. Start with 你想喝……',
      tiles: '你|想|要|喝|水|可乐|牛奶|吗',
      models: [
        ['你想喝水吗？', 'Nǐ xiǎng hē shuǐ ma?', 'Would you like some water?'],
        ['你要牛奶吗？', 'Nǐ yào niúnǎi ma?', 'Do you want milk?'],
      ],
      needs: [
        ['Names another drink', '水', '牛奶', '可乐', '果汁'],
        ['Is an offer', '吗', '吧', '怎么样'],
      ],
    }),
    say('challenge/refuse', {
      scene:
        'Now the friend offers you a coffee. You have had three already. Turn it down, and say what you would like.',
      cue: {
        zh: '你要咖啡吗？',
        py: 'Nǐ yào kāfēi ma?',
        en: 'Do you want coffee?',
      },
      hint: 'First 不要, then 我想喝……',
      tiles: '我|不|要|咖啡|想|喝|水|茶|谢谢',
      models: [
        [
          '我不要咖啡，谢谢。我想喝水。',
          'Wǒ bú yào kāfēi, xièxie. Wǒ xiǎng hē shuǐ.',
          'No coffee for me, thank you. I’d like some water.',
        ],
      ],
      needs: [
        ['Turns the coffee down', '不要', '不想', '不喝', '!要咖啡', '!喝咖啡'],
        ['Says what you would like', '水', '茶', '牛奶', '可乐', '果汁'],
      ],
    }),
  ],
};
