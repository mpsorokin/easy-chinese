// Unit 01, Talking About Time: the rules and the parts of the day.
import type { DayPart, Rule } from '@/entities/grammar/model/types.ts';

export const dayParts: readonly DayPart[] = [
  { w: '早上', spans: [[6, 9]], hint: 'when you get up and have breakfast' },
  { w: '上午', spans: [[9, 12]], hint: 'the working morning, before noon' },
  { w: '中午', spans: [[11.5, 13.5]], hint: 'around noon, lunchtime' },
  { w: '下午', spans: [[13.5, 18]], hint: 'afternoon' },
  { w: '白天', spans: [[7, 18]], hint: 'the daytime as a whole' },
  { w: '傍晚', spans: [[17, 19]], hint: 'around sunset' },
  { w: '晚上', spans: [[18, 23]], hint: 'evening, until you go to bed' },
  {
    w: '午夜',
    spans: [
      [23.5, 24],
      [0, 0.5],
    ],
    hint: 'midnight itself, 12 at night',
  },
];

export const rules: readonly Rule[] = [
  {
    id: 'placement',
    title: 'Time goes before the verb',
    text: [
      'English usually puts the time at the end: “I study Chinese in the evening”. Chinese says when first and what second, so the time stands before the verb.',
      'It may come right after the subject or at the very start of the sentence. Starting with the time gives it a little more weight: “As for tomorrow, …”.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: 'Time' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      {
        zh: '我/s 晚上/t 学习/v 汉语/o',
        en: 'I study Chinese in the evening.',
      },
      {
        zh: '晚上/t 我/s 学习/v 汉语/o',
        en: 'In the evening I study Chinese.',
      },
      { zh: '他/s 下午/t 看/v 书/o', en: 'He reads in the afternoon.' },
      { zh: '我/s 明天/t 见/v 朋友/o', en: 'I’m meeting a friend tomorrow.' },
      { zh: '我/s 中午/t 休息/v', en: 'I take a rest at noon.' },
      { zh: '她/s 早上/t 跑步/v', en: 'She goes running in the morning.' },
      {
        zh: '我/s 星期六/t 和 朋友 一起 学习/v 汉语/o',
        en: 'I study Chinese together with a friend on Saturday.',
      },
      {
        zh: '明天/t 我/s 和 妈妈 一起 做饭/v',
        en: 'Tomorrow I’m cooking together with my mother.',
      },
    ],
    mistakes: [
      {
        wrong: '我 学习 汉语 晚上',
        right: '我 晚上 学习 汉语',
        why: 'This is English word order. A time that says when something happens cannot follow the object.',
      },
      {
        wrong: '我 学习 晚上 汉语',
        right: '我 晚上 学习 汉语',
        why: 'The verb and its object stay together: 学习汉语 is one chunk.',
      },
    ],
    note: 'How long something lasts is a different matter: duration does follow the verb. That is Unit 13.',
    related: ['big-small', 'habit'],
  },
  {
    id: 'days',
    title: 'Yesterday, today, tomorrow',
    text: [
      'The five days around now all end in 天, “day”. Think of 前 as “in front, before” and 后 as “behind, after”: 前天 is the day before yesterday, 后天 the day after tomorrow.',
      'No word like “on” is needed. The verb does not change either: the day itself tells you whether it is a plan.',
    ],
    examples: [
      { zh: '今天/t 我/s 付钱/v', en: 'I’m paying today.' },
      { zh: '我/s 明天/t 开车/v', en: 'I’m driving tomorrow.' },
      {
        zh: '我/s 后天/t 见/v 朋友/o',
        en: 'I’m meeting a friend the day after tomorrow.',
      },
      { zh: '昨天/t 是/v 星期天/o', en: 'Yesterday was Sunday.' },
      { zh: '她/s 今天/t 坐/v 地铁/o', en: 'She is taking the metro today.' },
      { zh: '明天/t 是/v 星期二/o', en: 'Tomorrow is Tuesday.' },
      {
        zh: '后天/t 我们/s 坐/v 飞机/o 回家/v',
        en: 'The day after tomorrow we’re flying home.',
      },
      {
        zh: '前天/t 是/v 我妈妈/o 的/o 生日/o',
        en: 'The day before yesterday was my mother’s birthday.',
      },
    ],
    mistakes: [
      {
        wrong: '我 见 朋友 后天',
        right: '我 后天 见 朋友',
        why: 'Days follow the same rule as every other time: before the verb.',
      },
    ],
    note: 'With 昨天 and 前天 a finished action usually takes 了, which is Unit 10. Here you only need to recognize these two words.',
    related: ['placement', 'big-small'],
  },
  {
    id: 'parts',
    title: 'Parts of the day',
    text: [
      'Chinese cuts the day into more pieces than English. 早上 and 上午 are both “morning”: 早上 is early, when you get up, and 上午 is the rest of the morning until noon.',
      '白天 is the daytime as a whole, and 傍晚 the short time around sunset. 晚上 is the ordinary “evening”, until you go to bed; 午夜 is midnight itself.',
    ],
    examples: [
      { zh: '我/s 早上/t 喝/v 咖啡/o', en: 'I drink coffee in the morning.' },
      {
        zh: '我/s 上午/t 十点/t 学习/v 汉语/o',
        en: 'I study Chinese at ten in the morning.',
      },
      { zh: '我/s 中午/t 买/v 东西/o', en: 'I do my shopping at noon.' },
      {
        zh: '他/s 晚上/t 听/v 音乐/o',
        en: 'He listens to music in the evening.',
      },
      {
        zh: '我/s 白天/t 学习/v 汉语/o',
        en: 'I study Chinese during the day.',
      },
      {
        zh: '他/s 下午/t 四点/t 喝/v 茶/o',
        en: 'He drinks tea at four in the afternoon.',
      },
      {
        zh: '她/s 傍晚/t 和 朋友 一起 散步/v',
        en: 'She takes a walk with a friend around sunset.',
      },
      {
        zh: '我们/s 午夜/t 十二点/t 坐/v 地铁/o 回家/v',
        en: 'We take the metro home at midnight.',
      },
    ],
    mistakes: [
      {
        wrong: '我 下午 十点 看 书',
        right: '我 晚上 十点 看 书',
        why: '下午 ends when the evening begins, at about six. Ten at night is 晚上十点.',
      },
    ],
    note: 'The borders are not exact. Many people say 早上九点 and 上午九点 alike.',
    related: ['clock', 'big-small'],
  },
  {
    id: 'big-small',
    title: 'From big to small',
    text: [
      'When you give several times at once, go from the largest to the smallest: the day, then the part of the day, then the clock. English often does the opposite: “at eight in the evening tomorrow”.',
      'The whole group acts as one time and stands before the verb.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: 'Day' },
      { role: 't', name: 'Part of day' },
      { role: 't', name: 'Clock' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      {
        zh: '我/s 明天/t 晚上/t 学习/v 汉语/o',
        en: 'I’ll study Chinese tomorrow evening.',
      },
      {
        zh: '我/s 明天/t 晚上/t 八点/t 学习/v 汉语/o',
        en: 'I’ll study Chinese at eight tomorrow evening.',
      },
      {
        zh: '我/s 后天/t 下午/t 三点/t 见/v 朋友/o',
        en: 'I’m meeting a friend at three in the afternoon the day after tomorrow.',
      },
      {
        zh: '她/s 今天/t 下午/t 五点/t 跑步/v',
        en: 'She is going running at five this afternoon.',
      },
      {
        zh: '我们/s 后天/t 上午/t 九点/t 坐/v 飞机/o 去/v 北京/o',
        en: 'We’re flying to Beijing at nine in the morning the day after tomorrow.',
      },
      {
        zh: '明天/t 中午/t 十二点/t 我/s 和 朋友 一起 吃/v 午饭/o',
        en: 'At twelve noon tomorrow I’m having lunch with a friend.',
      },
    ],
    mistakes: [
      {
        wrong: '我 八点 晚上 明天 看 书',
        right: '我 明天 晚上 八点 看 书',
        why: 'This goes from small to big, as English often does. Turn it around.',
      },
    ],
    note: '今天晚上 and 明天晚上 are often shortened to 今晚 and 明晚.',
    related: ['placement', 'clock'],
  },
  {
    id: 'clock',
    title: 'Clock time',
    text: [
      'Say the hour with 点: 八点 is eight o’clock. Then add 半 for half past, 一刻 for a quarter past, or the minutes with 分.',
      'Two o’clock is 两点. 二 is for counting and for the last digit of 十二点.',
      'The part of the day goes before the hour and does the work of “a.m.” and “p.m.”: 早上八点, 晚上八点.',
    ],
    pattern: [
      { role: 't', name: 'Part of day' },
      { role: 't', name: 'Hour + 点' },
      { role: 't', name: '半 / 一刻 / … 分' },
    ],
    examples: [
      { zh: '现在/t 是/v 两点/o', en: 'It is two o’clock now.' },
      {
        zh: '我/s 早上/t 七点半/t 吃/v 早饭/o',
        en: 'I have breakfast at half past seven in the morning.',
      },
      {
        zh: '我/s 八点一刻/t 坐/v 地铁/o',
        en: 'I take the metro at a quarter past eight.',
      },
      {
        zh: '他/s 八点二十分/t 开车/v',
        en: 'He drives at twenty past eight.',
      },
      { zh: '现在/t 是/v 十二点半/o', en: 'It is half past twelve now.' },
      {
        zh: '我/s 晚上/t 十一点半/t 睡觉/v',
        en: 'I go to bed at half past eleven in the evening.',
      },
      {
        zh: '他/s 早上/t 八点半/t 开车/v 去/v 上班/v',
        en: 'He drives to work at half past eight in the morning.',
      },
      {
        zh: '我妈妈/s 星期六/t 下午/t 两点一刻/t 去/v 买/v 东西/o',
        en: 'My mother goes shopping at a quarter past two on Saturday afternoon.',
      },
    ],
    mistakes: [
      {
        wrong: '现在 是 二点',
        right: '现在 是 两点',
        why: 'Two o’clock is 两点. 二 stays only inside a larger number: 十二点.',
      },
      {
        wrong: '我 半八点 吃 早饭',
        right: '我 八点半 吃 早饭',
        why: '半 follows the hour and means half past it, never half to it.',
      },
    ],
    related: ['big-small', 'parts'],
  },
  {
    id: 'habit',
    title: 'Every day or just once',
    text: [
      '每天 makes a habit: 我每天晚上看书 is what you do every evening. A single day makes a plan: 我明天晚上看书.',
      '每天 is a day like the others, so it stands in the place of 明天, before the part of the day.',
      'In everyday speech 每天 likes the company of 都, placed right before the verb: 我每天都学习汉语. Both ways are right here. 都 has a unit of its own, Unit 03.',
    ],
    examples: [
      {
        zh: '我/s 每天/t 早上/t 喝/v 咖啡/o',
        en: 'I drink coffee every morning.',
      },
      {
        zh: '我/s 每天/t 都 学习/v 汉语/o',
        en: 'I study Chinese every day.',
      },
      {
        zh: '他/s 每天/t 晚上/t 十点/t 听/v 音乐/o',
        en: 'He listens to music at ten every evening.',
      },
      {
        zh: '我们/s 每天/t 傍晚/t 散步/v',
        en: 'We take a walk around sunset every day.',
      },
      {
        zh: '我们/s 明天/t 傍晚/t 散步/v',
        en: 'We’re taking a walk around sunset tomorrow.',
      },
      {
        zh: '她/s 每天/t 晚上/t 都 和 妈妈 一起 听/v 音乐/o',
        en: 'She listens to music with her mother every evening.',
      },
    ],
    mistakes: [
      {
        wrong: '我 喝 咖啡 每天 早上',
        right: '我 每天 早上 喝 咖啡',
        why: '“Every morning” is a time too, so it stands before the verb.',
      },
      {
        wrong: '我 早上 每天 喝 咖啡',
        right: '我 每天 早上 喝 咖啡',
        why: 'From big to small: the day comes before its part.',
      },
    ],
    related: ['placement', 'big-small'],
  },
];
