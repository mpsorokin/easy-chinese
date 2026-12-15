// The speech radical 讠, as on the radical page of the lesson 7 worksheet.
import type { Radical } from '@/entities/radical/model/types.ts';

export const yan: Radical = {
  id: 'yan',
  form: '讠',
  leadingStrokes: 2,
  full: '言',
  name: '言字旁',
  py: 'yánzìpáng',
  en: 'speech, words',
  chars: [
    {
      c: '说',
      part: '兑',
      py: 'shuō',
      en: 'to speak, to say',
      examples: [
        { zh: '你说什么？', py: 'nǐ shuō shén me?', en: 'What did you say?' },
        {
          zh: '他会说中文。',
          py: 'tā huì shuō zhōng wén.',
          en: 'He can speak Chinese.',
        },
        {
          zh: '请再说一遍。',
          py: 'qǐng zài shuō yí biàn.',
          en: 'Please say it again.',
        },
      ],
    },
    {
      c: '话',
      part: '舌',
      py: 'huà',
      en: 'speech, words',
      examples: [
        {
          zh: '我给妈妈打电话。',
          py: 'wǒ gěi mā ma dǎ diàn huà.',
          en: 'I am calling my mom.',
        },
        {
          zh: '他不喜欢说话。',
          py: 'tā bù xǐ huan shuō huà.',
          en: 'He does not like to talk.',
        },
        {
          zh: '这句话是什么意思？',
          py: 'zhè jù huà shì shén me yì si?',
          en: 'What does this sentence mean?',
        },
      ],
    },
    {
      c: '语',
      part: '吾',
      py: 'yǔ',
      en: 'language',
      examples: [
        {
          zh: '我在学汉语。',
          py: 'wǒ zài xué hàn yǔ.',
          en: 'I am learning Chinese.',
        },
        {
          zh: '你会说英语吗？',
          py: 'nǐ huì shuō yīng yǔ ma?',
          en: 'Can you speak English?',
        },
        {
          zh: '日语难不难？',
          py: 'rì yǔ nán bu nán?',
          en: 'Is Japanese hard?',
        },
      ],
    },
    {
      c: '请',
      part: '青',
      py: 'qǐng',
      en: 'please; to invite',
      examples: [
        { zh: '请坐。', py: 'qǐng zuò.', en: 'Please sit down.' },
        { zh: '请喝茶。', py: 'qǐng hē chá.', en: 'Please have some tea.' },
        {
          zh: '我请你吃饭。',
          py: 'wǒ qǐng nǐ chī fàn.',
          en: 'I will treat you to a meal.',
        },
      ],
    },
    {
      c: '谢',
      part: '射',
      py: 'xiè',
      en: 'to thank',
      examples: [
        {
          zh: '谢谢你的帮助。',
          py: 'xiè xie nǐ de bāng zhù.',
          en: 'Thank you for your help.',
        },
        { zh: '不用谢。', py: 'bú yòng xiè.', en: 'You are welcome.' },
        {
          zh: '我很感谢你。',
          py: 'wǒ hěn gǎn xiè nǐ.',
          en: 'I am very grateful to you.',
        },
      ],
    },
    {
      c: '认',
      part: '人',
      py: 'rèn',
      en: 'to recognize',
      examples: [
        { zh: '我认识他。', py: 'wǒ rèn shi tā.', en: 'I know him.' },
        {
          zh: '你认识这个字吗？',
          py: 'nǐ rèn shi zhè ge zì ma?',
          en: 'Do you know this character?',
        },
        {
          zh: '他学习很认真。',
          py: 'tā xué xí hěn rèn zhēn.',
          en: 'He studies very seriously.',
        },
      ],
    },
    {
      c: '识',
      part: '只',
      py: 'shí',
      en: 'to know',
      examples: [
        {
          zh: '很高兴认识你。',
          py: 'hěn gāo xìng rèn shi nǐ.',
          en: 'Nice to meet you.',
        },
        {
          zh: '我们是去年认识的。',
          py: 'wǒ men shì qù nián rèn shi de.',
          en: 'We met last year.',
        },
        {
          zh: '他有很多知识。',
          py: 'tā yǒu hěn duō zhī shi.',
          en: 'He has a lot of knowledge.',
        },
      ],
    },
    {
      c: '读',
      part: '卖',
      py: 'dú',
      en: 'to read',
      examples: [
        {
          zh: '我喜欢读书。',
          py: 'wǒ xǐ huan dú shū.',
          en: 'I like reading books.',
        },
        {
          zh: '请读这个句子。',
          py: 'qǐng dú zhè ge jù zi.',
          en: 'Please read this sentence.',
        },
        {
          zh: '你在哪里读大学？',
          py: 'nǐ zài nǎ lǐ dú dà xué?',
          en: 'Where do you go to university?',
        },
      ],
    },
    {
      c: '课',
      part: '果',
      py: 'kè',
      en: 'lesson, class',
      examples: [
        {
          zh: '我们八点上课。',
          py: 'wǒ men bā diǎn shàng kè.',
          en: 'Our class starts at eight.',
        },
        {
          zh: '今天没有课。',
          py: 'jīn tiān méi yǒu kè.',
          en: 'There is no class today.',
        },
        {
          zh: '这本书有十二课。',
          py: 'zhè běn shū yǒu shí èr kè.',
          en: 'This book has twelve lessons.',
        },
      ],
    },
    {
      c: '谁',
      part: '隹',
      py: 'shéi',
      en: 'who',
      examples: [
        { zh: '他是谁？', py: 'tā shì shéi?', en: 'Who is he?' },
        {
          zh: '谁是你的老师？',
          py: 'shéi shì nǐ de lǎo shī?',
          en: 'Who is your teacher?',
        },
        {
          zh: '这是谁的书？',
          py: 'zhè shì shéi de shū?',
          en: 'Whose book is this?',
        },
      ],
    },
    {
      c: '词',
      part: '司',
      py: 'cí',
      en: 'word',
      examples: [
        {
          zh: '这个词是什么意思？',
          py: 'zhè ge cí shì shén me yì si?',
          en: 'What does this word mean?',
        },
        {
          zh: '我每天学十个生词。',
          py: 'wǒ měi tiān xué shí gè shēng cí.',
          en: 'I learn ten new words every day.',
        },
        {
          zh: '你有词典吗？',
          py: 'nǐ yǒu cí diǎn ma?',
          en: 'Do you have a dictionary?',
        },
      ],
    },
    {
      c: '记',
      part: '己',
      py: 'jì',
      en: 'to remember; to write down',
      examples: [
        { zh: '我记得你。', py: 'wǒ jì de nǐ.', en: 'I remember you.' },
        {
          zh: '别忘记带书。',
          py: 'bié wàng jì dài shū.',
          en: 'Do not forget to bring the book.',
        },
        {
          zh: '他在写日记。',
          py: 'tā zài xiě rì jì.',
          en: 'He is writing a diary.',
        },
      ],
    },
    {
      c: '让',
      part: '上',
      py: 'ràng',
      en: 'to let, to allow',
      examples: [
        {
          zh: '让我想一想。',
          py: 'ràng wǒ xiǎng yi xiǎng.',
          en: 'Let me think.',
        },
        {
          zh: '妈妈让我早点睡觉。',
          py: 'mā ma ràng wǒ zǎo diǎn shuì jiào.',
          en: 'Mom tells me to go to bed early.',
        },
        {
          zh: '老师让我们读课文。',
          py: 'lǎo shī ràng wǒ men dú kè wén.',
          en: 'The teacher has us read the text.',
        },
      ],
    },
  ],
};
