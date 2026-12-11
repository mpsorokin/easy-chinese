// Reading story "at-the-coffee-shop".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const atTheCoffeeShop: StorySource = {
  id: 'at-the-coffee-shop',
  level: 'HSK 1+',
  titleZh: '在咖啡店',
  titleEn: 'Coffee Shop',
  titlePinyin: 'Zài kāfēidiàn',
  newWords: [
    '下午',
    '朋友',
    '咖啡店',
    '喝',
    '杯',
    '咖啡',
    '茶',
    '买',
    '蛋糕',
    '好吃',
    '说话',
    '看',
    '书',
    '高兴',
  ],
  lines: [
    {
      segmented: '今天|下午|我|和|朋友|去|咖啡店|。',
      pinyin: 'Jīntiān xiàwǔ wǒ hé péngyou qù kāfēidiàn.',
      en: 'This afternoon my friend and I go to a coffee shop.',
    },
    {
      segmented: '我|想|喝|一|杯|咖啡|。',
      pinyin: 'Wǒ xiǎng hē yì bēi kāfēi.',
      en: 'I would like a cup of coffee.',
    },
    {
      segmented: '朋友|不|喝|咖啡|，|她|想|喝|茶|。',
      pinyin: 'Péngyou bù hē kāfēi, tā xiǎng hē chá.',
      en: 'My friend does not drink coffee. She would like tea.',
    },
    {
      segmented: '我们|也|买|了|一|个|蛋糕|。',
      pinyin: 'Wǒmen yě mǎi le yí ge dàngāo.',
      en: 'We also buy a cake.',
    },
    {
      segmented: '蛋糕|很|好吃|，|咖啡|也|很|好|喝|。',
      pinyin: 'Dàngāo hěn hǎochī, kāfēi yě hěn hǎo hē.',
      en: 'The cake is delicious, and the coffee tastes good too.',
    },
    {
      segmented: '我们|在|咖啡店|说话|，|看|书|。',
      pinyin: 'Wǒmen zài kāfēidiàn shuōhuà, kàn shū.',
      en: 'We talk and read at the coffee shop.',
    },
    {
      segmented: '今天|我们|都|很|高兴|。',
      pinyin: 'Jīntiān wǒmen dōu hěn gāoxìng.',
      en: 'We are both very happy today.',
    },
  ],
};
