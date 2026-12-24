// Unit 01: the time words and the phrases it teaches. The English tells the words of the unit
// apart, so it is more exact than the vocabulary's own.
import { DO } from '@/entities/grammar/model/say.ts';
import type {
  Example,
  Phrase,
  UnitWord,
} from '@/entities/grammar/model/types.ts';

// The word stands out in its examples as a time.
const word =
  (core: boolean) =>
  (w: string, en: string, examples: readonly Example[]): UnitWord => ({
    w,
    en,
    core,
    examples: examples.map((example) => ({
      zh: example.zh
        .split(' ')
        .map((token) => (token === w ? `${w}/t` : token))
        .join(' '),
      en: example.en,
    })),
  });
const core = word(true);
const extra = word(false);

export const words: readonly UnitWord[] = [
  core('今天', 'today', [
    { zh: '我 今天 学习 汉语', en: 'I’m studying Chinese today.' },
    { zh: '今天 我 很 忙', en: 'I’m busy today.' },
    { zh: '他 今天 晚上 看 书', en: 'He is reading this evening.' },
    {
      zh: '我 今天 下午 三点 和 老师 一起 学习 汉语',
      en: 'I’m studying Chinese with my teacher at three this afternoon.',
    },
    {
      zh: '我爸爸 今天 晚上 八点半 坐 火车 去 北京',
      en: 'My father is taking the train to Beijing at half past eight this evening.',
    },
  ]),
  core('明天', 'tomorrow', [
    { zh: '明天 是 星期一', en: 'Tomorrow is Monday.' },
    {
      zh: '我 明天 早上 坐 地铁',
      en: 'I’m taking the metro tomorrow morning.',
    },
    {
      zh: '她 明天 下午 买 东西',
      en: 'She is going shopping tomorrow afternoon.',
    },
    {
      zh: '我们 明天 上午 九点 在 学校 见 老师',
      en: 'We’re meeting the teacher at school at nine tomorrow morning.',
    },
    {
      zh: '明天 晚上 七点 我 和 朋友 一起 去 看 电影',
      en: 'I’m going to see a film with a friend at seven tomorrow evening.',
    },
  ]),
  core('后天', 'the day after tomorrow', [
    { zh: '我 后天 工作', en: 'I’m working the day after tomorrow.' },
    { zh: '后天 是 星期二', en: 'The day after tomorrow is Tuesday.' },
    {
      zh: '他 后天 晚上 做饭',
      en: 'He is cooking in the evening the day after tomorrow.',
    },
    {
      zh: '我 后天 早上 六点半 坐 地铁 去 机场',
      en: 'I’m taking the metro to the airport at half past six in the morning the day after tomorrow.',
    },
    {
      zh: '后天 中午 我们 和 老师 一起 吃 中国菜',
      en: 'We’re having Chinese food with the teacher at noon the day after tomorrow.',
    },
  ]),
  core('每天', 'every day', [
    { zh: '我 每天 都 喝 茶', en: 'I drink tea every day.' },
    { zh: '她 每天 七点 起床', en: 'She gets up at seven every day.' },
    { zh: '我们 每天 晚上 学习 汉语', en: 'We study Chinese every evening.' },
    {
      zh: '他 每天 早上 八点一刻 开车 去 学校',
      en: 'He drives to school at a quarter past eight every morning.',
    },
    {
      zh: '我妈妈 每天 晚上 都 在 家 看 电视',
      en: 'My mother watches TV at home every evening.',
    },
  ]),
  core('早上', 'early morning (when you get up)', [
    {
      zh: '我 早上 六点半 起床',
      en: 'I get up at half past six in the morning.',
    },
    { zh: '他 早上 喝 茶', en: 'He drinks tea in the morning.' },
    { zh: '我 明天 早上 开车', en: 'I’m driving tomorrow morning.' },
    {
      zh: '我 每天 早上 七点 和 妈妈 一起 吃 早饭',
      en: 'I have breakfast with my mother at seven every morning.',
    },
    {
      zh: '她 明天 早上 六点半 坐 飞机 去 北京',
      en: 'She is flying to Beijing at half past six tomorrow morning.',
    },
  ]),
  core('上午', 'morning (until noon)', [
    { zh: '我 上午 工作', en: 'I work in the morning.' },
    {
      zh: '她 上午 十点 喝 咖啡',
      en: 'She drinks coffee at ten in the morning.',
    },
    {
      zh: '我 后天 上午 见 朋友',
      en: 'I’m meeting a friend in the morning the day after tomorrow.',
    },
    {
      zh: '我们 今天 上午 十点 在 学校 学习 汉字',
      en: 'We’re studying characters at school at ten this morning.',
    },
    {
      zh: '她 每天 上午 都 和 朋友 一起 喝 咖啡',
      en: 'She has coffee with a friend every morning.',
    },
  ]),
  core('中午', 'noon, midday', [
    { zh: '我 中午 十二点 吃 午饭', en: 'I have lunch at twelve noon.' },
    { zh: '他 中午 听 音乐', en: 'He listens to music at noon.' },
    { zh: '我 每天 中午 休息', en: 'I take a rest every day at noon.' },
    {
      zh: '我爸爸 每天 中午 都 在 家 吃 午饭',
      en: 'My father has lunch at home every day at noon.',
    },
    {
      zh: '她 今天 中午 十二点 和 朋友 一起 去 买 东西',
      en: 'She is going shopping with a friend at twelve noon today.',
    },
  ]),
  core('下午', 'afternoon', [
    {
      zh: '我 下午 两点 学习 汉语',
      en: 'I study Chinese at two in the afternoon.',
    },
    {
      zh: '她 今天 下午 写 汉字',
      en: 'She is writing characters this afternoon.',
    },
    { zh: '他 每天 下午 喝 咖啡', en: 'He drinks coffee every afternoon.' },
    {
      zh: '我 明天 下午 四点一刻 和 朋友 一起 去 喝 茶',
      en: 'I’m going for tea with a friend at a quarter past four tomorrow afternoon.',
    },
    {
      zh: '他 今天 下午 五点半 坐 地铁 回家',
      en: 'He is taking the metro home at half past five this afternoon.',
    },
  ]),
  core('晚上', 'evening', [
    {
      zh: '我 晚上 十点半 睡觉',
      en: 'I go to bed at half past ten in the evening.',
    },
    { zh: '我妈妈 晚上 做饭', en: 'My mother cooks in the evening.' },
    {
      zh: '我 明天 晚上 听 音乐',
      en: 'I’m listening to music tomorrow evening.',
    },
    {
      zh: '我们 每天 晚上 六点半 在 家 吃 晚饭',
      en: 'We have dinner at home at half past six every evening.',
    },
    {
      zh: '她 后天 晚上 和 同学 一起 去 看 电影',
      en: 'She is going to see a film with a classmate in the evening the day after tomorrow.',
    },
  ]),
  extra('昨天', 'yesterday', [
    { zh: '昨天 是 星期天', en: 'Yesterday was Sunday.' },
    { zh: '我 昨天 很 忙', en: 'I was busy yesterday.' },
    { zh: '昨天 是 我的 生日', en: 'Yesterday was my birthday.' },
    {
      zh: '我爸爸 昨天 晚上 在 北京',
      en: 'My father was in Beijing yesterday evening.',
    },
    {
      zh: '昨天 下午 我 和 妈妈 都 很 累',
      en: 'My mother and I were both tired yesterday afternoon.',
    },
  ]),
  extra('前天', 'the day before yesterday', [
    { zh: '前天 是 星期六', en: 'The day before yesterday was Saturday.' },
    { zh: '她 前天 很 忙', en: 'She was busy the day before yesterday.' },
    { zh: '前天 我 很 累', en: 'I was tired the day before yesterday.' },
    {
      zh: '我们 前天 晚上 都 在 朋友 家',
      en: 'We were all at a friend’s place in the evening the day before yesterday.',
    },
    {
      zh: '前天 中午 我 和 同学 都 在 学校',
      en: 'My classmate and I were both at school at noon the day before yesterday.',
    },
  ]),
  extra('白天', 'daytime', [
    { zh: '我 白天 工作', en: 'I work during the day.' },
    { zh: '他 白天 睡觉', en: 'He sleeps during the day.' },
    { zh: '我 白天 很 忙', en: 'I’m busy during the day.' },
    {
      zh: '我妈妈 每天 白天 都 在 医院 工作',
      en: 'My mother works at the hospital during the day, every day.',
    },
    {
      zh: '他 星期六 白天 和 同学 一起 学习 汉语',
      en: 'He studies Chinese with a classmate during the day on Saturday.',
    },
  ]),
  extra('傍晚', 'dusk, around sunset', [
    { zh: '我 傍晚 回家', en: 'I go home around sunset.' },
    { zh: '她 傍晚 跑步', en: 'She goes running around sunset.' },
    { zh: '我们 傍晚 散步', en: 'We take a walk around sunset.' },
    {
      zh: '我爸爸 每天 傍晚 六点 开车 回家',
      en: 'My father drives home at six every day, around sunset.',
    },
    {
      zh: '她 今天 傍晚 和 妈妈 一起 去 散步',
      en: 'She is going for a walk with her mother around sunset today.',
    },
  ]),
  extra('午夜', 'midnight, exactly 12', [
    { zh: '现在 是 午夜 十二点', en: 'It is twelve midnight now.' },
    { zh: '他 午夜 十二点 睡觉', en: 'He goes to bed at midnight.' },
    { zh: '我们 午夜 十二点 回家', en: 'We go home at midnight.' },
    {
      zh: '他们 今天 午夜 十二点 坐 飞机 去 中国',
      en: 'They’re flying to China at twelve midnight tonight.',
    },
    {
      zh: '我爸爸 每天 午夜 十二点 下班 回家',
      en: 'My father finishes work and goes home at midnight every day.',
    },
  ]),
];

export const near = [
  ['早上', '上午'],
  ['晚上', '午夜'],
  ['下午', '傍晚', '晚上'],
] as const;

export const phrases: readonly Phrase[] = [
  {
    id: 'phrases-1',
    zh: '学习 汉语',
    en: 'study Chinese',
    accept: DO.study,
    examples: [
      { zh: '我 每天 学习 汉语', en: 'I study Chinese every day.' },
      { zh: '他 晚上 学习 汉语', en: 'He studies Chinese in the evening.' },
      {
        zh: '我们 下午 两点 学习 汉语',
        en: 'We study Chinese at two in the afternoon.',
      },
      {
        zh: '我 明天 上午 学习 汉语',
        en: 'I’m studying Chinese tomorrow morning.',
      },
    ],
  },
  {
    id: 'phrases-2',
    zh: '喝 咖啡',
    en: 'drink coffee',
    accept: DO.coffee,
    examples: [
      { zh: '我 早上 喝 咖啡', en: 'I drink coffee in the morning.' },
      {
        zh: '我 下午 三点 喝 咖啡',
        en: 'I drink coffee at three in the afternoon.',
      },
      { zh: '她 每天 早上 都 喝 咖啡', en: 'She drinks coffee every morning.' },
      {
        zh: '他 明天 下午 和 朋友 喝 咖啡',
        en: 'He is having coffee with a friend tomorrow afternoon.',
      },
    ],
  },
  {
    id: 'phrases-3',
    zh: '开车',
    en: 'drive a car',
    accept: DO.drive,
    examples: [
      { zh: '我 明天 开车', en: 'I’m driving tomorrow.' },
      { zh: '他 每天 早上 开车', en: 'He drives every morning.' },
      { zh: '我 今天 晚上 开车 回家', en: 'I’m driving home this evening.' },
      {
        zh: '她 后天 上午 开车',
        en: 'She is driving in the morning the day after tomorrow.',
      },
    ],
  },
  {
    id: 'phrases-4',
    zh: '看 书',
    en: 'read a book',
    accept: DO.read,
    examples: [
      { zh: '我 晚上 看 书', en: 'I read in the evening.' },
      { zh: '她 今天 下午 看 书', en: 'She is reading this afternoon.' },
      { zh: '我妈妈 每天 晚上 看 书', en: 'My mother reads every evening.' },
      {
        zh: '我 明天 晚上 九点 看 书',
        en: 'I’m reading at nine tomorrow evening.',
      },
    ],
  },
  {
    id: 'phrases-5',
    zh: '吃 早饭',
    en: 'have breakfast',
    accept: DO.breakfast,
    examples: [
      { zh: '我 七点半 吃 早饭', en: 'I have breakfast at half past seven.' },
      { zh: '他 每天 吃 早饭', en: 'He has breakfast every day.' },
      { zh: '我们 八点 吃 早饭', en: 'We have breakfast at eight.' },
      {
        zh: '她 每天 早上 七点 吃 早饭',
        en: 'She has breakfast at seven every morning.',
      },
    ],
  },
  {
    id: 'phrases-6',
    zh: '做饭',
    en: 'cook a meal',
    accept: DO.cook,
    examples: [
      { zh: '我 今天 晚上 做饭', en: 'I’m cooking this evening.' },
      { zh: '我妈妈 每天 做饭', en: 'My mother cooks every day.' },
      { zh: '他 每天 中午 做饭', en: 'He cooks every day at noon.' },
      {
        zh: '我 明天 下午 五点 做饭',
        en: 'I’m cooking at five tomorrow afternoon.',
      },
    ],
  },
  {
    id: 'phrases-7',
    zh: '买 东西',
    en: 'buy things, shop',
    accept: DO.shop,
    examples: [
      { zh: '我 后天 买 东西', en: 'I’m shopping the day after tomorrow.' },
      { zh: '她 中午 买 东西', en: 'She shops at noon.' },
      { zh: '我 今天 下午 买 东西', en: 'I’m shopping this afternoon.' },
      { zh: '我妈妈 每天 上午 买 东西', en: 'My mother shops every morning.' },
    ],
  },
  {
    id: 'phrases-8',
    zh: '写 汉字',
    en: 'write Chinese characters',
    accept: DO.characters,
    examples: [
      { zh: '我 每天 写 汉字', en: 'I write characters every day.' },
      {
        zh: '我 晚上 九点 写 汉字',
        en: 'I write characters at nine in the evening.',
      },
      {
        zh: '她 今天 上午 写 汉字',
        en: 'She is writing characters this morning.',
      },
      {
        zh: '我们 每天 下午 写 汉字',
        en: 'We write characters every afternoon.',
      },
    ],
  },
  {
    id: 'phrases-9',
    zh: '听 音乐',
    en: 'listen to music',
    accept: DO.music,
    examples: [
      { zh: '他 晚上 听 音乐', en: 'He listens to music in the evening.' },
      { zh: '我 每天 下午 听 音乐', en: 'I listen to music every afternoon.' },
      {
        zh: '我 今天 晚上 听 音乐',
        en: 'I’m listening to music this evening.',
      },
      {
        zh: '她 每天 早上 八点 听 音乐',
        en: 'She listens to music at eight every morning.',
      },
    ],
  },
  {
    id: 'phrases-10',
    zh: '坐 地铁',
    en: 'take the metro',
    accept: DO.metro,
    examples: [
      { zh: '我 每天 早上 坐 地铁', en: 'I take the metro every morning.' },
      { zh: '我 明天 坐 地铁', en: 'I’m taking the metro tomorrow.' },
      {
        zh: '他 每天 八点半 坐 地铁',
        en: 'He takes the metro at half past eight every day.',
      },
      {
        zh: '我们 明天 下午 坐 地铁',
        en: 'We’re taking the metro tomorrow afternoon.',
      },
    ],
  },
  {
    id: 'phrases-11',
    zh: '见 朋友',
    en: 'meet a friend',
    accept: DO.friend,
    examples: [
      { zh: '我 今天 中午 见 朋友', en: 'I’m meeting a friend at noon today.' },
      {
        zh: '她 后天 见 朋友',
        en: 'She is meeting a friend the day after tomorrow.',
      },
      {
        zh: '我 明天 晚上 七点 见 朋友',
        en: 'I’m meeting a friend at seven tomorrow evening.',
      },
      {
        zh: '他 后天 中午 见 朋友',
        en: 'He is meeting a friend at noon the day after tomorrow.',
      },
    ],
  },
  {
    id: 'phrases-12',
    zh: '付钱',
    en: 'pay',
    accept: DO.pay,
    examples: [
      { zh: '今天 我 付钱', en: 'I’m paying today.' },
      { zh: '明天 他 付钱', en: 'He pays tomorrow.' },
      { zh: '我 明天 付钱', en: 'I’m paying tomorrow.' },
      { zh: '今天 中午 她 付钱', en: 'She is paying at noon today.' },
    ],
  },
];
