// Reading story "my-day".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const myDay: StorySource = {
  id: 'my-day',
  level: 'HSK 1',
  titleZh: '我的一天',
  titleEn: 'My Day',
  titlePinyin: 'Wǒ de yì tiān',
  newWords: [
    '每天',
    '点',
    '起床',
    '早上',
    '喝',
    '茶',
    '鸡蛋',
    '工作',
    '中午',
    '吃饭',
    '下午',
    '晚上',
    '学习',
    '汉语',
    '睡觉',
  ],
  lines: [
    {
      segmented: '我|每天|七|点|起床|。',
      pinyin: 'Wǒ měitiān qī diǎn qǐchuáng.',
      en: 'I get up at seven every day.',
    },
    {
      segmented: '早上|我|喝|茶|，|吃|鸡蛋|。',
      pinyin: 'Zǎoshang wǒ hē chá, chī jīdàn.',
      en: 'In the morning, I drink tea and eat an egg.',
    },
    {
      segmented: '八|点|我|去|工作|。',
      pinyin: 'Bā diǎn wǒ qù gōngzuò.',
      en: 'At eight, I go to work.',
    },
    {
      segmented: '中午|我|和|朋友|一起|吃饭|。',
      pinyin: 'Zhōngwǔ wǒ hé péngyou yìqǐ chīfàn.',
      en: 'At noon, I eat with a friend.',
    },
    {
      segmented: '下午|我|在|家|工作|。',
      pinyin: 'Xiàwǔ wǒ zài jiā gōngzuò.',
      en: 'In the afternoon, I work at home.',
    },
    {
      segmented: '晚上|我|学习|汉语|，|也|看|书|。',
      pinyin: 'Wǎnshang wǒ xuéxí Hànyǔ, yě kàn shū.',
      en: 'In the evening, I study Chinese and read.',
    },
    {
      segmented: '十|点|我|睡觉|。',
      pinyin: 'Shí diǎn wǒ shuìjiào.',
      en: 'I go to sleep at ten.',
    },
  ],
};
