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

// a-stranger-at-my-door, a-new-friend-in-shanghai
export const tasks: ChapterTasks = {
  vocabulary: words('认识', 'en:高兴', '介绍', 'en:问', 'sound:进', 'en:请'),
  translation: [
    meaning(
      'translation/know-him',
      ['你认识他吗？', 'Nǐ rènshi tā ma?'],
      [
        'Do you know him?',
        'Do you like him?',
        'Is he at home?',
        'Can he read?',
      ],
      { why: '认识 is to know a person, or to meet one for the first time.' },
    ),
    express(
      'translation/nice-to-meet',
      'Nice to meet you.',
      ['认识你很高兴。', '你认识很高兴。', '高兴你很认识。', '你很高兴吗？'],
      'Rènshi nǐ hěn gāoxìng.',
      { why: 'First the reason, 认识你, then the feeling, 很高兴.' },
    ),
    meaning(
      'translation/surname',
      ['请问，您贵姓？', 'Qǐngwèn, nín guìxìng?'],
      [
        'Excuse me, may I ask your surname?',
        'Excuse me, how much is it?',
        'Excuse me, who are you looking for?',
        'Excuse me, what is your job?',
      ],
      { why: '贵姓 asks for a surname with respect. The answer is 我姓……' },
    ),
    express(
      'translation/come-in',
      'Please come in and sit down.',
      ['请进，请坐。', '请问，请坐。', '请进，再见。', '请坐，请问。'],
      'Qǐng jìn, qǐng zuò.',
    ),
  ],
  build: [
    build(
      'build/know-gao-fei',
      'Excuse me, do you know Gao Fei?',
      '请问，|你|认识|高飞|吗？',
      'Qǐngwèn, nǐ rènshi Gāo Fēi ma?',
      { hint: 'Start politely.' },
    ),
    build(
      'build/introduce',
      'Let me introduce you: this is my friend Xiaoyu.',
      '我|来|介绍|一下：|这|是|我|的|朋友|小雨。',
      'Wǒ lái jièshào yíxià: zhè shì wǒ de péngyou Xiǎoyǔ.',
      {
        also: ['我来介绍一下这是小雨我的朋友'],
        hint: 'First announce it: 我来介绍一下.',
      },
    ),
    build(
      'build/i-am-gao-fei',
      'I am Gao Fei. Please come in!',
      '我|是|高飞，|请|进！',
      'Wǒ shì Gāo Fēi, qǐng jìn!',
      { also: ['请进我是高飞'] },
    ),
  ],
  connection: [
    sameAs(
      'connection/know',
      '你认识我的朋友吗？',
      [6, 19, 8],
      'The man at the door asks about a person by name: 你认识高飞吗？',
      'Look for 认识.',
    ),
    sameAs(
      'connection/introduce-yourself',
      '我是新来的留学生。',
      [14, 9, 10],
      '我就是高飞 also introduces the speaker. 就 adds: the very person you are looking for.',
      'Who says who they are?',
    ),
    sameAs(
      'connection/invite-in',
      '请进来！',
      [22, 25, 11],
      '请进，请坐 is what you say to a guest at the door.',
    ),
    notice(
      'connection/qingwen',
      'Why does the man start with 请问?',
      [
        'It politely opens a question to a stranger',
        'It means that he is sorry',
        'It asks the student to come out',
        'It is his name',
      ],
      '请问 is only for questions. To say sorry you need 对不起 or 抱歉.',
      6,
    ),
  ],
  plot: [
    about(
      'plot/looking-for',
      'What does the man at the door want?',
      [
        'To find Gao Fei and give something back',
        'To rent the apartment',
        'To ask for a cup of tea',
        'To find Teacher Yang',
      ],
      8,
    ),
    about(
      'plot/never-heard',
      'The narrator says there is no Gao Fei there. Why?',
      [
        'The name is new, and the narrator has not memorized it yet',
        'Gao Fei moved out last week',
        'The narrator is afraid of the man',
        'Gao Fei has asked to be left alone',
      ],
      16,
    ),
    about(
      'plot/textbook',
      'What makes the narrator remember?',
      [
        'The name written on the textbook',
        'A call from the teacher',
        'The man’s voice',
        'A letter under the door',
      ],
      12,
    ),
    about(
      'plot/who-is-he',
      'Who is the man?',
      [
        'The new neighbor from next door',
        'The courier',
        'A teacher',
        'The owner of the apartment',
      ],
      20,
    ),
  ],
  role: [
    say('role/neighbor', {
      scene:
        'You are the man at the door. A student you have never seen opens. Ask politely about Gao Fei.',
      before: [5],
      original: [6],
      hint: '请问 first, then 认识.',
      tiles: '请问|你好|你|认识|高飞|吗|住|这儿',
      models: [
        [
          '你好，请问你认识高飞吗？',
          'Nǐ hǎo, qǐngwèn nǐ rènshi Gāo Fēi ma?',
          'Hello, excuse me, do you know Gao Fei?',
        ],
        [
          '请问，高飞住在这儿吗？',
          'Qǐngwèn, Gāo Fēi zhù zài zhèr ma?',
          'Excuse me, does Gao Fei live here?',
        ],
      ],
      needs: [
        ['Is polite', '请问', '你好'],
        ['Asks about Gao Fei', '~高飞'],
      ],
    }),
    say('role/gao-fei', {
      scene:
        'You are the student. You have just seen your own name on the textbook, and the man is leaving. Open the door, ask him to wait and say who you are.',
      before: [12, 13],
      original: [14],
      hint: '“Wait a moment” is 等一下. Say it politely.',
      tiles: '请|等|一下|我|就|是|高飞|对不起',
      models: [
        [
          '请等一下！我是高飞！',
          'Qǐng děng yíxià! Wǒ shì Gāo Fēi!',
          'Please wait! I’m Gao Fei!',
        ],
        [
          '对不起，我就是高飞！',
          'Duìbuqǐ, wǒ jiù shì Gāo Fēi!',
          'Sorry, I’m Gao Fei!',
        ],
      ],
      needs: [['Says who you are', '是高飞', '叫高飞']],
    }),
  ],
  scene: [
    about(
      'scene/girl',
      'Who sits down next to Xiao Ming?',
      [
        'Xiaoyu, a girl from Shanghai',
        'A colleague from his company',
        'An old friend from Chongqing',
        'The owner of the restaurant',
      ],
      8,
    ),
    reply(
      'scene/her-question',
      'The story says that Xiaoyu asks where he is from. What were her words?',
      ['你从哪儿来？', '你去哪儿？', '你在哪儿？', '你认识谁？'],
      9,
      { why: '从……来 is “to come from …”.' },
    ),
    about(
      'scene/his-answer',
      'What does Xiao Ming tell her?',
      [
        'That he is from Chongqing',
        'That he was born in Shanghai',
        'That he works at the restaurant',
        'That he is waiting for a friend',
      ],
      10,
    ),
    about(
      'scene/get-on',
      'How do we see that they get on well?',
      [
        'They drink tea together and talk a lot',
        'They go to work together',
        'She pays for his meal',
        'He already speaks Shanghainese',
      ],
      11,
    ),
  ],
  challenge: [
    say('challenge/introduce', {
      scene:
        'In the story nobody introduces them. This time you know both. Introduce Xiao Ming to Xiaoyu, and say where he is from.',
      hint: '我来介绍一下, then 这是……',
      tiles: '我|来|介绍|一下|这|是|小明|他|重庆人|我的朋友',
      models: [
        [
          '小雨，我来介绍一下：这是小明，他是重庆人。',
          'Xiǎoyǔ, wǒ lái jièshào yíxià: zhè shì Xiǎomíng, tā shì Chóngqìng rén.',
          'Xiaoyu, let me introduce you: this is Xiao Ming, he is from Chongqing.',
        ],
        [
          '这是我的朋友小明，他是重庆人。',
          'Zhè shì wǒ de péngyou Xiǎomíng, tā shì Chóngqìng rén.',
          'This is my friend Xiao Ming, he is from Chongqing.',
        ],
      ],
      needs: [
        ['Introduces him', '这是', '介绍'],
        ['Says his name', '小明'],
        ['Says where he is from', '重庆'],
      ],
    }),
    say('challenge/nice-to-meet', {
      scene:
        'Now you are Xiao Ming. Greet Xiaoyu, say that it is nice to meet her, and give your name.',
      cue: {
        zh: '你好，我叫小雨。',
        py: 'Nǐ hǎo, wǒ jiào Xiǎoyǔ.',
        en: 'Hello, my name is Xiaoyu.',
      },
      hint: '认识你……',
      tiles: '你好|认识|你|很|高兴|我|叫|小明',
      models: [
        [
          '你好！认识你很高兴。我叫小明。',
          'Nǐ hǎo! Rènshi nǐ hěn gāoxìng. Wǒ jiào Xiǎomíng.',
          'Hello! Nice to meet you. My name is Xiao Ming.',
        ],
        [
          '你好，我是小明。很高兴认识你！',
          'Nǐ hǎo, wǒ shì Xiǎomíng. Hěn gāoxìng rènshi nǐ!',
          'Hello, I’m Xiao Ming. Nice to meet you!',
        ],
      ],
      needs: [
        ['Says that it is nice to meet her', '高兴'],
        ['Gives the name', '小明'],
      ],
    }),
  ],
};
