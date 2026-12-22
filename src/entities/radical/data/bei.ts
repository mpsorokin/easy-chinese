// The shell radical 贝, as on the radical page of the lesson 10 worksheet.
import type { Radical } from '@/entities/radical/model/types.ts';

export const bei: Radical = {
  id: 'bei',
  form: '贝',
  leadingStrokes: 4,
  full: '贝',
  name: '贝字旁',
  py: 'bèizìpáng',
  en: 'shell; money',
  chars: [
    {
      c: '财',
      part: '才',
      py: 'cái',
      en: 'wealth, riches',
      examples: [
        {
          zh: '祝你发财！',
          py: 'zhù nǐ fā cái!',
          en: 'I wish you wealth!',
        },
        {
          zh: '健康是最大的财富。',
          py: 'jiàn kāng shì zuì dà de cái fù.',
          en: 'Health is the greatest wealth.',
        },
        {
          zh: '他很有钱，也很有财运。',
          py: 'tā hěn yǒu qián, yě hěn yǒu cái yùn.',
          en: 'He is rich, and lucky with money too.',
        },
      ],
    },
    {
      c: '购',
      part: '勾',
      py: 'gòu',
      en: 'to buy, purchase',
      examples: [
        {
          zh: '我喜欢购物。',
          py: 'wǒ xǐ huan gòu wù.',
          en: 'I like shopping.',
        },
        {
          zh: '我们去购物中心吧。',
          py: 'wǒ men qù gòu wù zhōng xīn ba.',
          en: "Let's go to the shopping mall.",
        },
        {
          zh: '她常常在网上购物。',
          py: 'tā cháng cháng zài wǎng shàng gòu wù.',
          en: 'She often shops online.',
        },
      ],
    },
    {
      c: '账',
      part: '长',
      py: 'zhàng',
      en: 'account, bill',
      examples: [
        {
          zh: '服务员，结账！',
          py: 'fú wù yuán, jié zhàng!',
          en: 'Waiter, the bill, please!',
        },
        {
          zh: '今天我来结账。',
          py: 'jīn tiān wǒ lái jié zhàng.',
          en: 'I will pay the bill today.',
        },
        {
          zh: '妈妈每天都记账。',
          py: 'mā ma měi tiān dōu jì zhàng.',
          en: 'Mom writes down her spending every day.',
        },
      ],
    },
    {
      c: '贴',
      part: '占',
      py: 'tiē',
      en: 'to stick, paste',
      examples: [
        {
          zh: '请把照片贴在这里。',
          py: 'qǐng bǎ zhào piàn tiē zài zhè lǐ.',
          en: 'Please stick the photo here.',
        },
        {
          zh: '门上贴着一张纸。',
          py: 'mén shàng tiē zhe yì zhāng zhǐ.',
          en: 'There is a sheet of paper stuck on the door.',
        },
        {
          zh: '春节我们贴春联。',
          py: 'chūn jié wǒ men tiē chūn lián.',
          en: 'At Spring Festival we put up couplets.',
        },
      ],
    },
    {
      c: '赚',
      part: '兼',
      py: 'zhuàn',
      en: 'to earn, make a profit',
      examples: [
        {
          zh: '他赚了很多钱。',
          py: 'tā zhuàn le hěn duō qián.',
          en: 'He earned a lot of money.',
        },
        {
          zh: '我想多赚一点钱。',
          py: 'wǒ xiǎng duō zhuàn yì diǎn qián.',
          en: 'I want to earn a little more money.',
        },
        {
          zh: '这个工作不赚钱。',
          py: 'zhè ge gōng zuò bú zhuàn qián.',
          en: 'This job does not make money.',
        },
      ],
    },
    {
      c: '败',
      part: '攵',
      py: 'bài',
      en: 'to be defeated, fail',
      examples: [
        {
          zh: '我们不怕失败。',
          py: 'wǒ men bú pà shī bài.',
          en: 'We are not afraid of failure.',
        },
        {
          zh: '失败是成功之母。',
          py: 'shī bài shì chéng gōng zhī mǔ.',
          en: 'Failure is the mother of success.',
        },
        {
          zh: '他们打败了我们。',
          py: 'tā men dǎ bài le wǒ men.',
          en: 'They defeated us.',
        },
      ],
    },
    {
      c: '赔',
      part: '咅',
      py: 'péi',
      en: 'to compensate; to lose money',
      examples: [
        {
          zh: '我会赔你一本新书。',
          py: 'wǒ huì péi nǐ yì běn xīn shū.',
          en: 'I will replace your book with a new one.',
        },
        {
          zh: '他今年赔了很多钱。',
          py: 'tā jīn nián péi le hěn duō qián.',
          en: 'He lost a lot of money this year.',
        },
        {
          zh: '杯子坏了，我赔你钱。',
          py: 'bēi zi huài le, wǒ péi nǐ qián.',
          en: 'The cup is broken, I will pay you for it.',
        },
      ],
    },
    {
      c: '赠',
      part: '曾',
      py: 'zèng',
      en: 'to give as a present',
      examples: [
        {
          zh: '这是朋友赠送的礼物。',
          py: 'zhè shì péng you zèng sòng de lǐ wù.',
          en: 'This is a gift from a friend.',
        },
        {
          zh: '买一赠一。',
          py: 'mǎi yī zèng yī.',
          en: 'Buy one, get one free.',
        },
        {
          zh: '他赠给学校很多书。',
          py: 'tā zèng gěi xué xiào hěn duō shū.',
          en: 'He gave the school many books.',
        },
      ],
    },
    {
      c: '贩',
      part: '反',
      py: 'fàn',
      en: 'to trade, peddle',
      examples: [
        {
          zh: '他是一个小贩。',
          py: 'tā shì yí gè xiǎo fàn.',
          en: 'He is a street vendor.',
        },
        {
          zh: '小贩在路边卖水果。',
          py: 'xiǎo fàn zài lù biān mài shuǐ guǒ.',
          en: 'The vendor sells fruit by the road.',
        },
        {
          zh: '那里有自动贩卖机。',
          py: 'nà lǐ yǒu zì dòng fàn mài jī.',
          en: 'There is a vending machine over there.',
        },
      ],
    },
    {
      c: '贱',
      part: '戋',
      py: 'jiàn',
      en: 'cheap, low-priced',
      examples: [
        {
          zh: '这些东西很贱。',
          py: 'zhè xiē dōng xi hěn jiàn.',
          en: 'These things are very cheap.',
        },
        {
          zh: '工作没有贵贱。',
          py: 'gōng zuò méi yǒu guì jiàn.',
          en: 'No job is noble or lowly.',
        },
        {
          zh: '他贱卖了旧车。',
          py: 'tā jiàn mài le jiù chē.',
          en: 'He sold his old car cheaply.',
        },
      ],
    },
    {
      c: '赌',
      part: '者',
      py: 'dǔ',
      en: 'to bet, gamble',
      examples: [
        {
          zh: '我不喜欢赌钱。',
          py: 'wǒ bù xǐ huan dǔ qián.',
          en: 'I do not like gambling.',
        },
        {
          zh: '我们打个赌吧！',
          py: 'wǒ men dǎ gè dǔ ba!',
          en: "Let's make a bet!",
        },
        {
          zh: '我赌他今天不来。',
          py: 'wǒ dǔ tā jīn tiān bù lái.',
          en: 'I bet he will not come today.',
        },
      ],
    },
    {
      c: '赐',
      part: '易',
      py: 'cì',
      en: 'to grant, bestow',
      examples: [
        {
          zh: '谢谢您的赐教。',
          py: 'xiè xie nín de cì jiào.',
          en: 'Thank you for your kind advice.',
        },
        {
          zh: '孩子是上天的恩赐。',
          py: 'hái zi shì shàng tiān de ēn cì.',
          en: 'Children are a gift from heaven.',
        },
        {
          zh: '皇帝赐给他一匹马。',
          py: 'huáng dì cì gěi tā yì pǐ mǎ.',
          en: 'The emperor granted him a horse.',
        },
      ],
    },
  ],
};
