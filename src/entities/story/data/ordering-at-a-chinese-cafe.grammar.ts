// The grammar of the long text "ordering-at-a-chinese-cafe" that goes beyond Lesson 5 of HSK 1.
// An example is "words|pinyin|English": words with spaces between them, the part the rule is
// about in [brackets], and one syllable of pinyin per character.
import type { StoryGrammarSource } from '@/entities/story/model/storyTypes.ts';

export const grammar: readonly StoryGrammarSource[] = [
  {
    title: 'At the Counter',
    rules: [
      {
        id: 'choice',
        zh: '还是',
        title: 'This or that?',
        pattern: 'A + 还是 + B？',
        text: [
          '还是 means “or” in a question. Put it between the two things to choose from, without 吗 at the end. Answer with one of the two, not with 是.',
          'In a statement “or” is 或者: 送到你家，或者送到公司.',
        ],
        examples: `
热的 [还是] 冰的？|rè de hái shi bīng de|Hot or iced?
你 喝 茶 [还是] 咖啡？|nǐ hē chá hái shi kā fēi|Will you have tea or coffee?
在 这里 喝 [还是] 带走？|zài zhè lǐ hē hái shi dài zǒu|For here or to go?
他 是 老师 [还是] 学生？|tā shì lǎo shī hái shi xué shēng|Is he a teacher or a student?
你 今天 去 [还是] 明天 去？|nǐ jīn tiān qù hái shi míng tiān qù|Are you going today or tomorrow?
这 杯 茶 是 你 的 [还是] 他 的？|zhè bēi chá shì nǐ de hái shi tā de|Is this cup of tea yours or his?
我们 坐 地铁 [还是] 坐 出租车？|wǒ men zuò dì tiě hái shi zuò chū zū chē|Shall we take the subway or a taxi?
你 想 学 中文 [还是] 英文？|nǐ xiǎng xué zhōng wén hái shi yīng wén|Do you want to learn Chinese or English?`,
      },
      {
        id: 'de-noun',
        zh: '热的、喝的',
        title: 'The hot one, something to drink',
        pattern: 'word + 的 (no noun)',
        text: [
          'When it is clear what you mean, the noun after 的 can go: 热的 is “the hot one” and 我的 is “mine”.',
          'With a verb it names a kind of thing: 喝的 is “something to drink”, 吃的 “something to eat”.',
        ],
        examples: `
我 要 冰[的]。|wǒ yào bīng de|I would like the iced one.
这 不是 我 [的]， 是 她 [的]。|zhè bú shì wǒ de shì tā de|This is not mine, it is hers.
你 想 点 什么 喝[的]？|nǐ xiǎng diǎn shén me hē de|What would you like to order to drink?
我 很 喜欢 甜 [的]。|wǒ hěn xǐ huan tián de|I really like sweet things.
这个 手机 是 新 [的]。|zhè ge shǒu jī shì xīn de|This phone is a new one.
那个 红色 [的] 很 好看。|nà ge hóng sè de hěn hǎo kàn|That red one looks nice.
这 杯 咖啡 是 老板 [的]。|zhè bēi kā fēi shì lǎo bǎn de|This cup of coffee is the owner’s.
大 [的] 十八 块， 小 [的] 十五 块。|dà de shí bā kuài xiǎo de shí wǔ kuài|The big one is 18 yuan, the small one is 15.`,
      },
      {
        id: 'measure-words',
        zh: '杯、位、朵',
        title: 'Counting cups, guests and flowers',
        pattern: 'number / 这 / 那 / 几 + measure word + noun',
        text: [
          'You know 个, 口, 本 and 件. The text adds 杯 for cups, 位 for people (polite), 包 for packets, 朵 for flowers and 句 for sentences.',
          'The noun may go when it is clear: 两杯 is “two cups”. Before a measure word “two” is 两, not 二.',
        ],
        examples: `
我 要 一 [杯] 拿铁。|wǒ yào yì bēi ná tiě|I would like a latte.
你们 几 [位]？|nǐ men jǐ wèi|How many of you are there?
不是 一 [杯]， 是 两 [杯]。|bú shì yì bēi shì liǎng bēi|It is not one cup, it is two.
这 [杯] 茶 是 谁 的？|zhè bēi chá shì shéi de|Whose cup of tea is this?
老板 画 了 一 [朵] 花。|lǎo bǎn huà le yì duǒ huā|The owner drew a flower.
他 加 了 三 [包] 糖。|tā jiā le sān bāo táng|He added three packets of sugar.
这 [句] 话 很 有用。|zhè jù huà hěn yǒu yòng|This sentence is very useful.
小雨 想 做 一 [件] 事。|xiǎo yǔ xiǎng zuò yí jiàn shì|Xiaoyu wants to do something.`,
      },
      {
        id: 'give',
        zh: '给',
        title: 'To give, and to do for someone',
        pattern: 'person + 给 + someone + (verb) + thing',
        text: [
          'By itself 给 is “to give”: first the person, then the thing.',
          'Before another verb it says for whom or to whom you do something. 给 and the person stand before that verb, not after it as in English.',
        ],
        examples: `
我 [给] 你 现金， 可以 吗？|wǒ gěi nǐ xiàn jīn kě yǐ ma|Can I give you cash?
老板 [给] 我 一 杯 水。|lǎo bǎn gěi wǒ yì bēi shuǐ|The owner gives me a glass of water.
我 [给] 你 换 一 杯。|wǒ gěi nǐ huàn yì bēi|I will change the drink for you.
我 [给] 妈妈 打 电话。|wǒ gěi mā ma dǎ diàn huà|I call my mum.
小雨 [给] 马克 发 微信。|xiǎo yǔ gěi mǎ kè fā wēi xìn|Xiaoyu sends Mark a WeChat message.
爸爸 [给] 我们 做 晚饭。|bà ba gěi wǒ men zuò wǎn fàn|Dad makes dinner for us.
他 [给] 朋友 买 了 一 本 书。|tā gěi péng you mǎi le yì běn shū|He bought a book for a friend.
我 想 [给] 朋友 送 一 杯 咖啡。|wǒ xiǎng gěi péng you sòng yì bēi kā fēi|I want to have a coffee delivered to a friend.`,
      },
      {
        id: 'suggestion',
        zh: '吧',
        title: 'Let’s… and …, right?',
        pattern: 'sentence + 吧',
        text: [
          '吧 at the end makes a suggestion or a soft request: “let’s…”, “why don’t you…”.',
          'With a question mark it is a guess you want to hear confirmed: “…, right?”. 吗 asks without a guess.',
        ],
        examples: `
我们 看看 [吧]。|wǒ men kàn kan ba|Let’s have a look.
我们 开始 [吧]。|wǒ men kāi shǐ ba|Let’s begin.
你 喝 一 口 [吧]。|nǐ hē yì kǒu ba|Have a sip.
你 坐 这边 [吧]。|nǐ zuò zhè biān ba|Why don’t you sit here?
我们 一起 去 [吧]。|wǒ men yì qǐ qù ba|Let’s go together.
绿茶 是 绿 的 [吧]？|lǜ chá shì lǜ de ba|Green tea is green, right?
你 是 老师 [吧]？|nǐ shì lǎo shī ba|You are a teacher, aren’t you?
你 今天 很 累 [吧]？|nǐ jīn tiān hěn lèi ba|You must be tired today, right?`,
      },
      {
        id: 'do-not',
        zh: '别、不要、不用',
        title: 'Don’t, and no need to',
        pattern: '别 / 不要 / 不用 + verb',
        text: [
          '别 and 不要 before a verb tell someone not to do it. 别 is shorter and more common in speech.',
          '不用 is different: you may do it, but you do not have to.',
        ],
        examples: `
等 一下， [别] 换。|děng yí xià bié huàn|Wait, don’t change it.
[别] 忘 了 你 的 朋友。|bié wàng le nǐ de péng you|Don’t forget your friend.
[别] 喝 太 多 咖啡。|bié hē tài duō kā fēi|Don’t drink too much coffee.
上课 的 时候 [不要] 玩 手机。|shàng kè de shí hou bú yào wán shǒu jī|Don’t play with your phone in class.
[不要] 说 太 快。|bú yào shuō tài kuài|Don’t speak too fast.
你 明天 [不用] 上班。|nǐ míng tiān bú yòng shàng bān|You don’t have to work tomorrow.
你 [不用] 给 钱， 今天 我 请。|nǐ bú yòng gěi qián jīn tiān wǒ qǐng|You don’t need to pay, it is on me today.
我们 都 [不用] 选 了。|wǒ men dōu bú yòng xuǎn le|Now neither of us needs to choose.`,
      },
      {
        id: 'how',
        zh: '怎么',
        title: 'How to do something',
        pattern: 'person + 怎么 + verb？',
        text: [
          '怎么 right before a verb asks how something is done. The word order stays that of a statement, and there is no 吗.',
          'It also asks in surprise how something can be: 你怎么知道？ “How do you know?” To ask what something is like, use 怎么样.',
        ],
        examples: `
你 [怎么] 给 钱？|nǐ zěn me gěi qián|How will you pay?
这个 字 [怎么] 写？|zhè ge zì zěn me xiě|How do you write this character?
你 [怎么] 去 学校？|nǐ zěn me qù xué xiào|How do you get to school?
这个 菜 [怎么] 做？|zhè ge cài zěn me zuò|How do you make this dish?
去 医院 [怎么] 走？|qù yī yuàn zěn me zǒu|How do I get to the hospital?
在 咖啡店 [怎么] 点 喝的？|zài kā fēi diàn zěn me diǎn hē de|How do you order a drink at a café?
你 [怎么] 知道 我 要 什么？|nǐ zěn me zhī dào wǒ yào shén me|How do you know what I want?
你 今天 [怎么] 没 来？|nǐ jīn tiān zěn me méi lái|How come you didn’t come today?`,
      },
      {
        id: 'clock',
        zh: '点、分',
        title: 'Clock time and minutes',
        pattern: 'part of the day + 点 + 分',
        text: [
          '点 is the hour and 分 the minutes; 半 is half past. Two o’clock is 两点. Under ten minutes add 零: 三点零五分.',
          'The time stands before the verb. 分钟 counts how long something takes: 五分钟 is “five minutes”.',
        ],
        examples: `
下午 三 [点] 见。|xià wǔ sān diǎn jiàn|See you at three in the afternoon.
现在 几 [点]？|xiàn zài jǐ diǎn|What time is it now?
现在 两 [点] 五十 [分]。|xiàn zài liǎng diǎn wǔ shí fēn|It is two fifty now.
小雨 三 [点] 零 五 [分] 来。|xiǎo yǔ sān diǎn líng wǔ fēn lái|Xiaoyu comes at five past three.
我 早上 七 [点] [半] 上班。|wǒ zǎo shang qī diǎn bàn shàng bān|I start work at half past seven in the morning.
她 晚上 十 [点] 下班。|tā wǎn shang shí diǎn xià bān|She finishes work at ten in the evening.
我 来 晚 了 五 [分钟]。|wǒ lái wǎn le wǔ fēn zhōng|I am five minutes late.
咖啡 三十 [分钟] 送 到。|kā fēi sān shí fēn zhōng sòng dào|The coffee will arrive in thirty minutes.`,
      },
    ],
  },
  {
    title: 'Small Words',
    rules: [
      {
        id: 'still',
        zh: '还是',
        title: 'Still, and rather',
        pattern: 'person + 还是 + verb / adjective',
        text: [
          'In a statement 还是 is not “or”. It says that nothing has changed: “still”.',
          'It also gives the better choice after some thought, often with 吧: “I’d rather”, “let’s … instead”.',
        ],
        examples: `
我 [还是] 喜欢 茶。|wǒ hái shi xǐ huan chá|I still like tea.
老板 [还是] 王姐。|lǎo bǎn hái shi wáng jiě|The owner is still Sister Wang.
他 今天 [还是] 很 忙。|tā jīn tiān hái shi hěn máng|He is still very busy today.
我 听 了 三 次， [还是] 听不懂。|wǒ tīng le sān cì hái shi tīng bu dǒng|I listened three times and still don’t understand.
我们 [还是] 好 朋友。|wǒ men hái shi hǎo péng you|We are still good friends.
[还是] 给 我 换 绿茶 吧。|hái shi gěi wǒ huàn lǜ chá ba|I’d rather have green tea instead.
咖啡 太 贵 了， [还是] 喝 水 吧。|kā fēi tài guì le hái shi hē shuǐ ba|Coffee is too expensive. Let’s have water instead.
今天 很 冷， 我们 [还是] 在 家 吃饭 吧。|jīn tiān hěn lěng wǒ men hái shi zài jiā chī fàn ba|It is cold today. Let’s eat at home instead.`,
      },
      {
        id: 'also',
        zh: '还、还有',
        title: 'Also, what else',
        pattern: 'person + 还 + verb',
        text: [
          'You know 还 as “still”. Before a verb like 要, 有 or 会 it adds one more thing: “also”, “else”.',
          '还有 goes before the last thing of a list, or opens a sentence: “and another thing…”.',
        ],
        examples: `
你 [还] 要 别的 吗？|nǐ hái yào bié de ma|Would you like anything else?
我们 [还] 有 一 个 问题。|wǒ men hái yǒu yí gè wèn tí|We have one more question.
你 [还] 想 吃 什么？|nǐ hái xiǎng chī shén me|What else would you like to eat?
我 要 一 杯 茶， [还] 要 一 杯 水。|wǒ yào yì bēi chá hái yào yì bēi shuǐ|I would like a tea, and also a glass of water.
他 会 说 中文， [还] 会 说 英文。|tā huì shuō zhōng wén hái huì shuō yīng wén|He can speak Chinese and also English.
我 买 了 书， [还] 买 了 衣服。|wǒ mǎi le shū hái mǎi le yī fu|I bought books and also clothes.
我们 有 绿茶、 红茶， [还有] 奶茶。|wǒ men yǒu lǜ chá hóng chá hái yǒu nǎi chá|We have green tea, black tea and also milk tea.
[还有]， 这里 可以 用 微信。|hái yǒu zhè lǐ kě yǐ yòng wēi xìn|Also, you can use WeChat here.`,
      },
      {
        id: 'exactly',
        zh: '就是',
        title: 'Is exactly, that is to say',
        pattern: 'A + 就是 + B',
        text: [
          '就是 is a stronger 是: A is B and nothing else. Use it to explain a word (“that means…”) or to point out the very person or place you are talking about.',
        ],
        examples: `
茶 [就是] 茶。|chá jiù shì chá|Tea is tea.
去冰 [就是] 不要 冰。|qù bīng jiù shì bú yào bīng|“Qù bīng” means no ice.
拿铁 [就是] 咖啡 加 牛奶。|ná tiě jiù shì kā fēi jiā niú nǎi|A latte is just coffee with milk.
四十六 块 [就是] 四十六 元。|sì shí liù kuài jiù shì sì shí liù yuán|46 kuai is the same as 46 yuan.
星期日 [就是] 星期天。|xīng qī rì jiù shì xīng qī tiān|“Xīngqīrì” is the same day as “xīngqītiān”.
他 [就是] 我 的 老师。|tā jiù shì wǒ de lǎo shī|He is my teacher, the one I told you about.
这里 [就是] 我 家。|zhè lǐ jiù shì wǒ jiā|This right here is my home.
老地方 [就是] 我们 的 咖啡店。|lǎo dì fang jiù shì wǒ men de kā fēi diàn|“The usual place” is our café.`,
      },
      {
        id: 'then-just',
        zh: '就',
        title: 'Then, right away, only',
        pattern: 'first part, + (person) + 就 + verb',
        text: [
          '就 links two parts: if or when the first is true, the second follows. “Then” is often left out in English, but 就 is hard to leave out in Chinese. It stands after the person: 我就不走.',
          'In a short sentence it can also mean “only” or “right (here)”.',
        ],
        examples: `
你 多 听 几 次 [就] 好 了。|nǐ duō tīng jǐ cì jiù hǎo le|Just listen a few more times and you will be fine.
你 想 喝 茶， [就] 点 茶。|nǐ xiǎng hē chá jiù diǎn chá|If you want tea, then order tea.
他 不 来， 我 [就] 不 走。|tā bù lái wǒ jiù bù zǒu|If he doesn’t come, I won’t leave.
我 下班 [就] 回家。|wǒ xià bān jiù huí jiā|I go home right after work.
他 一 句 话 [就] 点 完 了。|tā yí jù huà jiù diǎn wán le|He ordered it all in just one sentence.
[就] 我 一 个 人。|jiù wǒ yí gè rén|It is only me.
我 [就] 喝 一 口。|wǒ jiù hē yì kǒu|I will have only one sip.
我 [就] 在 这里。|wǒ jiù zài zhè lǐ|I am right here.`,
      },
      {
        id: 'will',
        zh: '会',
        title: 'Will, is likely to',
        pattern: 'person + 会 + verb',
        text: [
          'You know 会 as “can” for a skill: 我会做饭. It also says what will happen or usually happens: “will”.',
          'The negative is 不会: “won’t”. The situation tells which 会 is meant.',
        ],
        examples: `
老板 [会] 问 你 几 个 问题。|lǎo bǎn huì wèn nǐ jǐ gè wèn tí|The owner will ask you a few questions.
今天 你 [会] 听到 一 个 新 的 声音。|jīn tiān nǐ huì tīng dào yí gè xīn de shēng yīn|Today you will hear a new voice.
明天 [会] 下雨 吗？|míng tiān huì xià yǔ ma|Will it rain tomorrow?
你 [会] 喜欢 这 本 书。|nǐ huì xǐ huan zhè běn shū|You will like this book.
他 今天 不 [会] 来。|tā jīn tiān bú huì lái|He won’t come today.
我 晚上 [会] 给 你 打 电话。|wǒ wǎn shang huì gěi nǐ dǎ diàn huà|I will call you in the evening.
我们 [会] 在 老地方 等 你。|wǒ men huì zài lǎo dì fang děng nǐ|We will wait for you at the usual place.
你 去 中国， 他们 [会] 很 高兴。|nǐ qù zhōng guó tā men huì hěn gāo xìng|If you go to China, they will be very happy.`,
      },
      {
        id: 'all-any',
        zh: '天天都、什么都',
        title: 'Every day, everything, nothing',
        pattern: '天天 / 每天 / 什么 / 谁 + 都 + verb',
        text: [
          '天天 is “every day”, a livelier 每天. Both like 都 before the verb.',
          'A question word before 都 is not a question any more: 什么都 is “everything”, 谁都 “everyone”. With 不 or 没 it means “nothing”, “no one”, “nowhere”.',
        ],
        examples: `
她 [天天] [都] 来。|tā tiān tiān dōu lái|She comes every day.
你 [天天] [都] 喝 咖啡 吗？|nǐ tiān tiān dōu hē kā fēi ma|Do you drink coffee every day?
我 [每天] [都] 学 中文。|wǒ měi tiān dōu xué zhōng wén|I study Chinese every day.
他 [什么] [都] 知道。|tā shén me dōu zhī dào|He knows everything.
[谁] [都] 认识 王姐。|shéi dōu rèn shi wáng jiě|Everyone knows Sister Wang.
你 的 茶 里 [什么] [都] 没有。|nǐ de chá lǐ shén me dōu méi yǒu|There is nothing in your tea.
我 今天 [什么] [都] 没 吃。|wǒ jīn tiān shén me dōu méi chī|I haven’t eaten anything today.
我 今天 [哪里] [都] 不 想 去。|wǒ jīn tiān nǎ lǐ dōu bù xiǎng qù|I don’t want to go anywhere today.`,
      },
    ],
  },
  {
    title: 'How Much, How Similar',
    rules: [
      {
        id: 'a-little',
        zh: '有点、一点',
        title: 'A bit too…, a little more…',
        pattern: '有点 + adjective · adjective + 一点',
        text: [
          '有点 goes before an adjective, mostly for something you do not like: 有点冷, “a bit cold”.',
          '一点 goes after an adjective and compares or asks for a change: 慢一点, “a little slower”. After a verb it is a small amount: 加一点糖.',
        ],
        examples: `
今天 [有点] 冷。|jīn tiān yǒu diǎn lěng|It is a bit cold today.
这 杯 茶 [有点] 苦。|zhè bēi chá yǒu diǎn kǔ|This tea is a bit bitter.
我 今天 [有点] 累。|wǒ jīn tiān yǒu diǎn lèi|I am a bit tired today.
这 件 衣服 [有点] 贵。|zhè jiàn yī fu yǒu diǎn guì|These clothes are a bit expensive.
请 说 慢[一点]。|qǐng shuō màn yì diǎn|Please speak a little slower.
那边 大 [一点]。|nà biān dà yì diǎn|It is a little bigger over there.
加 [一点] 糖 吧。|jiā yì diǎn táng ba|Add a little sugar.
我 想 喝 [一点] 水。|wǒ xiǎng hē yì diǎn shuǐ|I would like to drink a little water.`,
      },
      {
        id: 'more-most',
        zh: '更、最',
        title: 'Even more, the most',
        pattern: '更 / 最 + adjective / 喜欢',
        text: [
          '更 is “even more”: something already is so, and this is more so. 最 is “the most”. Both stand before the adjective, which never changes its form, and before verbs like 喜欢.',
          'Before a noun add 的: 最好的朋友.',
        ],
        examples: `
什么 咖啡 [最] 好喝？|shén me kā fēi zuì hǎo hē|Which coffee tastes best?
哪 一 句 话 [最] 有用？|nǎ yí jù huà zuì yǒu yòng|Which sentence is the most useful?
我 [最] 喜欢 星期天。|wǒ zuì xǐ huan xīng qī tiān|I like Sunday the most.
她 是 我 [最] 好 的 朋友。|tā shì wǒ zuì hǎo de péng you|She is my best friend.
三分糖 [更] 少。|sān fēn táng gèng shǎo|30% sugar is even less.
他 的 中文 [更] 好。|tā de zhōng wén gèng hǎo|His Chinese is even better.
今天 很 冷， 明天 [更] 冷。|jīn tiān hěn lěng míng tiān gèng lěng|It is cold today, and even colder tomorrow.
我 喜欢 咖啡， [更] 喜欢 茶。|wǒ xǐ huan kā fēi gèng xǐ huan chá|I like coffee, but I like tea even more.`,
      },
      {
        id: 'same-as',
        zh: '跟……一样',
        title: 'The same as',
        pattern: 'A + 跟 + B + 一样 (+ adjective)',
        text: [
          'Name both things first, then say 一样, “the same”. An adjective after it tells in what way: 一样高, “just as tall”. The negative is 不一样.',
          'With 一起, 跟 is “with”: 你跟我们一起说, “say it together with us”.',
        ],
        examples: `
我 [跟] 他 [一样]。|wǒ gēn tā yí yàng|The same for me as for him.
我 今天 [跟] 你 [一样]。|wǒ jīn tiān gēn nǐ yí yàng|Today I am having the same as you.
我 的 手机 [跟] 你 的 [一样]。|wǒ de shǒu jī gēn nǐ de yí yàng|My phone is the same as yours.
红茶 [跟] 绿茶 [不一样]。|hóng chá gēn lǜ chá bù yí yàng|Black tea is not the same as green tea.
今天 [跟] 昨天 [一样] 冷。|jīn tiān gēn zuó tiān yí yàng lěng|Today is as cold as yesterday.
她 [跟] 姐姐 [一样] 漂亮。|tā gēn jiě jie yí yàng piào liang|She is as pretty as her older sister.
这 杯 [跟] 那 杯 [一样] 甜。|zhè bēi gēn nà bēi yí yàng tián|This cup is as sweet as that one.
儿子 [跟] 爸爸 [一样] 高。|ér zi gēn bà ba yí yàng gāo|The son is as tall as his dad.`,
      },
      {
        id: 'doubled-adjectives',
        zh: '黑黑的、慢慢地',
        title: 'Adjectives said twice',
        pattern: 'adjective × 2 + 的 · adjective × 2 + 地 + verb',
        text: [
          'Say a short adjective twice to paint a picture: 小小的 is “tiny”, 甜甜的 “nice and sweet”. There is no 很 before it, and 的 after it.',
          'Before a verb it says how you do it: 慢慢地说. This 地 is read de, and is often left out.',
        ],
        examples: `
珍珠 [黑] [黑] [的]。|zhēn zhū hēi hēi de|The tapioca pearls are quite black.
那个 [小] [小] [的] 是 什么？|nà ge xiǎo xiǎo de shì shén me|What is that tiny thing?
第一 声 [高] [高] [的]。|dì yī shēng gāo gāo de|The first tone is nice and high.
奶茶 [甜] [甜] [的]， 很 好喝。|nǎi chá tián tián de hěn hǎo hē|The milk tea is nice and sweet, very tasty.
他 有 一 只 [大] [大] [的] 狗。|tā yǒu yì zhī dà dà de gǒu|He has a great big dog.
请 你 [慢慢] [地] 说。|qǐng nǐ màn màn de shuō|Please say it slowly.
我们 [慢慢] 走 吧。|wǒ men màn màn zǒu ba|Let’s walk slowly.
我 想 [好] [好] 休息 一下。|wǒ xiǎng hǎo hǎo xiū xi yí xià|I want to have a proper rest.`,
      },
    ],
  },
  {
    title: 'More About the Verb',
    rules: [
      {
        id: 'doubled-verbs',
        zh: '看看、试试',
        title: 'Have a look, give it a try',
        pattern: 'verb × 2',
        text: [
          'Say a verb twice to make it short and light: 看看, “have a look”, 试试, “give it a try”. It makes a request softer. The second one is said lightly, without a tone.',
          '一下 after the verb does the same: 等一下. Do not use both together.',
        ],
        examples: `
我 [试试]。|wǒ shì shi|I will give it a try.
我 想 [看看] 那 本 书。|wǒ xiǎng kàn kan nà běn shū|I would like to have a look at that book.
你 喝 一 口 [试试]。|nǐ hē yì kǒu shì shi|Have a sip and see.
你 [听] [听]， 这 是 什么？|nǐ tīng ting zhè shì shén me|Have a listen, what is this?
我 [想] [想]。|wǒ xiǎng xiang|Let me think for a moment.
你 [问] [问] 老板 吧。|nǐ wèn wen lǎo bǎn ba|Why don’t you ask the owner?
你 [尝] [尝] 这个 菜。|nǐ cháng chang zhè ge cài|Have a taste of this dish.
我们 去 外面 [走] [走] 吧。|wǒ men qù wài mian zǒu zou ba|Let’s go outside for a little walk.`,
      },
      {
        id: 'times',
        zh: '次、遍、口',
        title: 'Once, twice, one sip',
        pattern: 'verb + (了) + number + 次 / 遍 / 口 (+ thing)',
        text: [
          'How many times you do something goes after the verb. 次 counts times, 遍 counts going through something from start to end, 口 counts sips and bites.',
          '多 before the verb is “more”: 多听几次, “listen a few more times”.',
        ],
        examples: `
我 想 试 一 [次]。|wǒ xiǎng shì yí cì|I want to try it once.
你 说 一[遍]。|nǐ shuō yí biàn|Say it once.
请 再 说 一[遍]。|qǐng zài shuō yí biàn|Please say it one more time.
他 喝 了 一 [口] 咖啡。|tā hē le yì kǒu kā fēi|He took a sip of coffee.
你 多 听 几 [次]。|nǐ duō tīng jǐ cì|Listen a few more times.
我 一 天 喝 两 [次] 咖啡。|wǒ yì tiān hē liǎng cì kā fēi|I drink coffee twice a day.
他 今天 打 了 三 [次] 电话。|tā jīn tiān dǎ le sān cì diàn huà|He called three times today.
这 本 书 我 看 了 两 [遍]。|zhè běn shū wǒ kàn le liǎng biàn|I read this book twice.`,
      },
      {
        id: 'result',
        zh: '听懂、说完',
        title: 'The verb and its result',
        pattern: 'verb + 懂 / 完 / 好 / 错 / 到 (+ 了)',
        text: [
          'A second word right after the verb tells how the action ended. 听 is only “to listen”; 听懂 is “to listen and understand”.',
          '完 is finished, 好 is done and ready, 错 is wrong, 到 is that you got it: 听到, “to hear”. The negative takes 没, without 了: 没吃完.',
        ],
        examples: `
你 听[懂] 了 吗？|nǐ tīng dǒng le ma|Did you understand?
我 说 [完] 了。|wǒ shuō wán le|I have finished speaking.
你 的 拿铁 点 [好] 了。|nǐ de ná tiě diǎn hǎo le|Your latte has been ordered.
对不起， 我 拿 [错] 了。|duì bu qǐ wǒ ná cuò le|Sorry, I took the wrong one.
我 听[到] 他 的 声音 了。|wǒ tīng dào tā de shēng yīn le|I heard his voice.
晚饭 做 [好] 了。|wǎn fàn zuò hǎo le|Dinner is ready.
这个 字 你 写 [错] 了。|zhè ge zì nǐ xiě cuò le|You wrote this character wrong.
我 还 没 吃 [完]。|wǒ hái méi chī wán|I haven’t finished eating yet.`,
      },
      {
        id: 'can-result',
        zh: '听不懂',
        title: 'Can’t manage to',
        pattern: 'verb + 不 / 得 + result',
        text: [
          'Put 不 between the verb and its result and it means “can’t”: 听不懂, “I listen, but I can’t understand”. Here 不 is said lightly, without a tone.',
          'With 得 in the middle it is “can”: 听得懂. This is mostly used in questions and answers.',
        ],
        examples: `
很 多 人 听[不]懂。|hěn duō rén tīng bu dǒng|Many people can’t understand.
老板 说 太 快， 我 听[不]懂。|lǎo bǎn shuō tài kuài wǒ tīng bu dǒng|The owner speaks too fast, I can’t follow.
你 听 [得] 懂 中文 吗？|nǐ tīng de dǒng zhōng wén ma|Can you understand spoken Chinese?
我 看 [不] 懂 这 本 书。|wǒ kàn bu dǒng zhè běn shū|I can’t understand this book.
菜 太 多 了， 我 吃 [不] 完。|cài tài duō le wǒ chī bu wán|There is too much food, I can’t finish it.
这 杯 茶 你 喝 [得] 完 吗？|zhè bēi chá nǐ hē de wán ma|Can you finish this cup of tea?
我 听 [不] 到 你 的 声音。|wǒ tīng bu dào nǐ de shēng yīn|I can’t hear your voice.
今天 工作 太 多， 我 做 [不] 完。|jīn tiān gōng zuò tài duō wǒ zuò bu wán|There is too much work today, I can’t finish it.`,
      },
      {
        id: 'how-well',
        zh: '说得很快',
        title: 'How well, how fast',
        pattern: 'verb + 得 + 很 / 太 / 不 + adjective',
        text: [
          'To say how someone does something, put 得 after the verb and then the description. The adjective needs a word like 很 or 太 before it.',
          'The negative is in the description, not at the verb: 说得不快. If the verb has an object, name it first: 他中文说得很好.',
        ],
        examples: `
老板 说 [得] 太 快 了。|lǎo bǎn shuō de tài kuài le|The owner speaks too fast.
你 说 [得] 很 好。|nǐ shuō de hěn hǎo|You speak very well.
他 走 [得] 很 慢。|tā zǒu de hěn màn|He walks very slowly.
她 今天 来 [得] 很 早。|tā jīn tiān lái de hěn zǎo|She came very early today.
我 写 [得] 不 好看。|wǒ xiě de bù hǎo kàn|My writing doesn’t look nice.
爸爸 做 [得] 很 好吃。|bà ba zuò de hěn hǎo chī|What Dad cooks is delicious.
他 中文 说 [得] 很 好。|tā zhōng wén shuō de hěn hǎo|He speaks Chinese very well.
你 昨天 休息 [得] 好 吗？|nǐ zuó tiān xiū xi de hǎo ma|Did you rest well yesterday?`,
      },
      {
        id: 'verb-place',
        zh: '送到、坐在',
        title: 'Where it ends up',
        pattern: 'verb + 到 / 在 + place',
        text: [
          'A place usually stands before the verb: 在家吃饭. After the verb it is where the action ends: 到 is “(all the way) to”, 在 is “in, on, at”.',
          'This works with verbs like 送, 走, 坐, 写 and 住.',
        ],
        examples: `
咖啡 送 [到] 哪里？|kā fēi sòng dào nǎ lǐ|Where should the coffee be delivered to?
外卖 送 [到] 你 家。|wài mài sòng dào nǐ jiā|The food is delivered to your home.
他 走 [到] 医院 了。|tā zǒu dào yī yuàn le|He walked to the hospital.
我们 学 [到] 第五 课 了。|wǒ men xué dào dì wǔ kè le|We have got to Lesson 5.
你们 坐 [在] 那边 吧。|nǐ men zuò zài nà biān ba|Why don’t you sit over there?
名字 写 [在] 这里。|míng zi xiě zài zhè lǐ|Write the name here.
我 住 [在] 北京。|wǒ zhù zài běi jīng|I live in Beijing.
小雨 坐 [在] 我 旁边。|xiǎo yǔ zuò zài wǒ páng biān|Xiaoyu is sitting next to me.`,
      },
      {
        id: 'direction',
        zh: '拿来、出来',
        title: 'Which way it moves',
        pattern: 'verb + 来 / 走 / 出 / 出来 / 下来',
        text: [
          'A word after the verb shows the direction: 来 is towards the speaker, 走 is away, 出 is out, 下来 is down.',
          '从 before the verb says where it starts: 从医院出来, “to come out of the hospital”.',
        ],
        examples: `
这 杯 咖啡 我 带[走]。|zhè bēi kā fēi wǒ dài zǒu|I will take this coffee away.
老板 拿 [来] 了 两 杯 茶。|lǎo bǎn ná lái le liǎng bēi chá|The owner brought two cups of tea.
马克 拿 [出] 了 一百 块。|mǎ kè ná chū le yì bǎi kuài|Mark took out a hundred yuan.
太阳 从 西边 [出来] 了。|tài yáng cóng xī bian chū lai le|The sun has come up in the west.
第四 声 从 上面 [下来]。|dì sì shēng cóng shàng mian xià lai|The fourth tone comes down from above.
小雨 从 医院 [出来] 了。|xiǎo yǔ cóng yī yuàn chū lai le|Xiaoyu has come out of the hospital.
我 的 书 他 拿 [走] 了。|wǒ de shū tā ná zǒu le|He took my book away.
请 [进来] 坐。|qǐng jìn lai zuò|Please come in and sit down.`,
      },
      {
        id: 'in-progress',
        zh: '在 + 等',
        title: 'Doing it right now',
        pattern: 'person + 在 + verb',
        text: [
          '在 before a verb, not a place, shows an action in progress: 我在等朋友, “I am waiting for a friend”. 正在 is the same, a little stronger: “right now”.',
          'The negative is 没在: 他没在工作.',
        ],
        examples: `
我 [在] 等 朋友。|wǒ zài děng péng you|I am waiting for a friend.
你 [在] 做 什么？|nǐ zài zuò shén me|What are you doing?
她 [在] 打 电话。|tā zài dǎ diàn huà|She is on the phone.
老板 [在] 做 咖啡。|lǎo bǎn zài zuò kā fēi|The owner is making coffee.
他们 [在] 学 中文。|tā men zài xué zhōng wén|They are studying Chinese.
这个 星期 我 天天 都 [在] 听。|zhè ge xīng qī wǒ tiān tiān dōu zài tīng|I have been listening every day this week.
妈妈 [在] 做饭， 爸爸 [在] 看 书。|mā ma zài zuò fàn bà ba zài kàn shū|Mum is cooking and Dad is reading.
他 没 [在] 工作， 他 [在] 休息。|tā méi zài gōng zuò tā zài xiū xi|He is not working, he is resting.`,
      },
      {
        id: 'did-not',
        zh: '没 + 走',
        title: 'Did not, have not',
        pattern: 'person + 没(有) + verb',
        text: [
          'You know 没有 as “do not have”. Before a verb, 没 or 没有 says that something did not happen. There is no 了 then: 他来了, but 他没来.',
          '不 is for what you do not do as a rule or do not want to do: 我不喝咖啡. 还没 is “not yet”.',
        ],
        examples: `
我 [没有] 走， 我 在 这里。|wǒ méi yǒu zǒu wǒ zài zhè lǐ|I haven’t left, I am here.
他 昨天 [没] 来。|tā zuó tiān méi lái|He didn’t come yesterday.
我 今天 [没] 喝 咖啡。|wǒ jīn tiān méi hē kā fēi|I haven’t had coffee today.
马克 [没有] 点 拿铁。|mǎ kè méi yǒu diǎn ná tiě|Mark didn’t order a latte.
我 还 [没] 吃饭。|wǒ hái méi chī fàn|I haven’t eaten yet.
你 [没] 听懂 吗？|nǐ méi tīng dǒng ma|Didn’t you understand?
我们 今天 [没] 上课。|wǒ men jīn tiān méi shàng kè|We didn’t have class today.
这 是 [没] 吃 完 的 菜。|zhè shì méi chī wán de cài|This is the food that wasn’t finished.`,
      },
      {
        id: 'change',
        zh: '……了',
        title: 'Something is different now',
        pattern: 'sentence + 了',
        text: [
          'After a verb 了 tells of a finished action: 我做了三个菜. At the end of a sentence it says that the situation has changed: it is so now, and was not before.',
          '不……了 is “not any more”, 要……了 “about to”, 已经……了 “already”.',
        ],
        examples: `
小雨 来 [了]。|xiǎo yǔ lái le|Xiaoyu is here now.
我 明白 [了]。|wǒ míng bai le|Now I understand.
现在 八 点 [了]。|xiàn zài bā diǎn le|It is eight o’clock already.
我 不 累 [了]。|wǒ bú lèi le|I am not tired any more.
我 今天 [不] 喝 拿铁 [了]。|wǒ jīn tiān bù hē ná tiě le|I am not having a latte today after all.
马克 [要] 给 钱 [了]。|mǎ kè yào gěi qián le|Mark is about to pay.
你 的 拿铁 [已经] 好 [了]。|nǐ de ná tiě yǐ jīng hǎo le|Your latte is already ready.
我 [已经] 吃饭 [了]。|wǒ yǐ jīng chī fàn le|I have already eaten.`,
      },
      {
        id: 'who-when-how',
        zh: '是……的',
        title: 'Who did it, when and how',
        pattern: '是 + who / when / where / how + verb + 的',
        text: [
          'Both of you know that something happened. 是……的 asks or tells the detail: who did it, when, where or how. Put that detail right after 是, and 的 at the end.',
          '是 may be left out, but not in the negative: 不是我点的.',
        ],
        examples: `
这个 字 [是] 你 写 [的] 吗？|zhè ge zì shì nǐ xiě de ma|Was it you who wrote this character?
这 [是] 老板 写 [的]。|zhè shì lǎo bǎn xiě de|It was the owner who wrote this.
咖啡 [不是] 我 点 [的]。|kā fēi bú shì wǒ diǎn de|It wasn’t me who ordered the coffee.
他 [是] 昨天 来 [的]。|tā shì zuó tiān lái de|It was yesterday that he came.
你 [是] 怎么 来 [的]？|nǐ shì zěn me lái de|How did you get here?
我 [是] 坐 地铁 来 [的]。|wǒ shì zuò dì tiě lái de|I came by subway.
你 [是] 在 哪里 买 [的]？|nǐ shì zài nǎ lǐ mǎi de|Where did you buy it?
我们 [是] 在 咖啡店 认识 [的]。|wǒ men shì zài kā fēi diàn rèn shi de|It was at a café that we met.`,
      },
      {
        id: 'let',
        zh: '让',
        title: 'To let, to have someone do',
        pattern: 'A + 让 + B + verb',
        text: [
          '让 covers “let”, “ask”, “tell” and “make”: A causes B to do something. B is the one who does the second verb.',
          '不 goes before 让: 妈妈不让我去, “Mum doesn’t let me go”.',
        ],
        examples: `
小雨 想 [让] 马克 喝 咖啡。|xiǎo yǔ xiǎng ràng mǎ kè hē kā fēi|Xiaoyu wants to get Mark to drink coffee.
[让] 我 看看。|ràng wǒ kàn kan|Let me have a look.
老师 [让] 我们 写 汉字。|lǎo shī ràng wǒ men xiě hàn zì|The teacher has us write characters.
他 [让] 我 在 这里 等。|tā ràng wǒ zài zhè lǐ děng|He told me to wait here.
医生 [让] 他 多 休息。|yī shēng ràng tā duō xiū xi|The doctor told him to rest more.
爸爸 [让] 我 去 买 东西。|bà ba ràng wǒ qù mǎi dōng xi|Dad asked me to go and buy some things.
妈妈 不 [让] 我 喝 咖啡。|mā ma bú ràng wǒ hē kā fēi|Mum doesn’t let me drink coffee.
这 本 书 [让] 我 很 高兴。|zhè běn shū ràng wǒ hěn gāo xìng|This book makes me happy.`,
      },
    ],
  },
  {
    title: 'Places and Longer Sentences',
    rules: [
      {
        id: 'on-in',
        zh: '……上、……里',
        title: 'On and in',
        pattern: '(在) + thing + 上 / 里',
        text: [
          '上 “on” and 里 “in” stand after the thing, the other way round from English: 杯子上, “on the cup”.',
          'With 在 they say where something is or happens. At the start of a sentence, before 有, 在 is not needed: 杯子里有茶.',
        ],
        examples: `
咖啡 [上] 有 一 朵 花。|kā fēi shàng yǒu yì duǒ huā|There is a flower on the coffee.
杯子 [里] 有 茶。|bēi zi lǐ yǒu chá|There is tea in the cup.
奶茶 [里] 有 珍珠。|nǎi chá lǐ yǒu zhēn zhū|There are tapioca pearls in the milk tea.
书 [上] 有 你 的 名字。|shū shàng yǒu nǐ de míng zi|Your name is on the book.
手机 [在] 桌子 [上]。|shǒu jī zài zhuō zi shàng|The phone is on the table.
我 [在] 咖啡店 [里] 等 你。|wǒ zài kā fēi diàn lǐ děng nǐ|I will wait for you in the café.
他 [在] 路[上] 喝 咖啡。|tā zài lù shang hē kā fēi|He drinks coffee on the way.
咖啡 和 茶 [在] 一 个 杯子 [里]。|kā fēi hé chá zài yí gè bēi zi lǐ|The coffee and the tea are in one cup.`,
      },
      {
        id: 'when-after',
        zh: '……的时候、……以后',
        title: 'When and after',
        pattern: 'event + 的时候 / 以后, + sentence',
        text: [
          'English says “when I pay”, Chinese “I pay 的时候”: the word for “when” comes after the event. 以后, “after”, works the same way.',
          'This part always goes first, before what happens.',
        ],
        examples: `
给 钱 [的] [时候]， 我 用 手机。|gěi qián de shí hou wǒ yòng shǒu jī|When I pay, I use my phone.
听不懂 [的] [时候]， 你 可以 问 老师。|tīng bu dǒng de shí hou nǐ kě yǐ wèn lǎo shī|When you don’t understand, you can ask the teacher.
不 想 出门 [的] [时候]， 我 点 外卖。|bù xiǎng chū mén de shí hou wǒ diǎn wài mài|When I don’t want to go out, I order delivery.
喝 咖啡 [的] [时候]， 他 喜欢 看 书。|hē kā fēi de shí hou tā xǐ huan kàn shū|When he drinks coffee, he likes to read.
下班 [以后]， 我 去 买 菜。|xià bān yǐ hòu wǒ qù mǎi cài|After work I go to buy groceries.
朋友 来 了 [以后]， 我们 点 菜。|péng you lái le yǐ hòu wǒ men diǎn cài|After my friend comes, we will order.
喝 奶茶 [以后]， 他 想 喝 水。|hē nǎi chá yǐ hòu tā xiǎng hē shuǐ|After drinking milk tea, he wants water.
一 个 星期 [以后]， 他 会 点 咖啡 了。|yí gè xīng qī yǐ hòu tā huì diǎn kā fēi le|A week later, he could order coffee.`,
      },
      {
        id: 'first-then',
        zh: '先……再……',
        title: 'First this, then that',
        pattern: '先 + verb 1, 再 + verb 2',
        text: [
          '先 is “first” and 再 “then”. Both stand right before their verb, after the person. Either can be used alone: 我先走, “I’ll go first”.',
          '再 by itself is also “again”, for something still to come: 再说一遍.',
        ],
        examples: `
我 [先] 点 一 杯 茶。|wǒ xiān diǎn yì bēi chá|I will order a tea first.
我们 [先] 停 一下。|wǒ men xiān tíng yí xià|Let’s stop here for a moment first.
你 [先] 听， [再] 说。|nǐ xiān tīng zài shuō|Listen first, then speak.
[先] 加 糖， [再] 加 牛奶。|xiān jiā táng zài jiā niú nǎi|First add sugar, then add milk.
我 [先] 喝 茶， [再] 喝 咖啡。|wǒ xiān hē chá zài hē kā fēi|I drink tea first and then coffee.
我们 [先] 吃饭， [再] 看 电影。|wǒ men xiān chī fàn zài kàn diàn yǐng|We eat first and then watch a film.
朋友 来 了 以后 我 [再] 点。|péng you lái le yǐ hòu wǒ zài diǎn|I will order once my friend is here.
今天 太 晚 了， 明天 [再] 去 吧。|jīn tiān tài wǎn le míng tiān zài qù ba|It is too late today. Let’s go tomorrow instead.`,
      },
      {
        id: 'because-so',
        zh: '因为……所以……',
        title: 'Because and so',
        pattern: '因为 + reason, 所以 + result',
        text: [
          'The reason comes first with 因为, and the result with 所以. English uses only one of “because” and “so”; Chinese often uses both, and either one alone is fine too.',
          'When the reason is added after the result, it takes 因为 and there is no 所以.',
        ],
        examples: `
[因为] 你 天天 都 喝 这个。|yīn wèi nǐ tiān tiān dōu hē zhè ge|Because you drink this every day.
她 是 医生， [所以] 很 忙。|tā shì yī shēng suǒ yǐ hěn máng|She is a doctor, so she is very busy.
我 听不懂， [所以] 没 说话。|wǒ tīng bu dǒng suǒ yǐ méi shuō huà|I couldn’t understand, so I said nothing.
[因为] 今天 很 冷， [所以] 我 要 热的。|yīn wèi jīn tiān hěn lěng suǒ yǐ wǒ yào rè de|It is cold today, so I would like a hot one.
[因为] 他 很 累， [所以] 想 喝 咖啡。|yīn wèi tā hěn lèi suǒ yǐ xiǎng hē kā fēi|He is tired, so he wants coffee.
[因为] 下雨， [所以] 我们 没 出门。|yīn wèi xià yǔ suǒ yǐ wǒ men méi chū mén|It was raining, so we didn’t go out.
我 喜欢 这里， [因为] 咖啡 很 好喝。|wǒ xǐ huan zhè lǐ yīn wèi kā fēi hěn hǎo hē|I like it here because the coffee is good.
他 学 中文， [因为] 他 想 去 中国。|tā xué zhōng wén yīn wèi tā xiǎng qù zhōng guó|He is learning Chinese because he wants to go to China.`,
      },
      {
        id: 'if',
        zh: '如果、……的话',
        title: 'If',
        pattern: '如果 + condition (+ 的话), (就) + result',
        text: [
          '如果 is “if” and opens the condition. In speech 的话 at its end does the same job; use either one or both together.',
          'The result often has 就, “then”, right before its verb and after the person.',
        ],
        examples: `
[如果] 你 去 中国， 你 想 点 什么？|rú guǒ nǐ qù zhōng guó nǐ xiǎng diǎn shén me|If you go to China, what would you like to order?
[如果] 太 苦， 就 加 一点 糖。|rú guǒ tài kǔ jiù jiā yì diǎn táng|If it is too bitter, add a little sugar.
[如果] 听不懂， 就 问 老师。|rú guǒ tīng bu dǒng jiù wèn lǎo shī|If you don’t understand, ask the teacher.
[如果] 明天 下雨， 我 就 不 去。|rú guǒ míng tiān xià yǔ wǒ jiù bú qù|If it rains tomorrow, I won’t go.
[如果] 你 不 忙， 我们 一起 吃饭 吧。|rú guǒ nǐ bù máng wǒ men yì qǐ chī fàn ba|If you are not busy, let’s eat together.
少糖 [的话]， 有 半糖。|shǎo táng de huà yǒu bàn táng|If you want less sugar, there is half sugar.
你 想 喝 茶 [的话]， 我 给 你 做。|nǐ xiǎng hē chá de huà wǒ gěi nǐ zuò|If you want tea, I will make you some.
[如果] 你 累 [的话]， 就 休息 一下。|rú guǒ nǐ lèi de huà jiù xiū xi yí xià|If you are tired, have a rest.`,
      },
    ],
  },
];
