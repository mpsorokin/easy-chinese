// The grammar of the long text "shopping-at-a-chinese-supermarket" that goes beyond Lesson 5 of HSK 1.
// An example is "words|pinyin|English": words with spaces between them, the part the rule is
// about in [brackets], and one syllable of pinyin per character.
import type { StoryGrammarSource } from '@/entities/story/model/storyTypes.ts';

export const grammar: readonly StoryGrammarSource[] = [
  {
    title: 'Prices and Amounts',
    rules: [
      {
        id: 'price-per',
        zh: '五块钱一斤',
        title: 'How much for how much',
        pattern: 'price + 一 + unit · 多少钱 + 一 + unit？',
        text: [
          'English says “five yuan a jin”. Chinese puts the price first and the unit after it, with nothing in between: 五块钱一斤. A jin is 500 grams.',
          'To ask, put 多少钱 in place of the price. The other order is fine too: 一斤多少钱？',
        ],
        examples: `
西红柿 [多少钱 一 斤]？|xī hóng shì duō shao qián yì jīn|How much are the tomatoes per jin?
香蕉 [三 块 钱 一 斤]。|xiāng jiāo sān kuài qián yì jīn|Bananas are three yuan a jin.
白菜 [一 块 钱 一 斤]， 很 便宜。|bái cài yí kuài qián yì jīn hěn pián yi|Chinese cabbage is one yuan a jin, very cheap.
牛奶 [多少钱 一 瓶]？|niú nǎi duō shao qián yì píng|How much is a bottle of milk?
牛肉 大概 [三十 块 钱 一 斤]。|niú ròu dà gài sān shí kuài qián yì jīn|Beef is about thirty yuan a jin.
面包 [八 块 钱 一 个]。|miàn bāo bā kuài qián yí gè|The bread is eight yuan apiece.
这个 茶 [二十 块 钱 一 杯]。|zhè ge chá èr shí kuài qián yì bēi|This tea is twenty yuan a cup.
大米 [两 块 多 一 斤]。|dà mǐ liǎng kuài duō yì jīn|Rice is a little over two yuan a jin.`,
      },
      {
        id: 'measure-words',
        zh: '斤、瓶、袋',
        title: 'Counting by the jin, bottle and bag',
        pattern: 'number / 这 / 那 / 几 + measure word + noun',
        text: [
          'You know 个, 口, 本 and 件. The text adds 斤 (500 grams), 瓶 for bottles, 袋 for bags, 棵 for a head of cabbage and 杯 for cups.',
          'The noun may go when it is clear: 我买两瓶. Before a measure word “two” is 两, not 二.',
        ],
        examples: `
我 想 买 两 [斤] 香蕉。|wǒ xiǎng mǎi liǎng jīn xiāng jiāo|I want to buy two jin of bananas.
我 还 想 买 一 [瓶] 牛奶。|wǒ hái xiǎng mǎi yì píng niú nǎi|I would also like to buy a bottle of milk.
我们 买 一 [袋] 大米 吧。|wǒ men mǎi yí dài dà mǐ ba|Let’s buy a bag of rice.
我 要 买 一 [棵] 白菜。|wǒ yào mǎi yì kē bái cài|I want to buy a head of cabbage.
这 [袋] 米 有 十 [斤]。|zhè dài mǐ yǒu shí jīn|This bag of rice is ten jin.
你 要 几 [瓶] 水？|nǐ yào jǐ píng shuǐ|How many bottles of water do you want?
她 每天 早上 喝 一 [杯] 牛奶。|tā měi tiān zǎo shang hē yì bēi niú nǎi|She drinks a glass of milk every morning.
这 [瓶] 是 我 的， 那 [瓶] 是 你 的。|zhè píng shì wǒ de nà píng shì nǐ de|This bottle is mine, that one is yours.`,
      },
      {
        id: 'a-few',
        zh: '几次、二十多',
        title: 'A few, and a bit over',
        pattern: '几 + measure word · number + 多 + measure word',
        text: [
          '几 asks “how many?”, but in a statement it is “a few”: 说几次, “say it a few times”.',
          '多 after a round number means “and some more”: 二十多块, “twenty-something yuan”. With a small number it goes after the measure word: 两块多, “two yuan and a bit”.',
        ],
        examples: `
苹果 可以 放 [几] 天。|píng guǒ kě yǐ fàng jǐ tiān|Apples keep for a few days.
自己 也 说 [几] 次。|zì jǐ yě shuō jǐ cì|Say it a few times yourself too.
[几] 秒钟 就 好 了。|jǐ miǎo zhōng jiù hǎo le|It only takes a few seconds.
我 买 了 [几] 个 苹果。|wǒ mǎi le jǐ gè píng guǒ|I bought a few apples.
一 袋 米 二十 [多] 块 钱。|yí dài mǐ èr shí duō kuài qián|A bag of rice is twenty-something yuan.
我们 学校 有 三十 [多] 个 老师。|wǒ men xué xiào yǒu sān shí duō gè lǎo shī|Our school has over thirty teachers.
一 斤 大米 两 块 [多]。|yì jīn dà mǐ liǎng kuài duō|A jin of rice is two yuan and a bit.
他 学 中文 学 了 一 年 [多]。|tā xué zhōng wén xué le yì nián duō|He has been learning Chinese for over a year.`,
      },
      {
        id: 'de-noun',
        zh: '便宜的、红的',
        title: 'The cheap one, the red one',
        pattern: 'adjective / verb / person + 的 (no noun)',
        text: [
          'When it is clear what you mean, the noun after 的 can go: 便宜的 is “the cheap one” or “cheap ones”, 新鲜的 “fresh ones”.',
          'It works with a verb too: 需要的 is “what we need”, 吃的 “things to eat”.',
        ],
        examples: `
我 要 买 新鲜 [的]。|wǒ yào mǎi xīn xiān de|I want to buy fresh ones.
我们 只买 需要 [的]。|wǒ men zhǐ mǎi xū yào de|We only buy what we need.
有没有 便宜 一点 [的]？|yǒu méi yǒu pián yi yì diǎn de|Do you have a cheaper one?
贵 [的] 不 一定 好。|guì de bù yí dìng hǎo|The expensive one is not necessarily good.
先 学 简单 [的]， 再 学 难 [的]。|xiān xué jiǎn dān de zài xué nán de|First learn the easy things, then the hard ones.
红 [的] 是 我 [的]。|hóng de shì wǒ de|The red one is mine.
我们 去 买 一点 吃 [的] 吧。|wǒ men qù mǎi yì diǎn chī de ba|Let’s go and buy something to eat.
这个 袋子 是 谁 [的]？|zhè ge dài zi shì shéi de|Whose bag is this?`,
      },
      {
        id: 'choice',
        zh: '还是、或者',
        title: 'Two words for “or”',
        pattern: 'A + 还是 + B？ · A + 或者 + B。',
        text: [
          '还是 is “or” in a question, when one of the two has to be chosen. There is no 吗 at the end.',
          '或者 is “or” in a statement, when either will do: 做汤或者炒菜.',
        ],
        examples: `
你 用 现金 [还是] 用 手机？|nǐ yòng xiàn jīn hái shi yòng shǒu jī|Do you use cash or your phone?
你 先 拿 购物车 [还是] 篮子？|nǐ xiān ná gòu wù chē hái shi lán zi|Do you take a cart or a basket first?
你 喜欢 大米 [还是] 小米？|nǐ xǐ huan dà mǐ hái shi xiǎo mǐ|Do you like rice or millet?
这个 是 苹果 [还是] 西红柿？|zhè ge shì píng guǒ hái shi xī hóng shì|Is this an apple or a tomato?
我 买 白菜 做 汤 [或者] 炒菜。|wǒ mǎi bái cài zuò tāng huò zhě chǎo cài|I buy cabbage for soup or stir-fries.
很 多 人 用 微信 [或者] 支付宝。|hěn duō rén yòng wēi xìn huò zhě zhī fù bǎo|Many people use WeChat or Alipay.
我 早上 喝 茶 [或者] 牛奶。|wǒ zǎo shang hē chá huò zhě niú nǎi|In the morning I drink tea or milk.
你 可以 今天 [或者] 明天 来。|nǐ kě yǐ jīn tiān huò zhě míng tiān lái|You can come today or tomorrow.`,
      },
      {
        id: 'everything',
        zh: '什么都、每天都',
        title: 'Everything, every day',
        pattern: '什么 / 谁 + 都 + verb · 每 + (measure word) + noun + 都',
        text: [
          'A question word before 都 is not a question any more: 什么都有 is “it has everything”, 谁都知道 “everyone knows”. With 不 or 没 it means “nothing”, “no one”.',
          '每 is “every” and likes 都 before the verb: 每天都. 天 needs no measure word, but other nouns do: 每个人.',
        ],
        examples: `
超市 里 [什么 都] 有。|chāo shì lǐ shén me dōu yǒu|The supermarket has everything.
我 今天 [什么 都] 没 买。|wǒ jīn tiān shén me dōu méi mǎi|I bought nothing today.
[谁 都] 喜欢 他。|shéi dōu xǐ huan tā|Everyone likes him.
我们 [每天 都] 吃 米饭。|wǒ men měi tiān dōu chī mǐ fàn|We eat rice every day.
[每天 都] 要 吃 蔬菜。|měi tiān dōu yào chī shū cài|You should eat vegetables every day.
[每 个] 人 [都] 用 手机 支付。|měi gè rén dōu yòng shǒu jī zhī fù|Everybody pays by phone.
[每 个] 句子 [都] 很 有用。|měi gè jù zi dōu hěn yǒu yòng|Every sentence is useful.
妈妈 做 的 菜， 我 [什么 都] 喜欢 吃。|mā ma zuò de cài wǒ shén me dōu xǐ huan chī|I like everything that Mum cooks.`,
      },
    ],
  },
  {
    title: 'Comparing',
    rules: [
      {
        id: 'quite',
        zh: '比较、挺……的',
        title: 'Rather and quite',
        pattern: '比较 + adjective · 挺 + adjective + 的',
        text: [
          'You know 很 and 太. 比较 is weaker: “rather”, “fairly”, or a quiet “-er” when two things are in mind: 牛肉比较贵.',
          '挺 is “quite”, used a lot in speech, usually with 的 at the end: 挺多的.',
        ],
        examples: `
牛肉 [比较] 贵。|niú ròu bǐ jiào guì|Beef is rather expensive.
鸡肉 [比较] 便宜。|jī ròu bǐ jiào pián yi|Chicken is cheaper.
我 [比较] 喜欢 鸡肉。|wǒ bǐ jiào xǐ huan jī ròu|I prefer chicken.
购物车 [比较] 大。|gòu wù chē bǐ jiào dà|A cart is bigger.
我们 买 的 东西 [挺] 多 [的]。|wǒ men mǎi de dōng xi tǐng duō de|We are buying quite a lot.
差别 [挺] 大 [的]。|chā bié tǐng dà de|The difference is quite big.
这个 苹果 [挺] 好吃 [的]。|zhè ge píng guǒ tǐng hǎo chī de|This apple is quite tasty.
他 的 中文 [挺] 好 [的]。|tā de zhōng wén tǐng hǎo de|His Chinese is pretty good.`,
      },
      {
        id: 'than',
        zh: '比',
        title: 'Cheaper than',
        pattern: 'A + 比 + B + adjective (+ 一点 / 一些)',
        text: [
          'A 比 B 贵 is “A is more expensive than B”. The adjective stands alone: no 很 and no 太 before it.',
          'How big the difference is comes after the adjective: 贵一些, “a bit more expensive”. The negative is A 没有 B 贵, “A is not as expensive as B”.',
        ],
        examples: `
鸡肉 [比] 牛肉 便宜。|jī ròu bǐ niú ròu pián yi|Chicken is cheaper than beef.
这些 菜 [比] 我 想 的 便宜。|zhè xiē cài bǐ wǒ xiǎng de pián yi|These vegetables are cheaper than I thought.
购物车 [比] 篮子 大。|gòu wù chē bǐ lán zi dà|A cart is bigger than a basket.
牛肉 [比] 鸡肉 贵 一些。|niú ròu bǐ jī ròu guì yì xiē|Beef is a bit more expensive than chicken.
今天 的 苹果 [比] 上次 的 新鲜。|jīn tiān de píng guǒ bǐ shàng cì de xīn xiān|Today’s apples are fresher than last time.
用 手机 [比] 用 现金 方便。|yòng shǒu jī bǐ yòng xiàn jīn fāng biàn|Using a phone is more convenient than cash.
哥哥 [比] 我 忙。|gē ge bǐ wǒ máng|My older brother is busier than me.
白菜 [没有] 西红柿 贵。|bái cài méi yǒu xī hóng shì guì|Cabbage is not as expensive as tomatoes.`,
      },
      {
        id: 'same-as',
        zh: '和……一样',
        title: 'The same as',
        pattern: 'A + 和 / 跟 + B + 一样 (+ adjective)',
        text: [
          'Name both things first, then say 一样, “the same”. An adjective after it tells in what way: 一样贵, “just as expensive”.',
          'The negative is 不一样, “different”: 价钱不一样.',
        ],
        examples: `
学 中文 [和] 买 东西 [一样]。|xué zhōng wén hé mǎi dōng xi yí yàng|Learning Chinese is the same as shopping.
两 个 超市 的 价钱 不 [一样]。|liǎng gè chāo shì de jià qián bù yí yàng|The prices at the two supermarkets are different.
这个 篮子 [跟] 那个 [一样] 大。|zhè ge lán zi gēn nà ge yí yàng dà|This basket is just as big as that one.
我 [和] 你 [一样]， 也 喜欢 香蕉。|wǒ hé nǐ yí yàng yě xǐ huan xiāng jiāo|I’m the same as you, I like bananas too.
我 的 袋子 [和] 你 的 不 [一样] 大。|wǒ de dài zi hé nǐ de bù yí yàng dà|My bag is not the same size as yours.
我 的 手机 [跟] 他 的 [一样]。|wǒ de shǒu jī gēn tā de yí yàng|My phone is the same as his.
今天 的 练习 [和] 上次 [一样] 吗？|jīn tiān de liàn xí hé shàng cì yí yàng ma|Is today’s practice the same as last time?
她 [跟] 妈妈 [一样] 漂亮。|tā gēn mā ma yí yàng piào liang|She is as beautiful as her mother.`,
      },
      {
        id: 'more-most',
        zh: '更、最',
        title: 'Even better, the best',
        pattern: '更 / 最 + adjective / verb',
        text: [
          '更 is “even more”: 更好 is “better (than now)”. 最 is “the most”: 最好 is “the best”. The adjective itself never changes.',
          'Before a noun add 的: 最好的方法, “the best method”.',
        ],
        examples: `
这样 你 的 中文 会 [更] 好。|zhè yàng nǐ de zhōng wén huì gèng hǎo|That way your Chinese will get better.
手机 [最] 方便。|shǒu jī zuì fāng biàn|The phone is the most convenient.
重复 是 [最] 好 的 方法。|chóng fù shì zuì hǎo de fāng fǎ|Repeating is the best method.
这样 学习 [更] 有意思。|zhè yàng xué xí gèng yǒu yì si|Learning is even more interesting like this.
哪个 超市 [最] 便宜？|nǎ ge chāo shì zuì pián yi|Which supermarket is the cheapest?
我 喜欢 苹果， [更] 喜欢 西瓜。|wǒ xǐ huan píng guǒ gèng xǐ huan xī guā|I like apples, and watermelon even more.
自己 做 的 菜 [更] 健康。|zì jǐ zuò de cài gèng jiàn kāng|The food you cook yourself is healthier.
我们 家 妈妈 [最] 忙。|wǒ men jiā mā ma zuì máng|In our family Mum is the busiest.`,
      },
      {
        id: 'more-and-more',
        zh: '越来越',
        title: 'More and more',
        pattern: '越来越 + adjective (+ 了)',
        text: [
          '越来越 says that something keeps growing: 越来越好 is “better and better”. The adjective takes no 很.',
          'A 了 at the end shows that the change can already be seen.',
        ],
        examples: `
你 会 [越来越] 好。|nǐ huì yuè lái yuè hǎo|You will get better and better.
买 东西 [越来越] 方便 了。|mǎi dōng xi yuè lái yuè fāng biàn le|Shopping is getting more and more convenient.
我 说 得 [越来越] 自然。|wǒ shuō de yuè lái yuè zì rán|I speak more and more naturally.
东西 [越来越] 贵 了。|dōng xi yuè lái yuè guì le|Things are getting more and more expensive.
中文 [越来越] 有意思。|zhōng wén yuè lái yuè yǒu yì si|Chinese is getting more and more interesting.
爸爸 的 工作 [越来越] 忙。|bà ba de gōng zuò yuè lái yuè máng|Dad’s work is getting busier and busier.
用 现金 的 人 [越来越] 少。|yòng xiàn jīn de rén yuè lái yuè shǎo|Fewer and fewer people use cash.
我 [越来越] 喜欢 做饭。|wǒ yuè lái yuè xǐ huan zuò fàn|I like cooking more and more.`,
      },
      {
        id: 'a-little',
        zh: '一点、有点',
        title: 'A bit more, a bit too',
        pattern: 'adjective + 一点 / 一些 · 有点 + adjective',
        text: [
          '一点 and 一些 go after an adjective and compare or ask for a change: 便宜一点, “a bit cheaper”. After a verb they are a small amount: 买一点肉.',
          '有点 goes before the adjective, mostly for something you do not like: 有点难, “a bit hard”.',
        ],
        examples: `
可以 便宜 [一点] 吗？|kě yǐ pián yi yì diǎn ma|Could it be a little cheaper?
我 喜欢 红 [一点] 的。|wǒ xǐ huan hóng yì diǎn de|I like the redder ones.
鸡肉 便宜 [一些]。|jī ròu pián yi yì xiē|Chicken is a bit cheaper.
我 还 想 买 [一点] 肉。|wǒ hái xiǎng mǎi yì diǎn ròu|I’d also like to buy a little meat.
这 句 话 [有点] 难。|zhè jù huà yǒu diǎn nán|This sentence is a bit hard.
一开始 我 [有点] 紧张。|yì kāi shǐ wǒ yǒu diǎn jǐn zhāng|At first I was a little nervous.
这个 篮子 [有点] 小。|zhè ge lán zi yǒu diǎn xiǎo|This basket is a bit too small.
这样 肉 可以 放 久 [一点]。|zhè yàng ròu kě yǐ fàng jiǔ yì diǎn|This way the meat keeps a bit longer.`,
      },
    ],
  },
  {
    title: 'Doing the Shopping',
    rules: [
      {
        id: 'suggestion',
        zh: '吧',
        title: 'Let’s…',
        pattern: 'sentence + 吧',
        text: [
          '吧 at the end turns a sentence into a suggestion: “let’s…”, “why don’t you…”. It also makes a request softer.',
          'With a question mark it is a guess that you want to hear confirmed: “…, right?”.',
        ],
        examples: `
我们 去 收银台 [吧]。|wǒ men qù shōu yín tái ba|Let’s go to the checkout.
我们 一起 买 [吧]。|wǒ men yì qǐ mǎi ba|Let’s buy them together.
我们 开始 [吧]。|wǒ men kāi shǐ ba|Let’s begin.
东西 放在 这里 [吧]。|dōng xi fàng zài zhè lǐ ba|Why don’t we put the things here?
我们 准备 做饭 [吧]。|wǒ men zhǔn bèi zuò fàn ba|Let’s get ready to cook.
你 先 喝 点 水 [吧]。|nǐ xiān hē diǎn shuǐ ba|Have some water first.
这个 很 贵 [吧]？|zhè ge hěn guì ba|This is expensive, right?
你 是 小雨 [吧]？|nǐ shì xiǎo yǔ ba|You are Xiaoyu, aren’t you?`,
      },
      {
        id: 'should',
        zh: '要、不用',
        title: 'Should, and no need to',
        pattern: 'person + 要 / 不要 / 不用 + verb',
        text: [
          'You know 要 as “want”. It also says what one should or has to do: 每天都要吃蔬菜.',
          '不要 is “don’t”. 不用 is different: you may do it, but you do not have to.',
        ],
        examples: `
蔬菜 [要] 放进 冰箱。|shū cài yào fàng jìn bīng xiāng|The vegetables should go in the fridge.
香蕉 [要] 早点 吃。|xiāng jiāo yào zǎo diǎn chī|Bananas should be eaten soon.
买 东西 [要] 有 计划。|mǎi dōng xi yào yǒu jì huà|You should have a plan when you shop.
下次 我 一定 [要] 记得。|xià cì wǒ yí dìng yào jì de|Next time I must remember.
[不要] 买 太 多。|bú yào mǎi tài duō|Don’t buy too much.
[不要] 浪费 吃 的 东西。|bú yào làng fèi chī de dōng xi|Don’t waste food.
大家 [不用] 担心。|dà jiā bú yòng dān xīn|You don’t need to worry.
今天 [不用] 做饭。|jīn tiān bú yòng zuò fàn|There is no need to cook today.`,
      },
      {
        id: 'do-or-not',
        zh: '要不要、有没有',
        title: 'Do you or don’t you?',
        pattern: 'verb + 不 + verb …？ · 有没有 …？',
        text: [
          'A yes-or-no question can offer both answers: 要不要, “want or not want”. It means the same as a question with 吗, so 吗 is not used together with it.',
          '有 takes 没: 有没有. Answer with the verb itself: 要 or 不要, 有 or 没有.',
        ],
        examples: `
你 [要不要] 买 白菜？|nǐ yào bu yào mǎi bái cài|Do you want to buy a cabbage?
你 [会不会] 用 银行卡？|nǐ huì bu huì yòng yín háng kǎ|Do you use a bank card?
[有没有] 便宜 的 苹果？|yǒu méi yǒu pián yi de píng guǒ|Are there any cheap apples?
我们 [要不要] 拿 购物车？|wǒ men yào bu yào ná gòu wù chē|Should we take a cart?
你 家里 [有没有] 米？|nǐ jiā lǐ yǒu méi yǒu mǐ|Do you have rice at home?
你 [会不会] 做 这个 菜？|nǐ huì bu huì zuò zhè ge cài|Can you cook this dish?
你 [是不是] 小雨 的 朋友？|nǐ shì bu shì xiǎo yǔ de péng you|Are you Xiaoyu’s friend?
这里 [有没有] 香蕉？|zhè lǐ yǒu méi yǒu xiāng jiāo|Are there any bananas here?`,
      },
      {
        id: 'give',
        zh: '给',
        title: 'To give',
        pattern: 'person + 给 + someone + thing · 给 + someone + verb',
        text: [
          'By itself 给 is “to give”: first the person, then the thing.',
          'Before another verb it says for whom you do something. 给 and the person stand before that verb.',
        ],
        examples: `
我们 [给] 大家 一些 简单 的 对话。|wǒ men gěi dà jiā yì xiē jiǎn dān de duì huà|We give you some simple dialogues.
我 [给] 你 两 个 苹果。|wǒ gěi nǐ liǎng gè píng guǒ|I’ll give you two apples.
你 [给] 我 一 个 袋子， 好 吗？|nǐ gěi wǒ yí gè dài zi hǎo ma|Give me a bag, will you?
店员 [给] 我 三 块 钱。|diàn yuán gěi wǒ sān kuài qián|The shop assistant gives me three yuan.
我 [给] 妈妈 买 水果。|wǒ gěi mā ma mǎi shuǐ guǒ|I buy fruit for my mum.
爸爸 [给] 我们 做 汤。|bà ba gěi wǒ men zuò tāng|Dad makes soup for us.
我 想 [给] 朋友 做饭。|wǒ xiǎng gěi péng you zuò fàn|I want to cook for my friends.
他 [给] 女儿 买 了 牛奶。|tā gěi nǚ ér mǎi le niú nǎi|He bought milk for his daughter.`,
      },
      {
        id: 'help',
        zh: '帮',
        title: 'To do it for someone',
        pattern: 'A + 帮 + B + verb',
        text: [
          '帮 is “to help”. With another verb after it, it usually means that you do the thing for the other person: 我帮你拿, “I’ll get it for you”.',
          'There is no word for “to” between them. 来 before 帮 is a friendly “let me”: 我来帮你.',
        ],
        examples: `
我 [帮] 你 拿 一 袋。|wǒ bāng nǐ ná yí dài|I’ll get you a bag.
我 来 [帮] 你 放进 购物车。|wǒ lái bāng nǐ fàng jìn gòu wù chē|Let me put it in the cart for you.
你 可以 [帮] 我 吗？|nǐ kě yǐ bāng wǒ ma|Can you help me?
他 [帮] 妈妈 买 菜。|tā bāng mā ma mǎi cài|He buys the groceries for his mum.
店员 [帮] 我们 找 大米。|diàn yuán bāng wǒ men zhǎo dà mǐ|The shop assistant helps us find the rice.
我 [帮] 爸爸 做饭。|wǒ bāng bà ba zuò fàn|I help Dad cook.
请 [帮] 我 看看 价钱。|qǐng bāng wǒ kàn kan jià qián|Please check the price for me.
朋友 [帮] 我 练习 中文。|péng you bāng wǒ liàn xí zhōng wén|A friend helps me practice Chinese.`,
      },
      {
        id: 'with-tool',
        zh: '用',
        title: 'With, by, in',
        pattern: 'person + 用 + thing + verb',
        text: [
          '用 is “to use”. Together with a second verb it tells what you do it with: 用手机支付, “to pay by phone”, 用中文说, “to say in Chinese”.',
          'The tool always goes before the main verb. English puts it at the end.',
        ],
        examples: `
我 [用] 手机 支付。|wǒ yòng shǒu jī zhī fù|I pay by phone.
我们 [用] 中文 聊天。|wǒ men yòng zhōng wén liáo tiān|We chat in Chinese.
你 [用] 什么 付钱？|nǐ yòng shén me fù qián|What do you pay with?
他 [用] 中文 问 价钱。|tā yòng zhōng wén wèn jià qián|He asks the price in Chinese.
奶奶 不会 [用] 手机 买 东西。|nǎi nai bú huì yòng shǒu jī mǎi dōng xi|Grandma can’t shop with a phone.
我 [用] 西红柿 做 汤。|wǒ yòng xī hóng shì zuò tāng|I make soup with tomatoes.
[用] 这个 词 说 一 个 句子。|yòng zhè ge cí shuō yí gè jù zi|Say a sentence with this word.
你 会 [用] 中文 写 名字 吗？|nǐ huì yòng zhōng wén xiě míng zi ma|Can you write your name in Chinese?`,
      },
      {
        id: 'ba',
        zh: '把',
        title: 'What you do with a thing',
        pattern: 'person + 把 + thing + verb + 在 / 到 / 好…',
        text: [
          '把 brings the thing in front of the verb. Use it when you do something to a certain thing and it ends up somewhere else or in another state: 把米放到厨房, “put the rice in the kitchen”.',
          'The verb cannot stand alone. After it comes the place or the result, or at least 了.',
        ],
        examples: `
我们 [把] 东西 放在 这里。|wǒ men bǎ dōng xi fàng zài zhè lǐ|We put the things here.
先 [把] 米 放到 厨房。|xiān bǎ mǐ fàng dào chú fáng|Put the rice in the kitchen first.
我们 [把] 东西 装好 了。|wǒ men bǎ dōng xi zhuāng hǎo le|We have packed the things.
我 [把] 牛奶 放进 冰箱。|wǒ bǎ niú nǎi fàng jìn bīng xiāng|I put the milk in the fridge.
你 可以 [把] 新词 写下来。|nǐ kě yǐ bǎ xīn cí xiě xià lái|You can write down the new words.
[把] 鸡肉 分开 放。|bǎ jī ròu fēn kāi fàng|Store the chicken in separate portions.
他 [把] 我 的 苹果 吃 了。|tā bǎ wǒ de píng guǒ chī le|He ate my apple.
请 [把] 篮子 给 我。|qǐng bǎ lán zi gěi wǒ|Please give me the basket.`,
      },
      {
        id: 'verb-place',
        zh: '放在、放到、放进',
        title: 'Where it ends up',
        pattern: 'verb + 在 / 到 / 进 + place',
        text: [
          'A place usually stands before the verb: 在家吃饭. After the verb it is where the thing ends up: 在 is “in, on, at”, 到 “to”, 进 “into”.',
          '放 is the most common verb here, but 走, 坐, 写 and 回 work the same way.',
        ],
        examples: `
水果 [放在] 桌子 上。|shuǐ guǒ fàng zài zhuō zi shàng|The fruit is put on the table.
我们 [放进] 购物车 吧。|wǒ men fàng jìn gòu wù chē ba|Let’s put it in the cart.
米 [放到] 厨房 里。|mǐ fàng dào chú fáng lǐ|The rice goes to the kitchen.
牛奶 [放在] 冰箱 的 门 上。|niú nǎi fàng zài bīng xiāng de mén shàng|The milk is kept in the fridge door.
我们 [走进] 超市。|wǒ men zǒu jìn chāo shì|We walk into the supermarket.
他 走 [到] 收银台。|tā zǒu dào shōu yín tái|He walks to the checkout.
妹妹 坐 [在] 我 旁边。|mèi mei zuò zài wǒ páng biān|My little sister is sitting next to me.
你 的 名字 写 [在] 这里。|nǐ de míng zi xiě zài zhè lǐ|Your name is written here.`,
      },
      {
        id: 'direction',
        zh: '进去、出来、下来',
        title: 'In, out and down',
        pattern: 'verb + 进去 / 出来 / 下来',
        text: [
          'A direction can follow the verb: 进去 is “in (there)”, 出来 “out (here)”. 来 is towards the speaker, 去 is away.',
          'Some have a wider sense: 写下来 is to get something down on paper, 说出来 to say it out loud.',
        ],
        examples: `
他 走 [进去] 了。|tā zǒu jìn qù le|He walked in.
银行卡 要 插[进去]。|yín háng kǎ yào chā jìn qù|The card has to be inserted.
大声 说[出来]。|dà shēng shuō chū lái|Say it out loud.
把 学到 的 词 写[下来]。|bǎ xué dào de cí xiě xià lái|Write down the words you have learned.
他 从 超市 [出来] 了。|tā cóng chāo shì chū lai le|He came out of the supermarket.
请 [进来]。|qǐng jìn lai|Please come in.
我 不 [进去]， 你 去 吧。|wǒ bú jìn qù nǐ qù ba|I’m not going in, you go.
你 能 写 [出来] 吗？|nǐ néng xiě chū lai ma|Can you write it?`,
      },
    ],
  },
  {
    title: 'More About the Verb',
    rules: [
      {
        id: 'result',
        zh: '买到、学会、记住',
        title: 'The verb and its result',
        pattern: 'verb + 到 / 完 / 会 / 住 / 好 / 懂 (+ 了)',
        text: [
          'A second word right after the verb tells how the action ended. 找 is only “to look for”; 找到 is “to find”.',
          '到 is that you got it, 完 finished, 会 that you now know how, 住 that it stays, 好 done and ready. The negative takes 没, without 了: 没买到.',
        ],
        examples: `
牛奶 买[到] 了。|niú nǎi mǎi dào le|We got the milk.
你 可以 找[到] 需要 的 东西。|nǐ kě yǐ zhǎo dào xū yào de dōng xi|You can find what you need.
我 听[懂] 了。|wǒ tīng dǒng le|I understood.
我们 付 [完] 钱 了。|wǒ men fù wán qián le|We have paid.
你 真的 学[会] 了。|nǐ zhēn de xué huì le|You have really learned it.
记[住] 这些 句子。|jì zhù zhè xiē jù zi|Remember these sentences.
东西 都 装[好] 了 吗？|dōng xi dōu zhuāng hǎo le ma|Is everything packed?
今天 没 买[到] 葡萄。|jīn tiān méi mǎi dào pú tao|I couldn’t get any grapes today.`,
      },
      {
        id: 'can-result',
        zh: '吃不完',
        title: 'Can’t manage to',
        pattern: 'verb + 不 / 得 + result',
        text: [
          'Put 不 between the verb and its result and it means “can’t”: 吃不完, “can’t finish eating it”. Here 不 is said lightly.',
          'With 得 in the middle it is “can”: 吃得完. This is mostly used in questions and their answers.',
        ],
        examples: `
买 太 多 [吃不完]。|mǎi tài duō chī bu wán|If you buy too much, you can’t finish it.
这些 菜 我们 [吃不完]。|zhè xiē cài wǒ men chī bu wán|We can’t finish these dishes.
他 说 得 太 快， 我 [听不懂]。|tā shuō de tài kuài wǒ tīng bu dǒng|He speaks too fast, I can’t understand.
你 吃 [得] 完 吗？|nǐ chī de wán ma|Can you finish it?
东西 太 多， 我 拿 [不] 完。|dōng xi tài duō wǒ ná bu wán|There are too many things, I can’t carry them all.
篮子 太 小， 放 [不] 进去。|lán zi tài xiǎo fàng bu jìn qù|The basket is too small, it won’t go in.
这个 词 我 记 [不] 住。|zhè ge cí wǒ jì bu zhù|I can’t remember this word.
书 太 多， 我 看 [不] 完。|shū tài duō wǒ kàn bu wán|There are too many books, I can’t read them all.`,
      },
      {
        id: 'how-well',
        zh: '说得慢',
        title: 'How you do it',
        pattern: 'verb + 得 + (很 / 更 / 不) + adjective',
        text: [
          'To say how someone does something, put 得 after the verb and then the description: 说得很慢, “speak slowly”.',
          'The negative is in the description, not at the verb: 用得不多. If the verb has an object, name it first: 他中文说得很好.',
        ],
        examples: `
我们 说 [得] 很 慢。|wǒ men shuō de hěn màn|We speak slowly.
你 说 [得] 很 清楚。|nǐ shuō de hěn qīng chu|You speak clearly.
银行卡 我 用 [得] 不 多。|yín háng kǎ wǒ yòng de bù duō|I don’t use my bank card much.
现金 用 [得] 少 了。|xiàn jīn yòng de shǎo le|Cash is used less now.
这样 你 会 记 [得] 更 清楚。|zhè yàng nǐ huì jì de gèng qīng chu|This way you will remember it better.
他 中文 说 [得] 很 好。|tā zhōng wén shuō de hěn hǎo|He speaks Chinese very well.
妈妈 做饭 做 [得] 很 快。|mā ma zuò fàn zuò de hěn kuài|Mum cooks quickly.
你 今天 学 [得] 怎么样？|nǐ jīn tiān xué de zěn me yàng|How did your studying go today?`,
      },
      {
        id: 'doubled-verbs',
        zh: '看看、扫一扫',
        title: 'Have a look, give it a scan',
        pattern: 'verb × 2 · verb + 一 + verb · verb + 一下',
        text: [
          'Say a verb twice to make it short and light: 看看, “have a look”. With a verb of one syllable 一 can stand in the middle: 扫一扫, 试一试. The second one and 一 are said lightly.',
          '一下 after the verb does the same: 总结一下. Do not use both together.',
        ],
        examples: `
我们 去 蔬菜 区 [看看]。|wǒ men qù shū cài qū kàn kan|Let’s have a look at the vegetable section.
用 手机 [扫一扫]。|yòng shǒu jī sǎo yi sǎo|Just scan it with your phone.
你 可以 去 超市 [试一试]。|nǐ kě yǐ qù chāo shì shì yi shì|You can go to the supermarket and give it a try.
我们 [说说] 米 吧。|wǒ men shuō shuo mǐ ba|Let’s talk a little about rice.
水果 要 [洗一洗]。|shuǐ guǒ yào xǐ yi xǐ|The fruit needs a wash.
我们 [总结 一下] 吧。|wǒ men zǒng jié yí xià ba|Let’s sum up.
你 会 [挑一挑] 吗？|nǐ huì tiāo yi tiāo ma|Do you pick and choose?
我 [比较 一下] 价钱。|wǒ bǐ jiào yí xià jià qián|I’ll compare the prices.`,
      },
      {
        id: 'while-doing',
        zh: '推着、写着',
        title: 'Verb + 着',
        pattern: 'verb 1 + 着 + (thing) + verb 2 · place + verb + 着 + thing',
        text: [
          '着 shows a state that goes on. Before a second verb it tells how you do that: 推着购物车进去, “go in pushing a cart”, 跟着读, “read along”.',
          'It also describes what is there to see: 屏幕上写着, “on the screen it says”.',
        ],
        examples: `
我们 [推着] 购物车 进去。|wǒ men tuī zhe gòu wù chē jìn qù|We go in pushing the cart.
大家 [跟着] 我 说。|dà jiā gēn zhe wǒ shuō|Everybody say it after me.
你 可以 大声 [跟着] 读。|nǐ kě yǐ dà shēng gēn zhe dú|You can read along out loud.
[试着] 用 中文 说。|shì zhe yòng zhōng wén shuō|Try to say it in Chinese.
屏幕 上 [写着] 多少钱。|píng mù shàng xiě zhe duō shao qián|The screen says how much it is.
他 [推着] 购物车 找 牛奶。|tā tuī zhe gòu wù chē zhǎo niú nǎi|He is pushing the cart, looking for the milk.
书 上 [写着] 我 的 名字。|shū shàng xiě zhe wǒ de míng zi|My name is written on the book.
你 [跟着] 店员 去 吧。|nǐ gēn zhe diàn yuán qù ba|Go along with the shop assistant.`,
      },
      {
        id: 'times',
        zh: '一次、几遍',
        title: 'Once, a few times',
        pattern: 'verb + (了) + number + 次 / 遍',
        text: [
          'How many times you do something goes after the verb: 说几次. 次 counts times, 遍 counts going through something from start to end.',
          '第一次, “the first time”, and 下次, “next time”, are not counts but moments, so they stand before the verb.',
        ],
        examples: `
这个 句子 我们 说 了 三 [遍]。|zhè ge jù zi wǒ men shuō le sān biàn|We said this sentence three times.
你 可以 多 听 几 [遍]。|nǐ kě yǐ duō tīng jǐ biàn|You can listen a few more times.
新词 要 重复 几 [次]。|xīn cí yào chóng fù jǐ cì|New words have to be repeated a few times.
袋子 可以 用 很 多 [次]。|dài zi kě yǐ yòng hěn duō cì|The bag can be used many times.
米 买 一 [次] 可以 吃 很 久。|mǐ mǎi yí cì kě yǐ chī hěn jiǔ|You buy rice once and it lasts a long time.
请 你 再 说 一 [遍]。|qǐng nǐ zài shuō yí biàn|Please say it once more.
我 [第一 次] 去 买 香蕉。|wǒ dì yī cì qù mǎi xiāng jiāo|I went to buy bananas for the first time.
[下次] 你 买 一 斤 吧。|xià cì nǐ mǎi yì jīn ba|Buy one jin next time.`,
      },
      {
        id: 'do-more',
        zh: '多听、多花',
        title: 'More of it, too much of it',
        pattern: '多 / 少 + verb · verb + 多 / 少 + 了',
        text: [
          '多 before a verb is “do more of it”, 少 “do less of it”: 多听、多说. An amount can follow: 多听几遍, “listen a few more times”.',
          'After the verb, with 了, it tells that it was a lot or too much: 买多了, “bought too much”.',
        ],
        examples: `
要 [多] 听、 [多] 说、 [多] 用。|yào duō tīng duō shuō duō yòng|Listen more, speak more, use it more.
买 东西 之前 [多] 看看。|mǎi dōng xi zhī qián duō kàn kan|Look around more before you buy.
我 想 [多] 练习 中文。|wǒ xiǎng duō liàn xí zhōng wén|I want to practice Chinese more.
[少] 买 一点， 不要 浪费。|shǎo mǎi yì diǎn bú yào làng fèi|Buy a little less, don’t waste it.
水果 买 [多] 了 会 坏。|shuǐ guǒ mǎi duō le huì huài|If you buy too much fruit, it goes bad.
说 [多] 了 就 会 自然。|shuō duō le jiù huì zì rán|When you speak a lot, it becomes natural.
今天 的 菜 做 [多] 了。|jīn tiān de cài zuò duō le|I cooked too much today.
[多] 喝 水 对 身体 好。|duō hē shuǐ duì shēn tǐ hǎo|Drinking more water is good for you.`,
      },
      {
        id: 'have-done',
        zh: '过',
        title: 'To have done before',
        pattern: 'verb + 过 (+ thing)',
        text: [
          '过 after a verb says that you have done it at some time in your life or before now: 学过, “have learned”. When it happened does not matter.',
          'The negative is 没 + verb + 过: 没学过, “have never learned”. 了 only says that something is done.',
        ],
        examples: `
这个 词 我 [学过]。|zhè ge cí wǒ xué guo|I have learned this word before.
有的 词 你 已经 [学过] 了。|yǒu de cí nǐ yǐ jīng xué guo le|You have already learned some of the words.
我 没 [学过] 这个 句子。|wǒ méi xué guo zhè ge jù zi|I have never learned this sentence.
你 [学过] 中文 吗？|nǐ xué guo zhōng wén ma|Have you ever studied Chinese?
我 去 [过] 中国 的 超市。|wǒ qù guo zhōng guó de chāo shì|I have been to a supermarket in China.
你 吃 [过] 小米 吗？|nǐ chī guo xiǎo mǐ ma|Have you ever eaten millet?
他 没 用 [过] 现金。|tā méi yòng guo xiàn jīn|He has never used cash.
我 在 这里 买 [过] 水果。|wǒ zài zhè lǐ mǎi guo shuǐ guǒ|I have bought fruit here before.`,
      },
      {
        id: 'change',
        zh: '……了、快……了',
        title: 'Something is different now',
        pattern: 'sentence + 了 · 快 + verb / adjective + 了',
        text: [
          'At the end of a sentence 了 says that the situation has changed: 你可以说中文了, “you can speak Chinese now”. 不用了 is “no need any more”.',
          '快……了 is “almost”, “about to”: 购物车快满了.',
        ],
        examples: `
现在 可以 买单 [了]。|xiàn zài kě yǐ mǎi dān le|Now we can pay.
你 可以 说 中文 [了]。|nǐ kě yǐ shuō zhōng wén le|You can speak Chinese now.
购物车 [快] 满 [了]。|gòu wù chē kuài mǎn le|The cart is almost full.
家里 的 米 [快] 没有 [了]。|jiā lǐ de mǐ kuài méi yǒu le|The rice at home is almost gone.
现在 很 少 用 现金 [了]。|xiàn zài hěn shǎo yòng xiàn jīn le|Cash is seldom used now.
我们 到 收银台 [了]。|wǒ men dào shōu yín tái le|We are at the checkout now.
我 不 买 香蕉 [了]。|wǒ bù mǎi xiāng jiāo le|I’m not buying bananas after all.
[快] 下班 [了]， 我们 回家 吧。|kuài xià bān le wǒ men huí jiā ba|It’s almost time to finish work, let’s go home.`,
      },
      {
        id: 'will',
        zh: '会',
        title: 'Will, is likely to',
        pattern: '(person) + 会 / 不会 + verb / adjective',
        text: [
          'You know 会 as “can” for a skill: 我会做饭. It also says what will happen or what usually happens: 水果会坏, “fruit goes bad”.',
          'The negative is 不会: 不会忘, “won’t forget”. The situation tells which 会 is meant.',
        ],
        examples: `
水果 买 多 了 [会] 坏掉。|shuǐ guǒ mǎi duō le huì huài diào|If you buy too much fruit, it will go bad.
很 快 就 [会] 习惯。|hěn kuài jiù huì xí guàn|You will soon get used to it.
多 说 就 [不会] 忘。|duō shuō jiù bú huì wàng|If you say it a lot, you won’t forget.
如果 我 买 很 多， 我 [会] 拿 购物车。|rú guǒ wǒ mǎi hěn duō wǒ huì ná gòu wù chē|If I buy a lot, I’ll take a cart.
有时候 我 [会] 比较 价钱。|yǒu shí hou wǒ huì bǐ jiào jià qián|Sometimes I compare prices.
我们 [会] 准备 新 的 主题。|wǒ men huì zhǔn bèi xīn de zhǔ tí|We will prepare a new topic.
今天 他 [会] 来 吗？|jīn tiān tā huì lái ma|Will he come today?
蔬菜 不 放 冰箱， [会] 不 新鲜。|shū cài bú fàng bīng xiāng huì bù xīn xiān|Vegetables won’t stay fresh outside the fridge.`,
      },
      {
        id: 'let',
        zh: '让',
        title: 'To let, to have someone do',
        pattern: 'A + 让 + B + verb / adjective',
        text: [
          '让 covers “let”, “ask” and “make”: A causes B to do something or to be some way. B is the one who does the second verb.',
          '不 goes before 让: 妈妈不让我去, “Mum doesn’t let me go”.',
        ],
        examples: `
我们 说 得 慢， [让] 大家 都 能 听懂。|wǒ men shuō de màn ràng dà jiā dōu néng tīng dǒng|We speak slowly so that everyone can understand.
重复 几 次， [让] 你 记住。|chóng fù jǐ cì ràng nǐ jì zhù|We repeat it a few times to make you remember.
妈妈 [让] 我 去 买 米。|mā ma ràng wǒ qù mǎi mǐ|Mum asked me to go and buy rice.
老师 [让] 我们 跟着 读。|lǎo shī ràng wǒ men gēn zhe dú|The teacher has us read along.
这个 节目 [让] 我 很 高兴。|zhè ge jié mù ràng wǒ hěn gāo xìng|This show makes me happy.
爸爸 不 [让] 我 喝 咖啡。|bà ba bú ràng wǒ hē kā fēi|Dad doesn’t let me drink coffee.
[让] 我 看看。|ràng wǒ kàn kan|Let me have a look.
谁 [让] 你 买 这么 多？|shéi ràng nǐ mǎi zhè me duō|Who told you to buy so much?`,
      },
      {
        id: 'how',
        zh: '怎么',
        title: 'How to do it',
        pattern: 'person + 怎么 + verb？',
        text: [
          '怎么 right before a verb asks how something is done. The word order stays that of a statement, and there is no 吗.',
          '怎么才能 is “how can one manage to…?”.',
        ],
        examples: `
你 一般 [怎么] 买 西红柿？|nǐ yì bān zěn me mǎi xī hóng shì|How do you usually buy tomatoes?
[怎么] 才 能 记住 这些 词？|zěn me cái néng jì zhù zhè xiē cí|How can one remember these words?
这个 词 [怎么] 说？|zhè ge cí zěn me shuō|How do you say this word?
土豆 [怎么] 做 好吃？|tǔ dòu zěn me zuò hǎo chī|How do you make potatoes taste good?
去 超市 [怎么] 走？|qù chāo shì zěn me zǒu|How do I get to the supermarket?
你 [怎么] 练习 中文？|nǐ zěn me liàn xí zhōng wén|How do you practice Chinese?
[怎么] 用 手机 付钱？|zěn me yòng shǒu jī fù qián|How do you pay with a phone?
这个 字 [怎么] 写？|zhè ge zì zěn me xiě|How do you write this character?`,
      },
    ],
  },
  {
    title: 'Small Words',
    rules: [
      {
        id: 'in-on',
        zh: '购物车里、桌子上',
        title: 'In and on',
        pattern: '(在) + thing + 里 / 上',
        text: [
          '里 “in” and 上 “on” stand after the thing, the other way round from English: 购物车里, “in the cart”.',
          'At the start of a sentence, before 有, 在 is not needed: 购物车里有苹果.',
        ],
        examples: `
购物车 [里] 有 苹果。|gòu wù chē lǐ yǒu píng guǒ|There are apples in the cart.
米 在 厨房 [里]。|mǐ zài chú fáng lǐ|The rice is in the kitchen.
在 超市 [里] 要 问 价钱。|zài chāo shì lǐ yào wèn jià qián|In the supermarket you have to ask the price.
水果 在 桌子 [上]。|shuǐ guǒ zài zhuō zi shàng|The fruit is on the table.
冰箱 [里] 有 什么？|bīng xiāng lǐ yǒu shén me|What is in the fridge?
生活 [里] 要 多 用 中文。|shēng huó lǐ yào duō yòng zhōng wén|Use Chinese more in your life.
篮子 [里] 没有 东西。|lán zi lǐ méi yǒu dōng xi|There is nothing in the basket.
我 的 书 在 你 的 桌子 [上]。|wǒ de shū zài nǐ de zhuō zi shàng|My book is on your table.`,
      },
      {
        id: 'good-for',
        zh: '对',
        title: 'Good for, interesting to',
        pattern: 'A + 对 + B + 好 / 有用 / 有意思',
        text: [
          'You know 对 as “right”. Before a person or a thing it is “for” or “to”: 对身体好, “good for your health”.',
          'This part goes before the adjective, not after it as in English. The negative is 对身体不好.',
        ],
        examples: `
喝 牛奶 [对] 身体 好。|hē niú nǎi duì shēn tǐ hǎo|Drinking milk is good for your health.
这样 [对] 身体 好。|zhè yàng duì shēn tǐ hǎo|That is good for your body.
这 [对] 外国 朋友 很 有意思。|zhè duì wài guó péng you hěn yǒu yì si|This is interesting for foreign friends.
这个 节目 [对] 我 很 有用。|zhè ge jié mù duì wǒ hěn yǒu yòng|This show is useful to me.
吃 太 多 [对] 身体 不 好。|chī tài duō duì shēn tǐ bù hǎo|Eating too much is bad for your health.
店员 [对] 我们 很 好。|diàn yuán duì wǒ men hěn hǎo|The shop assistants are kind to us.
练习 [对] 学生 很 重要。|liàn xí duì xué shēng hěn zhòng yào|Practice is important for students.
多 吃 水果 [对] 你 好。|duō chī shuǐ guǒ duì nǐ hǎo|Eating more fruit is good for you.`,
      },
      {
        id: 'also',
        zh: '还、还有',
        title: 'Also, and another thing',
        pattern: 'person + 还 + verb · A、B，还有 + C',
        text: [
          'You know 还 as “still”. Before a verb it can also add one more thing: “also”, “else”.',
          '还有 goes before the last thing of a list, or opens a sentence: “and also…”.',
        ],
        examples: `
我 [还] 想 买 一 袋 米。|wǒ hái xiǎng mǎi yí dài mǐ|I’d also like to buy a bag of rice.
你 [还] 要 买 什么？|nǐ hái yào mǎi shén me|What else do you want to buy?
我们 [还] 学 了 一些 新词。|wǒ men hái xué le yì xiē xīn cí|We also learned some new words.
你 [还] 可以 找 朋友 练习。|nǐ hái kě yǐ zhǎo péng you liàn xí|You can also find a friend to practice with.
有 苹果、 香蕉， [还有] 西瓜。|yǒu píng guǒ xiāng jiāo hái yǒu xī guā|There are apples, bananas, and also watermelons.
旁边 [还有] 葡萄。|páng biān hái yǒu pú tao|There are grapes next to them too.
[还有] 一 个 很 有用 的 句子。|hái yǒu yí gè hěn yǒu yòng de jù zi|There is one more very useful sentence.
我 买 肉、 菜， [还有] 大米。|wǒ mǎi ròu cài hái yǒu dà mǐ|I’m buying meat, vegetables and also rice.`,
      },
      {
        id: 'still',
        zh: '还是',
        title: 'Still, all the same',
        pattern: 'person + 还是 + verb / adjective',
        text: [
          'In a statement 还是 is not “or”. It says that something stays as it was, or is so in spite of what was just said: “still”, “all the same”.',
          'With 吧 it gives the better choice after some thought: “let’s … instead”.',
        ],
        examples: `
有时候 我 [还是] 带 一点 现金。|yǒu shí hou wǒ hái shi dài yì diǎn xiàn jīn|Sometimes I still take a little cash with me.
牛肉 很 贵， 我 [还是] 要 买。|niú ròu hěn guì wǒ hái shi yào mǎi|Beef is expensive, but I still want to buy it.
手机 方便， 奶奶 [还是] 用 现金。|shǒu jī fāng biàn nǎi nai hái shi yòng xiàn jīn|Phones are convenient, but Grandma still uses cash.
我 听 了 三 遍， [还是] 听不懂。|wǒ tīng le sān biàn hái shi tīng bu dǒng|I listened three times and still don’t understand.
他 今天 [还是] 很 忙。|tā jīn tiān hái shi hěn máng|He is still very busy today.
白菜 [还是] 一 块 钱 一 斤。|bái cài hái shi yí kuài qián yì jīn|Cabbage is still one yuan a jin.
我们 [还是] 拿 购物车 吧。|wǒ men hái shi ná gòu wù chē ba|Let’s take a cart after all.
今天 [还是] 在 家 吃饭 吧。|jīn tiān hái shi zài jiā chī fàn ba|Let’s eat at home today instead.`,
      },
      {
        id: 'then-just',
        zh: '就',
        title: 'Then, and that’s it',
        pattern: 'first part, + (person) + 就 + verb',
        text: [
          '就 links two parts: when the first is true, the second follows, soon or easily. It stands after the person and before the verb.',
          '就好了 and 就可以了 at the end mean “and that’s enough”, “and that’s it”: 拿一个篮子就好了.',
        ],
        examples: `
拿 一 个 篮子 [就] 好 了。|ná yí gè lán zi jiù hǎo le|Just take a basket, that’s enough.
扫一扫 [就] 可以 了。|sǎo yi sǎo jiù kě yǐ le|You just scan, and that’s it.
我 买 一点， [就] 拿 篮子。|wǒ mǎi yì diǎn jiù ná lán zi|I’m buying just a little, so I take a basket.
你 学会 了 [就] 可以 用。|nǐ xué huì le jiù kě yǐ yòng|Once you have learned it, you can use it.
听 几 次 [就] 会 记住。|tīng jǐ cì jiù huì jì zhù|Listen a few times and you will remember it.
他 很 快 [就] 来。|tā hěn kuài jiù lái|He is coming very soon.
买 一 斤 [就] 够 了。|mǎi yì jīn jiù gòu le|One jin is enough.
我们 买 完 了 [就] 回家。|wǒ men mǎi wán le jiù huí jiā|When we have finished shopping, we go home.`,
      },
      {
        id: 'only-then',
        zh: '才',
        title: 'Only then',
        pattern: 'condition / time + 才 + verb',
        text: [
          '才 says “not before this” or “only this way”: 说出来才是真的学会了, “only when you say it have you really learned it”.',
          '就 is its opposite. 就 feels early or easy, 才 late or hard: 他八点就来了, but 他十点才来. With 才 there is usually no 了 at the end.',
        ],
        examples: `
说出来 [才] 是 真的 学会 了。|shuō chū lái cái shì zhēn de xué huì le|You have only really learned it when you can say it.
多 练习 [才] 能 记住。|duō liàn xí cái néng jì zhù|You can only remember it if you practice a lot.
付 完 钱 [才] 可以 走。|fù wán qián cái kě yǐ zǒu|You can only leave after paying.
他 今天 十 点 [才] 来。|tā jīn tiān shí diǎn cái lái|He didn’t come until ten today.
我 现在 [才] 知道。|wǒ xiàn zài cái zhī dào|I only know it now.
我们 星期天 [才] 休息。|wǒ men xīng qī tiān cái xiū xi|We don’t rest until Sunday.
有 计划 [才] 不会 浪费。|yǒu jì huà cái bú huì làng fèi|Only with a plan do you not waste anything.
你 怎么 现在 [才] 说？|nǐ zěn me xiàn zài cái shuō|Why are you only saying it now?`,
      },
      {
        id: 'step-by-step',
        zh: '一步一步、慢慢',
        title: 'Step by step, slowly',
        pattern:
          '一 + measure word + 一 + measure word + verb · adjective × 2 + verb',
        text: [
          'Say “one + measure word” twice and it tells that something goes little by little: 一步一步, “step by step”.',
          'A short adjective said twice before the verb tells how you do it: 慢慢来, “take it slowly”, 好好整理, “tidy up properly”.',
        ],
        examples: `
我们 [一步一步] 来。|wǒ men yí bù yí bù lái|Let’s go step by step.
学 中文 要 [慢慢] 来。|xué zhōng wén yào màn màn lái|Learning Chinese takes time, go slowly.
回家 要 [好好] 整理 东西。|huí jiā yào hǎo hǎo zhěng lǐ dōng xi|At home you should put your things away properly.
[一步一步] 学 就 不 难。|yí bù yí bù xué jiù bù nán|If you learn step by step, it isn’t hard.
我 想 [好好] 休息。|wǒ xiǎng hǎo hǎo xiū xi|I want to have a good rest.
你 [慢慢] 说， 我 能 听懂。|nǐ màn màn shuō wǒ néng tīng dǒng|Speak slowly, I can understand.
我 帮助 你 [一步一步] 学好 中文。|wǒ bāng zhù nǐ yí bù yí bù xué hǎo zhōng wén|I help you learn Chinese well, step by step.
我们 [慢慢] 走 回家。|wǒ men màn màn zǒu huí jiā|We walk home slowly.`,
      },
      {
        id: 'both-and',
        zh: '又',
        title: 'And also',
        pattern: 'adjective + 又 + adjective · 又 A 又 B',
        text: [
          '又 joins two qualities of the same thing: 简单又实用, “simple and practical”. 和 cannot do that: it only joins things and people.',
          'To stress both, say 又 twice: 又便宜又新鲜, “both cheap and fresh”.',
        ],
        examples: `
这些 句子 简单 [又] 实用。|zhè xiē jù zi jiǎn dān yòu shí yòng|These sentences are simple and practical.
用 手机 支付 [又] 快 [又] 方便。|yòng shǒu jī zhī fù yòu kuài yòu fāng biàn|Paying by phone is fast and convenient.
这里 的 水果 [又] 便宜 [又] 新鲜。|zhè lǐ de shuǐ guǒ yòu pián yi yòu xīn xiān|The fruit here is both cheap and fresh.
苹果 [又] 大 [又] 红。|píng guǒ yòu dà yòu hóng|The apples are big and red.
自己 带 袋子 环保 [又] 省钱。|zì jǐ dài dài zi huán bǎo yòu shěng qián|Bringing your own bag is green and saves money.
这个 袋子 [又] 小 [又] 贵。|zhè ge dài zi yòu xiǎo yòu guì|This bag is both small and expensive.
这 袋 米 [又] 大 [又] 重， 你 帮 我 拿 吧。|zhè dài mǐ yòu dà yòu zhòng nǐ bāng wǒ ná ba|This bag of rice is big and heavy, please carry it for me.
今天 我 [又] 累 [又] 高兴。|jīn tiān wǒ yòu lèi yòu gāo xìng|Today I am both tired and happy.`,
      },
    ],
  },
  {
    title: 'Longer Sentences',
    rules: [
      {
        id: 'when',
        zh: '时候、以后、之前',
        title: 'When, after and before',
        pattern: 'event + 的时候 / 以后 / 之前, + sentence',
        text: [
          'English says “when I shop”, Chinese “I shop 的时候”: the word for “when” comes after the event. 以后, “after”, 之前, “before”, and 的同时, “at the same time as”, work the same way.',
          'This part always goes first, before what happens.',
        ],
        examples: `
买 东西 [的 时候] 要 看 价钱。|mǎi dōng xi de shí hou yào kàn jià qián|Look at the price when you shop.
做饭 [的 时候] 需要 肉 和 菜。|zuò fàn de shí hou xū yào ròu hé cài|You need meat and vegetables when you cook.
回家 [以后] 要 好好 整理。|huí jiā yǐ hòu yào hǎo hǎo zhěng lǐ|Put it away properly after you get home.
听 了 [以后] 可以 自己 练习。|tīng le yǐ hòu kě yǐ zì jǐ liàn xí|After listening you can practice on your own.
买 东西 [之前] 可以 多 比较。|mǎi dōng xi zhī qián kě yǐ duō bǐ jiào|You can compare more before you buy.
付钱 [之前]， 我 看看 东西。|fù qián zhī qián wǒ kàn kan dōng xi|Before paying I check the things.
手机 没电 [的 时候]， 我 用 现金。|shǒu jī méi diàn de shí hou wǒ yòng xiàn jīn|I use cash when my phone is out of battery.
吃饭 [之前] 要 洗 水果。|chī fàn zhī qián yào xǐ shuǐ guǒ|Wash the fruit before the meal.`,
      },
      {
        id: 'first-then',
        zh: '先……再……',
        title: 'First this, then that',
        pattern: '先 + verb 1, 再 / 然后 + verb 2',
        text: [
          '先 is “first” and 再 “then”. Both stand right before their verb, after the person. 然后 also means “then”, and opens the second part.',
          '先 can be used alone: 我们先去水果区. 再 by itself is also “again”, for something still to come: 再说一遍.',
        ],
        examples: `
[先] 学 简单 的 词， [再] 学 难 的 词。|xiān xué jiǎn dān de cí zài xué nán de cí|First learn the easy words, then the hard ones.
我们 [先] 去 水果 区。|wǒ men xiān qù shuǐ guǒ qū|Let’s go to the fruit section first.
我 [先] 问 价钱， [再] 买。|wǒ xiān wèn jià qián zài mǎi|I ask the price first and then buy.
我们 [先] 吃 香蕉， [再] 吃 苹果。|wǒ men xiān chī xiāng jiāo zài chī píng guǒ|Let’s eat the bananas first and then the apples.
[先] 付钱， [然后] 回家。|xiān fù qián rán hòu huí jiā|First pay, then go home.
你 想 [先] 买 什么？|nǐ xiǎng xiān mǎi shén me|What do you want to buy first?
[先] 听， [然后] 跟着 说。|xiān tīng rán hòu gēn zhe shuō|First listen, then say it along.
我 [先] 做饭， [再] 休息。|wǒ xiān zuò fàn zài xiū xi|I’ll cook first and then rest.`,
      },
      {
        id: 'from-to',
        zh: '从……到……',
        title: 'From … to …',
        pattern: '从 + start + 到 + end',
        text: [
          '从 marks where something starts and 到 where it ends: a place, a time or a step. The whole phrase goes before the verb.',
          '从 alone also works: 从超市回家, “go home from the supermarket”. With 开始 it is “starting from”: 从今天开始.',
        ],
        examples: `
我们 [从] 进 超市 [到] 结账 都 说 了。|wǒ men cóng jìn chāo shì dào jié zhàng dōu shuō le|We talked through everything from entering the supermarket to paying.
[从] 我 家 [到] 超市 很 近。|cóng wǒ jiā dào chāo shì hěn jìn|It is not far from my home to the supermarket.
他 [从] 早上 [到] 晚上 都 很 忙。|tā cóng zǎo shang dào wǎn shang dōu hěn máng|He is busy from morning to night.
[从] 星期一 [到] 星期五 我 上班。|cóng xīng qī yī dào xīng qī wǔ wǒ shàng bān|I work from Monday to Friday.
我们 [从] 水果 开始 买。|wǒ men cóng shuǐ guǒ kāi shǐ mǎi|We start our shopping with the fruit.
[从] 一 [到] 十， 你 会 说 吗？|cóng yī dào shí nǐ huì shuō ma|Can you say the numbers from one to ten?
[从] 今天 开始， 我 每天 学 中文。|cóng jīn tiān kāi shǐ wǒ měi tiān xué zhōng wén|Starting today, I’ll study Chinese every day.
我 [从] 超市 回家。|wǒ cóng chāo shì huí jiā|I go home from the supermarket.`,
      },
      {
        id: 'if',
        zh: '如果……就……',
        title: 'If … then …',
        pattern: '如果 + condition, (person) + 就 + result',
        text: [
          '如果 is “if” and opens the condition, before or after the person. The condition goes first.',
          'The result often has 就, “then”, right before its verb and after the person: 我就拿篮子.',
        ],
        examples: `
[如果] 你 喜欢， 可以 多 听 几 次。|rú guǒ nǐ xǐ huan kě yǐ duō tīng jǐ cì|If you like it, you can listen a few more times.
[如果] 只买 一点， [就] 拿 篮子。|rú guǒ zhǐ mǎi yì diǎn jiù ná lán zi|If you only buy a little, take a basket.
[如果] 多 说 几 次， [就] 会 自然。|rú guǒ duō shuō jǐ cì jiù huì zì rán|If you say it a few more times, it becomes natural.
[如果] 有 不 懂 的 地方， 可以 问 我。|rú guǒ yǒu bù dǒng de dì fang kě yǐ wèn wǒ|If there is something you don’t understand, you can ask me.
[如果] 太 贵， 我 [就] 不 买。|rú guǒ tài guì wǒ jiù bù mǎi|If it is too expensive, I won’t buy it.
[如果] 明天 有 时间， 我们 [就] 去 超市。|rú guǒ míng tiān yǒu shí jiān wǒ men jiù qù chāo shì|If we have time tomorrow, we’ll go to the supermarket.
[如果] 没有 现金， [就] 用 手机。|rú guǒ méi yǒu xiàn jīn jiù yòng shǒu jī|If you have no cash, use your phone.
[如果] 你 不 去， 我 也 不 去。|rú guǒ nǐ bú qù wǒ yě bú qù|If you don’t go, I won’t go either.`,
      },
      {
        id: 'as-long-as',
        zh: '只要……就……',
        title: 'All it takes',
        pattern: '只要 + condition, (person) + 就 + result',
        text: [
          '只要 is “as long as”: this one thing is enough. 就 in the second part is almost always there.',
          'Before an amount 只要 is simply “it only takes”, “it only costs”: 只要四块钱.',
        ],
        examples: `
[只要] 记住 这些 句子， [就] 能 买 东西。|zhǐ yào jì zhù zhè xiē jù zi jiù néng mǎi dōng xi|As long as you remember these sentences, you can shop.
[只要] 扫一扫， 很 快 [就] 完成 了。|zhǐ yào sǎo yi sǎo hěn kuài jiù wán chéng le|You only need to scan and it’s quickly done.
[只要] 每天 练习， 你 [就] 会 进步。|zhǐ yào měi tiān liàn xí nǐ jiù huì jìn bù|As long as you practice every day, you will make progress.
[只要] 新鲜， 我 [就] 买。|zhǐ yào xīn xiān wǒ jiù mǎi|As long as it is fresh, I buy it.
[只要] 你 喜欢 [就] 好。|zhǐ yào nǐ xǐ huan jiù hǎo|As long as you like it, it’s fine.
[只要] 有 手机， [就] 可以 付钱。|zhǐ yào yǒu shǒu jī jiù kě yǐ fù qián|All you need to pay is a phone.
苹果 [只要] 四 块 钱 一 斤。|píng guǒ zhǐ yào sì kuài qián yì jīn|The apples are only four yuan a jin.
[只要] 几 秒钟。|zhǐ yào jǐ miǎo zhōng|It only takes a few seconds.`,
      },
      {
        id: 'otherwise',
        zh: '不然',
        title: 'Otherwise',
        pattern: 'what to do, + 不然 + what happens if not',
        text: [
          '不然 is “otherwise”, “or else”. It opens the second part, which tells what will happen if you do not follow the first.',
          'That second part often has 会, “will”, and 就.',
        ],
        examples: `
蔬菜 要 放 冰箱， [不然] 会 不 新鲜。|shū cài yào fàng bīng xiāng bù rán huì bù xīn xiān|Vegetables have to go in the fridge, otherwise they won’t stay fresh.
要 有 计划， [不然] 容易 浪费。|yào yǒu jì huà bù rán róng yì làng fèi|You need a plan, otherwise it’s easy to waste things.
早点 吃 香蕉， [不然] 会 坏。|zǎo diǎn chī xiāng jiāo bù rán huì huài|Eat the bananas soon, or they will go bad.
拿 购物车 吧， [不然] 放 不 下。|ná gòu wù chē ba bù rán fàng bu xià|Take a cart, otherwise it won’t all fit.
要 多 练习， [不然] 会 忘记。|yào duō liàn xí bù rán huì wàng jì|You have to practice a lot, otherwise you will forget.
带 一点 现金， [不然] 手机 没电 了 不 能 付钱。|dài yì diǎn xiàn jīn bù rán shǒu jī méi diàn le bù néng fù qián|Take some cash, otherwise you can’t pay when your phone is dead.
快 一点， [不然] 我们 会 很 晚 回家。|kuài yì diǎn bù rán wǒ men huì hěn wǎn huí jiā|Hurry up, or we will get home very late.
你 说 慢 一点， [不然] 我 听不懂。|nǐ shuō màn yì diǎn bù rán wǒ tīng bu dǒng|Speak a bit slower, otherwise I can’t understand.`,
      },
      {
        id: 'so',
        zh: '所以',
        title: 'So, that’s why',
        pattern: 'reason, + 所以 + result',
        text: [
          '所以 opens the result: “so”, “that’s why”. The reason stands before it, with or without 因为, “because”.',
          'At the start of an answer it takes up what the other person has just said: 对，所以很有用.',
        ],
        examples: `
牛肉 很 贵， [所以] 不是 天天 吃。|niú ròu hěn guì suǒ yǐ bú shì tiān tiān chī|Beef is expensive, so we don’t eat it every day.
鸡肉 便宜， [所以] 很 多 人 喜欢 买。|jī ròu pián yi suǒ yǐ hěn duō rén xǐ huan mǎi|Chicken is cheap, so many people like to buy it.
买 太 多 会 坏， [所以] 我们 只买 需要 的。|mǎi tài duō huì huài suǒ yǐ wǒ men zhǐ mǎi xū yào de|If we buy too much it goes bad, so we only buy what we need.
今天 的 对话 很 简单， [所以] 很 好 练习。|jīn tiān de duì huà hěn jiǎn dān suǒ yǐ hěn hǎo liàn xí|Today’s dialogue is simple, so it’s easy to practice.
我 没有 现金， [所以] 用 手机 支付。|wǒ méi yǒu xiàn jīn suǒ yǐ yòng shǒu jī zhī fù|I have no cash, so I pay by phone.
米 很 重， [所以] 他 来 拿。|mǐ hěn zhòng suǒ yǐ tā lái ná|The rice is heavy, so he will carry it.
因为 我 喜欢 中国， [所以] 学 中文。|yīn wèi wǒ xǐ huan zhōng guó suǒ yǐ xué zhōng wén|I learn Chinese because I like China.
家里 没有 牛奶 了， [所以] 我 去 买。|jiā lǐ méi yǒu niú nǎi le suǒ yǐ wǒ qù mǎi|There is no milk left at home, so I’m going to buy some.`,
      },
      {
        id: 'rather',
        zh: '宁愿……也……',
        title: 'I’d rather … than not',
        pattern: '宁愿 + the price you pay, + 也要 / 也不 + verb',
        text: [
          '宁愿 is “would rather”. The first part names something you do not really want but accept.',
          'The second part says why: 也要 for what you insist on, 也不 for what you refuse to do.',
        ],
        examples: `
我 [宁愿] 多 花 一点 钱， [也] 要 买 新鲜 的。|wǒ nìng yuàn duō huā yì diǎn qián yě yào mǎi xīn xiān de|I’d rather spend a bit more and buy fresh ones.
我 [宁愿] 多 走 几 分钟， [也] 要 去 便宜 的 超市。|wǒ nìng yuàn duō zǒu jǐ fēn zhōng yě yào qù pián yi de chāo shì|I’d rather walk a few more minutes to get to the cheap supermarket.
他 [宁愿] 不 吃， [也] 不 做饭。|tā nìng yuàn bù chī yě bú zuò fàn|He would rather not eat than cook.
我 [宁愿] 自己 拿， [也] 不 买 袋子。|wǒ nìng yuàn zì jǐ ná yě bù mǎi dài zi|I’d rather carry it myself than buy a bag.
她 [宁愿] 不 休息， [也] 要 学 中文。|tā nìng yuàn bù xiū xi yě yào xué zhōng wén|She would rather go without rest than not study Chinese.
我 [宁愿] 买 少 一点， [也] 不 浪费。|wǒ nìng yuàn mǎi shǎo yì diǎn yě bú làng fèi|I’d rather buy a little less than waste food.
我 [宁愿] 用 现金， [也] 不 用 手机 支付。|wǒ nìng yuàn yòng xiàn jīn yě bú yòng shǒu jī zhī fù|I’d rather use cash than pay by phone.
妈妈 [宁愿] 自己 累， [也] 要 给 我们 做饭。|mā ma nìng yuàn zì jǐ lèi yě yào gěi wǒ men zuò fàn|Mum would rather be tired herself and still cook for us.`,
      },
      {
        id: 'not-only',
        zh: '不只是……也……',
        title: 'Not just … but also …',
        pattern: 'A + 不 + 只是 + B, + 也 / 还 / 更 + …',
        text: [
          '只是 is “just”, “only”, so 不只是 is “not just”. The second part adds the rest with 也 “also”, 还 “also” or 更 “even more”.',
          '不仅 means the same and sounds a little more formal: 不仅便宜，也很新鲜.',
        ],
        examples: `
买 东西 [不 只是] 买 食物， [也] 是 练习 中文。|mǎi dōng xi bù zhǐ shì mǎi shí wù yě shì liàn xí zhōng wén|Shopping is not just buying food, it’s also practicing Chinese.
学 中文 [不 只是] 背 单词， [更] 要 会 用。|xué zhōng wén bù zhǐ shì bèi dān cí gèng yào huì yòng|Learning Chinese is not just memorizing words, you also have to be able to use them.
他 [不 只是] 我 的 老师， [也] 是 我 的 朋友。|tā bù zhǐ shì wǒ de lǎo shī yě shì wǒ de péng you|He is not just my teacher but also my friend.
这里 [不 只是] 超市， [还] 可以 吃饭。|zhè lǐ bù zhǐ shì chāo shì hái kě yǐ chī fàn|This is not just a supermarket, you can also eat here.
手机 [不 只是] 打 电话， [也] 可以 付钱。|shǒu jī bù zhǐ shì dǎ diàn huà yě kě yǐ fù qián|A phone is not just for calls, you can also pay with it.
水果 [不仅] 好吃， [也] 很 健康。|shuǐ guǒ bù jǐn hǎo chī yě hěn jiàn kāng|Fruit is not only tasty but also healthy.
白菜 [不仅] 便宜， [也] 很 新鲜。|bái cài bù jǐn pián yi yě hěn xīn xiān|The cabbage is not only cheap but also fresh.
她 [不仅] 会 说 中文， [也] 会 写。|tā bù jǐn huì shuō zhōng wén yě huì xiě|She can not only speak Chinese but also write it.`,
      },
    ],
  },
];
