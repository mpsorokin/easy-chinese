// Looks in an answer in the learner's own words for what a good answer needs. It only reads
// what is written: whether the answer was good is left to the learner.
import type { Need } from '@/entities/story-path/model/tasks.ts';

export type NeedState = 'found' | 'missing' | 'opposite';

const CLAUSE_END = /[，。！？、：；“”‘’…,.!?;]+/u;

// A question like 忙不忙 or 有没有 asks and does not deny: one half of it is enough.
const EITHER_OR = /(\p{Script=Han})[不没]\1/gu;

// 不, 没 or 别 and what may stand between it and the word it denies: 不太忙, 不是英语老师,
// 不想喝水. The list is short on purpose: a tick too many does less harm than telling a
// learner that a right answer is wrong.
const NEGATED =
  /(?:不|没有|没|别)(?:是|很|太|会|能|想|要|用|在|去|来|喝|吃|看|买|说|教|叫|下|做|觉得|可以|认识|喜欢|特别|非常|那么|一起|一个|一位|英语|汉语)*$/u;

const clausesOf = (answer: string): string[] =>
  answer
    .replaceAll(/\s/gu, '')
    .replaceAll(/(\d)：(\d)/gu, '$1:$2') // 6：30
    .replaceAll(EITHER_OR, '$1')
    .split(CLAUSE_END);

// The word stands somewhere without a negation. '不行' and '没空' deny by themselves.
const affirms = (clauses: readonly string[], word: string) =>
  clauses.some((clause) => {
    for (
      let at = clause.indexOf(word);
      at >= 0;
      at = clause.indexOf(word, at + 1)
    )
      if (/^[不没别]/u.test(word) || !NEGATED.test(clause.slice(0, at)))
        return true;
    return false;
  });

export function checkNeed(
  answer: string,
  { words, mentions, opposites }: Need,
): NeedState {
  const clauses = clausesOf(answer);
  const has = (word: string) => clauses.some((clause) => clause.includes(word));
  if (opposites.some((word) => affirms(clauses, word))) return 'opposite';
  if (words.some((word) => affirms(clauses, word)) || mentions.some(has))
    return 'found';
  // The word is there, but only denied.
  return words.some(has) ? 'opposite' : 'missing';
}
