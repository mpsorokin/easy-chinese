// Unit 02: the places and the phrases for daily activities it teaches.
import { DO, PLACE } from '@/entities/grammar/model/say.ts';
import type { Phrase, UnitWord } from '@/entities/grammar/model/types.ts';
import { unitWords } from '@/entities/grammar/model/unitWords.ts';

const { core, extra } = unitWords('p');

export const words: readonly UnitWord[] = [
  core('家', 'home', [
    { zh: '我 在 家 学习 汉语', en: 'I study Chinese at home.' },
    { zh: '他 今天 在 家 工作', en: 'He is working at home today.' },
    { zh: '我们 在 家 吃 早饭', en: 'We have breakfast at home.' },
    {
      zh: '我妈妈 每天 晚上 都 在 家 听 音乐',
      en: 'My mother listens to music at home every evening.',
    },
    {
      zh: '她 星期六 下午 和 同学 一起 在 家 看 电影',
      en: 'She is watching a film at home with a classmate on Saturday afternoon.',
    },
  ]),
  core('学校', 'school', [
    { zh: '我 在 学校 写 汉字', en: 'I write characters at school.' },
    { zh: '她 八点 去 学校', en: 'She goes to school at eight.' },
    { zh: '他 中午 在 学校 休息', en: 'He takes a rest at school at noon.' },
    {
      zh: '我 每天 早上 七点半 坐 地铁 去 学校',
      en: 'I take the metro to school at half past seven every morning.',
    },
    {
      zh: '我们 明天 上午 和 老师 一起 在 学校 学习 汉语',
      en: 'We’re studying Chinese at school with the teacher tomorrow morning.',
    },
  ]),
  core('公司', 'company, office', [
    { zh: '我爸爸 在 公司 工作', en: 'My father works at a company.' },
    { zh: '他 每天 开车 去 公司', en: 'He drives to the office every day.' },
    {
      zh: '我 下午 在 公司 喝 茶',
      en: 'I drink tea at the office in the afternoon.',
    },
    {
      zh: '我 今天 中午 十二点 在 公司 吃 午饭',
      en: 'I’m having lunch at the office at twelve noon today.',
    },
    {
      zh: '她 每天 早上 八点半 坐 地铁 去 公司 工作',
      en: 'She takes the metro to the office for work at half past eight every morning.',
    },
  ]),
  core('图书馆', 'library', [
    { zh: '他 在 图书馆 看 书', en: 'He reads at the library.' },
    {
      zh: '我 下午 去 图书馆',
      en: 'I’m going to the library in the afternoon.',
    },
    { zh: '我们 在 图书馆 学习', en: 'We study at the library.' },
    {
      zh: '她 每天 下午 都 在 图书馆 做 作业',
      en: 'She does her homework at the library every afternoon.',
    },
    {
      zh: '我 明天 上午 十点 和 同学 一起 去 图书馆 看 书',
      en: 'I’m going to the library with a classmate at ten tomorrow morning to read.',
    },
  ]),
  core('商店', 'shop, store', [
    { zh: '她 在 商店 工作', en: 'She works at a shop.' },
    {
      zh: '我 去 商店 买 东西',
      en: 'I’m going to the shop to buy some things.',
    },
    { zh: '他 中午 去 商店', en: 'He is going to the shop at noon.' },
    {
      zh: '我妈妈 今天 上午 在 商店 买 茶',
      en: 'My mother is buying tea at the shop this morning.',
    },
    {
      zh: '我们 后天 下午 三点 一起 去 商店 买 东西',
      en: 'We’re going to the shop together at three in the afternoon the day after tomorrow.',
    },
  ]),
  core('饭馆', 'restaurant', [
    { zh: '我们 在 饭馆 吃 午饭', en: 'We’re having lunch at a restaurant.' },
    { zh: '他 在 饭馆 工作', en: 'He works at a restaurant.' },
    {
      zh: '我 晚上 去 饭馆 吃 晚饭',
      en: 'I’m going to a restaurant for dinner in the evening.',
    },
    {
      zh: '我爸爸 明天 晚上 七点 在 饭馆 见 朋友',
      en: 'My father is meeting a friend at a restaurant at seven tomorrow evening.',
    },
    {
      zh: '我 星期六 中午 和 妈妈 一起 去 饭馆 吃 中国菜',
      en: 'I’m going to a restaurant with my mother for Chinese food at noon on Saturday.',
    },
  ]),
  core('公园', 'park', [
    { zh: '我 在 公园 散步', en: 'I take a walk in the park.' },
    { zh: '她 早上 在 公园 跑步', en: 'She runs in the park in the morning.' },
    { zh: '他们 今天 去 公园', en: 'They’re going to the park today.' },
    {
      zh: '我爸爸 每天 早上 六点 都 去 公园 跑步',
      en: 'My father goes to the park for a run at six every morning.',
    },
    {
      zh: '我 明天 傍晚 和 朋友 一起 在 公园 散步',
      en: 'I’m taking a walk in the park with a friend around sunset tomorrow.',
    },
  ]),
  core('医院', 'hospital', [
    { zh: '我妈妈 在 医院 工作', en: 'My mother works at a hospital.' },
    {
      zh: '他 今天 上午 去 医院',
      en: 'He is going to the hospital this morning.',
    },
    {
      zh: '我 明天 去 医院 看病',
      en: 'I’m going to the hospital to see a doctor tomorrow.',
    },
    {
      zh: '她 每天 晚上 九点 开车 去 医院 工作',
      en: 'She drives to the hospital for work at nine every evening.',
    },
    {
      zh: '我 后天 下午 和 爸爸 一起 坐 出租车 去 医院',
      en: 'I’m taking a taxi to the hospital with my father in the afternoon the day after tomorrow.',
    },
  ]),
  core('超市', 'supermarket', [
    { zh: '我 在 超市 买 水果', en: 'I buy fruit at the supermarket.' },
    {
      zh: '她 下午 去 超市',
      en: 'She is going to the supermarket in the afternoon.',
    },
    { zh: '我朋友 在 超市 工作', en: 'My friend works at a supermarket.' },
    {
      zh: '我妈妈 每天 上午 十点 去 超市 买 东西',
      en: 'My mother goes to the supermarket to shop at ten every morning.',
    },
    {
      zh: '我们 今天 晚上 开车 去 超市 买 水果',
      en: 'We’re driving to the supermarket to buy fruit this evening.',
    },
  ]),
  extra('教室', 'classroom', [
    { zh: '我们 在 教室 学习', en: 'We study in the classroom.' },
    {
      zh: '老师 和 同学 都 在 教室',
      en: 'The teacher and the classmates are all in the classroom.',
    },
    {
      zh: '他 中午 在 教室 做 作业',
      en: 'He does his homework in the classroom at noon.',
    },
    {
      zh: '她 每天 早上 八点 都 在 教室 写 汉字',
      en: 'She writes characters in the classroom at eight every morning.',
    },
    {
      zh: '我 明天 下午 和 同学 一起 在 教室 看 电影',
      en: 'I’m watching a film in the classroom with a classmate tomorrow afternoon.',
    },
  ]),
  extra('书店', 'bookshop', [
    { zh: '我 在 书店 买 书', en: 'I buy books at a bookshop.' },
    { zh: '她 去 书店', en: 'She is going to the bookshop.' },
    {
      zh: '他 下午 在 书店 看 书',
      en: 'He reads at the bookshop in the afternoon.',
    },
    {
      zh: '我 后天 上午 去 书店 见 朋友',
      en: 'I’m going to the bookshop to meet a friend in the morning the day after tomorrow.',
    },
    {
      zh: '我们 星期六 下午 都 在 书店 工作',
      en: 'We all work at the bookshop on Saturday afternoon.',
    },
  ]),
  extra('电影院', 'cinema', [
    {
      zh: '我们 在 电影院 看 电影',
      en: 'We’re watching a film at the cinema.',
    },
    {
      zh: '他 晚上 去 电影院',
      en: 'He is going to the cinema in the evening.',
    },
    { zh: '我朋友 在 电影院 工作', en: 'My friend works at a cinema.' },
    {
      zh: '她 今天 晚上 七点半 在 电影院 见 同学',
      en: 'She is meeting a classmate at the cinema at half past seven this evening.',
    },
    {
      zh: '我 明天 晚上 和 朋友 一起 坐 地铁 去 电影院',
      en: 'I’m taking the metro to the cinema with a friend tomorrow evening.',
    },
  ]),
  extra('火车站', 'train station', [
    { zh: '他 去 火车站', en: 'He is going to the train station.' },
    {
      zh: '我 在 火车站 喝 咖啡',
      en: 'I’m drinking coffee at the train station.',
    },
    {
      zh: '我们 明天 在 火车站 见',
      en: 'We’re meeting at the train station tomorrow.',
    },
    {
      zh: '我爸爸 今天 下午 四点 开车 去 火车站',
      en: 'My father is driving to the train station at four this afternoon.',
    },
    {
      zh: '她 后天 早上 在 火车站 和 妈妈 一起 吃 早饭',
      en: 'She is having breakfast at the train station with her mother in the morning the day after tomorrow.',
    },
  ]),
  extra('机场', 'airport', [
    { zh: '我 开车 去 机场', en: 'I’m driving to the airport.' },
    { zh: '他 在 机场 工作', en: 'He works at the airport.' },
    {
      zh: '她 中午 在 机场 吃 午饭',
      en: 'She is having lunch at the airport at noon.',
    },
    {
      zh: '我们 明天 早上 五点 坐 出租车 去 机场',
      en: 'We’re taking a taxi to the airport at five tomorrow morning.',
    },
    {
      zh: '我 后天 下午 和 爸爸 一起 去 机场 坐 飞机',
      en: 'I’m going to the airport with my father to take a plane in the afternoon the day after tomorrow.',
    },
  ]),
];

export const near = [['商店', '超市']] as const;

export const phrases: readonly Phrase[] = [
  {
    id: 'phrases-1',
    zh: '在 家',
    en: 'at home',
    accept: `在${PLACE.home}`,
    examples: [
      { zh: '我 晚上 在 家 看 书', en: 'I read at home in the evening.' },
      { zh: '他 每天 在 家 吃 晚饭', en: 'He has dinner at home every day.' },
      {
        zh: '她 今天 下午 在 家 休息',
        en: 'She is resting at home this afternoon.',
      },
      {
        zh: '我们 明天 中午 在 家 做饭',
        en: 'We’re cooking at home at noon tomorrow.',
      },
    ],
  },
  {
    id: 'phrases-2',
    zh: '回家',
    en: 'go home',
    accept: DO.goHome,
    examples: [
      { zh: '我 六点 回家', en: 'I go home at six.' },
      { zh: '他 坐 地铁 回家', en: 'He takes the metro home.' },
      {
        zh: '她 今天 晚上 九点 回家',
        en: 'She is going home at nine this evening.',
      },
      {
        zh: '我爸爸 每天 下午 五点半 开车 回家',
        en: 'My father drives home at half past five every afternoon.',
      },
    ],
  },
  {
    id: 'phrases-3',
    zh: '去 学校',
    en: 'go to school',
    accept: DO.school,
    examples: [
      { zh: '我 早上 去 学校', en: 'I go to school in the morning.' },
      {
        zh: '她 每天 八点 去 学校',
        en: 'She goes to school at eight every day.',
      },
      { zh: '他 开车 去 学校', en: 'He drives to school.' },
      {
        zh: '我们 明天 去 学校 见 老师',
        en: 'We’re going to school to meet the teacher tomorrow.',
      },
    ],
  },
  {
    id: 'phrases-4',
    zh: '做 作业',
    en: 'do homework',
    accept: DO.homework,
    examples: [
      { zh: '我 晚上 做 作业', en: 'I do my homework in the evening.' },
      { zh: '她 在 家 做 作业', en: 'She does her homework at home.' },
      {
        zh: '他 每天 下午 在 学校 做 作业',
        en: 'He does his homework at school every afternoon.',
      },
      {
        zh: '我 今天 去 图书馆 做 作业',
        en: 'I’m going to the library to do my homework today.',
      },
    ],
  },
  {
    id: 'phrases-5',
    zh: '工作',
    en: 'work',
    accept: DO.work,
    examples: [
      { zh: '我 在 学校 工作', en: 'I work at a school.' },
      { zh: '她 在 北京 工作', en: 'She works in Beijing.' },
      { zh: '他 每天 在 公司 工作', en: 'He works at the office every day.' },
      { zh: '我 明天 在 家 工作', en: 'I’m working at home tomorrow.' },
    ],
  },
  {
    id: 'phrases-6',
    zh: '吃 午饭',
    en: 'have lunch',
    accept: DO.lunch,
    examples: [
      { zh: '我 十二点 吃 午饭', en: 'I have lunch at twelve.' },
      { zh: '他 在 公司 吃 午饭', en: 'He has lunch at the office.' },
      {
        zh: '她 每天 在 学校 吃 午饭',
        en: 'She has lunch at school every day.',
      },
      {
        zh: '我们 今天 中午 去 饭馆 吃 午饭',
        en: 'We’re going to a restaurant for lunch at noon today.',
      },
    ],
  },
  {
    id: 'phrases-7',
    zh: '吃 晚饭',
    en: 'have dinner',
    accept: DO.dinner,
    examples: [
      { zh: '我们 七点 吃 晚饭', en: 'We have dinner at seven.' },
      { zh: '我 在 家 吃 晚饭', en: 'I have dinner at home.' },
      {
        zh: '她 今天 在 朋友家 吃 晚饭',
        en: 'She is having dinner at a friend’s home today.',
      },
      {
        zh: '他 明天 晚上 在 饭馆 吃 晚饭',
        en: 'He is having dinner at a restaurant tomorrow evening.',
      },
    ],
  },
  {
    id: 'phrases-8',
    zh: '喝 茶',
    en: 'drink tea',
    accept: DO.tea,
    examples: [
      { zh: '我 下午 喝 茶', en: 'I drink tea in the afternoon.' },
      { zh: '他 在 家 喝 茶', en: 'He drinks tea at home.' },
      {
        zh: '她 每天 在 公司 喝 茶',
        en: 'She drinks tea at the office every day.',
      },
      {
        zh: '我爸爸 今天 下午 在 朋友家 喝 茶',
        en: 'My father is drinking tea at a friend’s home this afternoon.',
      },
    ],
  },
  {
    id: 'phrases-9',
    zh: '看 电影',
    en: 'watch a film',
    accept: DO.film,
    examples: [
      { zh: '我 晚上 看 电影', en: 'I’m watching a film in the evening.' },
      { zh: '她 在 家 看 电影', en: 'She is watching a film at home.' },
      {
        zh: '我们 明天 去 电影院 看 电影',
        en: 'We’re going to the cinema to watch a film tomorrow.',
      },
      {
        zh: '他 今天 晚上 八点 在 朋友家 看 电影',
        en: 'He is watching a film at a friend’s home at eight this evening.',
      },
    ],
  },
  {
    id: 'phrases-10',
    zh: '看 电视',
    en: 'watch TV',
    accept: DO.tv,
    examples: [
      { zh: '他 晚上 看 电视', en: 'He watches TV in the evening.' },
      { zh: '我 在 家 看 电视', en: 'I watch TV at home.' },
      {
        zh: '她 每天 中午 在 家 看 电视',
        en: 'She watches TV at home every day at noon.',
      },
      {
        zh: '我们 今天 下午 在 朋友家 看 电视',
        en: 'We’re watching TV at a friend’s home this afternoon.',
      },
    ],
  },
  {
    id: 'phrases-11',
    zh: '买 水果',
    en: 'buy fruit',
    accept: '[去]买水果',
    examples: [
      { zh: '我 今天 买 水果', en: 'I’m buying fruit today.' },
      { zh: '她 在 超市 买 水果', en: 'She buys fruit at the supermarket.' },
      { zh: '他 去 商店 买 水果', en: 'He is going to the shop to buy fruit.' },
      {
        zh: '我妈妈 每天 上午 去 超市 买 水果',
        en: 'My mother goes to the supermarket to buy fruit every morning.',
      },
    ],
  },
  {
    id: 'phrases-12',
    zh: '跑步',
    en: 'run, go running',
    accept: DO.run,
    examples: [
      { zh: '我 早上 跑步', en: 'I go running in the morning.' },
      { zh: '她 在 公园 跑步', en: 'She runs in the park.' },
      {
        zh: '他 每天 六点半 跑步',
        en: 'He goes running at half past six every day.',
      },
      {
        zh: '我们 明天 早上 在 学校 跑步',
        en: 'We’re running at school tomorrow morning.',
      },
    ],
  },
  {
    id: 'phrases-13',
    zh: '散步',
    en: 'take a walk',
    accept: DO.walk,
    examples: [
      { zh: '我们 晚上 散步', en: 'We take a walk in the evening.' },
      { zh: '他 在 公园 散步', en: 'He takes a walk in the park.' },
      {
        zh: '我 每天 中午 去 公园 散步',
        en: 'I go to the park for a walk every day at noon.',
      },
      {
        zh: '她 今天 傍晚 和 朋友 一起 散步',
        en: 'She is taking a walk with a friend around sunset today.',
      },
    ],
  },
  {
    id: 'phrases-14',
    zh: '休息',
    en: 'rest, take a break',
    accept: DO.rest,
    examples: [
      { zh: '我 中午 休息', en: 'I take a rest at noon.' },
      { zh: '他 在 公园 休息', en: 'He is resting in the park.' },
      { zh: '她 星期六 在 家 休息', en: 'She rests at home on Saturday.' },
      {
        zh: '我们 下午 三点 在 教室 休息',
        en: 'We take a break in the classroom at three in the afternoon.',
      },
    ],
  },
];
