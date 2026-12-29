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

// the-perfect-plan-for-a-bad-day, a-week-in-pattaya
export const tasks: ChapterTasks = {
  vocabulary: words('天气', 'en:冷', 'en:去', '公园', 'sound:周末', '怎么样'),
  translation: [
    meaning(
      'translation/weather',
      ['天气怎么样？', 'Tiānqì zěnmeyàng?'],
      [
        'What is the weather like?',
        'Do you like this weather?',
        'Is it cold today?',
        'When will it rain?',
      ],
    ),
    express(
      'translation/go-swimming',
      'Shall we go swimming?',
      [
        '我们去游泳，好吗？',
        '我们好吗去游泳？',
        '我们去游泳了。',
        '我们游泳好去吗？',
      ],
      'Wǒmen qù yóuyǒng, hǎo ma?',
      { why: 'Say the plan first, then add 好吗？' },
    ),
    meaning(
      'translation/too-cold',
      ['太冷了！', 'Tài lěng le!'],
      [
        'It’s too cold!',
        'It’s not cold.',
        'Is it cold?',
        'It was cold yesterday.',
      ],
    ),
    express(
      'translation/how-about-park',
      'How about going to the park?',
      [
        '我们去公园，怎么样？',
        '我们怎么去公园？',
        '公园怎么样？',
        '我们去公园了。',
      ],
      'Wǒmen qù gōngyuán, zěnmeyàng?',
      {
        hint: 'The plan comes first here too.',
        why: '怎么去 would ask how to get there, and 公园怎么样 what the park is like.',
      },
    ),
  ],
  build: [
    build(
      'build/walk',
      'How about taking a walk in the park?',
      '我们|去|公园|散步，|怎么样？',
      'Wǒmen qù gōngyuán sànbù, zěnmeyàng?',
      {
        extra: ['了'],
        hint: 'Go, where, to do what. The question comes last.',
      },
    ),
    build(
      'build/too-cold',
      'It’s too cold. I don’t want to go swimming.',
      '太|冷|了，|我|不|想|去|游泳。',
      'Tài lěng le, wǒ bù xiǎng qù yóuyǒng.',
      { also: ['我不想去游泳太冷了'] },
    ),
    build(
      'build/film',
      'Shall we go and see a film together this weekend?',
      '周末|我们|一起|去|看|电影，|好|吗？',
      'Zhōumò wǒmen yìqǐ qù kàn diànyǐng, hǎo ma?',
      {
        also: ['我们周末一起去看电影好吗'],
        why: 'The time can stand before or after 我们.',
      },
    ),
  ],
  connection: [
    sameAs(
      'connection/suggest',
      '我们周末去爬山，怎么样？',
      [6, 5, 2],
      'Lin Na describes the new plan and leaves the decision to her friend with 怎么样？',
      'Look at the end of the line.',
    ),
    sameAs(
      'connection/too',
      '太热了！',
      [5, 4, 13],
      '太……了 says that it is more than you like. Line 4 only tells how the weather changed.',
      'Look for 太……了.',
    ),
    notice(
      'connection/two-uses',
      '天气怎么样？ asks what the weather is like. What does 怎么样 do in Lin Na’s line?',
      [
        'It asks whether the friend agrees to the plan',
        'It asks what the park is like',
        'It asks how to get to the park',
        'It says that the plan is bad',
      ],
      'After a noun it asks “what is it like”. After a plan it is “how about it?”',
      6,
    ),
  ],
  plot: [
    about(
      'plot/rain',
      'What spoils the plan to go swimming?',
      [
        'Heavy rain and cold at noon',
        'The pool is closed',
        'Lin Na is ill',
        'Xiaoyu has to work',
      ],
      4,
    ),
    about(
      'plot/first-idea',
      'What does Lin Na suggest instead?',
      [
        'A walk in the park',
        'A film at the cinema',
        'A visit to her grandfather',
        'Waiting for the sun',
      ],
      6,
    ),
    about(
      'plot/umbrella',
      'Why doesn’t Xiaoyu like that idea?',
      [
        'It is raining, and her umbrella is torn',
        'The park is too far away',
        'She is too tired to walk',
        'She wants to go swimming anyway',
      ],
      7,
    ),
    about(
      'plot/comfort',
      'Xiaoyu is upset about the day. What does Lin Na do?',
      [
        'She comforts her: tea, snacks and a chat are fine too',
        'She goes home',
        'She repairs the computer',
        'She calls a taxi to the pool',
      ],
      11,
      { why: '别难过 is “don’t be sad”. Then she offers the next plan.' },
    ),
  ],
  role: [
    say('role/lin-na', {
      scene:
        'You are Lin Na. It is pouring, and swimming is off. Don’t give up: suggest something else to Xiaoyu.',
      before: [4, 5],
      original: [6],
      hint: '没关系 is a good start. End with 怎么样？ or 好吗？',
      tiles: '没关系|我们|去|公园|看|电影|散步|怎么样|好吗',
      models: [
        [
          '没关系，我们去看电影，好吗？',
          'Méi guānxi, wǒmen qù kàn diànyǐng, hǎo ma?',
          'Never mind, shall we go and see a film?',
        ],
        [
          '我们去公园，怎么样？',
          'Wǒmen qù gōngyuán, zěnmeyàng?',
          'How about going to the park?',
        ],
      ],
      needs: [
        ['Names a new plan', '去', '看', '喝', '吃'],
        ['Asks if the friend agrees', '怎么样', '好吗', '吧'],
      ],
    }),
    say('role/xiaoyu', {
      scene:
        'You are Xiaoyu. A walk in this rain? Say that it won’t work, and give a reason.',
      before: [6],
      original: [7],
      hint: '不行, then the rain, the cold or the umbrella (雨伞).',
      tiles: '不行|下雨|了|太|冷|我|没有|雨伞|的',
      models: [
        [
          '不行，下雨了，我没有雨伞。',
          'Bù xíng, xià yǔ le, wǒ méiyǒu yǔsǎn.',
          'That won’t work, it’s raining, and I have no umbrella.',
        ],
        [
          '太冷了，我不想去。',
          'Tài lěng le, wǒ bù xiǎng qù.',
          'It’s too cold, I don’t want to go.',
        ],
      ],
      needs: [
        [
          'Says no',
          '不行',
          '不想',
          '不去',
          '不好',
          '!太好了',
          '!好啊',
          '!可以',
        ],
        ['Gives a reason', '雨', '冷', '~伞'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/suggests',
      'What does the new friend suggest?',
      [
        'Going to the cinema at the weekend',
        'Going to the beach at half past four',
        'Learning Thai together',
        'Having dinner at the night market',
      ],
      13,
    ),
    about(
      'scene/answer',
      'How does the narrator take it?',
      [
        'Very gladly',
        'With a polite refusal',
        'With another plan',
        'Without an answer',
      ],
      14,
      { why: '太好了！ is “great!” Here 太 has nothing bad in it.' },
    ),
    about(
      'scene/half-past-four',
      'Why does the narrator mention half past four?',
      [
        'The narrator is free after that',
        'The film starts then',
        'It gets dark then',
        'The cinema closes then',
      ],
      14,
    ),
    reply(
      'scene/replace',
      'What could the friend say instead of 怎么样？ here?',
      ['好吗？', '是谁？', '太好了！', '在哪儿？'],
      13,
      { why: 'Both 好吗？ and 怎么样？ after a plan ask “shall we?”' },
    ),
  ],
  challenge: [
    say('challenge/plan-b', {
      scene:
        'In Pattaya the answer was “great!” But where you live it is cold and wet. Turn the swimming down, give the reason and suggest a plan of your own.',
      cue: {
        zh: '周末我们一起去游泳，怎么样？',
        py: 'Zhōumò wǒmen yìqǐ qù yóuyǒng, zěnmeyàng?',
        en: 'How about going swimming together this weekend?',
      },
      hint: 'The reason with 太……了, then a plan with 怎么样？',
      tiles: '天气|太|冷|了|我们|去|看|电影|喝|茶|怎么样|好吗',
      models: [
        [
          '天气太冷了。我们去看电影，怎么样？',
          'Tiānqì tài lěng le. Wǒmen qù kàn diànyǐng, zěnmeyàng?',
          'The weather is too cold. How about going to see a film?',
        ],
        [
          '太冷了，我们一起喝茶，好吗？',
          'Tài lěng le, wǒmen yìqǐ hē chá, hǎo ma?',
          'It’s too cold. Shall we have tea together?',
        ],
      ],
      needs: [
        ['Gives the reason', '冷', '雨', '雪', '天气不好', '!天气很好'],
        ['Suggests another plan', '去', '看', '喝', '吃', '玩'],
        ['Asks if the friend agrees', '怎么样', '好吗', '吧'],
      ],
    }),
    say('challenge/invite', {
      scene:
        'Now you do the inviting. It is your week in Pattaya, and a friend has come to see you. Suggest eating seafood (海鲜) at the night market (夜市) this evening, and ask what your friend thinks.',
      hint: 'When, together, where, what to do. The question comes last.',
      tiles: '晚上|我们|一起|去|夜市|吃|海鲜|海边|怎么样|好吗|太|了',
      models: [
        [
          '晚上我们一起去夜市吃海鲜，怎么样？',
          'Wǎnshang wǒmen yìqǐ qù yèshì chī hǎixiān, zěnmeyàng?',
          'How about going to the night market together this evening to eat seafood?',
        ],
        [
          '我们晚上去夜市吃海鲜，好吗？',
          'Wǒmen wǎnshang qù yèshì chī hǎixiān, hǎo ma?',
          'Shall we go to the night market this evening and eat seafood?',
        ],
      ],
      needs: [
        ['Says when', '晚上'],
        ['Says where and what', '夜市', '海鲜'],
        ['Asks what the friend thinks', '怎么样', '好吗', '吧'],
      ],
    }),
  ],
};
