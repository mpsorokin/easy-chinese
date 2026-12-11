// Reading story "it-started-raining".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const itStartedRaining: StorySource = {
  id: 'it-started-raining',
  titleZh: '下雨了！',
  titleEn: 'It Started Raining!',
  titlePinyin: 'Xiàyǔ le!',
  lessons: [6, 7],
  newWords: [
    '星期天',
    '妹妹',
    '公园',
    '走',
    '门口',
    '外面',
    '下雨',
    '把',
    '伞',
    '笑',
    '打伞',
    '雨',
    '停',
    '高兴',
    '玩',
  ],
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
};
