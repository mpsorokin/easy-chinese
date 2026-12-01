// Reading story "why-i-learn-chinese".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const whyILearnChinese: StorySource = {
  id: 'why-i-learn-chinese',
  level: 'HSK 1–2',
  titleZh: '我为什么学汉语？',
  titleEn: 'Learning Chinese',
  titlePinyin: 'Wǒ wèishénme xué Hànyǔ?',
  lines: [
    {
      segmented: '朋友|问|我|：“|你|为什么|学|汉语|？”',
      pinyin: 'Péngyou wèn wǒ: “Nǐ wèishénme xué Hànyǔ?”',
      en: 'A friend asks me, “Why do you study Chinese?”',
    },
    {
      segmented: '我|说|：“|因为|我|觉得|汉语|很|有意思|。”',
      pinyin: 'Wǒ shuō: “Yīnwèi wǒ juéde Hànyǔ hěn yǒuyìsi.”',
      en: 'I say, “Because I find Chinese very interesting.”',
    },
    {
      segmented: '我|喜欢|看|汉字|，|也|喜欢|写|汉字|。',
      pinyin: 'Wǒ xǐhuan kàn Hànzì, yě xǐhuan xiě Hànzì.',
      en: 'I like looking at Chinese characters and writing them.',
    },
    {
      segmented: '每天|我|学|几|个|新|词|。',
      pinyin: 'Měitiān wǒ xué jǐ ge xīn cí.',
      en: 'Every day I learn a few new words.',
    },
    {
      segmented: '有时候|我|听|中文|，|有时候|我|读|故事|。',
      pinyin: 'Yǒushíhou wǒ tīng Zhōngwén, yǒushíhou wǒ dú gùshi.',
      en: 'Sometimes I listen to Chinese, and sometimes I read stories.',
    },
    {
      segmented: '汉语|有|一点|难|，|但是|我|不|着急|。',
      pinyin: 'Hànyǔ yǒu yìdiǎn nán, dànshì wǒ bù zháojí.',
      en: 'Chinese is a little difficult, but I am not in a hurry.',
    },
    {
      segmented: '我|希望|以后|能|用|汉语|和|朋友|聊天|。',
      pinyin: 'Wǒ xīwàng yǐhòu néng yòng Hànyǔ hé péngyou liáotiān.',
      en: 'I hope to chat with friends in Chinese one day.',
    },
  ],
};
