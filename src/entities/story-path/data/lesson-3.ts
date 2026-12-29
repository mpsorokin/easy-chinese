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

// the-student-who-isnt-a-student, my-new-friend
export const tasks: ChapterTasks = {
  vocabulary: words('老师', 'en:是', '不是', 'en:您', 'sound:谁', 'en:法国人'),
  translation: [
    meaning(
      'translation/country',
      ['您是哪国人？', 'Nín shì nǎ guó rén?'],
      [
        'What country are you from?',
        'Are you a foreigner?',
        'Who is this person?',
        'What language do you speak?',
      ],
      { why: '您 is the polite “you”. The word order is the same as with 你.' },
    ),
    express(
      'translation/not-teacher',
      'He is not a teacher.',
      ['他不是老师。', '他是不老师。', '他不老师。', '他是老师吗？'],
      'Tā bú shì lǎoshī.',
      { why: '不 stands before 是, and 是 cannot be left out.' },
    ),
    meaning(
      'translation/is-he-french',
      ['他是法国人吗？', 'Tā shì Fǎguó rén ma?'],
      [
        'Is he French?',
        'He is French.',
        'Is he in France?',
        'Does he speak French?',
      ],
    ),
    express(
      'translation/student-too',
      'I am a student too.',
      ['我也是学生。', '我是也学生。', '我也学生。', '也我是学生。'],
      'Wǒ yě shì xuésheng.',
      { why: '也 comes after the person and before 是.' },
    ),
  ],
  build: [
    build(
      'build/not-teacher',
      'I am not a teacher. I am a student.',
      '我|不|是|老师，|我|是|学生。',
      'Wǒ bú shì lǎoshī, wǒ shì xuésheng.',
      {
        also: ['我是学生我不是老师'],
        hint: 'First what you are not, then what you are.',
      },
    ),
    build(
      'build/excuse-me',
      'Excuse me, what country are you from?',
      '请问，|您|是|哪|国|人？',
      'Qǐngwèn, nín shì nǎ guó rén?',
      { extra: ['谁'], hint: 'Open politely, then ask.' },
    ),
    build(
      'build/david',
      'He is French, and his name is David.',
      '他|是|法国人，|他|叫|大卫。',
      'Tā shì Fǎguó rén, tā jiào Dàwèi.',
      { also: ['他叫大卫他是法国人'] },
    ),
  ],
  connection: [
    sameAs(
      'connection/not-but',
      '他不是工人，他是医生。',
      [8, 7, 10],
      'David puts two short sentences side by side: what he is not, and what he is.',
      'Look for 不是 followed by 是.',
    ),
    sameAs(
      'connection/country',
      '您是哪国人？',
      [11, 13, 9],
      'Lin Na opens with 请问, “excuse me, may I ask”. The question itself is the one from the lesson.',
    ),
    notice(
      'connection/polite-you',
      'Why does Lin Na say 您 to David, and not 你?',
      [
        'He is older than her and a stranger',
        'He comes from France',
        'She is talking to several people',
        'He is her good friend',
      ],
      '您 shows respect to one person: someone older, a teacher, a stranger.',
      11,
    ),
  ],
  plot: [
    about(
      'plot/stand-up',
      'Why does the whole class stand up?',
      [
        'They think the man is their teacher',
        'The lesson is over',
        'They know him from a film',
        'He asks them to',
      ],
      7,
    ),
    about(
      'plot/says-at-once',
      'What does David say about himself?',
      [
        'That he is a student, like them',
        'That he is a new teacher',
        'That he is lost',
        'That he is a doctor',
      ],
      8,
    ),
    about(
      'plot/arrived',
      'What do we learn when Lin Na asks him?',
      [
        'He is French and came to Beijing last week',
        'He is French and has lived in Beijing for years',
        'He is Chinese and studied in France',
        'He is English and teaches French',
      ],
      12,
    ),
    about(
      'plot/practice',
      'Why does David look and speak so much like a teacher?',
      [
        'He is an actor who will play a Chinese teacher',
        'He was a teacher in France',
        'He wants to make fun of the class',
        'Teacher Yang asked him to teach that day',
      ],
      18,
    ),
  ],
  role: [
    say('role/david', {
      scene:
        'You are David. You walk in, and the class greets you as the teacher. Ask them to sit down, and say who you really are.',
      before: [7],
      original: [8],
      hint: '请坐 for “please sit”, then 不是 and 是.',
      tiles: '请坐|我|不|是|老师|也|学生',
      models: [
        [
          '请坐！我不是老师，我是学生。',
          'Qǐng zuò! Wǒ bú shì lǎoshī, wǒ shì xuésheng.',
          'Please sit down! I’m not a teacher, I’m a student.',
        ],
      ],
      needs: [
        ['Says who you are not', '不是老师', '!是老师'],
        ['Says who you are', '是学生'],
      ],
    }),
    say('role/lin-na', {
      scene:
        'You are Lin Na. This stranger is a student, but he looks like a teacher. Ask politely what country he is from.',
      before: [10],
      original: [11],
      hint: 'Open with 请问 and use the polite “you”.',
      tiles: '请问|您|你|是|哪|国|人|谁',
      models: [
        ['您是哪国人？', 'Nín shì nǎ guó rén?', 'What country are you from?'],
        [
          '请问，您从哪儿来？',
          'Qǐngwèn, nín cóng nǎr lái?',
          'Excuse me, where do you come from?',
        ],
      ],
      needs: [
        ['Is polite', '您', '请问'],
        ['Asks about the country', '哪国', '哪儿', '哪里'],
      ],
    }),
  ],
  scene: [
    about(
      'scene/wang-ming',
      'Who is Wang Ming?',
      [
        'Anna’s Chinese teacher',
        'Anna’s classmate',
        'A student from France',
        'Anna’s roommate',
      ],
      4,
    ),
    reply(
      'scene/true',
      'Which sentence is true?',
      [
        '安娜是学生，不是老师。',
        '安娜是老师，不是学生。',
        '安娜不是法国人。',
        '王明是安娜的同学。',
      ],
      3,
    ),
    about(
      'scene/studies',
      'What is Anna doing in China?',
      [
        'Studying Chinese',
        'Teaching French',
        'Working in a shop',
        'Visiting a friend',
      ],
      3,
    ),
    reply(
      'scene/ask-anna',
      'You meet Anna, a student of your own age. Ask where she is from.',
      ['你是哪国人？', '你是谁？', '你是哪人国？', '你叫什么名字？'],
      {
        zh: '你是哪国人？',
        py: 'Nǐ shì nǎ guó rén?',
        en: 'What country are you from?',
      },
      { why: 'Between students 你 is enough.' },
    ),
  ],
  challenge: [
    say('challenge/another-anna', {
      scene:
        'Introduce another Anna to your friends. This one is German, and she is not a student: she is a doctor.',
      hint: '德国人 and 医生 are both in your lesson. Use 不是……，是……',
      tiles: '她|叫|安娜|是|德国人|不|学生|医生|法国人',
      models: [
        [
          '她叫安娜，她是德国人。她不是学生，她是医生。',
          'Tā jiào Ānnà, tā shì Déguó rén. Tā bú shì xuésheng, tā shì yīshēng.',
          'Her name is Anna, and she is German. She is not a student, she is a doctor.',
        ],
      ],
      needs: [
        ['Says where she is from', '德国'],
        ['Says what she is not', '不是学生', '!是学生'],
        ['Says what she does', '医生'],
      ],
    }),
    say('challenge/your-teacher', {
      scene:
        'Your friend thinks that the woman in the photo is your doctor. She is your teacher. Put it right.',
      cue: {
        zh: '她是你的医生吗？',
        py: 'Tā shì nǐ de yīshēng ma?',
        en: 'Is she your doctor?',
      },
      hint: 'You can start your answer with just 不是.',
      tiles: '不|是|她|我|的|老师|医生',
      models: [
        [
          '不是，她是我的老师。',
          'Bú shì, tā shì wǒ de lǎoshī.',
          'No, she is my teacher.',
        ],
      ],
      needs: [
        ['Says no', '不是', '!是我的医生'],
        ['Says who she is', '老师'],
      ],
    }),
  ],
};
