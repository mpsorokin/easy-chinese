import { PDFDocument } from 'pdf-lib';
import { expect, it } from 'vitest';
import {
  activitiesOf,
  emptyProgress,
  logActivity,
  recordAttempt,
  recordJourney,
  recordLesson,
  recordMistakesTry,
  recordPractice,
  recordReview,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  activityFileName,
  buildActivityPdf,
} from '@/pages/stats/lib/activityPdf.ts';
import { stars, t } from '@/shared/i18n/en.ts';
import type { PdfAudience, RenderText } from '@/shared/pdf/index.ts';

// renderText runs in the browser (canvas); a 1x1 PNG stands in for it here.
const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);

async function printed(progress: Progress, audience: PdfAudience = 'standard') {
  const texts: string[] = [];
  const renderText: RenderText = (lines) => {
    texts.push(...lines.map(({ text }) => text));
    return Promise.resolve({ png: PNG, width: 40, height: 10 });
  };
  const report = {
    progress,
    activities: activitiesOf(progress),
    period: 'December 2026',
    from: '2026-12-01',
    to: '2026-12-31',
  };
  const { bytes, pages } = await buildActivityPdf(report, renderText, audience);
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(pages);
  expect(activityFileName(report)).toBe(
    'easy-chinese-activity-2026-12-01-to-2026-12-31',
  );
  return { texts, pages };
}

const at = (day: number, hour = 12) => new Date(2026, 11, day, hour).getTime();
const result = { right: 8, total: 10, seconds: 90 };

it('prints the totals and every activity, day by day', async () => {
  let p = recordPractice(
    emptyProgress(),
    'class',
    '3:zh-en:1',
    4,
    result,
    at(2),
  );
  p = recordPractice(p, 'story', 'my-day:zh-en:1', 3, result, at(3));
  p = recordLesson(p, 'radical:yan', 'listen', 2, at(4), 4, result);
  p = recordLesson(p, '1:c3p2', 'words', 2, at(5), 4, result);
  p = recordJourney(p, '1:c3:checkpoint', 3, at(6), 5, result);
  p = recordReview(p, '1:review', { stars: 4, ...result, at: at(7) });
  p = recordMistakesTry(p, 'class:boss-2', {
    stars: 1,
    right: 0,
    total: 10,
    at: at(8),
  });
  p = recordAttempt(
    p,
    { char: '人', mode: 'copybook', grade: 3, mistakes: 0, at: at(9) },
    'a',
  );
  p = logActivity(p, at(1), { answers: 7 });
  const { texts, pages } = await printed(p);
  expect(pages).toBe(1);
  for (const text of [
    'December 2026',
    t.stats.pdf.heading,
    '80%', // the queue of mistakes repeats words, so it is left out
    t.stats.timeValue(6 * 90),
    t.lessonN(3),
    'My Day',
    'Radical · 讠',
    'HSK 1 · Lesson 3 · Part 2',
    t.journey.kinds.checkpoint,
    t.journey.kinds.review,
    t.stats.mistakes,
    t.boss.name(2),
    t.stats.copybook,
    '人',
    t.stats.dayOnly,
    '7 answers',
    stars(4, 5),
    '8/10',
    '01:30',
    '2 Dec 2026, 12:00', // when the class round was finished
    '1 Dec 2026', // practice without details: the day alone
  ])
    expect(texts, text).toContain(text);
  const days = texts.filter((text) => /^\w{3}, \d+ Dec 2026$/.test(text));
  expect(days).toHaveLength(9);
  expect(days[0]).toBe('Tue, 1 Dec 2026');
});

it('keeps dates and scores for laoshi without timestamps, daily or period durations', async () => {
  let p = recordPractice(
    emptyProgress(),
    'class',
    '3:zh-en:1',
    4,
    result,
    at(2, 0),
  );
  p = recordPractice(p, 'story', 'my-day:zh-en:1', 3, result, at(3));
  const { texts } = await printed(p, 'laoshi');
  expect(texts).toEqual(
    expect.arrayContaining([
      '2 Dec 2026',
      '3 Dec 2026',
      'My Day',
      '8/10',
      '80%',
    ]),
  );
  expect(texts.join(' ')).not.toMatch(/\d+:\d\d/);
  for (const hidden of [
    t.stats.time,
    t.stats.pdf.columns.time.toUpperCase(),
    t.stats.timeValue(90),
    t.stats.timeValue(180),
  ]) {
    expect(texts).not.toContain(hidden);
  }
});

it('prints the skills, for laoshi too', async () => {
  let p = emptyProgress();
  const good = { right: 19, total: 20 };
  p = recordPractice(p, 'class', '3:zh-en:1', 5, good, at(2));
  p = recordPractice(
    p,
    'class',
    '3:listen-en:1',
    3,
    { ...good, right: 12 },
    at(3),
  );
  for (const audience of ['standard', 'laoshi'] as const) {
    const { texts } = await printed(p, audience);
    for (const text of [
      t.stats.skills,
      t.stats.skillNames.reading,
      '95%',
      `${t.stats.skillNames.listening} · ${t.stats.weakest}`,
      '60%',
      t.stats.right(12, 20),
    ])
      expect(texts, text).toContain(text);
  }
});

it('goes on to further pages, and prints an empty period', async () => {
  let p = emptyProgress();
  for (let i = 0; i < 80; i++)
    p = recordPractice(
      p,
      'class',
      '3:zh-en:1',
      4,
      result,
      at(1 + (i % 9), 9) + i,
    );
  expect((await printed(p)).pages).toBeGreaterThan(2);
  const empty = await printed(emptyProgress());
  expect(empty.pages).toBe(1);
  expect(empty.texts).toContain(t.stats.empty);
  expect(empty.texts).not.toContain(t.stats.skills);
});
