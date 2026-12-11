// Reading story "what-time-shall-we-meet".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const whatTimeShallWeMeet: StorySource = {
  id: 'what-time-shall-we-meet',
  titleZh: '我们几点见？',
  titleEn: 'What Time Shall We Meet?',
  titlePinyin: 'Wǒmen jǐ diǎn jiàn?',
  lessons: [6, 7],
  newWords: [
    '下午',
    '一起',
    '看',
    '电影',
    '打电话',
    '忙',
    '点',
    '课',
    '半',
    '下课',
    '见',
    '哪儿',
    '电影院',
    '学校',
    '后边',
    '外面',
    '下雨',
    '伞',
    '不能',
    '没关系',
    '明天',
    '好的',
  ],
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
      segmented: '李月|说|：“|电影院|在|学校|后边|。|我们|在|电影院|见|吧|。”',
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
};
