// Reading story "at-the-library".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const atTheLibrary: StorySource = {
  id: 'at-the-library',
  titleZh: '在图书馆',
  titleEn: 'At the Library',
  titlePinyin: 'Zài túshūguǎn',
  lessons: [3, 7],
  newWords: [
    '下课',
    '以后',
    '学校',
    '图书馆',
    '借',
    '本',
    '中文',
    '找',
    '图',
    '故事',
    '页',
    '字',
    '认识',
    '读',
    '笑',
  ],
  lines: [
    {
      segmented: '今天|下课|以后|，|安娜|去|学校|的|图书馆|。',
      pinyin: 'Jīntiān xiàkè yǐhòu, Ānnà qù xuéxiào de túshūguǎn.',
      en: 'After class today, Anna goes to the school library.',
    },
    {
      segmented: '她|想|借|一|本|中文|书|。',
      pinyin: 'Tā xiǎng jiè yì běn Zhōngwén shū.',
      en: 'She wants to borrow a book in Chinese.',
    },
    {
      segmented: '李月|也|在|那儿|。',
      pinyin: 'Lǐ Yuè yě zài nàr.',
      en: 'Li Yue is there too.',
    },
    {
      segmented: '李月|问|：“|你|在|找|什么|书|呢|？”',
      pinyin: 'Lǐ Yuè wèn: “Nǐ zài zhǎo shénme shū ne?”',
      en: 'Li Yue asks, “What kind of book are you looking for?”',
    },
    {
      segmented:
        '安娜|说|：“|我|想|看|中文|故事|，|可是|我|认识|的|字|不|多|。”',
      pinyin:
        'Ānnà shuō: “Wǒ xiǎng kàn Zhōngwén gùshi, kěshì wǒ rènshi de zì bù duō.”',
      en: 'Anna says, “I want to read stories in Chinese, but I don’t know many characters.”',
    },
    {
      segmented: '李月|拿|了|一|本|小|书|给|安娜|。',
      pinyin: 'Lǐ Yuè ná le yì běn xiǎo shū gěi Ānnà.',
      en: 'Li Yue picks up a little book and gives it to Anna.',
    },
    {
      segmented: '她|说|：“|这|本|书|里|有|图|，|故事|也|不|长|。”',
      pinyin: 'Tā shuō: “Zhè běn shū lǐ yǒu tú, gùshi yě bù cháng.”',
      en: 'She says, “This book has pictures, and the stories are short.”',
    },
    {
      segmented: '安娜|看|了|一|页|，|有|一|个|字|不|认识|。',
      pinyin: 'Ānnà kàn le yí yè, yǒu yí ge zì bú rènshi.',
      en: 'Anna reads a page and finds one character she doesn’t know.',
    },
    {
      segmented: '她|问|：“|这|个|字|怎么|读|？”|李月|读|给|她|听|。',
      pinyin: 'Tā wèn: “Zhè ge zì zěnme dú?” Lǐ Yuè dú gěi tā tīng.',
      en: 'She asks, “How do you read this character?” Li Yue reads it aloud for her.',
    },
    {
      segmented: '安娜|笑|了|：“|我|就|借|这|本|吧|！”',
      pinyin: 'Ānnà xiào le: “Wǒ jiù jiè zhè běn ba!”',
      en: 'Anna smiles. “I’ll borrow this one!”',
    },
  ],
};
