// Unit 03, Frequency and Habits: the rules.
import type { Rule } from '@/entities/grammar/model/types.ts';

export const rules: readonly Rule[] = [
  {
    id: 'often',
    title: '“How often” goes before the verb',
    text: [
      'Words like 经常, “often”, stand after the subject and before the verb: 我经常看书.',
      'English is freer here: “I read very often”, “Often I read”. In Chinese 经常 does not go to the end, and it does not open the sentence.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 'f', name: 'How often' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      { zh: '我/s 经常/f 看/v 书/o', en: 'I often read.' },
      { zh: '她/s 总是/f 喝/v 茶/o', en: 'She always drinks tea.' },
      { zh: '他/s 很少/f 开车/v', en: 'He rarely drives.' },
      { zh: '我们/s 常常/f 聊天/v', en: 'We often chat.' },
      { zh: '我妈妈/s 经常/f 唱歌/v', en: 'My mother often sings.' },
      {
        zh: '他们/s 有时候/f 打/v 篮球/o',
        en: 'They sometimes play basketball.',
      },
      {
        zh: '我/s 经常/f 和 朋友 一起 吃/v 晚饭/o',
        en: 'I often have dinner with a friend.',
      },
      {
        zh: '她/s 总是/f 和 同学 一起 做/v 作业/o',
        en: 'She always does her homework with a classmate.',
      },
    ],
    mistakes: [
      {
        wrong: '我 看 书 经常',
        right: '我 经常 看 书',
        why: 'Nothing about how often you do it follows the object.',
      },
      {
        wrong: '经常 我 看 书',
        right: '我 经常 看 书',
        why: 'The subject comes first. Only a few words, such as 有时候, may stand before it.',
      },
    ],
    related: ['scale', 'line'],
  },
  {
    id: 'scale',
    title: 'From always to rarely',
    text: [
      'From the most to the least: 总是 is “always”, 经常 and 常常 are “often”, 有时候 is “sometimes”, 很少 is “rarely”.',
      '经常 and 常常 mean the same. 很少 is made of 很, “very”, and 少, “few”, but works as one word, in the same place as the others.',
      'Two more words tell what is normal: 一般, “usually”, and 平时, “on ordinary days”. 偶尔, “now and then”, is less than 有时候.',
    ],
    examples: [
      { zh: '他/s 总是/f 很 忙', en: 'He is always busy.' },
      { zh: '我/s 经常/f 上网/v', en: 'I often go online.' },
      { zh: '她/s 有时候/f 做饭/v', en: 'She sometimes cooks.' },
      { zh: '我爸爸/s 很少/f 看/v 电视/o', en: 'My father rarely watches TV.' },
      {
        zh: '我/s 一般/f 七点/t 起床/v',
        en: 'I usually get up at seven.',
      },
      { zh: '我/s 偶尔/f 喝/v 咖啡/o', en: 'I drink coffee now and then.' },
      {
        zh: '她/s 平时/t 很少/f 去/v 饭馆/p 吃/v 晚饭/o',
        en: 'On ordinary days she rarely goes to a restaurant for dinner.',
      },
      {
        zh: '他/s 晚上/t 总是/f 在/p 家/p 和 朋友 一起 听/v 音乐/o',
        en: 'In the evening he always listens to music at home with a friend.',
      },
    ],
    mistakes: [
      {
        wrong: '我 每天 经常 跑步',
        right: '我 每天 都 跑步',
        why: '每天 already says how often. Take one of the two: 每天 or 经常.',
      },
    ],
    note: '“Not often” and “never” need 不, “not”. That is Unit 5.',
    related: ['often', 'sometimes'],
  },
  {
    id: 'every',
    title: 'Every day, every week, every time',
    text: [
      '每 is “every”. 天, “day”, and 年, “year”, follow it at once: 每天, 每年. The week, its days and the weekend take 个: 每个星期, 每个星期六, 每个周末.',
      'With 每 Chinese likes to add 都: every time, without exception. 都 has no word of its own in English, and the sentence is right without it too.',
      '都 looks back at what it sums up, so it stands after 每……, right before 在 or the verb.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: '每 + Time' },
      { role: 'f', name: '都' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      { zh: '我/s 每天/t 都/f 运动/v', en: 'I do sports every day.' },
      {
        zh: '她/s 每天/t 早上/t 都/f 喝/v 牛奶/o',
        en: 'She drinks milk every morning.',
      },
      { zh: '我们/s 每个星期/t 都/f 上课/v', en: 'We have class every week.' },
      {
        zh: '他/s 每个/t 周末/t 都/f 回家/v',
        en: 'He goes home every weekend.',
      },
      {
        zh: '我爸爸/s 每年/t 都/f 去/v 中国/p',
        en: 'My father goes to China every year.',
      },
      {
        zh: '她/s 每个/t 星期六/t 都/f 去/v 游泳/v',
        en: 'She goes swimming every Saturday.',
      },
      {
        zh: '我/s 每个/t 星期天/t 都/f 和 妈妈 一起 做饭/v',
        en: 'I cook with my mother every Sunday.',
      },
      {
        zh: '他们/s 每天/t 晚上/t 八点/t 都/f 在/p 公园/p 散步/v',
        en: 'They take a walk in the park at eight every evening.',
      },
    ],
    mistakes: [
      {
        wrong: '我 都 每天 喝 茶',
        right: '我 每天 都 喝 茶',
        why: '都 sums up what stands before it, so 每天 has to come first.',
      },
      {
        wrong: '我 每个 天 喝 茶',
        right: '我 每天 都 喝 茶',
        why: '天 follows 每 at once, without 个.',
      },
    ],
    note: '天天 is another way to say 每天: 我天天喝茶. In 每个星期 you may leave out 个: 每星期.',
    related: ['all', 'line'],
  },
  {
    id: 'all',
    title: 'All of us, both of us',
    text: [
      '都 sums up people in the same way: 我们都学习汉语 is “we all study Chinese”. For two people it is “both”.',
      '“All” can stand before the people in English. 都 never does: first the people, then 都, then the verb.',
    ],
    pattern: [
      { role: 's', name: 'Several people' },
      { role: 'f', name: '都' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      { zh: '我们/s 都/f 学习/v 汉语/o', en: 'We all study Chinese.' },
      { zh: '他们/s 都/f 很 忙', en: 'They’re all busy.' },
      { zh: '我朋友/s 都/f 喝/v 咖啡/o', en: 'My friends all drink coffee.' },
      {
        zh: '我/s 和/s 妈妈/s 都/f 喝/v 茶/o',
        en: 'My mother and I both drink tea.',
      },
      {
        zh: '她们/s 都/f 在/p 图书馆/p 做/v 作业/o',
        en: 'They’re all doing their homework at the library.',
      },
      {
        zh: '我爸爸/s 和/s 我妈妈/s 都/f 在/p 学校/p 工作/v',
        en: 'My father and my mother both work at a school.',
      },
      {
        zh: '我们/s 星期六/t 都/f 去/v 朋友家/p 看/v 电影/o',
        en: 'We’re all going to a friend’s home to watch a film on Saturday.',
      },
    ],
    mistakes: [
      {
        wrong: '都 我们 学习 汉语',
        right: '我们 都 学习 汉语',
        why: '都 follows the people it sums up.',
      },
    ],
    related: ['every', 'often'],
  },
  {
    id: 'sometimes',
    title: 'Sometimes this, sometimes that',
    text: [
      '有时候 is freer than the others. Like a time, it may stand after the subject or before it: 我有时候做饭, 有时候我做饭. It still comes before the verb.',
      'Use it twice to say that things change: 我晚上有时候看书，有时候看电视. In writing a comma stands between the halves, and the subject is not repeated.',
    ],
    examples: [
      { zh: '我/s 有时候/f 游泳/v', en: 'I sometimes go swimming.' },
      { zh: '有时候/f 我/s 做饭/v', en: 'Sometimes I cook.' },
      {
        zh: '她/s 有时候/f 在/p 家/p 工作/v',
        en: 'She sometimes works at home.',
      },
      {
        zh: '有时候/f 他/s 在/p 公司/p 吃/v 午饭/o',
        en: 'Sometimes he has lunch at the office.',
      },
      {
        zh: '我/s 中午/t 有时候/f 去/v 公园/p 散步/v',
        en: 'At noon I sometimes go to the park for a walk.',
      },
      {
        zh: '我/s 有时候/f 喝/v 茶/o 有时候/f 喝/v 咖啡/o',
        en: 'Sometimes I drink tea, sometimes coffee.',
      },
      {
        zh: '他/s 早上/t 有时候/f 坐/v 地铁/o 有时候/f 开车/v',
        en: 'In the morning he sometimes takes the metro and sometimes drives.',
      },
    ],
    mistakes: [
      {
        wrong: '我 看 电视 有时候',
        right: '我 有时候 看 电视',
        why: 'It may open the sentence, but it cannot close it.',
      },
    ],
    note: '有时 is the same word, a little shorter.',
    related: ['scale', 'line'],
  },
  {
    id: 'line',
    title: 'Who, when, how often, where, what',
    text: [
      'In the full sentence “how often” stands between the time and the place: 我晚上经常在家看书.',
      'It also comes before 和……一起, before 去 and before the way you travel: 我经常坐地铁去公司.',
      'You will hear it before the time as well: 我经常晚上看书. That is right too. A clock time that belongs to the habit follows it: 我总是七点起床.',
    ],
    pattern: [
      { role: 's', name: 'Subject' },
      { role: 't', name: 'Time' },
      { role: 'f', name: 'How often' },
      { role: 'p', name: '在 + Place' },
      { role: 'v', name: 'Verb' },
      { role: 'o', name: 'Object' },
    ],
    examples: [
      {
        zh: '我/s 晚上/t 经常/f 在/p 家/p 看/v 书/o',
        en: 'In the evening I often read at home.',
      },
      {
        zh: '她/s 周末/t 总是/f 在/p 家/p 休息/v',
        en: 'She always rests at home at the weekend.',
      },
      {
        zh: '他/s 下午/t 很少/f 喝/v 咖啡/o',
        en: 'He rarely drinks coffee in the afternoon.',
      },
      {
        zh: '我/s 经常/f 坐/v 地铁/o 去/v 公司/p',
        en: 'I often go to the office by metro.',
      },
      {
        zh: '她/s 总是/f 六点半/t 起床/v',
        en: 'She always gets up at half past six.',
      },
      {
        zh: '我们/s 周末/t 常常/f 去/v 超市/p 买/v 东西/o',
        en: 'At the weekend we often go to the supermarket to shop.',
      },
      {
        zh: '我/s 星期六/t 下午/t 经常/f 和 同学 一起 在/p 学校/p 打/v 篮球/o',
        en: 'On Saturday afternoon I often play basketball at school with a classmate.',
      },
      {
        zh: '我爸爸/s 早上/t 有时候/f 开车/v 去/v 公园/p 跑步/v',
        en: 'In the morning my father sometimes drives to the park for a run.',
      },
    ],
    mistakes: [
      {
        wrong: '我 晚上 在 家 看 书 经常',
        right: '我 晚上 经常 在 家 看 书',
        why: 'However long the sentence is, 经常 stays in front of the verb and its place.',
      },
    ],
    related: ['often', 'every'],
  },
];
