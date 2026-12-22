// Example sentences on the flashcards of the story words: three for each word, in the format
// of data/classSentences.ts, "words of the sentence | pinyin | English". The word stands by
// itself in each of its sentences. A story has flashcards once all its new words are here.
export const storySentences: Readonly<Record<string, readonly string[]>> = {
  重庆: [
    '我 是 重庆 人。|wǒ shì chóng qìng rén.|I am from Chongqing.',
    '重庆 很 大。|chóng qìng hěn dà.|Chongqing is very big.',
    '我 想 去 重庆。|wǒ xiǎng qù chóng qìng.|I want to go to Chongqing.',
  ],
  今年: [
    '我 今年 二十 岁。|wǒ jīn nián èr shí suì.|I am twenty this year.',
    '你 今年 多 大？|nǐ jīn nián duō dà?|How old are you this year?',
    '今年 我 想 去 中国。|jīn nián wǒ xiǎng qù zhōng guó.|This year I want to go to China.',
  ],
  岁: [
    '他 今年 三十 岁。|tā jīn nián sān shí suì.|He is thirty this year.',
    '我 的 女儿 五 岁。|wǒ de nǚ ér wǔ suì.|My daughter is five years old.',
    '你 的 儿子 几 岁？|nǐ de ér zi jǐ suì?|How old is your son?',
  ],
  上个月: [
    '上个月 我 很 忙。|shàng ge yuè wǒ hěn máng.|I was busy last month.',
    '他 上个月 来 中国。|tā shàng ge yuè lái zhōng guó.|He came to China last month.',
    '上个月 你 去 哪里 了？|shàng ge yuè nǐ qù nǎ lǐ le?|Where did you go last month?',
  ],
  上海: [
    '我 住 在 上海。|wǒ zhù zài shàng hǎi.|I live in Shanghai.',
    '上海 很 漂亮。|shàng hǎi hěn piào liang.|Shanghai is beautiful.',
    '我们 明天 去 上海。|wǒ men míng tiān qù shàng hǎi.|We are going to Shanghai tomorrow.',
  ],
  工作: [
    '我 在 北京 工作。|wǒ zài běi jīng gōng zuò.|I work in Beijing.',
    '你 喜欢 你 的 工作 吗？|nǐ xǐ huan nǐ de gōng zuò ma?|Do you like your job?',
    '爸爸 今天 不 工作。|bà ba jīn tiān bù gōng zuò.|Dad is not working today.',
  ],
  公司: [
    '我们 公司 很 大。|wǒ men gōng sī hěn dà.|Our company is big.',
    '他 在 一 家 小 公司 工作。|tā zài yì jiā xiǎo gōng sī gōng zuò.|He works at a small company.',
    '你 几 点 去 公司？|nǐ jǐ diǎn qù gōng sī?|What time do you go to the office?',
  ],
  城市: [
    '这个 城市 很 漂亮。|zhè ge chéng shì hěn piào liang.|This city is beautiful.',
    '北京 是 一个 大 城市。|běi jīng shì yí ge dà chéng shì.|Beijing is a big city.',
    '你 喜欢 哪个 城市？|nǐ xǐ huan nǎ ge chéng shì?|Which city do you like?',
  ],
  饭店: [
    '这 家 饭店 很 好。|zhè jiā fàn diàn hěn hǎo.|This restaurant is good.',
    '我们 去 饭店 吃饭 吧。|wǒ men qù fàn diàn chī fàn ba.|Let us go to a restaurant to eat.',
    '饭店 里 有 很多 人。|fàn diàn lǐ yǒu hěn duō rén.|There are many people in the restaurant.',
  ],
  女孩: [
    '那个 女孩 是 谁？|nà ge nǚ hái shì shéi?|Who is that girl?',
    '这个 女孩 很 高兴。|zhè ge nǚ hái hěn gāo xìng.|This girl is very happy.',
    '女孩 在 看 书。|nǚ hái zài kàn shū.|The girl is reading a book.',
  ],
  旁边: [
    '他 坐 在 我 旁边。|tā zuò zài wǒ páng biān.|He is sitting next to me.',
    '学校 旁边 有 一 家 商店。|xué xiào páng biān yǒu yì jiā shāng diàn.|There is a shop next to the school.',
    '我 家 在 公园 旁边。|wǒ jiā zài gōng yuán páng biān.|My home is next to the park.',
  ],
  自己: [
    '我 自己 做 饭。|wǒ zì jǐ zuò fàn.|I cook for myself.',
    '她 喜欢 自己 看 书。|tā xǐ huan zì jǐ kàn shū.|She likes reading by herself.',
    '你 自己 去 吗？|nǐ zì jǐ qù ma?|Are you going by yourself?',
  ],
  听不懂: [
    '对不起，我 听不懂。|duì bu qǐ, wǒ tīng bu dǒng.|Sorry, I do not understand.',
    '他 说 汉语，我 听不懂。|tā shuō hàn yǔ, wǒ tīng bu dǒng.|He speaks Chinese, and I cannot understand.',
    '老师 说 的 话，你 听不懂 吗？|lǎo shī shuō de huà, nǐ tīng bu dǒng ma?|Can you not understand what the teacher says?',
  ],
  上海话: [
    '你 会 说 上海话 吗？|nǐ huì shuō shàng hǎi huà ma?|Can you speak Shanghainese?',
    '上海话 很 难。|shàng hǎi huà hěn nán.|Shanghainese is difficult.',
    '我 妈妈 会 说 上海话。|wǒ mā ma huì shuō shàng hǎi huà.|My mom can speak Shanghainese.',
  ],
  跟: [
    '我 跟 朋友 去 北京。|wǒ gēn péng you qù běi jīng.|I am going to Beijing with a friend.',
    '你 想 跟 我 一起 去 吗？|nǐ xiǎng gēn wǒ yì qǐ qù ma?|Do you want to go with me?',
    '她 跟 妈妈 说话。|tā gēn mā ma shuō huà.|She is talking with her mom.',
  ],
  学: [
    '我 想 学 汉语。|wǒ xiǎng xué hàn yǔ.|I want to learn Chinese.',
    '他 在 学 做 饭。|tā zài xué zuò fàn.|He is learning to cook.',
    '你 想 学 什么？|nǐ xiǎng xué shén me?|What do you want to learn?',
  ],
  教: [
    '王 老师 教 我们 汉语。|wáng lǎo shī jiāo wǒ men hàn yǔ.|Teacher Wang teaches us Chinese.',
    '你 可以 教 我 吗？|nǐ kě yǐ jiāo wǒ ma?|Can you teach me?',
    '妈妈 教 我 做 饭。|mā ma jiāo wǒ zuò fàn.|Mom teaches me to cook.',
  ],
  手机: [
    '我 的 手机 在 哪里？|wǒ de shǒu jī zài nǎ lǐ?|Where is my phone?',
    '这个 手机 很 贵。|zhè ge shǒu jī hěn guì.|This phone is expensive.',
    '他 在 看 手机。|tā zài kàn shǒu jī.|He is looking at his phone.',
  ],
  聊天: [
    '我们 都 喜欢 聊天。|wǒ men dōu xǐ huan liáo tiān.|We all like chatting.',
    '她 在 跟 朋友 聊天。|tā zài gēn péng you liáo tiān.|She is chatting with a friend.',
    '晚上 我 跟 妈妈 聊天。|wǎn shang wǒ gēn mā ma liáo tiān.|In the evening I chat with my mom.',
  ],
  出去: [
    '你 想 出去 吗？|nǐ xiǎng chū qu ma?|Do you want to go out?',
    '我们 出去 吃饭 吧。|wǒ men chū qu chī fàn ba.|Let us go out to eat.',
    '今天 下雨，我 不 想 出去。|jīn tiān xià yǔ, wǒ bù xiǎng chū qu.|It is raining today, and I do not want to go out.',
  ],
};
