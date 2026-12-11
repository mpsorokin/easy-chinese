// Reading story "whose-textbook".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const whoseTextbook: StorySource = {
  id: 'whose-textbook',
  titleZh: '这是谁的课本？',
  titleEn: 'Whose Textbook Is This?',
  titlePinyin: 'Zhè shì shéi de kèběn?',
  level: 'HSK 1+',
  newWords: [
    '下午',
    '学校',
    '汉语',
    '下课',
    '以后',
    '桌子',
    '本',
    '书',
    '谁',
    '课本',
    '词典',
    '同学',
    '老师',
    '谢谢',
    '不用谢',
    '您',
    '忙',
    '喝',
    '咖啡',
    '茶',
  ],
  lines: [
    {
      segmented: '今天|下午|，|安娜|和|李月|在|学校|学|汉语|。',
      pinyin: 'Jīntiān xiàwǔ, Ānnà hé Lǐ Yuè zài xuéxiào xué Hànyǔ.',
      en: 'This afternoon, Anna and Li Yue study Chinese at school.',
    },
    {
      segmented: '下课|以后|，|桌子|上|有|两|本|书|。',
      pinyin: 'Xiàkè yǐhòu, zhuōzi shàng yǒu liǎng běn shū.',
      en: 'After class, there are two books on the table.',
    },
    {
      segmented: '安娜|问|：“|这|是|谁|的|课本|？”',
      pinyin: 'Ānnà wèn: “Zhè shì shéi de kèběn?”',
      en: 'Anna asks, “Whose textbook is this?”',
    },
    {
      segmented: '李月|说|：“|那|是|我|的|汉语|课本|。|”',
      pinyin: 'Lǐ Yuè shuō: “Nà shì wǒ de Hànyǔ kèběn.”',
      en: 'Li Yue says, “That is my Chinese textbook.”',
    },
    {
      segmented: '安娜|问|：“|那|本|呢|？|也|是|你|的|吗|？”',
      pinyin: 'Ānnà wèn: “Nà běn ne? Yě shì nǐ de ma?”',
      en: 'Anna asks, “What about that one? Is it yours too?”',
    },
    {
      segmented: '李月|说|：“|不|是|我|的|。|那|是|什么|书|？”',
      pinyin: 'Lǐ Yuè shuō: “Bú shì wǒ de. Nà shì shénme shū?”',
      en: 'Li Yue says, “It is not mine. What kind of book is that?”',
    },
    {
      segmented: '安娜|说|：“|这|是|汉语|词典|，|不|是|课本|。|”',
      pinyin: 'Ānnà shuō: “Zhè shì Hànyǔ cídiǎn, bú shì kèběn.”',
      en: 'Anna says, “This is a Chinese dictionary, not a textbook.”',
    },
    {
      segmented: '她们|问|同学|：“|这|是|你|的|词典|吗|？”',
      pinyin: 'Tāmen wèn tóngxué: “Zhè shì nǐ de cídiǎn ma?”',
      en: 'They ask a classmate, “Is this your dictionary?”',
    },
    {
      segmented: '同学|说|：“|不|是|我|的|，|我|的|词典|在|家|。|”',
      pinyin: 'Tóngxué shuō: “Bú shì wǒ de, wǒ de cídiǎn zài jiā.”',
      en: 'The classmate says, “It is not mine. My dictionary is at home.”',
    },
    {
      segmented: '王|老师|在|那儿|，|她们|问|老师|。',
      pinyin: 'Wáng lǎoshī zài nàr, tāmen wèn lǎoshī.',
      en: 'Teacher Wang is over there, so they ask him.',
    },
    {
      segmented: '老师|说|：“|是|，|这|本|词典|是|我|的|。|谢谢|你们|！|”',
      pinyin: 'Lǎoshī shuō: “Shì, zhè běn cídiǎn shì wǒ de. Xièxie nǐmen!”',
      en: 'The teacher says, “Yes, this dictionary is mine. Thank you both!”',
    },
    {
      segmented: '安娜|说|：“|不用谢|！|老师|，|您|忙|吗|？”',
      pinyin: 'Ānnà shuō: “Búyòng xiè! Lǎoshī, nín máng ma?”',
      en: 'Anna says, “You are welcome! Teacher, are you busy?”',
    },
    {
      segmented: '老师|说|：“|我|不|忙|。|你们|想|喝|咖啡|吗|？”',
      pinyin: 'Lǎoshī shuō: “Wǒ bù máng. Nǐmen xiǎng hē kāfēi ma?”',
      en: 'The teacher says, “I am not busy. Would you like some coffee?”',
    },
    {
      segmented: '李月|想|喝|咖啡|，|安娜|想|喝|茶|。',
      pinyin: 'Lǐ Yuè xiǎng hē kāfēi, Ānnà xiǎng hē chá.',
      en: 'Li Yue would like coffee, and Anna would like tea.',
    },
  ],
};
