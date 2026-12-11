// Reading story "my-new-friend".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const myNewFriend: StorySource = {
  id: 'my-new-friend',
  titleZh: '我的新朋友',
  titleEn: 'My New Friend',
  titlePinyin: 'Wǒ de xīn péngyou',
  lessons: [1, 3],
  newWords: [
    '今天',
    '星期一',
    '法国',
    '人',
    '中国',
    '学习',
    '中文',
    '老师',
    '叫',
    '学生',
    '同学',
    '朋友',
    '忙',
    '下课',
    '以后',
    '超市',
    '买',
    '一些',
    '东西',
    '什么',
    '牛奶',
    '面条儿',
  ],
  lines: [
    {
      segmented: '今天|是|星期一|。',
      pinyin: 'Jīntiān shì xīngqīyī.',
      en: 'Today is Monday.',
    },
    {
      segmented: '安娜|是|法国|人|。',
      pinyin: 'Ānnà shì Fǎguó rén.',
      en: 'Anna is French.',
    },
    {
      segmented: '她|在|中国|学习|中文|。',
      pinyin: 'Tā zài Zhōngguó xuéxí Zhōngwén.',
      en: 'She studies Chinese in China.',
    },
    {
      segmented: '她|的|中文|老师|叫|王明|。',
      pinyin: 'Tā de Zhōngwén lǎoshī jiào Wáng Míng.',
      en: 'Her Chinese teacher is called Wang Ming.',
    },
    {
      segmented: '王|老师|有|二十|个|学生|。',
      pinyin: 'Wáng lǎoshī yǒu èrshí ge xuéshēng.',
      en: 'Teacher Wang has twenty students.',
    },
    {
      segmented: '安娜|的|同学|李月|也|是|她|的|朋友|。',
      pinyin: 'Ānnà de tóngxué Lǐ Yuè yě shì tā de péngyou.',
      en: 'Anna’s classmate Li Yue is also her friend.',
    },
    {
      segmented: '今天|她们|都|很|忙|。',
      pinyin: 'Jīntiān tāmen dōu hěn máng.',
      en: 'They are both very busy today.',
    },
    {
      segmented: '下课|以后|，|安娜|想|去|超市|买|一些|东西|。',
      pinyin: 'Xiàkè yǐhòu, Ānnà xiǎng qù chāoshì mǎi yìxiē dōngxi.',
      en: 'After class, Anna wants to go to the supermarket to buy a few things.',
    },
    {
      segmented: '李月|问|：“|你|想|买|什么|？”',
      pinyin: 'Lǐ Yuè wèn: “Nǐ xiǎng mǎi shénme?”',
      en: 'Li Yue asks, “What do you want to buy?”',
    },
    {
      segmented: '安娜|说|：“|我|想|买|牛奶|和|面条儿|。”',
      pinyin: 'Ānnà shuō: “Wǒ xiǎng mǎi niúnǎi hé miàntiáor.”',
      en: 'Anna says, “I want to buy milk and noodles.”',
    },
  ],
};
