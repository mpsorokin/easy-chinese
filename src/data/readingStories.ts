export type ReadingLine = {
  zh: string;
  tokens: readonly string[];
  pinyin: string;
  en: string;
  spoken?: string;
};

export type ReadingStory = {
  id: string;
  titleZh: string;
  titleEn: string;
  titlePinyin: string;
  lessons?: readonly [first: number, last: number];
  level?: string;
  lines: readonly ReadingLine[];
};

type StorySource = Omit<ReadingStory, 'lines'> & {
  lines: readonly (Omit<ReadingLine, 'zh' | 'tokens'> & {
    segmented: string;
  })[];
};

// Keep the word boundaries in the teaching material so compounds, names and
// punctuation stay consistent across devices.
const stories: readonly StorySource[] = [
  {
    id: 'what-time-shall-we-meet',
    titleZh: '我们几点见？',
    titleEn: 'What Time Shall We Meet?',
    titlePinyin: 'Wǒmen jǐ diǎn jiàn?',
    lessons: [6, 7],
    lines: [
      {
        segmented: '今天|下午|，|李月|想|和|安娜|一起|看|电影|。',
        pinyin: 'Jīntiān xiàwǔ, Lǐ Yuè xiǎng hé Ānnà yìqǐ kàn diànyǐng.',
        en: 'This afternoon, Li Yue wants to watch a movie with Anna.',
      },
      {
        segmented: '她|给|安娜|打电话|：“|你|今天|下午|忙|吗|？”',
        pinyin: 'Tā gěi Ānnà dǎ diànhuà: “Nǐ jīntiān xiàwǔ máng ma?”',
        en: 'She calls Anna: “Are you busy this afternoon?”',
      },
      {
        segmented: '安娜|说|：“|我|两|点|有|课|，|四|点|半|下课|。”',
        pinyin: 'Ānnà shuō: “Wǒ liǎng diǎn yǒu kè, sì diǎn bàn xiàkè.”',
        en: 'Anna says, “I have class at two and finish at half past four.”',
      },
      {
        segmented: '李月|问|：“|那|我们|五|点|见|，|好|吗|？”',
        pinyin: 'Lǐ Yuè wèn: “Nà wǒmen wǔ diǎn jiàn, hǎo ma?”',
        en: 'Li Yue asks, “Then shall we meet at five?”',
      },
      {
        segmented: '安娜|说|：“|好|！|我们|在|哪儿|见|？”',
        pinyin: 'Ānnà shuō: “Hǎo! Wǒmen zài nǎr jiàn?”',
        en: 'Anna says, “Sure! Where shall we meet?”',
      },
      {
        segmented:
          '李月|说|：“|电影院|在|学校|后边|。|我们|在|电影院|见|吧|。”',
        pinyin:
          'Lǐ Yuè shuō: “Diànyǐngyuàn zài xuéxiào hòubian. Wǒmen zài diànyǐngyuàn jiàn ba.”',
        en: 'Li Yue says, “The cinema is behind the school. Let’s meet there.”',
      },
      {
        segmented: '下午|四|点|半|，|安娜|下课|了|。|可是|外面|下雨|了|。',
        pinyin: 'Xiàwǔ sì diǎn bàn, Ānnà xiàkè le. Kěshì wàimian xiàyǔ le.',
        en: 'At half past four, Anna finishes class. But it is raining outside.',
      },
      {
        segmented: '她|给|李月|打电话|：“|我|没有|伞|，|今天|不能|去|了|。”',
        pinyin:
          'Tā gěi Lǐ Yuè dǎ diànhuà: “Wǒ méiyǒu sǎn, jīntiān bù néng qù le.”',
        en: 'She calls Li Yue: “I don’t have an umbrella, so I can’t go today.”',
      },
      {
        segmented: '李月|说|：“|没关系|！|我们|明天|下午|去|吧|。”',
        pinyin: 'Lǐ Yuè shuō: “Méi guānxi! Wǒmen míngtiān xiàwǔ qù ba.”',
        en: 'Li Yue says, “No problem! Let’s go tomorrow afternoon.”',
      },
      {
        segmented: '安娜|说|：“|好的|，|明天|五|点|见|！”',
        pinyin: 'Ānnà shuō: “Hǎo de, míngtiān wǔ diǎn jiàn!”',
        en: 'Anna says, “Okay, see you tomorrow at five!”',
      },
    ],
  },
  {
    id: 'can-my-brother-cook',
    titleZh: '哥哥会做饭吗？',
    titleEn: 'Can My Brother Cook?',
    titlePinyin: 'Gēge huì zuòfàn ma?',
    lessons: [2, 6],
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
        pinyin:
          'Gēge shuō: “Wǒmen jiā méiyǒu cài. Nǐ qù chāoshì mǎi yìxiē ba.”',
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
        segmented:
          '哥哥|问|：“|你|喜欢|吃|吗|？”|我|说|：“|喜欢|！|真|好吃|！”',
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
  },
  {
    id: 'evening-after-work',
    titleZh: '下班以后的晚上',
    titleEn: 'An Evening After Work',
    titlePinyin: 'Xiàbān yǐhòu de wǎnshang',
    lessons: [5, 7],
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
        pinyin:
          'Tā shuō: “Wǒ yě bú shàngbān. Wǒmen qù shūdiàn kànkan, hǎo ma?”',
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
  },
  {
    id: 'finding-the-library',
    titleZh: '图书馆在哪儿？',
    titleEn: 'Where Is the Library?',
    titlePinyin: 'Túshūguǎn zài nǎr?',
    level: 'HSK 1+',
    lines: [
      {
        segmented: '今天|上午|，|安娜|和|同学|李月|在|学校|。',
        pinyin: 'Jīntiān shàngwǔ, Ānnà hé tóngxué Lǐ Yuè zài xuéxiào.',
        en: 'This morning, Anna and her classmate Li Yue are at school.',
      },
      {
        segmented: '她们|想|去|图书馆|看|汉语|书|。',
        pinyin: 'Tāmen xiǎng qù túshūguǎn kàn Hànyǔ shū.',
        en: 'They want to go to the library to read Chinese books.',
      },
      {
        segmented: '可是|安娜|不|知道|图书馆|在|哪儿|。',
        pinyin: 'Kěshì Ānnà bù zhīdào túshūguǎn zài nǎr.',
        en: 'But Anna does not know where the library is.',
      },
      {
        segmented: '她|问|李月|：“|你|知道|吗|？”',
        pinyin: 'Tā wèn Lǐ Yuè: “Nǐ zhīdào ma?”',
        en: 'She asks Li Yue, “Do you know?”',
      },
      {
        segmented: '李月|说|：“|对不起|，|我|也|不|知道|。”',
        pinyin: 'Lǐ Yuè shuō: “Duìbuqǐ, wǒ yě bù zhīdào.”',
        en: 'Li Yue says, “Sorry, I do not know either.”',
      },
      {
        segmented: '那儿|有|一个|老师|。',
        pinyin: 'Nàr yǒu yí ge lǎoshī.',
        en: 'There is a teacher over there.',
      },
      {
        segmented: '安娜|问|：“|老师|，|您好|！|请问|，|图书馆|在|哪儿|？”',
        pinyin: 'Ānnà wèn: “Lǎoshī, nín hǎo! Qǐngwèn, túshūguǎn zài nǎr?”',
        en: 'Anna asks, “Hello, teacher! Excuse me, where is the library?”',
      },
      {
        segmented: '老师|说|：“|图书馆|在|教学楼|的|右边|。”',
        pinyin: 'Lǎoshī shuō: “Túshūguǎn zài jiàoxuélóu de yòubian.”',
        en: 'The teacher says, “The library is to the right of the teaching building.”',
      },
      {
        segmented: '李月|问|：“|那|是|教学楼|吗|？”',
        pinyin: 'Lǐ Yuè wèn: “Nà shì jiàoxuélóu ma?”',
        en: 'Li Yue asks, “Is that the teaching building?”',
      },
      {
        segmented: '老师|说|：“|不|是|，|那|是|宿舍楼|。”',
        pinyin: 'Lǎoshī shuō: “Bú shì, nà shì sùshèlóu.”',
        en: 'The teacher says, “No, that is the dormitory.”',
      },
      {
        segmented: '教学楼|在|宿舍楼|的|左边|。',
        pinyin: 'Jiàoxuélóu zài sùshèlóu de zuǒbian.',
        en: 'The teaching building is to the left of the dormitory.',
      },
      {
        segmented: '安娜|说|：“|谢谢|老师|！|”|老师|说|：“|不用谢|。|”',
        pinyin: 'Ānnà shuō: “Xièxie lǎoshī!” Lǎoshī shuō: “Búyòng xiè.”',
        en: 'Anna says, “Thank you!” The teacher says, “You are welcome.”',
      },
      {
        segmented: '她们|一起|去|图书馆|，|看|汉语|课本|。',
        pinyin: 'Tāmen yìqǐ qù túshūguǎn, kàn Hànyǔ kèběn.',
        en: 'They go to the library together and read their Chinese textbooks.',
      },
      {
        segmented: '她们|有|一点|累|，|想|喝|水|，|也|想|休息|。',
        pinyin: 'Tāmen yǒu yìdiǎn lèi, xiǎng hē shuǐ, yě xiǎng xiūxi.',
        en: 'They are a little tired and want to drink water and rest.',
      },
    ],
  },
  {
    id: 'whose-textbook',
    titleZh: '这是谁的课本？',
    titleEn: 'Whose Textbook Is This?',
    titlePinyin: 'Zhè shì shéi de kèběn?',
    level: 'HSK 1+',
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
  },
  {
    id: 'my-new-classmate',
    titleZh: '我的新同学',
    titleEn: 'My New Classmate',
    titlePinyin: 'Wǒ de xīn tóngxué',
    level: 'HSK 1+',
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
  },
  {
    id: 'my-new-friend',
    titleZh: '我的新朋友',
    titleEn: 'My New Friend',
    titlePinyin: 'Wǒ de xīn péngyou',
    lessons: [1, 3],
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
  },
  {
    id: 'sunday-with-my-family',
    titleZh: '星期天和我的家人',
    titleEn: 'Sunday with My Family',
    titlePinyin: 'Xīngqītiān hé wǒ de jiārén',
    lessons: [3, 5],
    lines: [
      {
        segmented: '我|家|有|五|口|人|：|爸爸|、|妈妈|、|哥哥|、|妹妹|和|我|。',
        pinyin: 'Wǒ jiā yǒu wǔ kǒu rén: bàba, māma, gēge, mèimei hé wǒ.',
        en: 'There are five people in my family: Dad, Mom, my older brother, my younger sister, and me.',
      },
      {
        segmented: '爸爸|在|学校|工作|，|他|是|老师|。',
        pinyin: 'Bàba zài xuéxiào gōngzuò, tā shì lǎoshī.',
        en: 'Dad works at a school. He is a teacher.',
      },
      {
        segmented: '妈妈|会|做|中国|菜|，|她|做|的|菜|很|好吃|。',
        pinyin: 'Māma huì zuò Zhōngguó cài, tā zuò de cài hěn hǎochī.',
        en: 'Mom can cook Chinese food. The dishes she makes are delicious.',
      },
      {
        segmented: '哥哥|今年|二十五|岁|，|他|正在|学习|中文|。',
        pinyin: 'Gēge jīnnián èrshíwǔ suì, tā zhèngzài xuéxí Zhōngwén.',
        en: 'My older brother is twenty-five this year. He is studying Chinese.',
      },
      {
        segmented: '妹妹|还|没有|工作|，|她|是|学生|。',
        pinyin: 'Mèimei hái méiyǒu gōngzuò, tā shì xuéshēng.',
        en: 'My younger sister doesn’t have a job yet. She is a student.',
      },
      {
        segmented: '星期天|，|我们|都|不|上班|。',
        pinyin: 'Xīngqītiān, wǒmen dōu bú shàngbān.',
        en: 'On Sundays, none of us go to work.',
      },
      {
        segmented: '我们|喜欢|在|家|一起|吃|晚饭|。',
        pinyin: 'Wǒmen xǐhuan zài jiā yìqǐ chī wǎnfàn.',
        en: 'We like to have dinner together at home.',
      },
      {
        segmented: '昨天|妈妈|做|了|米饭|和|包子|。',
        pinyin: 'Zuótiān māma zuò le mǐfàn hé bāozi.',
        en: 'Yesterday, Mom made rice and steamed buns.',
      },
      {
        segmented: '哥哥|吃|了|三|个|包子|，|我|吃|了|两|个|。',
        pinyin: 'Gēge chī le sān ge bāozi, wǒ chī le liǎng ge.',
        en: 'My older brother ate three buns, and I ate two.',
      },
    ],
  },
  {
    id: 'dinner-tomorrow',
    titleZh: '明天我们一起吃饭',
    titleEn: 'Dinner Tomorrow',
    titlePinyin: 'Míngtiān wǒmen yìqǐ chīfàn',
    lessons: [5, 6],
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
  },
  {
    id: 'an-expensive-phone',
    titleZh: '一个太贵的手机',
    titleEn: 'A Phone That Is Too Expensive',
    titlePinyin: 'Yí ge tài guì de shǒujī',
    lessons: [4, 6],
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
  },
  {
    id: 'today-at-the-supermarket',
    titleZh: '今天我们去超市',
    titleEn: 'Today We’re Going to the Supermarket',
    titlePinyin: 'Jīntiān wǒmen qù chāoshì',
    lessons: [6, 7],
    lines: [
      {
        segmented: '今天|早上|，|我|和|哥哥|在|家|学|汉语|。',
        pinyin: 'Jīntiān zǎoshang, wǒ hé gēge zài jiā xué Hànyǔ.',
        en: 'This morning, my older brother and I are studying Chinese at home.',
      },
      {
        segmented: '妈妈|不|在|家|。',
        pinyin: 'Māma bú zài jiā.',
        en: "Mom isn't at home.",
      },
      {
        segmented: '我|问|爸爸|：“|妈妈|在|哪儿|？”',
        pinyin: 'Wǒ wèn bàba: “Māma zài nǎr?”',
        en: 'I ask Dad, “Where is Mom?”',
      },
      {
        segmented: '爸爸|说|：“|她|在|超市|等|你们|。”',
        pinyin: 'Bàba shuō: “Tā zài chāoshì děng nǐmen.”',
        en: "Dad says, “She's waiting for you at the supermarket.”",
      },
      {
        segmented: '哥哥|问|：“|她|为什么|等|我们|？”',
        pinyin: 'Gēge wèn: “Tā wèishénme děng wǒmen?”',
        en: 'My older brother asks, “Why is she waiting for us?”',
      },
      {
        segmented: '爸爸|说|：“|因为|她|买|了|很|多|水果|。”',
        pinyin: 'Bàba shuō: “Yīnwèi tā mǎi le hěn duō shuǐguǒ.”',
        en: 'Dad says, “Because she bought a lot of fruit.”',
      },
      {
        segmented: '我|说|：“|那|我们|现在|去|吧|！”',
        pinyin: 'Wǒ shuō: “Nà wǒmen xiànzài qù ba!”',
        en: "I say, “Then let's go now!”",
      },
      {
        segmented: '我|和|哥哥|一起|去|超市|。',
        pinyin: 'Wǒ hé gēge yìqǐ qù chāoshì.',
        en: 'My older brother and I go to the supermarket together.',
      },
      {
        segmented: '妈妈|说|：“|你们|来|了|！',
        pinyin: 'Māma shuō: “Nǐmen lái le!',
        en: "Mom says, “You're here!",
      },
      {
        segmented: '水果|太|重|了|。”',
        pinyin: 'Shuǐguǒ tài zhòng le.”',
        en: 'The fruit is too heavy.”',
      },
      {
        segmented: '我|问|：“|妈妈|，|我们|能|帮|你|吗|？”',
        pinyin: 'Wǒ wèn: “Māma, wǒmen néng bāng nǐ ma?”',
        en: 'I ask, “Mom, can we help you?”',
      },
      {
        segmented: '妈妈|说|：“|可以|！',
        pinyin: 'Māma shuō: “Kěyǐ!',
        en: 'Mom says, “Yes!',
      },
      {
        segmented: '谢谢|你们|！”',
        pinyin: 'Xièxie nǐmen!”',
        en: 'Thank you!”',
      },
      {
        segmented: '我|拿|苹果|，|哥哥|拿|香蕉|。',
        pinyin: 'Wǒ ná píngguǒ, gēge ná xiāngjiāo.',
        en: 'I carry the apples, and my older brother carries the bananas.',
      },
      {
        segmented: '我们|一起|回家|。',
        pinyin: 'Wǒmen yìqǐ huí jiā.',
        en: 'We go home together.',
      },
      {
        segmented: '爸爸|问|：“|你们|买|了|什么|？”',
        pinyin: 'Bàba wèn: “Nǐmen mǎi le shénme?”',
        en: 'Dad asks, “What did you buy?”',
      },
      {
        segmented: '哥哥|说|：“|我们|买|了|苹果|和|香蕉|！”',
        pinyin: 'Gēge shuō: “Wǒmen mǎi le píngguǒ hé xiāngjiāo!”',
        en: 'My older brother says, “We bought apples and bananas!”',
      },
      {
        segmented: '大家|都|很|高兴|。',
        pinyin: 'Dàjiā dōu hěn gāoxìng.',
        en: 'Everyone is happy.',
      },
    ],
  },
  {
    id: 'lets-go-to-the-supermarket',
    titleZh: '我们去超市！',
    titleEn: 'Let’s Go to the Supermarket!',
    titlePinyin: 'Wǒmen qù chāoshì!',
    lessons: [6, 7],
    lines: [
      {
        segmented: '今天|早上|，|我|和|哥哥|在|家|学|汉语|。',
        pinyin: 'Jīntiān zǎoshang, wǒ hé gēge zài jiā xué Hànyǔ.',
        en: 'This morning, my older brother and I were studying Chinese at home.',
      },
      {
        segmented: '妈妈|说|：“|今天|我们|去|超市|买|水果|。”',
        pinyin: 'Māma shuō: “Jīntiān wǒmen qù chāoshì mǎi shuǐguǒ.”',
        en: 'Mom said, “Today we’re going to the supermarket to buy fruit.”',
      },
      {
        segmented: '哥哥|问|：“|我们|买|什么|？”',
        pinyin: 'Gēge wèn: “Wǒmen mǎi shénme?”',
        en: 'My older brother asked, “What are we going to buy?”',
      },
      {
        segmented: '我|说|：“|我|想|买|苹果|。”',
        pinyin: 'Wǒ shuō: “Wǒ xiǎng mǎi píngguǒ.”',
        en: 'I said, “I want to buy apples.”',
      },
      {
        segmented: '哥哥|说|：“|我|想|买|香蕉|。”',
        pinyin: 'Gēge shuō: “Wǒ xiǎng mǎi xiāngjiāo.”',
        en: 'My older brother said, “I want to buy bananas.”',
      },
      {
        segmented: '爸爸|问|：“|你们|带|钱包|了|吗|？”',
        pinyin: 'Bàba wèn: “Nǐmen dài qiánbāo le ma?”',
        en: 'Dad asked, “Did you bring your wallet?”',
      },
      {
        segmented: '妈妈|说|：“|带|了|！”',
        pinyin: 'Māma shuō: “Dài le!”',
        en: 'Mom said, “Yes, we did!”',
      },
      {
        segmented: '我们|一起|去|超市|。',
        pinyin: 'Wǒmen yìqǐ qù chāoshì.',
        en: 'We went to the supermarket together.',
      },
      {
        segmented: '在|超市|，|我|看见|一|个|字|。',
        pinyin: 'Zài chāoshì, wǒ kànjiàn yí ge zì.',
        en: 'At the supermarket, I saw a character.',
      },
      {
        segmented: '我|问|哥哥|：“|这|是|什么|字|？”',
        pinyin: 'Wǒ wèn gēge: “Zhè shì shénme zì?”',
        en: 'I asked my brother, “What character is this?”',
      },
      {
        segmented: '哥哥|说|：“|这|是|‘|果|’，|水果|的|‘|果|’。”',
        pinyin: 'Gēge shuō: “Zhè shì ‘guǒ’, shuǐguǒ de ‘guǒ’.”',
        en: 'He said, “This is 果, the 果 in 水果, meaning ‘fruit.’”',
      },
      {
        segmented: '我|说|：“|这个|字|我|认识|！”',
        pinyin: 'Wǒ shuō: “Zhège zì wǒ rènshi!”',
        en: 'I said, “I know this character!”',
      },
      {
        segmented: '哥哥|问|：“|那|‘|香|’|怎么|读|？”',
        pinyin: 'Gēge wèn: “Nà ‘xiāng’ zěnme dú?”',
        en: 'He asked, “Then how do you read 香?”',
      },
      {
        segmented: '我|说|：“|我|不|知道|。”',
        pinyin: 'Wǒ shuō: “Wǒ bù zhīdào.”',
        en: 'I said, “I don’t know.”',
      },
      {
        segmented: '哥哥|说|：“|读| xiāng|，|香蕉|的|‘|香|’。”',
        pinyin: 'Gēge shuō: “Dú xiāng, xiāngjiāo de ‘xiāng’.”',
        en: 'He said, “It’s read xiāng, like the 香 in 香蕉, meaning ‘banana.’”',
        spoken: '哥哥说：“读香，香蕉的‘香’。”',
      },
      {
        segmented: '我|说|：“|我|现在|认识|两|个|字|了|！”',
        pinyin: 'Wǒ shuō: “Wǒ xiànzài rènshi liǎng ge zì le!”',
        en: 'I said, “Now I know two characters!”',
      },
      {
        segmented: '妈妈|笑|了|：“|你们|想|买|水果|，|还是|想|学|汉语|？”',
        pinyin:
          'Māma xiào le: “Nǐmen xiǎng mǎi shuǐguǒ, háishi xiǎng xué Hànyǔ?”',
        en: 'Mom laughed, “Do you want to buy fruit or study Chinese?”',
      },
      {
        segmented: '我们|说|：“|都|想|！”',
        pinyin: 'Wǒmen shuō: “Dōu xiǎng!”',
        en: 'We said, “Both!”',
      },
      {
        segmented: '我们|买|了|苹果|和|香蕉|。',
        pinyin: 'Wǒmen mǎi le píngguǒ hé xiāngjiāo.',
        en: 'We bought apples and bananas.',
      },
    ],
  },
  {
    id: 'where-are-my-keys',
    titleZh: '我的钥匙在哪儿？',
    titleEn: 'Where Are My Keys?',
    titlePinyin: 'Wǒ de yàoshi zài nǎr?',
    lessons: [5, 7],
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
  },
  {
    id: 'it-started-raining',
    titleZh: '下雨了！',
    titleEn: 'It Started Raining!',
    titlePinyin: 'Xiàyǔ le!',
    lessons: [6, 7],
    lines: [
      {
        segmented: '星期天|下午|，|我|和|妹妹|想|去|公园|。',
        pinyin: 'Xīngqītiān xiàwǔ, wǒ hé mèimei xiǎng qù gōngyuán.',
        en: 'On Sunday afternoon, my younger sister and I want to go to the park.',
      },
      {
        segmented: '我们|走|到|门口|，|外面|下雨|了|。',
        pinyin: 'Wǒmen zǒu dào ménkǒu, wàimian xiàyǔ le.',
        en: 'We get to the door, and it’s raining outside.',
      },
      {
        segmented: '妹妹|问|：“|我们|还|去|公园|吗|？”',
        pinyin: 'Mèimei wèn: “Wǒmen hái qù gōngyuán ma?”',
        en: 'My younger sister asks, “Are we still going to the park?”',
      },
      {
        segmented: '我|说|：“|去|啊|，|我|有|一|把|伞|。”',
        pinyin: 'Wǒ shuō: “Qù a, wǒ yǒu yì bǎ sǎn.”',
        en: 'I say, “Of course. I have an umbrella.”',
      },
      {
        segmented: '妹妹|说|：“|可是|我们|有|两|个|人|！”',
        pinyin: 'Mèimei shuō: “Kěshì wǒmen yǒu liǎng ge rén!”',
        en: 'My younger sister says, “But there are two of us!”',
      },
      {
        segmented: '我|笑|了|：“|你|看|，|这|把|伞|很|大|。”',
        pinyin: 'Wǒ xiào le: “Nǐ kàn, zhè bǎ sǎn hěn dà.”',
        en: 'I laugh. “Look, this umbrella is big.”',
      },
      {
        segmented: '我们|一起|打伞|去|公园|。',
        pinyin: 'Wǒmen yìqǐ dǎ sǎn qù gōngyuán.',
        en: 'We go to the park together under the umbrella.',
      },
      {
        segmented: '到|了|公园|，|雨|停|了|。',
        pinyin: 'Dào le gōngyuán, yǔ tíng le.',
        en: 'When we get to the park, the rain stops.',
      },
      {
        segmented: '妹妹|很|高兴|，|说|：“|我们|在|这儿|玩|吧|！”',
        pinyin: 'Mèimei hěn gāoxìng, shuō: “Wǒmen zài zhèr wán ba!”',
        en: 'My younger sister is happy and says, “Let’s play here!”',
      },
    ],
  },
  {
    id: 'at-the-library',
    titleZh: '在图书馆',
    titleEn: 'At the Library',
    titlePinyin: 'Zài túshūguǎn',
    lessons: [3, 7],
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
  },
  {
    id: 'my-day',
    level: 'HSK 1',
    titleZh: '我的一天',
    titleEn: 'My Day',
    titlePinyin: 'Wǒ de yì tiān',
    lines: [
      {
        segmented: '我|每天|七|点|起床|。',
        pinyin: 'Wǒ měitiān qī diǎn qǐchuáng.',
        en: 'I get up at seven every day.',
      },
      {
        segmented: '早上|我|喝|茶|，|吃|鸡蛋|。',
        pinyin: 'Zǎoshang wǒ hē chá, chī jīdàn.',
        en: 'In the morning, I drink tea and eat an egg.',
      },
      {
        segmented: '八|点|我|去|工作|。',
        pinyin: 'Bā diǎn wǒ qù gōngzuò.',
        en: 'At eight, I go to work.',
      },
      {
        segmented: '中午|我|和|朋友|一起|吃饭|。',
        pinyin: 'Zhōngwǔ wǒ hé péngyou yìqǐ chīfàn.',
        en: 'At noon, I eat with a friend.',
      },
      {
        segmented: '下午|我|在|家|工作|。',
        pinyin: 'Xiàwǔ wǒ zài jiā gōngzuò.',
        en: 'In the afternoon, I work at home.',
      },
      {
        segmented: '晚上|我|学习|汉语|，|也|看|书|。',
        pinyin: 'Wǎnshang wǒ xuéxí Hànyǔ, yě kàn shū.',
        en: 'In the evening, I study Chinese and read.',
      },
      {
        segmented: '十|点|我|睡觉|。',
        pinyin: 'Shí diǎn wǒ shuìjiào.',
        en: 'I go to sleep at ten.',
      },
    ],
  },
  {
    id: 'my-trip-to-the-supermarket',
    level: 'HSK 1',
    titleZh: '我去超市',
    titleEn: 'Supermarket',
    titlePinyin: 'Wǒ qù chāoshì',
    lines: [
      {
        segmented: '今天|我|去|超市|买|东西|。',
        pinyin: 'Jīntiān wǒ qù chāoshì mǎi dōngxi.',
        en: 'Today I go to the supermarket to buy some things.',
      },
      {
        segmented: '我|想|买|苹果|和|牛奶|。',
        pinyin: 'Wǒ xiǎng mǎi píngguǒ hé niúnǎi.',
        en: 'I want to buy apples and milk.',
      },
      {
        segmented: '苹果|很|好|，|也|不|贵|。',
        pinyin: 'Píngguǒ hěn hǎo, yě bú guì.',
        en: 'The apples are good and not expensive.',
      },
      {
        segmented: '我|买|了|三|个|苹果|和|一|瓶|牛奶|。',
        pinyin: 'Wǒ mǎi le sān ge píngguǒ hé yì píng niúnǎi.',
        en: 'I buy three apples and a bottle of milk.',
      },
      {
        segmented: '妈妈|打电话|给|我|。',
        pinyin: 'Māma dǎ diànhuà gěi wǒ.',
        en: 'Mom calls me.',
      },
      {
        segmented: '她|也|想|吃|香蕉|。',
        pinyin: 'Tā yě xiǎng chī xiāngjiāo.',
        en: 'She would also like some bananas.',
      },
      {
        segmented: '我|买|了|香蕉|，|然后|回家|。',
        pinyin: 'Wǒ mǎi le xiāngjiāo, ránhòu huí jiā.',
        en: 'I buy bananas and then go home.',
      },
    ],
  },
  {
    id: 'where-is-my-phone',
    level: 'HSK 1+',
    titleZh: '我的手机在哪儿？',
    titleEn: 'Lost Phone',
    titlePinyin: 'Wǒ de shǒujī zài nǎr?',
    lines: [
      {
        segmented: '早上|我|想|给|朋友|打电话|。',
        pinyin: 'Zǎoshang wǒ xiǎng gěi péngyou dǎ diànhuà.',
        en: 'In the morning, I want to call my friend.',
      },
      {
        segmented: '可是|我|的|手机|在|哪儿|？',
        pinyin: 'Kěshì wǒ de shǒujī zài nǎr?',
        en: 'But where is my phone?',
      },
      {
        segmented: '我|看|桌子|上|，|没有|手机|。',
        pinyin: 'Wǒ kàn zhuōzi shàng, méiyǒu shǒujī.',
        en: 'I look on the table. The phone is not there.',
      },
      {
        segmented: '我|看|包|里|，|也|没有|。',
        pinyin: 'Wǒ kàn bāo lǐ, yě méiyǒu.',
        en: 'I look in my bag. It is not there either.',
      },
      {
        segmented: '我|问|妈妈|：“|你|看见|我|的|手机|了|吗|？”',
        pinyin: 'Wǒ wèn māma: “Nǐ kànjiàn wǒ de shǒujī le ma?”',
        en: 'I ask Mom, “Have you seen my phone?”',
      },
      {
        segmented: '妈妈|说|：“|你|的|手机|在|床|上|。”',
        pinyin: 'Māma shuō: “Nǐ de shǒujī zài chuáng shàng.”',
        en: 'Mom says, “Your phone is on the bed.”',
      },
      {
        segmented: '我|找到|手机|了|，|很|高兴|。',
        pinyin: 'Wǒ zhǎodào shǒujī le, hěn gāoxìng.',
        en: 'I find my phone and feel very happy.',
      },
    ],
  },
  {
    id: 'at-the-coffee-shop',
    level: 'HSK 1+',
    titleZh: '在咖啡店',
    titleEn: 'Coffee Shop',
    titlePinyin: 'Zài kāfēidiàn',
    lines: [
      {
        segmented: '今天|下午|我|和|朋友|去|咖啡店|。',
        pinyin: 'Jīntiān xiàwǔ wǒ hé péngyou qù kāfēidiàn.',
        en: 'This afternoon my friend and I go to a coffee shop.',
      },
      {
        segmented: '我|想|喝|一|杯|咖啡|。',
        pinyin: 'Wǒ xiǎng hē yì bēi kāfēi.',
        en: 'I would like a cup of coffee.',
      },
      {
        segmented: '朋友|不|喝|咖啡|，|她|想|喝|茶|。',
        pinyin: 'Péngyou bù hē kāfēi, tā xiǎng hē chá.',
        en: 'My friend does not drink coffee. She would like tea.',
      },
      {
        segmented: '我们|也|买|了|一|个|蛋糕|。',
        pinyin: 'Wǒmen yě mǎi le yí ge dàngāo.',
        en: 'We also buy a cake.',
      },
      {
        segmented: '蛋糕|很|好吃|，|咖啡|也|很|好|喝|。',
        pinyin: 'Dàngāo hěn hǎochī, kāfēi yě hěn hǎo hē.',
        en: 'The cake is delicious, and the coffee tastes good too.',
      },
      {
        segmented: '我们|在|咖啡店|说话|，|看|书|。',
        pinyin: 'Wǒmen zài kāfēidiàn shuōhuà, kàn shū.',
        en: 'We talk and read at the coffee shop.',
      },
      {
        segmented: '今天|我们|都|很|高兴|。',
        pinyin: 'Jīntiān wǒmen dōu hěn gāoxìng.',
        en: 'We are both very happy today.',
      },
    ],
  },
  {
    id: 'little-kitten',
    level: 'HSK 1+',
    titleZh: '门外的小猫',
    titleEn: 'Little Kitten',
    titlePinyin: 'Mén wài de xiǎo māo',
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
  },
  {
    id: 'why-i-learn-chinese',
    level: 'HSK 1–2',
    titleZh: '我为什么学汉语？',
    titleEn: 'Learning Chinese',
    titlePinyin: 'Wǒ wèishénme xué Hànyǔ?',
    lines: [
      {
        segmented: '朋友|问|我|：“|你|为什么|学|汉语|？”',
        pinyin: 'Péngyou wèn wǒ: “Nǐ wèishénme xué Hànyǔ?”',
        en: 'A friend asks me, “Why do you study Chinese?”',
      },
      {
        segmented: '我|说|：“|因为|我|觉得|汉语|很|有意思|。”',
        pinyin: 'Wǒ shuō: “Yīnwèi wǒ juéde Hànyǔ hěn yǒuyìsi.”',
        en: 'I say, “Because I find Chinese very interesting.”',
      },
      {
        segmented: '我|喜欢|看|汉字|，|也|喜欢|写|汉字|。',
        pinyin: 'Wǒ xǐhuan kàn Hànzì, yě xǐhuan xiě Hànzì.',
        en: 'I like looking at Chinese characters and writing them.',
      },
      {
        segmented: '每天|我|学|几|个|新|词|。',
        pinyin: 'Měitiān wǒ xué jǐ ge xīn cí.',
        en: 'Every day I learn a few new words.',
      },
      {
        segmented: '有时候|我|听|中文|，|有时候|我|读|故事|。',
        pinyin: 'Yǒushíhou wǒ tīng Zhōngwén, yǒushíhou wǒ dú gùshi.',
        en: 'Sometimes I listen to Chinese, and sometimes I read stories.',
      },
      {
        segmented: '汉语|有|一点|难|，|但是|我|不|着急|。',
        pinyin: 'Hànyǔ yǒu yìdiǎn nán, dànshì wǒ bù zháojí.',
        en: 'Chinese is a little difficult, but I am not in a hurry.',
      },
      {
        segmented: '我|希望|以后|能|用|汉语|和|朋友|聊天|。',
        pinyin: 'Wǒ xīwàng yǐhòu néng yòng Hànyǔ hé péngyou liáotiān.',
        en: 'I hope to chat with friends in Chinese one day.',
      },
    ],
  },
  {
    id: 'a-rainy-morning',
    level: 'HSK 1–2',
    titleZh: '一个下雨的早上',
    titleEn: 'Rainy Morning',
    titlePinyin: 'Yí ge xiàyǔ de zǎoshang',
    lines: [
      {
        segmented: '今天|早上|，|我|想|去|公园|走走|。',
        pinyin: 'Jīntiān zǎoshang, wǒ xiǎng qù gōngyuán zǒuzou.',
        en: 'This morning, I want to take a walk in the park.',
      },
      {
        segmented: '我|看|了|看|窗外|，|天|很|黑|。',
        pinyin: 'Wǒ kàn le kan chuāngwài, tiān hěn hēi.',
        en: 'I look out of the window. The sky is dark.',
      },
      {
        segmented: '一会儿|就|下雨|了|。',
        pinyin: 'Yíhuìr jiù xiàyǔ le.',
        en: 'Soon it starts raining.',
      },
      {
        segmented: '我|没有|出门|，|先|在|家|喝|了|一|杯|茶|。',
        pinyin: 'Wǒ méiyǒu chūmén, xiān zài jiā hē le yì bēi chá.',
        en: 'I stay at home and have a cup of tea first.',
      },
      {
        segmented: '朋友|给|我|打电话|，|问|我|要不要|一起|吃|早饭|。',
        pinyin: 'Péngyou gěi wǒ dǎ diànhuà, wèn wǒ yào bu yào yìqǐ chī zǎofàn.',
        en: 'My friend calls and asks if I would like to have breakfast together.',
      },
      {
        segmented: '我|拿|了|伞|，|走|到|咖啡店|。',
        pinyin: 'Wǒ ná le sǎn, zǒu dào kāfēidiàn.',
        en: 'I take an umbrella and walk to the coffee shop.',
      },
      {
        segmented: '我们|吃饭|、|聊天|，|等|雨|停|了|再|去|公园|。',
        pinyin: 'Wǒmen chīfàn, liáotiān, děng yǔ tíng le zài qù gōngyuán.',
        en: 'We eat and chat, then go to the park after the rain stops.',
      },
    ],
  },
  {
    id: 'first-time-in-beijing',
    level: 'HSK 2',
    titleZh: '第一次去北京',
    titleEn: 'First Time in Beijing',
    titlePinyin: 'Dì yī cì qù Běijīng',
    lines: [
      {
        segmented: '今年|我|第一次|去|北京|。',
        pinyin: 'Jīnnián wǒ dì yī cì qù Běijīng.',
        en: 'This year I visit Beijing for the first time.',
      },
      {
        segmented: '我|坐|飞机|到|北京|，|朋友|来|机场|接|我|。',
        pinyin: 'Wǒ zuò fēijī dào Běijīng, péngyou lái jīchǎng jiē wǒ.',
        en: 'I fly to Beijing, and my friend meets me at the airport.',
      },
      {
        segmented: '我们|先|坐|地铁|去|酒店|放|行李|。',
        pinyin: 'Wǒmen xiān zuò dìtiě qù jiǔdiàn fàng xíngli.',
        en: 'First we take the subway to the hotel to drop off my luggage.',
      },
      {
        segmented: '下午|我们|去|公园|，|拍|了|很多|照片|。',
        pinyin: 'Xiàwǔ wǒmen qù gōngyuán, pāi le hěn duō zhàopiàn.',
        en: 'In the afternoon we go to a park and take many photos.',
      },
      {
        segmented: '我|想|用|汉语|买|一|杯|茶|。',
        pinyin: 'Wǒ xiǎng yòng Hànyǔ mǎi yì bēi chá.',
        en: 'I want to buy a cup of tea in Chinese.',
      },
      {
        segmented: '店员|听懂|了|我|说|的|话|，|我|很|高兴|。',
        pinyin: 'Diànyuán tīngdǒng le wǒ shuō de huà, wǒ hěn gāoxìng.',
        en: 'The shop assistant understands what I say, and I am very happy.',
      },
      {
        segmented: '晚上|朋友|请|我|吃|北京烤鸭|。',
        pinyin: 'Wǎnshang péngyou qǐng wǒ chī Běijīng kǎoyā.',
        en: 'In the evening, my friend treats me to Peking duck.',
      },
      {
        segmented: '这|是|很|开心|的|一天|。',
        pinyin: 'Zhè shì hěn kāixīn de yì tiān.',
        en: 'It is a very happy day.',
      },
    ],
  },
];

export const readingStories: readonly ReadingStory[] = stories.map((story) => ({
  ...story,
  lines: story.lines.map(({ segmented, ...line }) => ({
    ...line,
    zh: segmented.replaceAll('|', ''),
    tokens: segmented.split('|'),
  })),
}));

export function storiesForLesson(lesson: number): readonly ReadingStory[] {
  return readingStories.filter(
    ({ lessons }) => lessons && lesson >= lessons[0] && lesson <= lessons[1],
  );
}
