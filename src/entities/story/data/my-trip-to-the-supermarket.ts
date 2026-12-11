// Reading story "my-trip-to-the-supermarket".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const myTripToTheSupermarket: StorySource = {
  id: 'my-trip-to-the-supermarket',
  level: 'HSK 1',
  titleZh: '我去超市',
  titleEn: 'Supermarket',
  titlePinyin: 'Wǒ qù chāoshì',
  newWords: [
    '今天',
    '超市',
    '买',
    '东西',
    '苹果',
    '牛奶',
    '贵',
    '瓶',
    '妈妈',
    '打电话',
    '吃',
    '香蕉',
    '然后',
    '回家',
  ],
  lines: [
    {
      segmented: '今天|我|去|超市|买|东西|。',
      pinyin: 'Jīntiān wǒ qù chāoshì mǎi dōngxi.',
      en: 'Today I go to the supermarket to buy some things.',
    },
    {
      segmented: '我|想|买|苹果|和|牛奶|。',
      pinyin: 'Wǒ xiǎng mǎi píngguǒ hé niúnǎi.',
      en: 'I want to buy apples and milk.',
    },
    {
      segmented: '苹果|很|好|，|也|不|贵|。',
      pinyin: 'Píngguǒ hěn hǎo, yě bú guì.',
      en: 'The apples are good and not expensive.',
    },
    {
      segmented: '我|买|了|三|个|苹果|和|一|瓶|牛奶|。',
      pinyin: 'Wǒ mǎi le sān ge píngguǒ hé yì píng niúnǎi.',
      en: 'I buy three apples and a bottle of milk.',
    },
    {
      segmented: '妈妈|打电话|给|我|。',
      pinyin: 'Māma dǎ diànhuà gěi wǒ.',
      en: 'Mom calls me.',
    },
    {
      segmented: '她|也|想|吃|香蕉|。',
      pinyin: 'Tā yě xiǎng chī xiāngjiāo.',
      en: 'She would also like some bananas.',
    },
    {
      segmented: '我|买|了|香蕉|，|然后|回家|。',
      pinyin: 'Wǒ mǎi le xiāngjiāo, ránhòu huí jiā.',
      en: 'I buy bananas and then go home.',
    },
  ],
};
