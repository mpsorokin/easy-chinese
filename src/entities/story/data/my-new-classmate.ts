// Reading story "my-new-classmate".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const myNewClassmate: StorySource = {
  id: 'my-new-classmate',
  titleZh: '我的新同学',
  titleEn: 'My New Classmate',
  titlePinyin: 'Wǒ de xīn tóngxué',
  level: 'HSK 1+',
  newWords: [
    '学校',
    '新',
    '同学',
    '叫',
    '留学生',
    '哪',
    '国',
    '法国',
    '中国',
    '同屋',
    '朋友',
    '汉语',
    '英语',
    '法语',
    '书',
    '词典',
    '下午',
    '忙',
    '图书馆',
    '教学楼',
    '右边',
    '茶',
    '高兴',
  ],
  lines: [
    {
      segmented: '今天|我|在|学校|有|一个|新|同学|。',
      pinyin: 'Jīntiān wǒ zài xuéxiào yǒu yí ge xīn tóngxué.',
      en: 'Today I have a new classmate at school.',
    },
    {
      segmented: '她|叫|安娜|，|是|留学生|。',
      pinyin: 'Tā jiào Ānnà, shì liúxuéshēng.',
      en: 'Her name is Anna, and she is an international student.',
    },
    {
      segmented: '我|问|她|：“|你|是|哪|国|人|？”',
      pinyin: 'Wǒ wèn tā: “Nǐ shì nǎ guó rén?”',
      en: 'I ask her, “Where are you from?”',
    },
    {
      segmented: '她|说|：“|我|是|法国|人|。|你|呢|？”',
      pinyin: 'Tā shuō: “Wǒ shì Fǎguó rén. Nǐ ne?”',
      en: 'She says, “I am French. What about you?”',
    },
    {
      segmented: '我|说|：“|我|是|中国|人|。|”',
      pinyin: 'Wǒ shuō: “Wǒ shì Zhōngguó rén.”',
      en: 'I say, “I am Chinese.”',
    },
    {
      segmented: '她|的|同屋|也|是|我|的|朋友|，|叫|李月|。',
      pinyin: 'Tā de tóngwū yě shì wǒ de péngyou, jiào Lǐ Yuè.',
      en: 'Her roommate is also my friend; her name is Li Yue.',
    },
    {
      segmented: '李月|和|安娜|都|学|汉语|。',
      pinyin: 'Lǐ Yuè hé Ānnà dōu xué Hànyǔ.',
      en: 'Li Yue and Anna both study Chinese.',
    },
    {
      segmented: '我|问|：“|你们|学|英语|吗|？”',
      pinyin: 'Wǒ wèn: “Nǐmen xué Yīngyǔ ma?”',
      en: 'I ask, “Do you study English?”',
    },
    {
      segmented: '李月|说|：“|我|学|英语|，|也|学|法语|。|”',
      pinyin: 'Lǐ Yuè shuō: “Wǒ xué Yīngyǔ, yě xué Fǎyǔ.”',
      en: 'Li Yue says, “I study English and French too.”',
    },
    {
      segmented: '安娜|说|：“|我|有|法语|书|，|也|有|英语|词典|。|”',
      pinyin: 'Ānnà shuō: “Wǒ yǒu Fǎyǔ shū, yě yǒu Yīngyǔ cídiǎn.”',
      en: 'Anna says, “I have French books and an English dictionary.”',
    },
    {
      segmented: '下午|我们|都|不|忙|，|想|一起|去|图书馆|。',
      pinyin: 'Xiàwǔ wǒmen dōu bù máng, xiǎng yìqǐ qù túshūguǎn.',
      en: 'In the afternoon, none of us are busy, and we want to go to the library together.',
    },
    {
      segmented: '安娜|问|：“|图书馆|在|哪儿|？”',
      pinyin: 'Ānnà wèn: “Túshūguǎn zài nǎr?”',
      en: 'Anna asks, “Where is the library?”',
    },
    {
      segmented: '我|说|：“|图书馆|在|教学楼|的|右边|。|”',
      pinyin: 'Wǒ shuō: “Túshūguǎn zài jiàoxuélóu de yòubian.”',
      en: 'I say, “The library is to the right of the teaching building.”',
    },
    {
      segmented: '我们|看|书|，|喝|茶|，|都|很|高兴|。',
      pinyin: 'Wǒmen kàn shū, hē chá, dōu hěn gāoxìng.',
      en: 'We read and drink tea, and we are all very happy.',
    },
  ],
};
