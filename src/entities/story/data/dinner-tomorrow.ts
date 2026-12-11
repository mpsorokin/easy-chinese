// Reading story "dinner-tomorrow".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const dinnerTomorrow: StorySource = {
  id: 'dinner-tomorrow',
  titleZh: '明天我们一起吃饭',
  titleEn: 'Dinner Tomorrow',
  titlePinyin: 'Míngtiān wǒmen yìqǐ chīfàn',
  lessons: [5, 6],
  newWords: [
    '星期六',
    '晚上',
    '打电话',
    '忙',
    '正在',
    '超市',
    '明天',
    '中国',
    '饭馆',
    '吃饭',
    '开车',
    '所以',
    '坐',
    '出租车',
    '可以',
    '星期天',
    '休息',
    '米饭',
    '包子',
    '菜',
    '非常',
    '好吃',
  ],
  lines: [
    {
      segmented: '星期六|晚上|，|我|想|给|朋友|李月|打电话|。',
      pinyin: 'Xīngqīliù wǎnshang, wǒ xiǎng gěi péngyou Lǐ Yuè dǎ diànhuà.',
      en: 'On Saturday evening, I wanted to call my friend Li Yue.',
    },
    {
      segmented: '她|现在|很|忙|，|正在|超市|买|东西|。',
      pinyin: 'Tā xiànzài hěn máng, zhèngzài chāoshì mǎi dōngxi.',
      en: 'She was busy shopping at the supermarket.',
    },
    {
      segmented: '我|问|她|：“|你|明天|想|去|哪儿|？”',
      pinyin: 'Wǒ wèn tā: “Nǐ míngtiān xiǎng qù nǎr?”',
      en: 'I asked her, “Where do you want to go tomorrow?”',
    },
    {
      segmented: '她|说|：“|我|想|去|中国|饭馆|吃饭|。”',
      pinyin: 'Tā shuō: “Wǒ xiǎng qù Zhōngguó fànguǎn chī fàn.”',
      en: 'She said, “I want to eat at a Chinese restaurant.”',
    },
    {
      segmented: '我|不|会|开车|，|所以|我|想|坐|出租车|去|。',
      pinyin: 'Wǒ bú huì kāichē, suǒyǐ wǒ xiǎng zuò chūzūchē qù.',
      en: 'I can’t drive, so I wanted to take a taxi.',
    },
    {
      segmented: '李月|说|：“|可以|，|我们|星期天|六|点|见|。”',
      pinyin: 'Lǐ Yuè shuō: “Kěyǐ, wǒmen xīngqītiān liù diǎn jiàn.”',
      en: 'Li Yue said, “Okay, let’s meet at six on Sunday.”',
    },
    {
      segmented: '星期天|，|我们|都|休息|。',
      pinyin: 'Xīngqītiān, wǒmen dōu xiūxi.',
      en: 'We both had Sunday off.',
    },
    {
      segmented: '我们|一起|去|饭馆|，|吃|了|米饭|和|包子|。',
      pinyin: 'Wǒmen yìqǐ qù fànguǎn, chī le mǐfàn hé bāozi.',
      en: 'We went to the restaurant together and had rice and steamed buns.',
    },
    {
      segmented: '那|家|饭馆|的|菜|非常|好吃|。',
      pinyin: 'Nà jiā fànguǎn de cài fēicháng hǎochī.',
      en: 'The food at that restaurant was delicious.',
    },
  ],
};
