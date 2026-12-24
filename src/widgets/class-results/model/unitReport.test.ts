import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  GRAMMAR_UNITS,
  sessionTitle,
  unitExercises,
} from '@/entities/grammar/index.ts';
import {
  emptyProgress,
  grammarMistakeQueues,
  mistakesSession,
  practiceKey,
  recordMistakesTry,
  recordPractice,
  type Sessions,
} from '@/entities/practice/index.ts';
import type { RenderText } from '@/shared/pdf/index.ts';
import { t } from '@/shared/i18n/en.ts';
import {
  buildResultsPdf,
  resultsFileName,
} from '@/widgets/class-results/lib/resultsPdf.ts';
import { buildUnitReport } from '@/widgets/class-results/model/unitReport.ts';

const g = t.grammar;
const unit = GRAMMAR_UNITS[0]!;
const AT = new Date(2026, 11, 24, 12).getTime();
const empty: Sessions = { quiz: {}, story: {} };
const key = (session: string, part = 1) => practiceKey(unit.id, session, part);
const report = (p = emptyProgress(), sessions = empty, writings = {}) =>
  buildUnitReport(p, sessions, writings, unit.id, AT)!;
const round = (p = emptyProgress(), session = 'words', stars = 5, at = AT) =>
  recordPractice(
    p,
    'grammar',
    key(session),
    stars,
    { right: stars * 2, total: 10, seconds: 60 },
    at,
  );

describe('buildUnitReport', () => {
  it('lists every round of an untouched unit, the text and the boss last', () => {
    const { steps, status, done, total, words, mistakes } = report();
    expect(status).toBe('notStarted');
    expect(steps.every((step) => step.status === 'notStarted')).toBe(true);
    expect(steps.slice(-2).map(({ title }) => title)).toEqual([
      g.writing,
      g.sessions.boss.title,
    ]);
    // The text to write is not counted, as in the medal.
    expect([done, total]).toEqual([0, steps.length - 1]);
    expect(words).toHaveLength(unit.words.length);
    expect(words.every(({ pinyin }) => pinyin)).toBe(true);
    expect(mistakes).toEqual([]);
  });

  it('shows the attempts of a round and one left unfinished', () => {
    const p = round(round(round(), 'words', 3, AT + 1), 'spot', 2);
    const question = { kind: 'choice' } as never;
    const saved = {
      at: AT,
      answers: [question],
      questions: [question, question, question],
    } as never;
    const { steps, average, status } = report(p, {
      ...empty,
      quiz: { [`grammar:${key('phrases')}`]: saved },
    });
    const step = (k: string) => steps.find((one) => one.key === k)!;
    expect(step(key('words'))).toMatchObject({ status: 'complete', best: 5 });
    expect(step(key('words')).tries.map(({ stars }) => stars)).toEqual([5, 3]);
    expect(step(key('spot')).status).toBe('needsWork');
    expect(step(key('phrases'))).toMatchObject({
      status: 'inProgress',
      partial: { done: 1, total: 3 },
    });
    expect(average).toBe(3.5);
    expect(status).toBe('inProgress');
  });

  it('shows a queue of mistakes left unfinished, but no round of the older kind', () => {
    const question = { kind: 'text' } as never;
    const saved = {
      at: AT,
      answers: [question],
      questions: [question, question, question],
    } as never;
    const { runs } = report(emptyProgress(), {
      ...empty,
      quiz: {
        [mistakesSession(grammarMistakeQueues(unit.id))]: saved,
        [mistakesSession(`grammar:${unit.id}`)]: saved,
      },
    });
    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({
      status: 'inProgress',
      partial: { done: 1, total: 3 },
    });
  });

  it('tells how far the text to write is', () => {
    const text = { id: 'unit-1:w-a', unit: unit.id, text: '我看书。', at: 1 };
    const label = (assessments: unknown[]) =>
      report(emptyProgress(), empty, {
        a: { ...text, assessments },
      }).steps.at(-2)!.label;
    const scored = (score: number) => ({
      at: 2,
      scores: {
        task: score,
        grammar: score,
        wordOrder: score,
        vocabulary: score,
        coherence: score,
      },
    });
    expect(label([])).toBe(g.writingPending);
    expect(label([scored(1)])).toBe(g.writingNotPassed);
    expect(label([scored(5)])).toBe(g.writingPassed);
  });

  it('names every missed item in Chinese, those still waiting first', () => {
    const items = [
      ...unit.words.map(({ w }) => w),
      ...unit.phrases.map(({ id }) => id),
      ...unitExercises(unit).map(({ id }) => id),
    ];
    const p = {
      ...emptyProgress(),
      mistakes: Object.fromEntries([
        ...items.map((item) => [`grammar:${unit.id}:${item}`, { at: 1 }]),
        [`grammar:${unit.id}:partners-9`, { at: 1, doneAt: 2 }],
        [`grammar:${unit.id}:gone-1`, { at: 1 }],
      ]),
    };
    const { mistakes, pending } = report(p);
    expect(mistakes).toHaveLength(items.length);
    expect(pending).toBe(items.length - 1);
    for (const { item } of mistakes) expect(item).toMatch(/\p{Script=Han}/u);
    expect(mistakes.at(-1)).toEqual({
      item: 'Which word does not go with 喝? — 早饭',
      pending: false,
    });
  });

  it('prints as a PDF of its own name', async () => {
    const texts: string[] = [];
    const png = Uint8Array.from(
      atob(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      ),
      (c) => c.charCodeAt(0),
    );
    const render: RenderText = (lines) => {
      texts.push(...lines.map(({ text }) => text));
      return Promise.resolve({ png, width: 40, height: 10 });
    };
    const p = recordMistakesTry(round(), `grammar:${unit.id}`, {
      stars: 4,
      right: 9,
      total: 12,
      at: AT,
    });
    const built = report(p);
    const { bytes, pages } = await buildResultsPdf(built, render);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getTitle()).toBe(t.results.unitPdfTitle);
    expect(texts).toEqual(
      expect.arrayContaining([
        t.results.heading(g.unitN(1)),
        `${sessionTitle(unit.id, 'words')} · 1`,
        t.results.unitWords(unit.words.length).toUpperCase(),
        t.results.run(1),
        t.results.footer(t.results.unitPdfTitle, 1, pages),
      ]),
    );
    expect(resultsFileName(built)).toBe(
      'easy-chinese-grammar-unit-1-results-2026-12-24',
    );
  });
});
