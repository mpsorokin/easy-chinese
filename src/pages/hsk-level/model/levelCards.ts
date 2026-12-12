// What the lesson and topic cards of a level page show: a course lesson's Chinese title,
// a few of its words and a picture; a topic's picture.
import { art } from '@/shared/art/index.ts';

// A course lesson without a preview falls back to its English title and the hills picture.
export const COURSE_LESSON_PREVIEWS: Partial<
  Record<number, { title: string; words: string; art: string }>
> = {
  1: {
    title: '第一课',
    words: '小学生 · 同学们 · 正在 · 客气',
    art: art('teacher'),
  },
  2: {
    title: '第二课',
    words: '请问 · 对不起 · 没关系 · 认识',
    art: art('name-card'),
  },
  3: {
    title: '第三课',
    words: '哪个 · 女朋友 · 漂亮 · 喜欢',
    art: art('globe'),
  },
  4: {
    title: '第四课',
    words: '口 · 女儿 · 岁 · 都',
    art: art('household'),
  },
  5: {
    title: '第五课',
    words: '星期日 · 面条儿 · 饺子 · 非常',
    art: art('noodles'),
  },
  6: {
    title: '第六课',
    words: '打电话 · 东西 · 怎么 · 出租车',
    art: art('taxi'),
  },
  7: {
    title: '第七课',
    words: '现在 · 几点 · 分钟 · 电影院',
    art: art('alarm-clock'),
  },
};

// Picture of each topic, in topic order (topic 1 first).
export const TOPIC_ART = [
  'numbers',
  'people',
  'family',
  'introductions',
  'politeness',
  'quantity',
  'dates',
  'time',
  'food',
  'shopping',
  'where',
  'function-words',
  'school',
  'speaking',
  'home',
  'activities',
  'road',
  'leisure',
  'clothes',
  'feelings',
  'animals',
].map(art);
