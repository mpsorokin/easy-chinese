// Reading story "can-my-brother-cook".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const canMyBrotherCook: StorySource = {
  id: 'can-my-brother-cook',
  titleZh: '哥哥会做饭吗？',
  titleEn: 'Can My Brother Cook?',
  titlePinyin: 'Gēge huì zuòfàn ma?',
  lessons: [2, 6],
  newWords: [
    '星期天',
    '哥哥',
    '中午',
    '面条儿',
    '可是',
    '会',
    '做饭',
    '学',
    '菜',
    '超市',
    '一些',
    '鸡蛋',
    '回家',
    '一起',
    '好吃',
  ],
  lines: [
    {
      segmented: '星期天|，|我|和|哥哥|都|在|家|。',
      pinyin: 'Xīngqītiān, wǒ hé gēge dōu zài jiā.',
      en: 'On Sunday, my older brother and I are both at home.',
    },
    {
      segmented: '中午|，|我们|想|吃|面条儿|。|可是|妈妈|不|在|家|。',
      pinyin: 'Zhōngwǔ, wǒmen xiǎng chī miàntiáor. Kěshì māma bú zài jiā.',
      en: 'At noon, we want to eat noodles. But Mom isn’t at home.',
    },
    {
      segmented: '我|问|哥哥|：“|你|会|做饭|吗|？”',
      pinyin: 'Wǒ wèn gēge: “Nǐ huì zuòfàn ma?”',
      en: 'I ask my brother, “Can you cook?”',
    },
    {
      segmented: '哥哥|说|：“|我|会|做饭|，|也|会|做|面条儿|。”',
      pinyin: 'Gēge shuō: “Wǒ huì zuòfàn, yě huì zuò miàntiáor.”',
      en: 'My brother says, “I can cook, and I can make noodles too.”',
    },
    {
      segmented: '我|很|高兴|：“|太|好|了|！|我|也|想|学|。”',
      pinyin: 'Wǒ hěn gāoxìng: “Tài hǎo le! Wǒ yě xiǎng xué.”',
      en: 'I’m happy: “Great! I want to learn too.”',
    },
    {
      segmented: '哥哥|说|：“|我们|家|没有|菜|。|你|去|超市|买|一些|吧|。”',
      pinyin: 'Gēge shuō: “Wǒmen jiā méiyǒu cài. Nǐ qù chāoshì mǎi yìxiē ba.”',
      en: 'My brother says, “We don’t have any vegetables at home. Go and buy some at the supermarket.”',
    },
    {
      segmented: '我|买|了|菜|，|还|买|了|两|个|鸡蛋|。',
      pinyin: 'Wǒ mǎi le cài, hái mǎi le liǎng ge jīdàn.',
      en: 'I buy vegetables and two eggs.',
    },
    {
      segmented: '回家|以后|，|我|和|哥哥|一起|做饭|。',
      pinyin: 'Huí jiā yǐhòu, wǒ hé gēge yìqǐ zuòfàn.',
      en: 'After I get home, my brother and I cook together.',
    },
    {
      segmented: '哥哥|问|：“|你|喜欢|吃|吗|？”|我|说|：“|喜欢|！|真|好吃|！”',
      pinyin: 'Gēge wèn: “Nǐ xǐhuan chī ma?” Wǒ shuō: “Xǐhuan! Zhēn hǎochī!”',
      en: 'My brother asks, “Do you like it?” I say, “Yes! It’s really delicious!”',
    },
    {
      segmented:
        '晚上|妈妈|回家|了|。|我|说|：“|妈妈|，|明天|我|也|会|做|面条儿|！”',
      pinyin:
        'Wǎnshang māma huí jiā le. Wǒ shuō: “Māma, míngtiān wǒ yě huì zuò miàntiáor!”',
      en: 'In the evening, Mom comes home. I say, “Mom, tomorrow I’ll be able to make noodles too!”',
    },
  ],
};
