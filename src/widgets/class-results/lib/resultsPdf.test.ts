import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  emptyProgress,
  recordMistakesTry,
  recordPractice,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  buildLessonReport,
  placeClassJourney,
} from '@/features/journey/index.ts';
import type { RenderText, TextLine } from '@/shared/pdf/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { buildResultsPdf, resultsFileName } from './resultsPdf.ts';

// renderText runs in the browser (canvas); a 1x1 PNG stands in for it here. Its width
// grows with the text, so chips and long lines wrap as they would in the browser.
const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);
const texts: string[] = [];
const renderText: RenderText = (lines: TextLine[]) => {
  texts.push(...lines.map((l) => l.text));
  return Promise.resolve({
    png: PNG,
    width: Math.max(...lines.map((l) => [...l.text].length * l.size * 0.55)),
    height: lines.reduce((h, l) => h + l.size * 1.3, 0),
  });
};

const empty = { quiz: {}, story: {} };
const report = (p: Progress, at = 0, id = 1) => {
  const built = buildLessonReport(p, empty, id, at);
  if (!built) throw new Error(`no lesson ${id}`);
  return built;
};

describe('lesson results PDF', () => {
  it('prints an untouched lesson on one page', async () => {
    texts.length = 0;
    const lesson = report(emptyProgress());
    const { bytes, pages } = await buildResultsPdf(lesson, renderText);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(pages);
    expect(pages).toBe(1);
    expect(doc.getTitle()).toBe('Easy Chinese · Class results');
    expect(texts).toContain('Easy Chinese · Class results · page 1 of 1');
    expect(texts).toContain('Lesson 1 results');
    expect(texts.some((s) => s.startsWith('WORDS IN THIS LESSON'))).toBe(true);
    const [w] = lesson.words;
    if (!w) throw new Error('lesson 1 has no words');
    expect(texts).toContain(`${w.hanzi} (${w.pinyin}),`);
    // The last word ends the list without a comma.
    const last = lesson.words.at(-1)!;
    expect(texts).toContain(`${last.hanzi} (${last.pinyin})`);
    expect(texts).not.toContain('MISTAKES MADE');
    expect(texts).not.toContain('LESSONS COMPLETE');
  });

  it('adds pages for many attempts', async () => {
    const steps = placeClassJourney(emptyProgress(), empty).regions[0]?.steps;
    if (!steps) throw new Error('no class lessons');
    let p: Progress = emptyProgress();
    for (const [i, step] of steps.entries()) {
      for (let n = 0; n < 6; n++)
        p = recordPractice(
          p,
          'class',
          step.key,
          (i + n) % 6,
          { right: (i + n) % 10, total: 10 },
          i * 10 + n,
        );
    }
    texts.length = 0;
    const before = await buildResultsPdf(report(emptyProgress()), renderText);
    const after = await buildResultsPdf(report(p), renderText);
    expect(after.pages).toBeGreaterThan(before.pages);
    expect(texts).toContain('★★★★★');
  });

  it('counts mistakes per attempt and lists the missed words, the done ones ticked', async () => {
    const key = placeClassJourney(emptyProgress(), empty).regions[0]?.steps[0]
      ?.key;
    if (!key) throw new Error('no class rounds');
    let p = recordPractice(
      emptyProgress(),
      'class',
      key,
      2,
      { right: 7, total: 16 },
      1,
    );
    p = recordPractice(p, 'class', key, 4, { right: 13, total: 16 }, 2);
    const [waiting, done] = report(p).words.map(({ hanzi }) => hanzi);
    p = {
      ...p,
      mistakes: {
        [`class:1:${waiting}`]: { at: 1 },
        [`class:1:${done}`]: { at: 1, doneAt: 2 },
      },
    };
    texts.length = 0;
    await buildResultsPdf(report(p), renderText);
    // 16 − 7 and 16 − 13: each attempt its own count.
    expect(texts).toContain('9');
    expect(texts).toContain('3');
    expect(texts).toContain(t.results.toReview(1).toUpperCase());
    expect(texts).toContain(waiting);
    expect(texts).toContain(done);
    expect(texts.filter((s) => s === '✓')).toHaveLength(1);

    texts.length = 0;
    const reviewed = { [`class:1:${done}`]: { at: 1, doneAt: 2 } };
    await buildResultsPdf(report({ ...p, mistakes: reviewed }), renderText);
    expect(texts).toContain(t.results.reviewed.toUpperCase());
  });

  it('prints when each attempt was finished and how long it took', async () => {
    const key = placeClassJourney(emptyProgress(), empty).regions[0]?.steps[0]
      ?.key;
    if (!key) throw new Error('no class rounds');
    const at = new Date(2026, 11, 16, 14, 5).getTime();
    let p = recordPractice(
      emptyProgress(),
      'class',
      key,
      4,
      { right: 13, total: 16 },
      at - 86_400_000,
    );
    // Finished before the time was measured: only the date.
    texts.length = 0;
    await buildResultsPdf(report(p), renderText);
    expect(texts).toContain('15 Dec 2026, 14:05');
    expect(texts.some((s) => /^\d+:\d\d$/.test(s))).toBe(false);

    p = recordPractice(
      p,
      'class',
      key,
      5,
      { right: 16, total: 16, seconds: 307 },
      at,
    );
    texts.length = 0;
    await buildResultsPdf(report(p), renderText);
    expect(texts).toContain('16 Dec 2026, 14:05');
    expect(texts).toContain('05:07');

    p = recordMistakesTry(p, 'class:1', {
      stars: 4,
      right: 30,
      total: 47,
      at: at + 86_400_000,
      seconds: 91,
    });
    texts.length = 0;
    await buildResultsPdf(report(p), renderText, 'laoshi');
    expect(texts).toEqual(
      expect.arrayContaining([
        '15 Dec 2026',
        '16 Dec 2026',
        '17 Dec 2026',
        'Mistakes 1',
        '17',
      ]),
    );
    expect(texts).not.toContain(t.results.columns.time.toUpperCase());
    expect(texts.join(' ')).not.toMatch(/\d+:\d\d/);
  });

  it('prints the runs through the mistakes as a table of their own', async () => {
    let p = recordMistakesTry(emptyProgress(), 'class:1', {
      stars: 4,
      right: 30,
      total: 47,
      at: 1,
    });
    p = recordMistakesTry(p, 'class:1', {
      stars: 4,
      right: 25,
      total: 38,
      at: 2,
    });
    texts.length = 0;
    await buildResultsPdf(report(p), renderText);
    const title = texts.indexOf(t.results.runs.toUpperCase());
    expect(title).toBeGreaterThan(texts.indexOf('Chinese → English · I'));
    const table = texts.slice(title);
    expect(table).toContain('Mistakes 1');
    expect(table).toContain('Mistakes 2');
    expect(texts).toContain('17');
    expect(texts).toContain('13');

    texts.length = 0;
    await buildResultsPdf(report(emptyProgress()), renderText);
    expect(texts).not.toContain(t.results.runs.toUpperCase());
  });

  it('prints an open boss with the words missed and its own mistakes', async () => {
    const { regions } = placeClassJourney(emptyProgress(), empty);
    const passed = [regions[0]!, regions[1]!]
      .flatMap(({ steps }) => steps)
      .map(({ key }) => [key, 3]);
    const p: Progress = {
      ...emptyProgress(),
      classPractice: Object.fromEntries(passed),
      mistakes: {
        'class:1:你好': { at: 1, doneAt: 2 },
        'class:boss-2:你好': { at: 3 },
      },
    };
    const boss = buildLessonReport(
      p,
      empty,
      'boss-2',
      Date.UTC(2026, 11, 14, 12),
    )!;
    expect(boss).toMatchObject({ pending: 1, done: 0, total: 5 });
    texts.length = 0;
    await buildResultsPdf(boss, renderText);
    expect(texts).toContain('Boss 2 results');
    expect(texts).toContain('Boss 2');
    expect(texts).toContain('WORDS YOU MISSED (1)');
    expect(texts).toContain('STILL TO REVIEW (1)');
    expect(resultsFileName(boss)).toBe(
      'easy-chinese-boss-2-results-2026-12-14',
    );
    expect(buildLessonReport(emptyProgress(), empty, 'boss-2')).toBeUndefined();
  });

  it('names the file by the lesson and the date', () => {
    const at = Date.UTC(2026, 11, 14, 12);
    expect(resultsFileName(report(emptyProgress(), at, 2))).toBe(
      'easy-chinese-lesson-2-results-2026-12-14',
    );
  });
});
