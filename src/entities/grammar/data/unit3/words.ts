// Unit 03: the words for how often and the phrases for habits it teaches.
import { DO, EVERY_WEEKEND } from '@/entities/grammar/model/say.ts';
import type { Phrase, UnitWord } from '@/entities/grammar/model/types.ts';
import { unitWords } from '@/entities/grammar/model/unitWords.ts';

const often = unitWords('f');
const when = unitWords('t');

export const words: readonly UnitWord[] = [
  often.core('都', 'all; every time', [
    { zh: '我 每天 都 学习 汉语', en: 'I study Chinese every day.' },
    { zh: '我们 都 喝 茶', en: 'We all drink tea.' },
    { zh: '她 每天 早上 都 跑步', en: 'She goes running every morning.' },
    {
      zh: '他们 今天 晚上 都 在 家 看 电视',
      en: 'They’re all watching TV at home this evening.',
    },
    {
      zh: '我 每天 中午 都 和 同学 一起 吃 午饭',
      en: 'I have lunch with a classmate every day at noon.',
    },
  ]),
  often.core('总是', 'always', [
    { zh: '他 总是 很 累', en: 'He is always tired.' },
    { zh: '我 总是 坐 地铁', en: 'I always take the metro.' },
    { zh: '她 总是 在 家 吃 早饭', en: 'She always has breakfast at home.' },
    {
      zh: '我爸爸 晚上 总是 十点半 睡觉',
      en: 'My father always goes to bed at half past ten in the evening.',
    },
    {
      zh: '我们 周末 总是 和 朋友 一起 打 篮球',
      en: 'At the weekend we always play basketball with friends.',
    },
  ]),
  often.core('经常', 'often', [
    { zh: '我 经常 运动', en: 'I often do sports.' },
    { zh: '他 经常 去 北京', en: 'He often goes to Beijing.' },
    {
      zh: '我妈妈 经常 在 家 听 音乐',
      en: 'My mother often listens to music at home.',
    },
    {
      zh: '她 晚上 经常 在 图书馆 学习',
      en: 'In the evening she often studies at the library.',
    },
    {
      zh: '我 下午 经常 和 老师 一起 写 汉字',
      en: 'In the afternoon I often write characters with the teacher.',
    },
  ]),
  often.core('常常', 'often, many times', [
    { zh: '我 常常 做饭', en: 'I often cook.' },
    { zh: '她 常常 打 电话', en: 'She often makes phone calls.' },
    { zh: '他们 常常 在 公园 散步', en: 'They often take a walk in the park.' },
    {
      zh: '我朋友 周末 常常 去 电影院 看 电影',
      en: 'At the weekend my friend often goes to the cinema to watch a film.',
    },
    {
      zh: '我 晚上 常常 和 妈妈 一起 看 电视',
      en: 'In the evening I often watch TV with my mother.',
    },
  ]),
  often.core('有时候', 'sometimes', [
    { zh: '我 有时候 看 电影', en: 'I sometimes watch a film.' },
    { zh: '有时候 她 开车', en: 'Sometimes she drives.' },
    {
      zh: '他 有时候 在 学校 做 作业',
      en: 'He sometimes does his homework at school.',
    },
    {
      zh: '我们 星期六 有时候 去 饭馆 吃 晚饭',
      en: 'On Saturday we sometimes go to a restaurant for dinner.',
    },
    {
      zh: '有时候 我 和 爸爸 一起 去 超市 买 水果',
      en: 'Sometimes I go to the supermarket with my father to buy fruit.',
    },
  ]),
  often.core('很少', 'rarely', [
    { zh: '我 很少 喝 咖啡', en: 'I rarely drink coffee.' },
    { zh: '他 很少 做饭', en: 'He rarely cooks.' },
    {
      zh: '她 很少 在 公司 吃 午饭',
      en: 'She rarely has lunch at the office.',
    },
    {
      zh: '我爸爸 晚上 很少 在 家 工作',
      en: 'My father rarely works at home in the evening.',
    },
    {
      zh: '我们 很少 和 老师 一起 看 电影',
      en: 'We rarely watch a film with the teacher.',
    },
  ]),
  when.core('每个星期', 'every week', [
    { zh: '我 每个星期 都 买 书', en: 'I buy books every week.' },
    { zh: '他 每个星期 都 见 朋友', en: 'He meets a friend every week.' },
    { zh: '她 每个星期 去 商店', en: 'She goes to the shop every week.' },
    {
      zh: '我妈妈 每个星期 都 坐 火车 去 北京',
      en: 'My mother takes the train to Beijing every week.',
    },
    {
      zh: '我们 每个星期 都 和 同学 一起 打 篮球',
      en: 'We play basketball with classmates every week.',
    },
  ]),
  when.core('周末', 'weekend, at the weekend', [
    { zh: '我 周末 休息', en: 'I rest at the weekend.' },
    { zh: '他 周末 在 家 看 书', en: 'He reads at home at the weekend.' },
    { zh: '她 每个 周末 都 游泳', en: 'She swims every weekend.' },
    {
      zh: '我们 周末 经常 去 朋友家 喝 茶',
      en: 'At the weekend we often go to a friend’s home to drink tea.',
    },
    {
      zh: '我爸爸 周末 很少 和 我们 一起 吃 早饭',
      en: 'At the weekend my father rarely has breakfast with us.',
    },
  ]),
  often.extra('偶尔', 'now and then, occasionally', [
    { zh: '我 偶尔 看 电视', en: 'I watch TV now and then.' },
    { zh: '她 偶尔 开车', en: 'She drives now and then.' },
    { zh: '他 偶尔 在 家 做饭', en: 'He cooks at home now and then.' },
    {
      zh: '我们 晚上 偶尔 去 公园 散步',
      en: 'Now and then we go to the park for a walk in the evening.',
    },
    {
      zh: '我妈妈 偶尔 和 朋友 一起 去 唱歌',
      en: 'Now and then my mother goes singing with a friend.',
    },
  ]),
  often.extra('一般', 'usually', [
    { zh: '我 一般 六点 起床', en: 'I usually get up at six.' },
    { zh: '他 一般 坐 地铁', en: 'He usually takes the metro.' },
    { zh: '她 一般 在 家 吃 晚饭', en: 'She usually has dinner at home.' },
    {
      zh: '我 早上 一般 喝 牛奶',
      en: 'In the morning I usually drink milk.',
    },
    {
      zh: '我们 星期六 一般 和 朋友 一起 运动',
      en: 'On Saturday we usually do sports with friends.',
    },
  ]),
  when.extra('平时', 'on ordinary days', [
    { zh: '我 平时 很 忙', en: 'On ordinary days I’m busy.' },
    {
      zh: '他 平时 在 公司 吃 午饭',
      en: 'On ordinary days he has lunch at the office.',
    },
    {
      zh: '她 平时 坐 地铁 上班',
      en: 'On ordinary days she goes to work by metro.',
    },
    {
      zh: '我爸爸 平时 六点半 起床',
      en: 'On ordinary days my father gets up at half past six.',
    },
    {
      zh: '我们 平时 很少 一起 吃 早饭',
      en: 'On ordinary days we rarely have breakfast together.',
    },
  ]),
  when.extra('天天', 'every day, day after day', [
    { zh: '我 天天 喝 茶', en: 'I drink tea every day.' },
    { zh: '他 天天 玩 手机', en: 'He is on his phone every day.' },
    { zh: '她 天天 在 学校 学习', en: 'She studies at school every day.' },
    {
      zh: '我妈妈 天天 都 去 公园 跑步',
      en: 'My mother goes to the park for a run every day.',
    },
    {
      zh: '他们 天天 和 老师 一起 学习 汉语',
      en: 'They study Chinese with the teacher every day.',
    },
  ]),
  when.extra('每年', 'every year', [
    { zh: '我 每年 去 中国', en: 'I go to China every year.' },
    { zh: '他们 每年 都 去 北京', en: 'They go to Beijing every year.' },
    { zh: '她 每年 都 买 手机', en: 'She buys a phone every year.' },
    {
      zh: '我爸爸 每年 都 在 北京 工作',
      en: 'My father works in Beijing every year.',
    },
    {
      zh: '我们 每年 都 和 朋友 一起 坐 火车 去 北京',
      en: 'We take the train to Beijing with friends every year.',
    },
  ]),
];

export const near = [
  ['经常', '常常'],
  ['都', '总是'],
  ['有时候', '偶尔'],
  ['一般', '平时'],
] as const;

export const phrases: readonly Phrase[] = [
  {
    id: 'phrases-1',
    zh: '起床',
    en: 'get up',
    accept: DO.getUp,
    examples: [
      { zh: '我 七点 起床', en: 'I get up at seven.' },
      {
        zh: '她 每天 六点半 起床',
        en: 'She gets up at half past six every day.',
      },
      { zh: '他 总是 八点 起床', en: 'He always gets up at eight.' },
      {
        zh: '我 周末 经常 十点 起床',
        en: 'At the weekend I often get up at ten.',
      },
    ],
  },
  {
    id: 'phrases-2',
    zh: '睡觉',
    en: 'go to bed, sleep',
    accept: DO.sleep,
    examples: [
      { zh: '我 十点半 睡觉', en: 'I go to bed at half past ten.' },
      { zh: '他 总是 十二点 睡觉', en: 'He always goes to bed at twelve.' },
      { zh: '她 中午 有时候 睡觉', en: 'She sometimes sleeps at noon.' },
      {
        zh: '我妈妈 每天 晚上 九点半 睡觉',
        en: 'My mother goes to bed at half past nine every evening.',
      },
    ],
  },
  {
    id: 'phrases-3',
    zh: '上课',
    en: 'have class',
    accept: DO.lesson,
    examples: [
      { zh: '我们 九点 上课', en: 'We have class at nine.' },
      { zh: '他 每天 都 上课', en: 'He has class every day.' },
      { zh: '我 下午 经常 上课', en: 'I often have class in the afternoon.' },
      {
        zh: '她 每个星期 都 在 学校 上课',
        en: 'She has class at school every week.',
      },
    ],
  },
  {
    id: 'phrases-4',
    zh: '运动',
    en: 'do sports, exercise',
    accept: DO.sport,
    examples: [
      { zh: '她 经常 运动', en: 'She often does sports.' },
      { zh: '他 很少 运动', en: 'He rarely does sports.' },
      { zh: '我 早上 有时候 运动', en: 'I sometimes exercise in the morning.' },
      {
        zh: '我们 每个 周末 都 在 公园 运动',
        en: 'We do sports in the park every weekend.',
      },
    ],
  },
  {
    id: 'phrases-5',
    zh: '游泳',
    en: 'swim, go swimming',
    accept: DO.swim,
    examples: [
      { zh: '他 经常 游泳', en: 'He often goes swimming.' },
      { zh: '我 很少 游泳', en: 'I rarely go swimming.' },
      { zh: '她 每天 早上 都 游泳', en: 'She goes swimming every morning.' },
      {
        zh: '我 周末 有时候 和 爸爸 一起 游泳',
        en: 'At the weekend I sometimes go swimming with my father.',
      },
    ],
  },
  {
    id: 'phrases-6',
    zh: '打 篮球',
    en: 'play basketball',
    accept: DO.basketball,
    examples: [
      { zh: '我 有时候 打 篮球', en: 'I sometimes play basketball.' },
      { zh: '他们 都 打 篮球', en: 'They all play basketball.' },
      {
        zh: '他 下午 经常 打 篮球',
        en: 'He often plays basketball in the afternoon.',
      },
      {
        zh: '我朋友 每个 星期六 都 打 篮球',
        en: 'My friend plays basketball every Saturday.',
      },
    ],
  },
  {
    id: 'phrases-7',
    zh: '上网',
    en: 'go online',
    accept: DO.online,
    examples: [
      { zh: '他 总是 上网', en: 'He is always online.' },
      { zh: '我 每天 都 上网', en: 'I go online every day.' },
      { zh: '我妈妈 很少 上网', en: 'My mother rarely goes online.' },
      {
        zh: '她 晚上 有时候 在 家 上网',
        en: 'In the evening she sometimes goes online at home.',
      },
    ],
  },
  {
    id: 'phrases-8',
    zh: '玩 手机',
    en: 'be on one’s phone, play on it',
    accept: DO.phone,
    examples: [
      { zh: '他 经常 玩 手机', en: 'He is often on his phone.' },
      { zh: '我 晚上 玩 手机', en: 'I’m on my phone in the evening.' },
      { zh: '我们 都 玩 手机', en: 'We’re all on our phones.' },
      {
        zh: '我爸爸 很少 在 家 玩 手机',
        en: 'My father is rarely on his phone at home.',
      },
    ],
  },
  {
    id: 'phrases-9',
    zh: '打 电话',
    en: 'make a phone call',
    accept: DO.call,
    examples: [
      { zh: '他 总是 打 电话', en: 'He is always making phone calls.' },
      { zh: '我 很少 打 电话', en: 'I rarely make phone calls.' },
      {
        zh: '她 中午 经常 打 电话',
        en: 'She often makes phone calls at noon.',
      },
      {
        zh: '我爸爸 每天 都 在 公司 打 电话',
        en: 'My father makes phone calls at the office every day.',
      },
    ],
  },
  {
    id: 'phrases-10',
    zh: '聊天',
    en: 'chat',
    accept: DO.chat,
    examples: [
      { zh: '她们 经常 聊天', en: 'They often chat.' },
      {
        zh: '我 有时候 和 老师 聊天',
        en: 'I sometimes chat with the teacher.',
      },
      { zh: '他 很少 聊天', en: 'He rarely chats.' },
      {
        zh: '我妈妈 每个星期 都 和 朋友 聊天',
        en: 'My mother chats with a friend every week.',
      },
    ],
  },
  {
    id: 'phrases-11',
    zh: '唱歌',
    en: 'sing',
    accept: DO.sing,
    examples: [
      { zh: '她 经常 唱歌', en: 'She often sings.' },
      { zh: '我们 有时候 唱歌', en: 'We sometimes sing.' },
      { zh: '他 总是 在 家 唱歌', en: 'He always sings at home.' },
      {
        zh: '我 周末 经常 和 同学 一起 唱歌',
        en: 'At the weekend I often sing with a classmate.',
      },
    ],
  },
  {
    id: 'phrases-12',
    zh: '喝 牛奶',
    en: 'drink milk',
    accept: DO.milk,
    examples: [
      { zh: '我 每天 都 喝 牛奶', en: 'I drink milk every day.' },
      { zh: '他 很少 喝 牛奶', en: 'He rarely drinks milk.' },
      {
        zh: '她 晚上 总是 喝 牛奶',
        en: 'She always drinks milk in the evening.',
      },
      {
        zh: '我们 早上 有时候 喝 牛奶',
        en: 'In the morning we sometimes drink milk.',
      },
    ],
  },
  {
    id: 'phrases-13',
    zh: '吃 中国菜',
    en: 'eat Chinese food',
    accept: DO.chineseFood,
    examples: [
      { zh: '我 经常 吃 中国菜', en: 'I often eat Chinese food.' },
      { zh: '他们 都 吃 中国菜', en: 'They all eat Chinese food.' },
      {
        zh: '她 有时候 在 家 吃 中国菜',
        en: 'She sometimes eats Chinese food at home.',
      },
      {
        zh: '我们 每个星期 都 去 饭馆 吃 中国菜',
        en: 'We go to a restaurant to eat Chinese food every week.',
      },
    ],
  },
  {
    id: 'phrases-14',
    zh: '每个 周末',
    en: 'every weekend',
    accept: EVERY_WEEKEND,
    examples: [
      { zh: '我 每个 周末 都 运动', en: 'I do sports every weekend.' },
      { zh: '她 每个 周末 都 回家', en: 'She goes home every weekend.' },
      {
        zh: '他 每个 周末 都 在 家 休息',
        en: 'He rests at home every weekend.',
      },
      {
        zh: '我们 每个 周末 都 和 朋友 一起 吃 晚饭',
        en: 'We have dinner with friends every weekend.',
      },
    ],
  },
];
