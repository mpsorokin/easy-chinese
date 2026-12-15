// The water radical 氵, as on the radical page of the lesson 8 worksheet.
import type { Radical } from '@/entities/radical/model/types.ts';

export const shui: Radical = {
  id: 'shui',
  form: '氵',
  leadingStrokes: 3,
  full: '水',
  name: '三点水',
  py: 'sāndiǎnshuǐ',
  en: 'water',
  chars: [
    {
      c: '没',
      part: '殳',
      py: 'méi',
      en: 'not; have not',
      examples: [
        {
          zh: '我没有钱。',
          py: 'wǒ méi yǒu qián.',
          en: 'I do not have money.',
        },
        { zh: '他还没来。', py: 'tā hái méi lái.', en: 'He has not come yet.' },
        { zh: '没关系。', py: 'méi guān xi.', en: 'It does not matter.' },
      ],
    },
    {
      c: '汉',
      part: '又',
      py: 'hàn',
      en: 'Chinese (Han)',
      examples: [
        {
          zh: '汉语很有意思。',
          py: 'hàn yǔ hěn yǒu yì si.',
          en: 'Chinese is very interesting.',
        },
        {
          zh: '你会写汉字吗？',
          py: 'nǐ huì xiě hàn zì ma?',
          en: 'Can you write Chinese characters?',
        },
        {
          zh: '他是汉族人。',
          py: 'tā shì hàn zú rén.',
          en: 'He is Han Chinese.',
        },
      ],
    },
    {
      c: '洗',
      part: '先',
      py: 'xǐ',
      en: 'to wash',
      examples: [
        {
          zh: '我去洗手。',
          py: 'wǒ qù xǐ shǒu.',
          en: 'I am going to wash my hands.',
        },
        {
          zh: '他每天早上洗澡。',
          py: 'tā měi tiān zǎo shang xǐ zǎo.',
          en: 'He showers every morning.',
        },
        {
          zh: '衣服洗好了。',
          py: 'yī fu xǐ hǎo le.',
          en: 'The clothes are washed.',
        },
      ],
    },
    {
      c: '海',
      part: '每',
      py: 'hǎi',
      en: 'sea',
      examples: [
        {
          zh: '我想去海边。',
          py: 'wǒ xiǎng qù hǎi biān.',
          en: 'I want to go to the seaside.',
        },
        {
          zh: '上海很大。',
          py: 'shàng hǎi hěn dà.',
          en: 'Shanghai is very big.',
        },
        {
          zh: '这里的海很美。',
          py: 'zhè lǐ de hǎi hěn měi.',
          en: 'The sea here is beautiful.',
        },
      ],
    },
    {
      c: '河',
      part: '可',
      py: 'hé',
      en: 'river',
      examples: [
        {
          zh: '河里有很多鱼。',
          py: 'hé li yǒu hěn duō yú.',
          en: 'There are many fish in the river.',
        },
        {
          zh: '我们在河边散步。',
          py: 'wǒ men zài hé biān sàn bù.',
          en: 'We take a walk by the river.',
        },
        {
          zh: '这条河很长。',
          py: 'zhè tiáo hé hěn cháng.',
          en: 'This river is very long.',
        },
      ],
    },
    {
      c: '酒',
      part: '酉',
      py: 'jiǔ',
      en: 'alcohol, wine',
      examples: [
        {
          zh: '他不喝酒。',
          py: 'tā bù hē jiǔ.',
          en: 'He does not drink alcohol.',
        },
        {
          zh: '我们住在酒店。',
          py: 'wǒ men zhù zài jiǔ diàn.',
          en: 'We are staying at a hotel.',
        },
        {
          zh: '这瓶酒很贵。',
          py: 'zhè píng jiǔ hěn guì.',
          en: 'This bottle of wine is expensive.',
        },
      ],
    },
    {
      c: '渴',
      part: '曷',
      py: 'kě',
      en: 'thirsty',
      examples: [
        { zh: '我很渴。', py: 'wǒ hěn kě.', en: 'I am very thirsty.' },
        { zh: '你渴不渴？', py: 'nǐ kě bu kě?', en: 'Are you thirsty?' },
        {
          zh: '渴了就喝水。',
          py: 'kě le jiù hē shuǐ.',
          en: 'Drink water when you are thirsty.',
        },
      ],
    },
    {
      c: '法',
      part: '去',
      py: 'fǎ',
      en: 'method; law',
      examples: [
        {
          zh: '我想学法语。',
          py: 'wǒ xiǎng xué fǎ yǔ.',
          en: 'I want to learn French.',
        },
        {
          zh: '这个方法很好。',
          py: 'zhè ge fāng fǎ hěn hǎo.',
          en: 'This method is very good.',
        },
        {
          zh: '你有什么办法？',
          py: 'nǐ yǒu shén me bàn fǎ?',
          en: 'What can we do about it?',
        },
      ],
    },
    {
      c: '清',
      part: '青',
      py: 'qīng',
      en: 'clear',
      examples: [
        {
          zh: '我听不清楚。',
          py: 'wǒ tīng bu qīng chu.',
          en: 'I cannot hear clearly.',
        },
        {
          zh: '河水很清。',
          py: 'hé shuǐ hěn qīng.',
          en: 'The river water is very clear.',
        },
        {
          zh: '请写清楚。',
          py: 'qǐng xiě qīng chu.',
          en: 'Please write clearly.',
        },
      ],
    },
    {
      c: '活',
      part: '舌',
      py: 'huó',
      en: 'to live; alive',
      examples: [
        {
          zh: '我喜欢这里的生活。',
          py: 'wǒ xǐ huan zhè lǐ de shēng huó.',
          en: 'I like the life here.',
        },
        {
          zh: '这条鱼还活着。',
          py: 'zhè tiáo yú hái huó zhe.',
          en: 'This fish is still alive.',
        },
        { zh: '他很活泼。', py: 'tā hěn huó po.', en: 'He is very lively.' },
      ],
    },
    {
      c: '注',
      part: '主',
      py: 'zhù',
      en: 'to pour; to pay attention',
      examples: [
        {
          zh: '请注意安全。',
          py: 'qǐng zhù yì ān quán.',
          en: 'Please be careful.',
        },
        {
          zh: '过马路要注意车。',
          py: 'guò mǎ lù yào zhù yì chē.',
          en: 'Watch for cars when crossing the road.',
        },
        {
          zh: '上课要注意听。',
          py: 'shàng kè yào zhù yì tīng.',
          en: 'Listen carefully in class.',
        },
      ],
    },
    {
      c: '游',
      part: '斿',
      py: 'yóu',
      en: 'to swim; to travel',
      examples: [
        {
          zh: '我喜欢游泳。',
          py: 'wǒ xǐ huan yóu yǒng.',
          en: 'I like swimming.',
        },
        {
          zh: '我们去旅游吧。',
          py: 'wǒ men qù lǚ yóu ba.',
          en: 'Let us go travelling.',
        },
        {
          zh: '他在玩游戏。',
          py: 'tā zài wán yóu xì.',
          en: 'He is playing a game.',
        },
      ],
    },
    {
      c: '泳',
      part: '永',
      py: 'yǒng',
      en: 'to swim',
      examples: [
        { zh: '我会游泳。', py: 'wǒ huì yóu yǒng.', en: 'I can swim.' },
        {
          zh: '他每天去游泳。',
          py: 'tā měi tiān qù yóu yǒng.',
          en: 'He goes swimming every day.',
        },
        {
          zh: '我买了新泳衣。',
          py: 'wǒ mǎi le xīn yǒng yī.',
          en: 'I bought a new swimsuit.',
        },
      ],
    },
  ],
};
