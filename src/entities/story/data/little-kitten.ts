// Reading story "little-kitten".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const littleKitten: StorySource = {
  id: 'little-kitten',
  level: 'HSK 1+',
  titleZh: '门外的小猫',
  titleEn: 'Little Kitten',
  titlePinyin: 'Mén wài de xiǎo māo',
  newWords: [
    '早上',
    '门口',
    '看见',
    '只',
    '小猫',
    '可爱',
    '眼睛',
    '水',
    '吃的',
    '旁边',
    '让',
    '住',
    '找找',
    '家人',
    '照顾',
  ],
  lines: [
    {
      segmented: '今天|早上|，|我|在|门口|看见|一|只|小猫|。',
      pinyin: 'Jīntiān zǎoshang, wǒ zài ménkǒu kànjiàn yì zhī xiǎo māo.',
      en: 'This morning, I see a kitten by the door.',
    },
    {
      segmented: '小猫|很|小|，|也|很|可爱|。',
      pinyin: 'Xiǎo māo hěn xiǎo, yě hěn kě’ài.',
      en: 'The kitten is very small and cute.',
    },
    {
      segmented: '它|的|眼睛|很|大|。',
      pinyin: 'Tā de yǎnjing hěn dà.',
      en: 'Its eyes are big.',
    },
    {
      segmented: '我|给|它|一|些|水|和|吃的|。',
      pinyin: 'Wǒ gěi tā yìxiē shuǐ hé chī de.',
      en: 'I give it some water and food.',
    },
    {
      segmented: '小猫|吃|了|东西|，|坐|在|我|旁边|。',
      pinyin: 'Xiǎo māo chī le dōngxi, zuò zài wǒ pángbiān.',
      en: 'The kitten eats and sits beside me.',
    },
    {
      segmented: '我|问|妈妈|：“|我们|可以|让|它|住|在|家|里|吗|？”',
      pinyin: 'Wǒ wèn māma: “Wǒmen kěyǐ ràng tā zhù zài jiā lǐ ma?”',
      en: 'I ask Mom, “Can we let it live at home?”',
    },
    {
      segmented: '妈妈|说|：“|可以|，|我们|先|找找|它|的|家人|。”',
      pinyin: 'Māma shuō: “Kěyǐ, wǒmen xiān zhǎozhao tā de jiārén.”',
      en: 'Mom says, “Yes. Let’s first look for its family.”',
    },
    {
      segmented: '我们|一起|照顾|小猫|。',
      pinyin: 'Wǒmen yìqǐ zhàogù xiǎo māo.',
      en: 'We take care of the kitten together.',
    },
  ],
};
