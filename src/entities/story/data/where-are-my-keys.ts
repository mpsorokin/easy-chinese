// Reading story "where-are-my-keys".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const whereAreMyKeys: StorySource = {
  id: 'where-are-my-keys',
  titleZh: '我的钥匙在哪儿？',
  titleEn: 'Where Are My Keys?',
  titlePinyin: 'Wǒ de yàoshi zài nǎr?',
  lessons: [5, 7],
  newWords: [
    '早上',
    '上班',
    '手机',
    '包',
    '钥匙',
    '妈妈',
    '哪儿',
    '房间',
    '找',
    '找到',
    '哥哥',
    '桌子',
    '谁',
    '旁边',
    '谢谢',
  ],
  lines: [
    {
      segmented: '早上|八|点|，|我|要|去|上班|了|。',
      pinyin: 'Zǎoshang bā diǎn, wǒ yào qù shàngbān le.',
      en: 'It’s eight in the morning, and I’m about to leave for work.',
    },
    {
      segmented: '手机|在|包|里|，|可是|钥匙|不|在|包|里|。',
      pinyin: 'Shǒujī zài bāo lǐ, kěshì yàoshi bú zài bāo lǐ.',
      en: 'My phone is in my bag, but my keys aren’t.',
    },
    {
      segmented: '我|问|妈妈|：“|我|的|钥匙|在|哪儿|？”',
      pinyin: 'Wǒ wèn māma: “Wǒ de yàoshi zài nǎr?”',
      en: 'I ask Mom, “Where are my keys?”',
    },
    {
      segmented: '妈妈|说|：“|在|你|的|房间|里|吗|？”',
      pinyin: 'Māma shuō: “Zài nǐ de fángjiān lǐ ma?”',
      en: 'Mom says, “Are they in your room?”',
    },
    {
      segmented: '我|去|房间|找|钥匙|，|可是|没有|找到|。',
      pinyin: 'Wǒ qù fángjiān zhǎo yàoshi, kěshì méiyǒu zhǎodào.',
      en: 'I go to my room to look for them, but I don’t find them.',
    },
    {
      segmented: '哥哥|问|：“|桌子|上|的|钥匙|是|谁|的|？”',
      pinyin: 'Gēge wèn: “Zhuōzi shàng de yàoshi shì shéi de?”',
      en: 'My older brother asks, “Whose keys are on the table?”',
    },
    {
      segmented: '我|一|看|，|钥匙|就|在|书|旁边|！',
      pinyin: 'Wǒ yí kàn, yàoshi jiù zài shū pángbiān!',
      en: 'I look, and my keys are right beside the book!',
    },
    {
      segmented: '我|说|：“|是|我|的|！|谢谢|你|，|哥哥|！”',
      pinyin: 'Wǒ shuō: “Shì wǒ de! Xièxie nǐ, gēge!”',
      en: 'I say, “They’re mine! Thanks!”',
    },
    {
      segmented: '我|拿|了|钥匙|，|就|去|上班|了|。',
      pinyin: 'Wǒ ná le yàoshi, jiù qù shàngbān le.',
      en: 'I grab my keys and leave for work.',
    },
  ],
};
