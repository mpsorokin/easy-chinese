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

// A sentence with time words: the subject may stand before, between or after them, but the
// action always comes last. A habit takes an optional 都, a plan an optional 要 or 会.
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

// The unit's phrases with the other usual ways to say them.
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
} as const;

// "In the morning" is either.
export const MORNING = '(早上|上午)';
export const HALF = '(半|三十[分])';
export const QUARTER = '(一刻|十五[分])';
