import {
  about,
  build,
  express,
  meaning,
  notice,
  sameAs,
  say,
  words,
  type ChapterTasks,
} from '@/entities/story-path/model/tasks.ts';

// can-my-brother-cook, my-phone-is-broken
export const tasks: ChapterTasks = {
  vocabulary: words('会', 'en:需要', '坏', 'en:能', 'sound:看', 'en:一点'),
  translation: [
    meaning(
      'translation/can-cook',
      ['你会做饭吗？', 'Nǐ huì zuò fàn ma?'],
      [
        'Can you cook?',
        'Are you cooking now?',
        'Would you like to eat?',
        'Have you already eaten?',
      ],
      { why: '会 is for what one has learned: cooking, driving, a language.' },
    ),
    express(
      'translation/help-me',
      'Can you help me?',
      ['你能帮我吗？', '你能我帮吗？', '你帮能我吗？', '你会我帮吗？'],
      'Nǐ néng bāng wǒ ma?',
      { why: '能 stands before the action, 帮 (to help).' },
    ),
    meaning(
      'translation/have-a-look',
      ['你能看看吗？', 'Nǐ néng kànkan ma?'],
      [
        'Could you have a look?',
        'Have you seen it?',
        'Do you like reading?',
        'What are you looking at?',
      ],
      { why: 'A doubled verb makes a request light: 看看 is “take a look”.' },
    ),
    express(
      'translation/need-water',
      'I need a little water.',
      ['我需要一点水。', '我需要水一点。', '我一点需要水。', '我会一点水。'],
      'Wǒ xūyào yìdiǎn shuǐ.',
      { why: '一点 stands before the thing.' },
    ),
  ],
  build: [
    build(
      'build/can-cook-too',
      'I can cook, and I can make noodles too.',
      '我|会|做饭，|也|会|做|面条儿。',
      'Wǒ huì zuòfàn, yě huì zuò miàntiáor.',
      { also: ['我会做面条儿也会做饭'], hint: '会 appears twice.' },
    ),
    build(
      'build/phone',
      'My phone is broken. Could you have a look?',
      '我|的|手机|坏|了，|你|能|看看|吗？',
      'Wǒ de shǒujī huài le, nǐ néng kànkan ma?',
      { hint: 'First the problem, then the request.' },
    ),
    build(
      'build/need-vegetables',
      'We need to buy some vegetables.',
      '我们|需要|买|一些|菜。',
      'Wǒmen xūyào mǎi yìxiē cài.',
      { extra: ['会'] },
    ),
  ],
  connection: [
    sameAs(
      'connection/skill',
      '你会开车吗？',
      [3, 9, 5],
      'Driving and cooking are both skills, so both questions use 会.',
      'Look for a question about a skill.',
    ),
    sameAs(
      'connection/also-can',
      '我会说汉语，也会写汉字。',
      [4, 8, 7],
      'One skill, then 也会 and another one.',
    ),
    notice(
      'connection/hui-neng',
      'The narrator asks 你会做饭吗？ Why 会, and not 能?',
      [
        'It is about a skill that one learns',
        'It is about the time they have',
        'It is more polite to a brother',
        'It is about something forbidden',
      ],
      '会 asks if one knows how. 能 asks if it is possible now: time, health, circumstances.',
      3,
    ),
  ],
  plot: [
    about(
      'plot/why-cook',
      'Why do the two of them have to cook?',
      [
        'They want noodles, and Mom is out',
        'It is Mom’s birthday',
        'The restaurant is closed',
        'Their mother is ill',
      ],
      2,
    ),
    about(
      'plot/can-he',
      'What can the brother do?',
      [
        'Cook, noodles included',
        'Cook, but not noodles',
        'Only boil eggs',
        'Nothing in the kitchen',
      ],
      4,
    ),
    about(
      'plot/shopping',
      'What does the brother ask for?',
      [
        'Some vegetables from the supermarket',
        'A phone call to Mom',
        'Money for a restaurant',
        'Help with the dishes',
      ],
      6,
    ),
    about(
      'plot/promise',
      'What has changed by the evening?',
      [
        'The narrator will be able to make noodles too',
        'Mom has learned a new dish',
        'The brother does not want to cook any more',
        'They have run out of eggs',
      ],
      10,
      { why: 'In 明天我也会做 there is both “can” and “will”.' },
    ),
  ],
  role: [
    say('role/narrator', {
      scene:
        'You are the younger one. It is noon, you are both hungry, and Mom is not at home. Ask your brother if he can cook.',
      before: [2],
      original: [3],
      hint: 'Cooking is a skill: 会 or 能?',
      tiles: '哥哥|你|会|能|做饭|做|面条儿|吗',
      models: [
        ['哥哥，你会做饭吗？', 'Gēge, nǐ huì zuòfàn ma?', 'Can you cook?'],
        [
          '你会做面条儿吗？',
          'Nǐ huì zuò miàntiáor ma?',
          'Can you make noodles?',
        ],
      ],
      needs: [['Asks about the skill', '会做', '会不会做']],
    }),
    say('role/brother', {
      scene:
        'You are the brother. You can cook, but there are no vegetables at home. Say so, and send the younger one to the supermarket.',
      before: [5],
      original: [6],
      hint: '没有 or 需要 for the problem. Then 你去……吧 or 你能……吗？',
      tiles: '我们|家|没有|需要|菜|你|去|能|超市|买|一些|吧|吗',
      models: [
        [
          '我们需要菜。你能去超市吗？',
          'Wǒmen xūyào cài. Nǐ néng qù chāoshì ma?',
          'We need vegetables. Can you go to the supermarket?',
        ],
        [
          '家里没有菜，你去买一点吧。',
          'Jiā lǐ méiyǒu cài, nǐ qù mǎi yìdiǎn ba.',
          'There are no vegetables at home, go and buy some.',
        ],
      ],
      needs: [
        ['Says what is missing', '~菜', '!有菜'],
        ['Asks for help', '去', '买'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/request',
      'What does the customer ask the assistant to do?',
      [
        'To have a look at a broken phone',
        'To sell the newest phone',
        'To call a friend',
        'To charge the phone for free',
      ],
      6,
    ),
    about(
      'scene/what-happened',
      'What happened to the phone?',
      [
        'It fell, and now it does not turn on',
        'It fell into water',
        'It was stolen',
        'It is too old for the network',
      ],
      8,
    ),
    notice(
      'scene/neng',
      'The customer says 你能看看吗？ Why 能 this time?',
      [
        'It asks if the assistant could do it now',
        'It asks if the assistant has learned to look',
        'It asks if the assistant wants to look',
        'It says that looking is allowed',
      ],
      'Nobody has to learn how to look. The customer asks a favour, and for that one uses 能.',
      6,
    ),
    about(
      'scene/battery',
      'What is wrong with it?',
      ['The battery', 'The screen', 'The camera', 'Nothing at all'],
      9,
    ),
  ],
  challenge: [
    say('challenge/computer', {
      scene:
        'You are in the same shop, but it is not the phone this time: your computer (电脑) is broken. Greet the assistant, say what is wrong and ask for help.',
      hint: '……坏了, then 你能……吗？',
      tiles: '你好|我|的|电脑|手机|坏|了|你|能|看看|帮|吗',
      models: [
        [
          '你好，我的电脑坏了，你能看看吗？',
          'Nǐ hǎo, wǒ de diànnǎo huài le, nǐ néng kànkan ma?',
          'Hello, my computer is broken. Could you have a look?',
        ],
        [
          '你好，你能帮我吗？我的电脑坏了。',
          'Nǐ hǎo, nǐ néng bāng wǒ ma? Wǒ de diànnǎo huài le.',
          'Hello, can you help me? My computer is broken.',
        ],
      ],
      needs: [
        ['Says what is broken', '电脑坏', '电脑不能', '!电脑没坏'],
        ['Asks for help', '能', '可以', '帮'],
      ],
    }),
    say('challenge/a-little', {
      scene:
        'The assistant is not sure that you understand each other. You speak a little Chinese. Say so.',
      cue: {
        zh: '你会说汉语吗？',
        py: 'Nǐ huì shuō Hànyǔ ma?',
        en: 'Do you speak Chinese?',
      },
      hint: '一点 stands before 汉语.',
      tiles: '我|会|说|一点|汉语|不|能',
      models: [
        [
          '我会说一点汉语。',
          'Wǒ huì shuō yìdiǎn Hànyǔ.',
          'I speak a little Chinese.',
        ],
        [
          '会，我会说一点。',
          'Huì, wǒ huì shuō yìdiǎn.',
          'Yes, I speak a little.',
        ],
      ],
      needs: [
        ['Says that you can', '会'],
        ['Says how much', '一点'],
      ],
    }),
  ],
};
