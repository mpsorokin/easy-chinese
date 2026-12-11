// Reading story "an-expensive-phone".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const anExpensivePhone: StorySource = {
  id: 'an-expensive-phone',
  titleZh: '一个太贵的手机',
  titleEn: 'A Phone That Is Too Expensive',
  titlePinyin: 'Yí ge tài guì de shǒujī',
  lessons: [4, 6],
  newWords: [
    '昨天',
    '星期六',
    '超市',
    '东西',
    '旁边',
    '手机',
    '店',
    '新',
    '喜欢',
    '黑色',
    '漂亮',
    '但是',
    '贵',
    '钱',
    '所以',
  ],
  lines: [
    {
      segmented: '昨天|是|星期六|。',
      pinyin: 'Zuótiān shì xīngqīliù.',
      en: 'Yesterday was Saturday.',
    },
    {
      segmented: '王明|去|超市|买|东西|。',
      pinyin: 'Wáng Míng qù chāoshì mǎi dōngxi.',
      en: 'Wang Ming went to the supermarket to buy some things.',
    },
    {
      segmented: '超市|旁边|有|一|家|手机|店|。',
      pinyin: 'Chāoshì pángbiān yǒu yì jiā shǒujī diàn.',
      en: 'There was a phone shop next to the supermarket.',
    },
    {
      segmented: '店|里|有|很|多|新|手机|。',
      pinyin: 'Diàn lǐ yǒu hěn duō xīn shǒujī.',
      en: 'The shop had lots of new phones.',
    },
    {
      segmented: '王明|喜欢|一|个|黑色|的|手机|。',
      pinyin: 'Wáng Míng xǐhuan yí ge hēisè de shǒujī.',
      en: 'Wang Ming liked a black phone.',
    },
    {
      segmented: '这个|手机|很|漂亮|，|但是|太|贵|了|。',
      pinyin: 'Zhège shǒujī hěn piàoliang, dànshì tài guì le.',
      en: 'The phone looked nice, but it was too expensive.',
    },
    {
      segmented: '他|没有|那么|多|钱|，|所以|没有|买|。',
      pinyin: 'Tā méiyǒu nàme duō qián, suǒyǐ méiyǒu mǎi.',
      en: 'He didn’t have that much money, so he didn’t buy it.',
    },
    {
      segmented:
        '他|给|姐姐|打电话|，|问|：“|你|知道|哪里|有|便宜|一点|的|手机|吗|？”',
      pinyin:
        'Tā gěi jiějie dǎ diànhuà, wèn: “Nǐ zhīdào nǎlǐ yǒu piányi yìdiǎn de shǒujī ma?”',
      en: 'He called his older sister and asked, “Do you know where I can find a cheaper phone?”',
    },
    {
      segmented: '姐姐|说|：“|我|知道|一|家|店|。',
      pinyin: 'Jiějie shuō: “Wǒ zhīdào yì jiā diàn.',
      en: 'His sister said, “I know a shop.',
    },
    {
      segmented: '我们|明天|一起|去|吧|！”',
      pinyin: 'Wǒmen míngtiān yìqǐ qù ba!”',
      en: 'Let’s go together tomorrow!”',
    },
  ],
};
