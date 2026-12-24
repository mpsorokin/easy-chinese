import { describe, expect, it } from 'vitest';
import { checkAnswer, isQuestion } from '@/entities/exercise/index.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { CHAPTERS, UNIT_CARDS } from './curriculum.ts';
import { grammarGlosses } from './glosses.ts';
import { lineText, lineWords } from './line.ts';
import { itemQuestions, sessionQuestions } from './questions.ts';
import { isRead, readingOf } from './readings.ts';
import type { Exercise, GrammarUnit, TextExercise } from './types.ts';
import { GRAMMAR_UNITS, unitExercises, unitSessions } from './units.ts';

const HAN = /\p{Script=Han}/u;
const texts = (unit: GrammarUnit) =>
  unitExercises(unit).filter((ex) => ex.type === 'text');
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
      const boss = unit.drills.boss
        .flat()
        .map((ex) => lineText(ex.type === 'choice' ? ex.right : ex.zh));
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
      expect(itemQuestions(unit, ['gone-1'])).toEqual([]);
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
    ['boss-16', '明天晚上八点我学习汉语'],
    ['boss-17', '我每天早上八点坐地铁'],
    ['boss-17', '我每天都八点坐地铁'],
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
    ['boss-17', '每天我都去超市买东西'],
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
    ['boss-17', '我每天买东西去超市'],
  ])('%s does not take %s', (id, typed) => {
    expect(check(id, typed)).not.toBe('right');
  });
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
