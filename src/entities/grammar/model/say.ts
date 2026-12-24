// Every right way to say one thing, for the exercises' lists of accepted answers. The patterns
// are those of entities/exercise (textAnswer.ts): (a|b) is either, [a] may be left out.

// 今天晚上 is also 今晚, 明天早上 is also 明早.
const SHORT: Readonly<Record<string, string>> = {
  今天早上: '今早',
  今天晚上: '今晚',
  明天早上: '明早',
  明天晚上: '明晚',
};

function withShort(times: readonly string[]): (readonly string[])[] {
  const [day = '', part = '', ...rest] = times;
  const short = SHORT[day + part];
  return short ? [times, [short, ...rest]] : [times];
}

// 每天, 每个星期: with every time that comes back 都 may stand.
const isEvery = (times: readonly string[]) =>
  times.some((time) => time.startsWith('每'));

// A sentence with time words, or with none: the subject may stand before, between or after
// them, but the action always comes last, with its place (`at`, `go`) in front. A habit takes an optional 都, a plan an optional 要 or 会.
export function say(
  times: readonly string[],
  action: string,
  who = '我',
): string[] {
  const extra = isEvery(times) ? '[都]' : '[(要|会)]';
  return withShort(times).flatMap((words) =>
    Array.from({ length: words.length + 1 }, (_, i) =>
      [...words.slice(0, i), who, ...words.slice(i), extra, action].join(''),
    ),
  );
}

// The same for tiles, where every word has to be used as it is.
export const orders = (
  times: readonly string[],
  action: string,
  who = '我',
): string[] =>
  Array.from({ length: times.length + 1 }, (_, i) =>
    [...times.slice(0, i), who, ...times.slice(i), action].join(''),
  );

// The words of Unit 3 with the others that mean the same.
export const OFTEN = {
  always: '(总是|老是|总)',
  often: '(经常|常常|常|时常)',
  sometimes: '(有时候|有时)',
  rarely: '(很少|不常|不经常)',
} as const;
export const EVERY_WEEK = '每(个星期|星期|周|个礼拜)';
export const EVERY_WEEKEND = '每(个周末|周末)';
export const WEEKEND = '周末';

// A sentence with a word for how often, or with 都. It stands after the subject, before the
// action, next to the times in either order: 我晚上经常看书, 我经常晚上看书. 有时候 may also open the
// sentence, 都 has to follow a 每…… if there is one. With a `place` (在家) the word may stand
// after it as well. Works for the patterns of `text` and, with plain words, for the tiles.
export function habit(
  times: readonly string[],
  word: string,
  action: string,
  who = '我',
  place = '',
): string[] {
  const fits = (before: readonly string[]) =>
    word.includes('有时') ||
    (before.includes(who) &&
      (word !== '都' || !isEvery(times) || isEvery(before)));
  return Array.from({ length: times.length + 1 }, (_, i) => [
    ...times.slice(0, i),
    who,
    ...times.slice(i),
  ]).flatMap((start) => [
    ...Array.from({ length: start.length + 1 }, (_, i) => i)
      .filter((i) => fits(start.slice(0, i)))
      .map((i) =>
        [...start.slice(0, i), word, ...start.slice(i), place, action].join(''),
      ),
    ...(place && word !== '都'
      ? [[...start, place, word, action].join('')]
      : []),
  ]);
}

// Something done every day or week, with 都 or without it.
export const every = (
  times: readonly string[],
  action: string,
  who = '我',
): string[] => [...say(times, action, who), ...habit(times, '都', action, who)];

// The phrases of the units with the other usual ways to say them.
export const DO = {
  study: '(学习|学)(汉语|中文)',
  coffee: '喝咖啡',
  drive: '开车',
  read: '(看|读)书',
  breakfast: '吃早(饭|餐)',
  cook: '做(饭|菜)',
  shop: '[去]买东西',
  characters: '写(汉字|字)',
  music: '听音乐',
  metro: '坐地铁',
  friend: '见[我[的]](朋友|一个朋友)',
  pay: '付钱',
  // Unit 2
  homework: '(做|写)(作业|功课)',
  film: '看电影',
  tv: '看电视',
  lunch: '吃(午饭|午餐|中饭)',
  dinner: '吃(晚饭|晚餐)',
  tea: '喝茶',
  fruit: '买水果',
  things: '买东西', // after a place: 在商店买东西, without the 去 of `shop`
  books: '买书',
  work: '(工作|上班)',
  run: '跑步',
  walk: '散步',
  rest: '休息',
  goHome: '回家',
  school: '(去学校|[去]上学)',
  // Unit 3
  getUp: '起床',
  sleep: '睡觉',
  lesson: '上课',
  sport: '(做运动|运动|锻炼[身体])',
  swim: '[去]游泳',
  basketball: '打篮球',
  online: '上网',
  phone: '(玩|看)手机',
  call: '打[个]电话',
  chat: '聊天',
  sing: '唱歌',
  milk: '喝牛奶',
  chineseFood: '吃(中国菜|中餐)',
} as const;

// The places with their other usual names. 里, "inside", may follow them.
export const PLACE = {
  home: '家[里]',
  friend: '[我[的]]朋友[的]家[里]',
  school: '学校[里]',
  office: '(公司|办公室)[里]',
  library: '图书馆[里]',
  shop: '(商店[里]|店里)',
  restaurant: '(饭馆|饭店|餐厅|餐馆)[里]',
  park: '公园[里]',
  hospital: '医院[里]',
  supermarket: '超市[里]',
  bookshop: '书店[里]',
  classroom: '教室[里]',
  cinema: '电影院[里]',
  airport: '机场',
  station: '火车站',
  beijing: '北京',
} as const;

// Doing something at a place, and going there (to do it): the action of `say`.
export const at = (place: string, action: string) => `在${place}${action}`;
export const go = (place: string, action = '') => `去${place}${action}`;

// What the learner may say about their own day. Anything else can still be marked as right.
export const DOING =
  '(喝(咖啡|茶|水|牛奶)|(看|读)书|看(电影|电视|病)|吃(早饭|早餐|午饭|午餐|晚饭|晚餐|饭|水果|中国菜)|做(饭|菜)|(做|写)作业|买(东西|水果|书|衣服|菜|茶)|写(汉字|字)|听音乐|见[我[的]](朋友|妈妈|爸爸|同学|老师)|(学习|学)[(汉语|中文|英语)]|工作|上班|上课|睡觉|休息|跑步|散步|游泳|[做]运动|锻炼|打[个]电话|打(篮球|球)|踢足球|上网|(玩|看)手机|聊天|唱歌)';
// 去家 is a mistake Unit 2 corrects, so home is a place to be in but not to go to.
export const AWAY = `(${Object.entries(PLACE)
  .filter(([id]) => id !== 'home')
  .map(([, place]) => place)
  .join('|')}|上海|中国)`;
export const PLACES = `(${PLACE.home}|${AWAY})`;

// "In the morning" is either.
export const MORNING = '(早上|上午)';
export const HALF = '(半|三十[分])';
export const QUARTER = '(一刻|十五[分])';

// Any minutes after the hour. 8:30 typed in digits is read as 八点三十分, 8:05 as 八点零五分.
const DIGIT = '(一|二|三|四|五|六|七|八|九)';
export const MINUTES = `(半|一刻|三刻|[零]${DIGIT}分|零${DIGIT}|十分|(十${DIGIT}|(二|三|四|五)十[${DIGIT}])[分])`;

// Clock times for sentences of the learner's own.
const clock = (hours: string) => `(${hours})点[${MINUTES}]`;
export const ANY_TIME = clock('一|两|三|四|五|六|七|八|九|十|十一|十二');
// The hours that go with each part of the day; 下午十点 is a mistake Unit 1 corrects.
const HOURS = {
  早上: '五|六|七|八|九|十',
  上午: '七|八|九|十|十一',
  中午: '十一|十二|一',
  下午: '一|两|三|四|五|六',
  晚上: '六|七|八|九|十|十一|十二',
} as const;
export type DayPartWord = keyof typeof HOURS;
export const timeIn = (part: DayPartWord) => `[${clock(HOURS[part])}]`;
export const PART_AND_TIME = (Object.keys(HOURS) as DayPartWord[])
  .map((part) => part + timeIn(part))
  .join('|');
