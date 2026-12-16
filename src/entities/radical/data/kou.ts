// The mouth radical 口, as on the radical page of the lesson 9 worksheet.
import type { Radical } from '@/entities/radical/model/types.ts';

export const kou: Radical = {
  id: 'kou',
  form: '口',
  leadingStrokes: 3,
  full: '口',
  name: '口字旁',
  py: 'kǒuzìpáng',
  en: 'mouth',
  chars: [
    {
      c: '吃',
      part: '乞',
      py: 'chī',
      en: 'to eat',
      examples: [
        {
          zh: '我们去吃饭吧。',
          py: 'wǒ men qù chī fàn ba.',
          en: "Let's go and eat.",
        },
        {
          zh: '你想吃什么？',
          py: 'nǐ xiǎng chī shén me?',
          en: 'What do you want to eat?',
        },
        { zh: '我不吃肉。', py: 'wǒ bù chī ròu.', en: 'I do not eat meat.' },
      ],
    },
    {
      c: '喝',
      part: '曷',
      py: 'hē',
      en: 'to drink',
      examples: [
        {
          zh: '我想喝水。',
          py: 'wǒ xiǎng hē shuǐ.',
          en: 'I want to drink some water.',
        },
        {
          zh: '他每天早上喝咖啡。',
          py: 'tā měi tiān zǎo shang hē kā fēi.',
          en: 'He drinks coffee every morning.',
        },
        { zh: '你喝不喝茶？', py: 'nǐ hē bu hē chá?', en: 'Do you drink tea?' },
      ],
    },
    {
      c: '听',
      part: '斤',
      py: 'tīng',
      en: 'to listen',
      examples: [
        {
          zh: '我喜欢听音乐。',
          py: 'wǒ xǐ huan tīng yīn yuè.',
          en: 'I like listening to music.',
        },
        {
          zh: '你听懂了吗？',
          py: 'nǐ tīng dǒng le ma?',
          en: 'Did you understand?',
        },
        {
          zh: '请听我说。',
          py: 'qǐng tīng wǒ shuō.',
          en: 'Please listen to me.',
        },
      ],
    },
    {
      c: '唱',
      part: '昌',
      py: 'chàng',
      en: 'to sing',
      examples: [
        {
          zh: '她很会唱歌。',
          py: 'tā hěn huì chàng gē.',
          en: 'She sings very well.',
        },
        {
          zh: '我们一起唱吧。',
          py: 'wǒ men yì qǐ chàng ba.',
          en: "Let's sing together.",
        },
        {
          zh: '你会唱这首歌吗？',
          py: 'nǐ huì chàng zhè shǒu gē ma?',
          en: 'Can you sing this song?',
        },
      ],
    },
    {
      c: '吗',
      part: '马',
      py: 'ma',
      en: 'question particle',
      examples: [
        { zh: '你好吗？', py: 'nǐ hǎo ma?', en: 'How are you?' },
        {
          zh: '你是学生吗？',
          py: 'nǐ shì xué sheng ma?',
          en: 'Are you a student?',
        },
        {
          zh: '明天你有时间吗？',
          py: 'míng tiān nǐ yǒu shí jiān ma?',
          en: 'Do you have time tomorrow?',
        },
      ],
    },
    {
      c: '呢',
      part: '尼',
      py: 'ne',
      en: 'particle for follow-up questions',
      examples: [
        {
          zh: '我很好，你呢？',
          py: 'wǒ hěn hǎo, nǐ ne?',
          en: 'I am fine, and you?',
        },
        { zh: '我的书呢？', py: 'wǒ de shū ne?', en: 'Where is my book?' },
        { zh: '他在看书呢。', py: 'tā zài kàn shū ne.', en: 'He is reading.' },
      ],
    },
    {
      c: '哪',
      part: '那',
      py: 'nǎ',
      en: 'which',
      examples: [
        {
          zh: '你是哪国人？',
          py: 'nǐ shì nǎ guó rén?',
          en: 'Which country are you from?',
        },
        { zh: '你要哪个？', py: 'nǐ yào nǎ ge?', en: 'Which one do you want?' },
        { zh: '你在哪里？', py: 'nǐ zài nǎ lǐ?', en: 'Where are you?' },
      ],
    },
    {
      c: '吧',
      part: '巴',
      py: 'ba',
      en: 'suggestion particle',
      examples: [
        { zh: '我们走吧。', py: 'wǒ men zǒu ba.', en: "Let's go." },
        {
          zh: '你是老师吧？',
          py: 'nǐ shì lǎo shī ba?',
          en: 'You are a teacher, right?',
        },
        {
          zh: '明天再说吧。',
          py: 'míng tiān zài shuō ba.',
          en: "Let's talk about it tomorrow.",
        },
      ],
    },
    {
      c: '叫',
      part: '丩',
      py: 'jiào',
      en: 'to call; to be called',
      examples: [
        {
          zh: '你叫什么名字？',
          py: 'nǐ jiào shén me míng zi?',
          en: 'What is your name?',
        },
        {
          zh: '我叫小明。',
          py: 'wǒ jiào xiǎo míng.',
          en: 'My name is Xiaoming.',
        },
        {
          zh: '妈妈叫我回家。',
          py: 'mā ma jiào wǒ huí jiā.',
          en: 'Mom calls me home.',
        },
      ],
    },
    {
      c: '咖',
      part: '加',
      py: 'kā',
      en: 'coffee (in 咖啡)',
      examples: [
        {
          zh: '我想喝一杯咖啡。',
          py: 'wǒ xiǎng hē yì bēi kā fēi.',
          en: 'I would like a cup of coffee.',
        },
        {
          zh: '这家咖啡店很小。',
          py: 'zhè jiā kā fēi diàn hěn xiǎo.',
          en: 'This café is very small.',
        },
        {
          zh: '你喜欢喝咖啡吗？',
          py: 'nǐ xǐ huan hē kā fēi ma?',
          en: 'Do you like coffee?',
        },
      ],
    },
    {
      c: '啡',
      part: '非',
      py: 'fēi',
      en: 'coffee (in 咖啡)',
      examples: [
        {
          zh: '咖啡太热了。',
          py: 'kā fēi tài rè le.',
          en: 'The coffee is too hot.',
        },
        {
          zh: '我不喝咖啡。',
          py: 'wǒ bù hē kā fēi.',
          en: 'I do not drink coffee.',
        },
        {
          zh: '我们去咖啡馆吧。',
          py: 'wǒ men qù kā fēi guǎn ba.',
          en: "Let's go to the café.",
        },
      ],
    },
    {
      c: '啊',
      part: '阿',
      py: 'a',
      en: 'exclamation particle',
      examples: [
        { zh: '好啊！', py: 'hǎo a!', en: 'Sure!' },
        {
          zh: '今天天气真好啊！',
          py: 'jīn tiān tiān qì zhēn hǎo a!',
          en: 'What nice weather today!',
        },
        { zh: '你说得对啊。', py: 'nǐ shuō de duì a.', en: 'You are right.' },
      ],
    },
  ],
};
