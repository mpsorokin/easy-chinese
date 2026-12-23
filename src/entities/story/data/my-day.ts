// Reading story "my-day".
import type { ReadingStory } from '@/entities/story/model/storyTypes.ts';

export const myDay: ReadingStory = {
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
  lineCount: 7,
};
