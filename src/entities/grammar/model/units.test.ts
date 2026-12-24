import { describe, expect, it } from 'vitest';
import { checkAnswer, isQuestion } from '@/entities/exercise/index.ts';
import { mistakeOf } from '@/entities/practice/index.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { CHAPTERS, UNIT_CARDS } from './curriculum.ts';
import { grammarGlosses } from './glosses.ts';
import { lineText, lineWords } from './line.ts';
import {
  hasItem,
  itemQuestions,
  itemText,
  sessionQuestions,
} from './questions.ts';
import { isRead, readingOf } from './readings.ts';
import type { Exercise, GrammarUnit, TextExercise } from './types.ts';
import { GRAMMAR_UNITS, unitExercises, unitSessions } from './units.ts';

const HAN = /\p{Script=Han}/u;
const texts = (unit: GrammarUnit) =>
  unitExercises(unit).filter((ex) => ex.type === 'text');
// The Chinese sentence or phrase an exercise is about, without punctuation; none for a
// choice that is all in English.
const sentenceOf = (ex: Exercise) => {
  const said =
    ex.type !== 'choice'
      ? lineText(ex.zh)
      : [ex.say, ex.prompt.replace('＿＿', ex.right), ex.right].find(
          (text) => text && HAN.test(text) && !/[a-z]/i.test(text),
        );
  return said?.replace(/\P{Script=Han}/gu, '');
};
const lines = (unit: GrammarUnit): string[] => [
  ...unit.words.flatMap(({ w, examples }) => [
    w,
    ...examples.map(({ zh }) => zh),
  ]),
  ...unit.phrases.flatMap(({ zh, examples }) => [
    zh,
    ...examples.map((example) => example.zh),
  ]),
  ...unit.rules.flatMap(({ examples }) => examples.map(({ zh }) => zh)),
  ...unitExercises(unit).flatMap((ex) => (ex.type === 'choice' ? [] : [ex.zh])),
];

it('has 20 units in four chapters, those with content among them', () => {
  expect(CHAPTERS.map(({ units }) => units.length)).toEqual([5, 5, 5, 5]);
  expect(UNIT_CARDS.map(({ n }) => n)).toEqual(
    Array.from({ length: 20 }, (_, i) => i + 1),
  );
  for (const { id } of GRAMMAR_UNITS)
    expect(UNIT_CARDS.map((card) => card.id)).toContain(id);
});

describe.each(GRAMMAR_UNITS.map((unit) => [unit.id, unit] as const))(
  '%s',
  (_, unit) => {
    const exercises = unitExercises(unit);
    const rules = new Set(unit.rules.map(({ id }) => id));

    it('reads every word, one syllable per character', () => {
      for (const line of lines(unit))
        for (const { w } of lineWords(line)) {
          expect.soft(isRead(w), `${w} in ${line}`).toBe(true);
          expect.soft(readingOf(w).split(' '), w).toHaveLength([...w].length);
        }
    });

    it('teaches only words the vocabulary has', () => {
      for (const { w } of unit.words)
        expect.soft(vocabularyEntry(w), w).toBeTruthy();
    });

    it('shows every word and phrase in different sentences, none of the boss', () => {
      const boss = unit.drills.boss.flat().map(sentenceOf);
      const items = [
        ...unit.words.map(({ w, examples }) => ({ text: w, examples })),
        ...unit.phrases.map(({ zh, examples }) => ({
          text: lineText(zh),
          examples,
        })),
      ];
      for (const { text, examples } of items) {
        const sentences = examples.map(({ zh }) => lineText(zh));
        expect.soft(sentences.length, text).toBeGreaterThanOrEqual(3);
        expect.soft(new Set(sentences).size, text).toBe(sentences.length);
        for (const sentence of sentences) {
          expect.soft(sentence).toContain(text);
          expect.soft(boss).not.toContain(sentence);
        }
      }
    });

    it('keeps the sentences of the boss for the boss', () => {
      const boss = unit.drills.boss.flat();
      const seen = new Set([
        ...unit.rules.flatMap(({ examples, mistakes }) => [
          ...examples.map(({ zh }) => lineText(zh)),
          ...mistakes.map(({ right }) => lineText(right)),
        ]),
        ...exercises.filter((ex) => !boss.includes(ex)).map(sentenceOf),
      ]);
      for (const ex of boss) {
        const sentence = sentenceOf(ex);
        expect.soft(sentence, ex.id).toBeTruthy();
        expect.soft(seen, `${ex.id}: ${sentence}`).not.toContain(sentence);
      }
    });

    it('does not ask to write in the boss a word only to recognize', () => {
      const extra = unit.words.filter(({ core }) => !core).map(({ w }) => w);
      for (const ex of unit.drills.boss.flat())
        if (ex.type === 'text')
          for (const w of extra)
            expect.soft(lineText(ex.zh), ex.id).not.toContain(w);
    });

    it('names each item once, and only its own rules', () => {
      const ids = [...exercises, ...unit.phrases].map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect.soft(id).toMatch(/^[a-z]+-\d+$/);
      for (const { id, rule } of exercises)
        if (!id.startsWith('partners-')) expect.soft(rules, id).toContain(rule);
      for (const { id, related } of unit.rules)
        for (const other of related) expect.soft(rules, id).toContain(other);
    });

    it('has enough exercises, in rounds of a few minutes', () => {
      const { partners, clock, boss, ...drills } = unit.drills;
      const count = Object.values(drills).flat(2).length;
      expect(count).toBeGreaterThanOrEqual(70);
      expect(count).toBeLessThanOrEqual(90);
      expect([partners, clock, boss].flat(2).length).toBeGreaterThan(0);
      for (const { session, part } of unitSessions(unit)) {
        const { length } = sessionQuestions(unit, session, part);
        expect.soft(length, session).toBeGreaterThanOrEqual(8);
        expect.soft(length, session).toBeLessThanOrEqual(18);
      }
    });

    it('takes its own model answers', () => {
      for (const { zh, accept, id } of texts(unit)) {
        const answer = lineText(zh);
        // Both the comparison with the model and the patterns have to know it.
        expect
          .soft(checkAnswer({ answer: '无', accept: [...accept] }, answer), id)
          .toBe('right');
      }
      for (const { zh, accept, id } of unit.phrases)
        expect
          .soft(
            checkAnswer({ answer: '无', accept: [accept] }, lineText(zh)),
            id,
          )
          .toBe('right');
      for (const ex of exercises)
        if (ex.type === 'order')
          expect.soft(ex.also, ex.id).toContain(lineText(ex.zh));
    });

    it('does not take the sentence with the mistake to correct', () => {
      for (const { source, prompt, accept, zh, id } of texts(unit))
        if (source && prompt === 'Correct the mistake')
          expect
            .soft(
              checkAnswer(
                { answer: lineText(zh), accept: [...accept] },
                source,
              ),
              id,
            )
            .not.toBe('right');
    });

    it('offers four different options, the right one once', () => {
      for (const ex of exercises)
        if (ex.type === 'choice')
          expect.soft(new Set([ex.right, ...ex.wrong]).size, ex.id).toBe(4);
    });

    it('asks questions a saved round can be read back from', () => {
      for (const { session, part } of unitSessions(unit))
        for (const question of sessionQuestions(unit, session, part)) {
          expect.soft(isQuestion(question), question.item).toBe(true);
          expect.soft(question.item).toBeTruthy();
          if (question.kind === 'choice')
            expect.soft(question.options).toHaveLength(4);
        }
    });

    it('asks every missed item again', () => {
      const items = [
        ...unit.words.map(({ w }) => w),
        ...unit.phrases.map(({ id }) => id),
        ...exercises.map(({ id }) => id),
      ];
      expect(itemQuestions(unit, items).map(({ item }) => item)).toEqual(items);
      expect(itemQuestions(unit, ['gone-1', '凌晨@ear'])).toEqual([]);
    });

    it('asks by ear again what was missed by ear', () => {
      const heard = (['words', 'phrases'] as const).flatMap((session) =>
        sessionQuestions(unit, session, session === 'words' ? 2 : 3),
      );
      for (const question of heard) {
        const item = mistakeOf(question)!;
        expect.soft(item).toBe(`${question.item}@ear`);
        expect.soft(hasItem(unit, item), item).toBe(true);
        expect.soft(itemText(unit, item)).toMatch(/ \(by ear\)$/);
        const [again] = itemQuestions(unit, [item]);
        expect.soft(mistakeOf(again!)).toBe(item);
        expect
          .soft(
            again?.kind === 'text'
              ? again.listen
              : again?.kind === 'choice' && again.mode === 'listenOnly',
            item,
          )
          .toBe(true);
      }
    });

    it('writes simplified Chinese with Chinese punctuation', () => {
      const zh = (ex: Exercise) =>
        ex.type === 'choice' ? [ex.prompt, ex.right, ...ex.wrong] : [];
      for (const text of exercises.flatMap(zh))
        if (HAN.test(text) && !/[a-z]/i.test(text))
          expect.soft(text).not.toMatch(/[.,?!]/);
    });
  },
);

// Checks a typed answer to an exercise of a unit; the ids repeat between units.
const checkOf = (id: string) => {
  const unit = GRAMMAR_UNITS.find((one) => one.id === id)!;
  const byId = new Map(texts(unit).map((ex) => [ex.id, ex]));
  return (exercise: string, typed: string) => {
    const { zh, accept } = byId.get(exercise) as TextExercise;
    return checkAnswer({ answer: lineText(zh), accept: [...accept] }, typed);
  };
};

describe('the answers of Unit 1', () => {
  const check = checkOf('unit-1');

  it.each([
    ['grow-2', '我每天晚上都学习汉语'],
    ['grow-2', '每天晚上我都学中文'],
    ['grow-2', '每天我晚上学习汉语'],
    ['grow-10', '我今晚六点做饭'],
    ['translate-6', '后天我去买东西'],
    ['translate-12', '我每天7:30喝咖啡'],
    ['translate-14', '我明天上午九点开车'],
    ['translate-16', '我每天早上八点十五分坐地铁'],
    ['translate-18', '我的朋友每天晚上都学习汉语'],
    ['micro-1', '我每天早上七点半喝茶'],
    ['micro-1', '喝咖啡'],
    ['micro-7', '我明天下午两点见我的朋友'],
    ['micro-2', '我今天下午五点开车'],
    ['micro-9', '我后天晚上七点见朋友'],
    ['micro-9', '我后天三点见朋友'],
    ['micro-10', '我每天中午十二点半吃午饭'],
    ['micro-1', '我每天早上7:30喝茶'],
    ['micro-1', '我每天早上8:15喝茶'],
    ['micro-1', '我每天早上8:05喝茶'],
    ['micro-1', '我每天早上八点四十五喝茶'],
    ['micro-6', '我每天7:30吃早饭'],
    ['micro-7', '我明天下午2:20见朋友'],
    ['micro-8', '我今天晚上8:30听音乐'],
    ['micro-8', '我今天晚上八点三十分听音乐'],
    ['boss-19', '她明天早上七点半喝茶'],
    ['boss-19', '明天早上7:30她喝茶'],
    ['boss-19', '她明早七点三十分喝茶'],
    ['boss-20', '她每天下午三点学中文'],
    ['boss-20', '每天下午3点她都学习汉语'],
  ])('%s takes %s', (id, typed) => {
    expect(check(id, typed)).toBe('right');
  });

  it.each([
    ['grow-2', '我晚上每天学习汉语'],
    ['grow-2', '我学习汉语每天晚上'],
    ['grow-3', '我明天晚上不学习汉语'],
    ['translate-13', '我下午二点见朋友'],
    ['translate-13', '我见朋友下午两点'],
    ['swap-7', '我晚上半八点看书'],
    ['micro-7', '见朋友'],
    ['micro-2', '我今天下午十点开车'],
    ['micro-9', '我后天上午六点见朋友'],
    ['micro-10', '我每天中午八点吃早饭'],
    ['micro-2', '我今天下午10:30开车'],
    ['micro-1', '我每天早上八点六十分喝茶'],
    ['micro-1', '我每天早上半八点喝茶'],
    ['boss-19', '我明天早上七点半喝茶'],
    ['boss-19', '她明天早上七点喝茶'],
    ['boss-19', '她每天早上七点半喝茶'],
    ['boss-19', '她明天七点半早上喝茶'],
    ['boss-20', '她学习汉语每天下午三点'],
  ])('%s does not take %s', (id, typed) => {
    expect(check(id, typed)).not.toBe('right');
  });
});

describe('the answers of Unit 2', () => {
  const check = checkOf('unit-2');

  it.each([
    ['swap-1', '我在图书馆里学中文'],
    ['swap-2', '我每天晚上都在家看书'],
    ['swap-4', '中午我在餐厅吃午餐'],
    ['swap-7', '我开车去上学'],
    ['swap-9', '我今天在我朋友家写作业'],
    ['swap-9', '今天我在朋友的家做作业'],
    ['grow-2', '她在医院上班'],
    ['grow-6', '我今晚六点在家做饭'],
    ['change-3', '我在公园散步'],
    ['translate-7', '我下午五点回家'],
    ['translate-12', '明天早上10点我在学校见朋友'],
    ['translate-17', '我每天上午八点开车去办公室'],
    ['translate-19', '我的妈妈每天早上都在超市买东西'],
    ['micro-1', '我在家里做作业'],
    ['micro-1', '听音乐'],
    ['micro-2', '我每天晚上都在图书馆学习'],
    ['micro-2', '家看电视'],
    ['micro-4', '我明天想去朋友家吃饭'],
    ['micro-5', '我坐地铁回家'],
    ['micro-5', '去公司'],
    ['micro-6', '我明天下午两点去图书馆看书'],
    ['micro-7', '每天早上我都在公园跑步'],
    ['micro-9', '我明天早上八点坐地铁去机场'],
    ['micro-10', '我今天晚上开车回家'],
    ['boss-12', '我每天早上八点都在家里吃早餐'],
    ['boss-16', '我明天下午三点去公园见我的朋友'],
    ['boss-16', '我明天8:30在公园见朋友'],
    ['micro-2', '我每天晚上在火车站工作'],
    ['micro-4', '我明天去火车站见朋友'],
    ['micro-5', '去火车站'],
    ['micro-9', '我明天坐地铁去火车站'],
    ['change-5', '我坐地铁去上学'],
    ['boss-11', '我在店里工作'],
    ['boss-11', '我在商店里上班'],
    ['boss-14', '后天我坐地铁去医院'],
    ['boss-19', '我每天都坐地铁去超市买东西'],
    ['boss-19', '每天我坐地铁去超市买东西'],
  ])('%s takes %s', (id, typed) => {
    expect(check(id, typed)).toBe('right');
  });

  it.each([
    ['swap-1', '我图书馆学习汉语'],
    ['swap-2', '我在家每天晚上看书'],
    ['swap-6', '我明天去在公园跑步'],
    ['grow-1', '我看书在家'],
    ['grow-9', '我去公司坐地铁'],
    ['change-7', '我在北京里学习汉语'],
    ['translate-7', '我五点去家'],
    ['translate-19', '我妈妈每天上午在超市去买东西'],
    ['micro-2', '我每天晚上家看电视'],
    ['micro-4', '我明天去家看书'],
    ['micro-5', '我坐地铁去家'],
    ['micro-7', '我在公园每天跑步'],
    ['boss-16', '我明天见朋友在公园'],
    ['micro-9', '我明天坐地铁去家'],
    ['change-5', '我去学校坐地铁'],
    ['boss-11', '我会在商店工作'],
    ['boss-11', '我要在商店工作'],
    ['boss-19', '我每天在超市买东西'],
    ['boss-19', '我每天去超市坐地铁买东西'],
    ['boss-19', '我每天坐地铁在超市买东西'],
  ])('%s does not take %s', (id, typed) => {
    expect(check(id, typed)).not.toBe('right');
  });
});

describe('the answers of Unit 3', () => {
  const check = checkOf('unit-3');

  it.each([
    ['swap-1', '有时候我看书'],
    ['swap-1', '我有时读书'],
    ['swap-3', '我常常在家里看电影'],
    ['swap-3', '我在家经常看电影'],
    ['swap-4', '我每周末都锻炼'],
    ['swap-4', '每个周末我都做运动'],
    ['swap-7', '我的爸爸每年去北京'],
    ['swap-8', '我经常周末上网'],
    ['swap-10', '她们都学中文'],
    ['grow-5', '我们都上网'],
    ['grow-6', '有时候晚上我看书'],
    ['grow-9', '他每周都去超市'],
    ['change-4', '我经常跑步'],
    ['change-6', '我每天都喝牛奶'],
    ['translate-4', '他不常开车'],
    ['translate-7', '我和朋友经常聊天'],
    ['translate-11', '晚上我常在家看书'],
    ['translate-11', '我经常晚上在家看书'],
    ['translate-12', '她早上总是七点起床'],
    ['translate-12', '她总是早上7点起床'],
    ['translate-18', '我妈妈和爸爸都在医院上班'],
    ['translate-19', '我每周六都去公园跑步'],
    ['translate-20', '周末我有时候跟朋友一起看电影'],
    ['translate-20', '我和朋友周末有时候一起看电影'],
    ['micro-1', '我经常和朋友一起在公园跑步'],
    ['micro-1', '去图书馆看书'],
    ['micro-2', '我有时候喝茶，有时候喝咖啡'],
    ['micro-4', '我每天都七点起床'],
    ['micro-5', '我周末经常去超市买东西'],
    ['micro-6', '早上我总是六点半起床'],
    ['micro-7', '我每个周末都和妈妈一起做饭'],
    ['micro-8', '我晚上经常在家玩手机'],
    ['micro-9', '有时候我晚上打电话'],
    ['micro-10', '我们晚上都上网'],
    ['boss-10', '每个周末我都做菜'],
    ['boss-11', '早上他总是喝牛奶'],
    ['boss-14', '她每星期都去游泳'],
    ['boss-15', '周末我很少早上七点起床'],
    ['boss-17', '每天早上他都在公园里跑步'],
  ])('%s takes %s', (id, typed) => {
    expect(check(id, typed)).toBe('right');
  });

  it.each([
    ['swap-1', '我看书有时候'],
    ['swap-3', '我在家看电影经常'],
    ['swap-3', '经常我在家看电影'],
    ['swap-4', '我都每个周末运动'],
    ['swap-10', '都他们学习汉语'],
    ['grow-1', '经常我运动'],
    ['grow-4', '我每天写汉字'],
    ['grow-4', '我都每天写汉字'],
    ['grow-4', '都我每天写汉字'],
    ['grow-5', '我们上网'],
    ['change-6', '我每个天都喝牛奶'],
    ['change-9', '我每天有时候买东西'],
    ['translate-5', '我每天经常运动'],
    ['translate-18', '都我爸爸和妈妈在医院工作'],
    ['micro-6', '总是我早上喝咖啡'],
    ['micro-7', '我都每个周末休息'],
    ['micro-10', '都我们玩手机'],
    ['boss-12', '我们在图书馆看书'],
    ['boss-13', '我去超市经常买水果'],
    ['boss-14', '她每天都游泳'],
    ['boss-16', '我每天经常开车去公司'],
    ['boss-17', '他都每天早上在公园跑步'],
  ])('%s does not take %s', (id, typed) => {
    expect(check(id, typed)).not.toBe('right');
  });
});

it('never offers words of one meaning together', () => {
  for (const unit of GRAMMAR_UNITS)
    for (const part of [1, 2, 3])
      for (const q of sessionQuestions(unit, 'words', part)) {
        if (q.kind !== 'choice') throw new Error('not a choice');
        const close = unit.near
          .filter((group) => group.includes(q.item!))
          .flat()
          .filter((w) => w !== q.item);
        for (const { w, en } of unit.words)
          if (close.includes(w)) {
            expect.soft(q.options, q.item).not.toContain(w);
            expect.soft(q.options, q.item).not.toContain(en);
          }
      }
});

it.each(GRAMMAR_UNITS.map((unit) => [unit.id, unit] as const))(
  '%s leaves out of a sentence a word that no other option fits',
  (_, unit) => {
    for (const q of sessionQuestions(unit, 'words', 3)) {
      if (q.kind !== 'choice') throw new Error('not a choice');
      expect.soft(q.prompt).toContain('＿＿');
      expect.soft(q.prompt).not.toContain(q.item);
      expect.soft(q.options[q.answer]).toBe(q.item);
      for (const group of unit.near)
        if (group.includes(q.item!))
          expect
            .soft(q.options.filter((option) => group.includes(option)))
            .toEqual([q.item]);
    }
  },
);

it('takes a dictation only as it was said', () => {
  const unit = GRAMMAR_UNITS[0]!;
  const q = sessionQuestions(unit, 'phrases', 3).find(
    ({ item }) => item === 'phrases-1',
  );
  if (q?.kind !== 'text') throw new Error('not a text question');
  expect(q).toMatchObject({ listen: true, audio: { text: '学习汉语' } });
  expect(checkAnswer(q, '学习汉语')).toBe('right');
  expect(checkAnswer(q, '学中文')).toBe('different');
});

it('reads aloud whole and right sentences', () => {
  const unit = GRAMMAR_UNITS[0]!;
  const heard = (id: string) => itemQuestions(unit, [id])[0]?.audio?.text;
  expect(heard('mixed-2')).toBe('我每天晚上八点看书。');
  expect(heard('mixed-3')).toBe('我每天早上坐地铁。');
  expect(heard('spot-4')).toBe('我每天早上喝咖啡。');
  expect(heard('boss-5')).toBe('我明天晚上八点听音乐。');
  for (const ex of GRAMMAR_UNITS.flatMap(unitExercises))
    if (ex.type === 'choice' && ex.hint === 'What is wrong here?')
      expect.soft(ex.say, ex.id).toBeTruthy();
});

it('adds only words the lists of the app do not have', () => {
  const hsk = new Set(HSK1_LEVEL.words.map(({ w }) => w));
  for (const { w } of grammarGlosses) expect.soft(hsk.has(w), w).toBe(false);
});
