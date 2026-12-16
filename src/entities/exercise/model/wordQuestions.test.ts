import { describe, expect, it } from 'vitest';
import { HSK1_LEVEL } from '@/entities/hanzi/model/hsk.ts';
import { isQuestion } from '@/entities/exercise/model/questionValidation.ts';
import type { Question } from '@/entities/exercise/model/types.ts';
import { OPTIONS } from '@/entities/exercise/model/types.ts';
import {
  PICK_TILES,
  WORD_WRITE_MAX,
  pickQuiz,
  sentenceQuiz,
  wordQuiz,
  wordWriteQuiz,
} from '@/entities/exercise/model/wordQuestions.ts';
import { seeded } from '@/shared/lib/test/rng.ts';

const pool = HSK1_LEVEL.words;
const tiles = HSK1_LEVEL.chars.map(({ c }) => c);
const multi = pool.filter(({ w }) => [...w].length > 1).slice(0, 12);
const single = pool.filter(({ w }) => [...w].length === 1).slice(0, 4);

// A saved round is read back through JSON: every question must survive the check.
const storable = (question: Question) =>
  isQuestion(JSON.parse(JSON.stringify(question)) as unknown);

// The tiles hold every character of the answer, as often as the answer has it.
function hasAnswerTiles(cells: string[], tilesShown: string[]) {
  const left = [...tilesShown];
  return cells.every((cell) => {
    const at = left.indexOf(cell);
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  });
}

describe('wordQuiz', () => {
  it.each([
    'build',
    'choice',
    'listen',
    'toWord',
    'gap',
    'hear',
    'reading',
  ] as const)('makes answerable %s questions', (mode) => {
    const questions = wordQuiz(multi, pool, tiles, seeded(1), mode);
    expect(questions).toHaveLength(multi.length);
    for (const question of questions) {
      expect(storable(question)).toBe(true);
      const word = multi.find(({ w }) => w === question.item)!;
      if (question.kind === 'choice') {
        expect(question.options).toHaveLength(OPTIONS);
        expect(new Set(question.options).size).toBe(OPTIONS);
        expect(question.options[question.answer]).toBe(
          question.mode === 'toWord' ? word.w : word.en,
        );
      } else if (question.kind === 'build') {
        expect(hasAnswerTiles(question.cells, question.tiles)).toBe(true);
        expect(question.blanks).toEqual(question.cells.map((_, k) => k));
      }
    }
  });

  it('asks single characters for their meaning', () => {
    for (const question of wordQuiz(single, pool, tiles, seeded(2)))
      expect(question).toMatchObject({ kind: 'choice', prompt: question.item });
  });

  it('mixes the kinds of question for longer words', () => {
    const kinds = new Set(
      wordQuiz(multi, pool, tiles, seeded(3)).map((q) =>
        q.kind === 'choice' ? (q.mode ?? 'choice') : q.mode,
      ),
    );
    expect(kinds.size).toBeGreaterThan(3);
  });
});

describe('pickQuiz', () => {
  it('hides each longer word among 5 to 7 tiles', () => {
    const questions = pickQuiz([...single, ...multi], tiles, pool, seeded(4));
    expect(questions).toHaveLength(multi.length);
    for (const question of questions) {
      expect(storable(question)).toBe(true);
      expect(question.tiles.length).toBeGreaterThanOrEqual(PICK_TILES.min);
      expect(question.tiles.length).toBeLessThanOrEqual(PICK_TILES.max);
      expect(hasAnswerTiles(question.cells, question.tiles)).toBe(true);
    }
  });
});

describe('wordWriteQuiz', () => {
  it('writes a few longer words only', () => {
    const questions = wordWriteQuiz([...single, ...multi], seeded(5));
    expect(questions).toHaveLength(WORD_WRITE_MAX);
    for (const question of questions) {
      expect(storable(question)).toBe(true);
      expect([...question.answer].length).toBeGreaterThan(1);
    }
  });
});

describe('sentenceQuiz', () => {
  const line = (text: string) => ({ chars: [...text], py: 'py', en: text });

  it('builds short lines once each, up to n', () => {
    const lines = [
      line('你好'), // too short
      line('我是学生'),
      line('我是学生'), // the same line again
      line('他是老师'),
      line('我们都是好朋友吗'), // too long
    ];
    const questions = sentenceQuiz(lines, tiles, 5, seeded(6));
    expect(questions.map(({ prompt }) => prompt).sort()).toEqual([
      '他是老师',
      '我是学生',
    ]);
    for (const question of questions) {
      expect(storable(question)).toBe(true);
      expect(hasAnswerTiles(question.cells, question.tiles)).toBe(true);
    }
    expect(sentenceQuiz(lines, tiles, 1, seeded(6))).toHaveLength(1);
  });
});

describe('isQuestion', () => {
  const [valid] = wordQuiz(multi, pool, tiles, seeded(7), 'choice');

  it('rejects a choice whose answer is not one of its options', () => {
    expect(isQuestion(valid)).toBe(true);
    expect(isQuestion({ ...valid, answer: OPTIONS })).toBe(false);
    expect(isQuestion({ ...valid, answer: -1 })).toBe(false);
  });

  it('rejects unknown kinds, modes and broken fields', () => {
    expect(isQuestion({ ...valid, kind: 'draw' })).toBe(false);
    expect(isQuestion({ ...valid, mode: 'sing' })).toBe(false);
    expect(isQuestion({ ...valid, prompt: 1 })).toBe(false);
    expect(isQuestion({ ...valid, audio: { text: 1 } })).toBe(false);
    expect(isQuestion(null)).toBe(false);
  });

  it('rejects a build question with a blank outside its cells', () => {
    const [build] = wordQuiz(multi, pool, tiles, seeded(8), 'build');
    expect(isQuestion(build)).toBe(true);
    expect(isQuestion({ ...build, blanks: [99] })).toBe(false);
  });

  it('rejects a writing question with nothing to write', () => {
    const [write] = wordWriteQuiz(multi, seeded(9));
    expect(isQuestion(write)).toBe(true);
    expect(isQuestion({ ...write, answer: '' })).toBe(false);
  });
});
