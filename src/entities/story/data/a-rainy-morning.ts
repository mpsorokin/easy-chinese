// Reading story "a-rainy-morning".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const aRainyMorning: StorySource = {
  id: 'a-rainy-morning',
  level: 'HSK 1–2',
  titleZh: '一个下雨的早上',
  titleEn: 'Rainy Morning',
  titlePinyin: 'Yí ge xiàyǔ de zǎoshang',
  newWords: [
    '早上',
    '公园',
    '窗外',
    '一会儿',
    '下雨',
    '出门',
    '杯',
    '茶',
    '打电话',
    '早饭',
    '伞',
    '咖啡店',
    '聊天',
    '等',
    '停',
  ],
  lines: [
    {
      segmented: '今天|早上|，|我|想|去|公园|走走|。',
      pinyin: 'Jīntiān zǎoshang, wǒ xiǎng qù gōngyuán zǒuzou.',
      en: 'This morning, I want to take a walk in the park.',
    },
    {
      segmented: '我|看|了|看|窗外|，|天|很|黑|。',
      pinyin: 'Wǒ kàn le kan chuāngwài, tiān hěn hēi.',
      en: 'I look out of the window. The sky is dark.',
    },
    {
      segmented: '一会儿|就|下雨|了|。',
      pinyin: 'Yíhuìr jiù xiàyǔ le.',
      en: 'Soon it starts raining.',
    },
    {
      segmented: '我|没有|出门|，|先|在|家|喝|了|一|杯|茶|。',
      pinyin: 'Wǒ méiyǒu chūmén, xiān zài jiā hē le yì bēi chá.',
      en: 'I stay at home and have a cup of tea first.',
    },
    {
      segmented: '朋友|给|我|打电话|，|问|我|要不要|一起|吃|早饭|。',
      pinyin: 'Péngyou gěi wǒ dǎ diànhuà, wèn wǒ yào bu yào yìqǐ chī zǎofàn.',
      en: 'My friend calls and asks if I would like to have breakfast together.',
    },
    {
      segmented: '我|拿|了|伞|，|走|到|咖啡店|。',
      pinyin: 'Wǒ ná le sǎn, zǒu dào kāfēidiàn.',
      en: 'I take an umbrella and walk to the coffee shop.',
    },
    {
      segmented: '我们|吃饭|、|聊天|，|等|雨|停|了|再|去|公园|。',
      pinyin: 'Wǒmen chīfàn, liáotiān, děng yǔ tíng le zài qù gōngyuán.',
      en: 'We eat and chat, then go to the park after the rain stops.',
    },
  ],
};
