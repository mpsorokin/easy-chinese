// Reading story "evening-after-work".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const eveningAfterWork: StorySource = {
  id: 'evening-after-work',
  titleZh: '下班以后的晚上',
  titleEn: 'An Evening After Work',
  titlePinyin: 'Xiàbān yǐhòu de wǎnshang',
  lessons: [5, 7],
  newWords: [
    '星期五',
    '上班',
    '忙',
    '下午',
    '下班',
    '回家',
    '累',
    '但是',
    '晚上',
    '不用',
    '上课',
    '晚饭',
    '然后',
    '休息',
    '一下',
    '时候',
    '打电话',
    '明天',
    '书店',
    '看看',
    '本',
    '上午',
    '见',
    '早点儿',
  ],
  lines: [
    {
      segmented: '今天|星期五|，|我|上班|很|忙|。',
      pinyin: 'Jīntiān xīngqīwǔ, wǒ shàngbān hěn máng.',
      en: 'Today is Friday, and I’m very busy at work.',
    },
    {
      segmented: '下午|六|点|，|我|下班|回家|。',
      pinyin: 'Xiàwǔ liù diǎn, wǒ xiàbān huí jiā.',
      en: 'At six in the afternoon, I finish work and go home.',
    },
    {
      segmented: '我|有|一点|累|，|但是|今天|晚上|不用|上课|。',
      pinyin: 'Wǒ yǒu yìdiǎn lèi, dànshì jīntiān wǎnshang búyòng shàngkè.',
      en: 'I’m a little tired, but I don’t have class tonight.',
    },
    {
      segmented: '我|想|先|吃|晚饭|，|然后|休息|一下|。',
      pinyin: 'Wǒ xiǎng xiān chī wǎnfàn, ránhòu xiūxi yíxià.',
      en: 'I want to have dinner first, then rest for a while.',
    },
    {
      segmented: '吃饭|的|时候|，|朋友|给|我|打电话|。',
      pinyin: 'Chīfàn de shíhou, péngyou gěi wǒ dǎ diànhuà.',
      en: 'While I’m eating, a friend calls me.',
    },
    {
      segmented: '他|问|：“|你|明天|上班|吗|？”',
      pinyin: 'Tā wèn: “Nǐ míngtiān shàngbān ma?”',
      en: 'He asks, “Are you working tomorrow?”',
    },
    {
      segmented: '我|说|：“|明天|星期六|，|我|不|上班|。|你|呢|？”',
      pinyin: 'Wǒ shuō: “Míngtiān xīngqīliù, wǒ bú shàngbān. Nǐ ne?”',
      en: 'I say, “Tomorrow is Saturday. I’m not working. What about you?”',
    },
    {
      segmented: '他|说|：“|我|也|不|上班|。|我们|去|书店|看看|，|好|吗|？”',
      pinyin: 'Tā shuō: “Wǒ yě bú shàngbān. Wǒmen qù shūdiàn kànkan, hǎo ma?”',
      en: 'He says, “I’m not working either. Shall we go and have a look around the bookshop?”',
    },
    {
      segmented: '我|说|：“|好|！|我|想|买|一|本|中文|书|。”',
      pinyin: 'Wǒ shuō: “Hǎo! Wǒ xiǎng mǎi yì běn Zhōngwén shū.”',
      en: 'I say, “Sure! I’d like to buy a Chinese book.”',
    },
    {
      segmented: '我们|说|明天|上午|十|点|在|书店|见|。',
      pinyin: 'Wǒmen shuō míngtiān shàngwǔ shí diǎn zài shūdiàn jiàn.',
      en: 'We agree to meet at the bookshop tomorrow at ten in the morning.',
    },
    {
      segmented: '晚上|，|我|喝|茶|、|看|书|，|早点儿|休息|。',
      pinyin: 'Wǎnshang, wǒ hē chá, kàn shū, zǎodiǎnr xiūxi.',
      en: 'In the evening, I drink tea, read, and get some rest early.',
    },
  ],
};
