// Reading story "where-is-my-phone".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const whereIsMyPhone: StorySource = {
  id: 'where-is-my-phone',
  level: 'HSK 1+',
  titleZh: '我的手机在哪儿？',
  titleEn: 'Lost Phone',
  titlePinyin: 'Wǒ de shǒujī zài nǎr?',
  newWords: [
    '早上',
    '朋友',
    '打电话',
    '可是',
    '手机',
    '哪儿',
    '桌子',
    '没有',
    '包',
    '妈妈',
    '看见',
    '床',
    '找到',
    '高兴',
  ],
  lines: [
    {
      segmented: '早上|我|想|给|朋友|打电话|。',
      pinyin: 'Zǎoshang wǒ xiǎng gěi péngyou dǎ diànhuà.',
      en: 'In the morning, I want to call my friend.',
    },
    {
      segmented: '可是|我|的|手机|在|哪儿|？',
      pinyin: 'Kěshì wǒ de shǒujī zài nǎr?',
      en: 'But where is my phone?',
    },
    {
      segmented: '我|看|桌子|上|，|没有|手机|。',
      pinyin: 'Wǒ kàn zhuōzi shàng, méiyǒu shǒujī.',
      en: 'I look on the table. The phone is not there.',
    },
    {
      segmented: '我|看|包|里|，|也|没有|。',
      pinyin: 'Wǒ kàn bāo lǐ, yě méiyǒu.',
      en: 'I look in my bag. It is not there either.',
    },
    {
      segmented: '我|问|妈妈|：“|你|看见|我|的|手机|了|吗|？”',
      pinyin: 'Wǒ wèn māma: “Nǐ kànjiàn wǒ de shǒujī le ma?”',
      en: 'I ask Mom, “Have you seen my phone?”',
    },
    {
      segmented: '妈妈|说|：“|你|的|手机|在|床|上|。”',
      pinyin: 'Māma shuō: “Nǐ de shǒujī zài chuáng shàng.”',
      en: 'Mom says, “Your phone is on the bed.”',
    },
    {
      segmented: '我|找到|手机|了|，|很|高兴|。',
      pinyin: 'Wǒ zhǎodào shǒujī le, hěn gāoxìng.',
      en: 'I find my phone and feel very happy.',
    },
  ],
};
