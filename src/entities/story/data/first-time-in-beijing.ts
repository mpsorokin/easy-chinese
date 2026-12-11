// Reading story "first-time-in-beijing".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const firstTimeInBeijing: StorySource = {
  id: 'first-time-in-beijing',
  level: 'HSK 2',
  titleZh: '第一次去北京',
  titleEn: 'First Time in Beijing',
  titlePinyin: 'Dì yī cì qù Běijīng',
  newWords: [
    '今年',
    '第一次',
    '北京',
    '坐',
    '飞机',
    '朋友',
    '机场',
    '接',
    '地铁',
    '酒店',
    '放',
    '行李',
    '公园',
    '拍',
    '照片',
    '用',
    '汉语',
    '店员',
    '听懂',
    '话',
    '请',
    '北京烤鸭',
    '开心',
    '一天',
  ],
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
};
