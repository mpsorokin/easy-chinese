type ClassCatalogCopy = {
  title: string;
  summary: { en: string; zh: string };
};

export const classCatalogCopy: Partial<Record<number, ClassCatalogCopy>> = {
  1: {
    title: 'Greetings and “How are you?”',
    summary: {
      en: 'Greet one person or a group, ask how someone is, and return the question after answering.',
      zh: '练习向一个人或一群人打招呼，问候对方，回答后再用“你呢？”问对方。',
    },
  },
  2: {
    title: 'Are you busy?',
    summary: {
      en: 'Ask if someone is busy, talk about your family, and offer someone a coffee.',
      zh: '练习问别人忙不忙，介绍家人，问对方要不要喝咖啡。',
    },
  },
  3: {
    title: 'Where is he from?',
    summary: {
      en: 'Introduce someone, ask about their nationality and job, and address people politely.',
      zh: '练习介绍别人，问对方是哪国人、做什么工作，并用“您”礼貌地称呼对方。',
    },
  },
  4: {
    title: 'Whose book is this? Where is the library?',
    summary: {
      en: 'Ask what something is, who it belongs to, and how to get to the library.',
      zh: '练习问这是什么、东西是谁的，以及怎么去图书馆。',
    },
  },
  5: {
    title: 'What do you do for work?',
    summary: {
      en: 'Ask someone’s name and job. Talk about what you have, where you live, and what you like.',
      zh: '练习问别人的名字和职业，说说自己有什么、住在哪儿、喜欢什么。',
    },
  },
  6: {
    title: 'Nice to meet you',
    summary: {
      en: 'Introduce a friend, politely ask for a surname or permission, and talk about what you’re doing now. Use time words like “yesterday” and “tomorrow.”',
      zh: '练习介绍朋友，礼貌地问对方姓什么，用“可以……吗？”征求同意，说说自己正在做什么，并使用“昨天”“明天”等时间词。',
    },
  },
  7: {
    title: 'Where is the dining hall?',
    summary: {
      en: 'Ask where someone is and how to get to the dining hall. Say thanks, apologize for being late, and count to 200.',
      zh: '练习问别人在哪儿、怎么去餐厅，说谢谢，为迟到道歉，并练习一到两百的数字。',
    },
  },
  8: {
    title: 'Shall we go swimming?',
    summary: {
      en: 'Say where you are going and why, suggest doing something together, ask how and when, and talk about the weather.',
      zh: '练习说去哪儿、去做什么，提出一起做事的建议，问怎么样和什么时候，并谈谈天气。',
    },
  },
  9: {
    title: 'What do you want to do?',
    summary: {
      en: 'Say what you are doing, want, can and need to do, ask someone to give you something, and ask how many, why and when.',
      zh: '练习说自己在做什么、想做什么、会做什么、需要做什么，请别人给你东西，并问多少、为什么和什么时候。',
    },
  },
  10: {
    title: 'Happy New Year!',
    summary: {
      en: 'Wish someone a happy New Year, talk about gifts, wishes and winter fun, ask someone to choose with “or,” and remind them not to forget something.',
      zh: '练习祝别人新年快乐，谈谈礼物、愿望和冬天的活动，用“还是”提问，并用“别忘了”提醒别人。',
    },
  },
  11: {
    title: 'Do you know him?',
    summary: {
      en: 'Ask if someone has time or knows a person, invite them to play ball, ask them to repeat, politely decline, and talk about school and a professor.',
      zh: '练习问别人有没有时间、认识不认识某人，约人打球，请对方再说一遍，礼貌地拒绝，并谈谈开学和教授。',
    },
  },
  12: {
    title: 'What is your major?',
    summary: {
      en: 'Introduce friends to each other, ask about majors and departments, give a reason with “because,” and say how many people are in your family.',
      zh: '练习介绍朋友，问别人学什么专业、在哪个系，用“因为”说明原因，并说说家里有几口人。',
    },
  },
};
