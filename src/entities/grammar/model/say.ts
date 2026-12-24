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

// A sentence with time words, or with none: the subject may stand before, between or after
// them, but the action always comes last, with its place (`at`, `go`) in front. A habit takes an optional 都, a plan an optional 要 or 会.
export function say(
  times: readonly string[],
  action: string,
  who = '我',
): string[] {
  const extra = times.includes('每天') ? '[都]' : '[(要|会)]';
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
