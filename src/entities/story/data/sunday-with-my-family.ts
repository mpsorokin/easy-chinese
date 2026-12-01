// Reading story "sunday-with-my-family".
import type { StorySource } from '@/entities/story/model/storyTypes.ts';

export const sundayWithMyFamily: StorySource = {
  id: 'sunday-with-my-family',
  titleZh: '星期天和我的家人',
  titleEn: 'Sunday with My Family',
  titlePinyin: 'Xīngqītiān hé wǒ de jiārén',
  lessons: [3, 5],
  lines: [
    {
      segmented: '我|家|有|五|口|人|：|爸爸|、|妈妈|、|哥哥|、|妹妹|和|我|。',
      pinyin: 'Wǒ jiā yǒu wǔ kǒu rén: bàba, māma, gēge, mèimei hé wǒ.',
      en: 'There are five people in my family: Dad, Mom, my older brother, my younger sister, and me.',
    },
    {
      segmented: '爸爸|在|学校|工作|，|他|是|老师|。',
      pinyin: 'Bàba zài xuéxiào gōngzuò, tā shì lǎoshī.',
      en: 'Dad works at a school. He is a teacher.',
    },
    {
      segmented: '妈妈|会|做|中国|菜|，|她|做|的|菜|很|好吃|。',
      pinyin: 'Māma huì zuò Zhōngguó cài, tā zuò de cài hěn hǎochī.',
      en: 'Mom can cook Chinese food. The dishes she makes are delicious.',
    },
    {
      segmented: '哥哥|今年|二十五|岁|，|他|正在|学习|中文|。',
      pinyin: 'Gēge jīnnián èrshíwǔ suì, tā zhèngzài xuéxí Zhōngwén.',
      en: 'My older brother is twenty-five this year. He is studying Chinese.',
    },
    {
      segmented: '妹妹|还|没有|工作|，|她|是|学生|。',
      pinyin: 'Mèimei hái méiyǒu gōngzuò, tā shì xuéshēng.',
      en: 'My younger sister doesn’t have a job yet. She is a student.',
    },
    {
      segmented: '星期天|，|我们|都|不|上班|。',
      pinyin: 'Xīngqītiān, wǒmen dōu bú shàngbān.',
      en: 'On Sundays, none of us go to work.',
    },
    {
      segmented: '我们|喜欢|在|家|一起|吃|晚饭|。',
      pinyin: 'Wǒmen xǐhuan zài jiā yìqǐ chī wǎnfàn.',
      en: 'We like to have dinner together at home.',
    },
    {
      segmented: '昨天|妈妈|做|了|米饭|和|包子|。',
      pinyin: 'Zuótiān māma zuò le mǐfàn hé bāozi.',
      en: 'Yesterday, Mom made rice and steamed buns.',
    },
    {
      segmented: '哥哥|吃|了|三|个|包子|，|我|吃|了|两|个|。',
      pinyin: 'Gēge chī le sān ge bāozi, wǒ chī le liǎng ge.',
      en: 'My older brother ate three buns, and I ate two.',
    },
  ],
};
