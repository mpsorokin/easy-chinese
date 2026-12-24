// Unit 02, Daily Activities and Places: the rules.
import type { Rule } from '@/entities/grammar/model/types.ts';

export const rules: readonly Rule[] = [
  {
    id: 'place',
    title: 'The place goes before the verb',
    text: [
      'English puts the place at the end: “I read at the library”. Chinese says where first and then what: 在 and the place stand before the verb.',
      '在 does the work of “at”, “in” and “on”. It cannot be left out: 图书馆 alone is only “library”, and 在图书馆 is “at the library”.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 'p', name: '在 + Place' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      { zh: '我/s 在/p 图书馆/p 看/v 书/o', en: 'I read at the library.' },
      { zh: '她/s 在/p 家/p 做饭/v', en: 'She cooks at home.' },
      { zh: '他/s 在/p 公园/p 跑步/v', en: 'He runs in the park.' },
      {
        zh: '我/s 在/p 学校/p 学习/v 汉语/o',
        en: 'I study Chinese at school.',
      },
      {
        zh: '我爸爸/s 在/p 医院/p 工作/v',
        en: 'My father works at a hospital.',
      },
      {
        zh: '我们/s 在/p 饭馆/p 吃/v 晚饭/o',
        en: 'We’re having dinner at a restaurant.',
      },
      {
        zh: '我/s 和 朋友 一起 在/p 公园/p 散步/v',
        en: 'I take a walk in the park together with a friend.',
      },
      {
        zh: '她/s 和 同学 一起 在/p 图书馆/p 做/v 作业/o',
        en: 'She does her homework at the library together with a classmate.',
      },
    ],
    mistakes: [
      {
        wrong: '我 看 书 在 图书馆',
        right: '我 在 图书馆 看 书',
        why: 'This is English word order. The place where you do something cannot follow the object.',
      },
      {
        wrong: '我 图书馆 看 书',
        right: '我 在 图书馆 看 书',
        why: 'A time needs no word for “at”, but a place does: 在.',
      },
    ],
    note: 'A few verbs work in another way. “I live in Beijing” is usually 我住在北京, with the place after 住. And in 她在家, “she is at home”, 在 is the only verb. That is Unit 8.',
    related: ['order', 'names', 'go'],
  },
  {
    id: 'order',
    title: 'Who, when, where, what',
    text: [
      'The full sentence has a fixed line: who, when, where, what. The time comes before the place, and both come before the verb.',
      'Several times still go from big to small, and 在 follows the last of them. With 每天 you may add 都, right before 在: 我每天都在家吃早饭.',
      'The time may open the sentence, as in Unit 1. The place stays after the subject: putting it first stresses a contrast, and you do not need that yet.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: 'Time' },
      { role: 'p', name: '在 + Place' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      {
        zh: '我/s 晚上/t 在/p 家/p 看/v 书/o',
        en: 'I read at home in the evening.',
      },
      {
        zh: '晚上/t 我/s 在/p 家/p 看/v 书/o',
        en: 'In the evening I read at home.',
      },
      {
        zh: '他/s 每天/t 在/p 公园/p 跑步/v',
        en: 'He runs in the park every day.',
      },
      {
        zh: '她/s 中午/t 在/p 公司/p 吃/v 午饭/o',
        en: 'She has lunch at the office at noon.',
      },
      {
        zh: '我/s 明天/t 在/p 学校/p 见/v 老师/o',
        en: 'I’m meeting the teacher at school tomorrow.',
      },
      {
        zh: '我/s 每天/t 都 在/p 家/p 吃/v 早饭/o',
        en: 'I have breakfast at home every day.',
      },
      {
        zh: '我们/s 明天/t 晚上/t 六点半/t 在/p 饭馆/p 吃/v 晚饭/o',
        en: 'We’re having dinner at a restaurant at half past six tomorrow evening.',
      },
      {
        zh: '我妈妈/s 星期六/t 上午/t 和 朋友 一起 在/p 超市/p 买/v 东西/o',
        en: 'My mother shops at the supermarket with a friend on Saturday morning.',
      },
    ],
    mistakes: [
      {
        wrong: '我 在 家 晚上 看 书',
        right: '我 晚上 在 家 看 书',
        why: 'First when, then where. English often says them the other way round.',
      },
      {
        wrong: '我 晚上 看 书 在 家',
        right: '我 晚上 在 家 看 书',
        why: 'The time is in its place, but 在家 has to come before the verb as well.',
      },
    ],
    related: ['place', 'go'],
  },
  {
    id: 'names',
    title: 'Names of places',
    text: [
      'Chinese has no “a” or “the”: 在公园 is “in a park” and “in the park”.',
      'Many of these names tell you what the place is for. 书店 is 书, “book”, and 店, “shop”. 电影院 begins with 电影, “film”, and 火车站 with 火车, “train”.',
      'You may hear 里, “inside”, after a place: 在家里, 在图书馆里. With the places of this unit it is optional. The name of a city or a country never takes it.',
    ],
    examples: [
      { zh: '他/s 在/p 书店/p 买/v 书/o', en: 'He buys books at a bookshop.' },
      {
        zh: '我们/s 在/p 教室/p 写/v 汉字/o',
        en: 'We write characters in the classroom.',
      },
      {
        zh: '她/s 在/p 商店/p 买/v 东西/o',
        en: 'She does her shopping at the shop.',
      },
      {
        zh: '我朋友/s 在/p 北京/p 工作/v',
        en: 'My friend works in Beijing.',
      },
      {
        zh: '我/s 后天/t 在/p 机场/p 见/v 朋友/o',
        en: 'I’m meeting a friend at the airport the day after tomorrow.',
      },
      {
        zh: '他们/s 明天/t 上午/t 九点/t 在/p 火车站/p 见/v 老师/o',
        en: 'They’re meeting the teacher at the train station at nine tomorrow morning.',
      },
      {
        zh: '我/s 今天/t 下午/t 和 妈妈 一起 在/p 超市/p 买/v 水果/o',
        en: 'I’m buying fruit at the supermarket with my mother this afternoon.',
      },
    ],
    mistakes: [
      {
        wrong: '我 在 北京 里 学习 汉语',
        right: '我 在 北京 学习 汉语',
        why: '北京 is the name of a city, so 里 cannot follow it.',
      },
    ],
    related: ['place', 'home'],
  },
  {
    id: 'home',
    title: 'At home and going home',
    text: [
      '家 is “home” and “family”. 在家 is “at home”. Nobody has to say whose home it is: it belongs to the subject.',
      'To name another home, put the person in front: 朋友家 is a friend’s home, 我家 is mine. It needs no 的.',
      '“Go home” is 回家, “return home”. It takes neither 去 nor 在.',
    ],
    examples: [
      { zh: '我/s 今天/t 在/p 家/p 休息/v', en: 'I’m resting at home today.' },
      {
        zh: '她/s 晚上/t 在/p 家/p 看/v 电视/o',
        en: 'She watches TV at home in the evening.',
      },
      {
        zh: '他/s 下午/t 五点/t 回家/v',
        en: 'He goes home at five in the afternoon.',
      },
      {
        zh: '我/s 在/p 朋友家/p 看/v 电影/o',
        en: 'I’m watching a film at a friend’s home.',
      },
      {
        zh: '我们/s 明天/t 在/p 我家/p 吃/v 午饭/o',
        en: 'We’re having lunch at my place tomorrow.',
      },
      {
        zh: '我/s 每天/t 晚上/t 都 在/p 家/p 和 妈妈 一起 做饭/v',
        en: 'I cook at home together with my mother every evening.',
      },
      {
        zh: '她/s 星期六/t 和 同学 一起 在/p 朋友家/p 做/v 作业/o',
        en: 'She is doing homework with a classmate at a friend’s home on Saturday.',
      },
    ],
    mistakes: [
      {
        wrong: '我 五点 去 家',
        right: '我 五点 回家',
        why: 'You “return” to your own home: 回家, never 去家.',
      },
    ],
    related: ['place', 'ride'],
  },
  {
    id: 'go',
    title: 'Going somewhere to do something',
    text: [
      '去 is “go to”, and the place follows it at once: 去学校, 去超市. There is no 在 between them.',
      'What you do there comes next. Chinese keeps to the order of events: first you go, then you do it. 我去图书馆看书 is “I’m going to the library to read”.',
      'Compare the two: 我在图书馆看书 says where you read, 我去图书馆看书 that you go there for it.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: 'Time' },
      { role: 'v', name: '去' },
      { role: 'p', name: 'Place' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      {
        zh: '我/s 去/v 图书馆/p 看/v 书/o',
        en: 'I’m going to the library to read.',
      },
      { zh: '他/s 每天/t 去/v 公司/p', en: 'He goes to the office every day.' },
      {
        zh: '她/s 去/v 超市/p 买/v 水果/o',
        en: 'She is going to the supermarket to buy fruit.',
      },
      {
        zh: '我/s 下午/t 去/v 商店/p 买/v 东西/o',
        en: 'I’m going to the shop in the afternoon to buy some things.',
      },
      {
        zh: '我们/s 明天/t 去/v 公园/p 跑步/v',
        en: 'We’re going to the park for a run tomorrow.',
      },
      {
        zh: '我/s 今天/t 晚上/t 去/v 朋友家/p 吃/v 晚饭/o',
        en: 'I’m going to a friend’s home for dinner this evening.',
      },
      {
        zh: '她/s 后天/t 上午/t 和 妈妈 一起 去/v 医院/p 看病/v',
        en: 'She is going to the hospital with her mother to see a doctor in the morning the day after tomorrow.',
      },
      {
        zh: '我爸爸/s 每天/t 早上/t 六点半/t 去/v 公园/p 散步/v',
        en: 'My father goes to the park for a walk at half past six every morning.',
      },
    ],
    mistakes: [
      {
        wrong: '我 去 在 图书馆 看 书',
        right: '我 去 图书馆 看 书',
        why: 'Use one of the two: 去 for going there, 在 for being there.',
      },
      {
        wrong: '我 买 水果 去 超市',
        right: '我 去 超市 买 水果',
        why: 'First you go to the supermarket, then you buy the fruit.',
      },
    ],
    related: ['place', 'ride'],
  },
  {
    id: 'ride',
    title: 'How you get there',
    text: [
      'The way you travel stands before 去 and before 回家: 坐地铁去公司 is “take the metro and go to the office”, in English “go to the office by metro”.',
      '坐, “sit”, is for what you ride as a passenger: 坐地铁, 坐火车, 坐出租车. If you drive yourself, it is 开车. The time stands before all of it.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: 'Time' },
      { role: 'v', name: '坐 / 开车' },
      { role: 'v', name: '去' },
      { role: 'p', name: 'Place' },
    ],
    examples: [
      {
        zh: '我/s 坐/v 地铁/o 去/v 学校/p',
        en: 'I go to school by metro.',
      },
      { zh: '他/s 开车/v 去/v 公司/p', en: 'He drives to the office.' },
      {
        zh: '她/s 坐/v 出租车/o 去/v 机场/p',
        en: 'She is taking a taxi to the airport.',
      },
      {
        zh: '我/s 每天/t 坐/v 地铁/o 回家/v',
        en: 'I take the metro home every day.',
      },
      {
        zh: '我们/s 后天/t 坐/v 火车/o 去/v 北京/p',
        en: 'We’re going to Beijing by train the day after tomorrow.',
      },
      {
        zh: '他/s 每天/t 早上/t 八点/t 开车/v 去/v 医院/p 工作/v',
        en: 'He drives to the hospital for work at eight every morning.',
      },
      {
        zh: '我/s 明天/t 下午/t 和 同学 一起 坐/v 地铁/o 去/v 电影院/p 看/v 电影/o',
        en: 'I’m taking the metro to the cinema with a classmate to see a film tomorrow afternoon.',
      },
    ],
    mistakes: [
      {
        wrong: '我 去 学校 坐 地铁',
        right: '我 坐 地铁 去 学校',
        why: 'This would mean that you go to school in order to take the metro there.',
      },
    ],
    related: ['go', 'home'],
  },
];
