// Builds the printed results of one lesson, boss or grammar unit as an A4 PDF: a summary header, then the lesson
// block with a table of its exercises (status and, for every attempt, score, grade, when
// it was finished, time spent, mistakes), a table of the runs through its mistakes and the words missed as chips: those still to
// review, then those done, with a tick.
// The pages, palette and drawing are shared/pdf's sheet.
import { PDFDocument, rgb } from 'pdf-lib';
import type {
  LessonStatus,
  ReportMistake,
  StepStatus,
} from '@/features/journey/index.ts';
import type { PracticeTry } from '@/entities/practice/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  localDate,
} from '@/shared/lib/index.ts';
import {
  createPdfSheet,
  SHEET,
  type PdfAudience,
  type PlacedImage,
  type RenderText,
  type Tone,
} from '@/shared/pdf/index.ts';
import {
  isUnitId,
  type PrintedReport,
  type PrintedStep,
} from '@/widgets/class-results/model/printedReport.ts';

const r = t.results;

const { left: ML, right: RIGHT, width: CW } = SHEET;

const stepTone: Record<StepStatus, [Tone, Tone]> = {
  complete: ['green', 'greenSoft'],
  needsWork: ['amber', 'amberSoft'],
  inProgress: ['amber', 'amberSoft'],
  notStarted: ['grey', 'greySoft'],
};
const lessonTone: Record<LessonStatus, [Tone, Tone]> = {
  complete: ['green', 'greenSoft'],
  inProgress: ['amber', 'amberSoft'],
  notStarted: ['grey', 'greySoft'],
};

// Table columns, widths in pt; they add up to the content width.
const tableColumns = (datesOnly: boolean) =>
  [
    ['exercise', datesOnly ? 136 + 38 : 136],
    ['status', 82],
    ['score', 64],
    ['grade', 56],
    ['date', 88],
    ...(datesOnly ? [] : [['time', 38] as const]),
    ['mistakes', CW - 136 - 82 - 64 - 56 - 88 - 38],
  ] as const;
const ROW = 21;
const HEAD_ROW = 18;
const CHIP_H = 19;
const WORD_LINE = 16;
const CHIP_GAP = 5;

const stepStatus = (step: PrintedStep) =>
  step.label ??
  (step.status !== 'inProgress'
    ? r.status[step.status]
    : r.status.inProgress(step.partial?.done ?? 0, step.partial?.total ?? 0));

const wordsTitle = ({ id, words }: PrintedReport) =>
  typeof id === 'number'
    ? r.words(words.length)
    : isUnitId(id)
      ? r.unitWords(words.length)
      : r.bossWords(words.length);

const stepLabel = (step: PrintedStep) =>
  step.part ? `${step.title} · ${step.part}` : step.title;

export async function buildResultsPdf(
  report: PrintedReport,
  renderText: RenderText,
  audience: PdfAudience = 'standard',
): Promise<{ bytes: Uint8Array; pages: number }> {
  const datesOnly = audience === 'laoshi';
  const columns = tableColumns(datesOnly);
  const title = isUnitId(report.id) ? r.unitPdfTitle : r.pdfTitle;
  const finished = datesOnly ? formatDate : formatDateTime;
  const sheet = await createPdfSheet({ PDFDocument, rgb }, renderText, {
    title,
    brand: r.brand,
  });
  const { cursor, text, lines, ensure, place, placeMiddle, box, hline } = sheet;

  // A pill with its label centred, ending at `right`.
  const pill = async (
    label: string,
    [fg, bg]: [Tone, Tone],
    right: number,
    y: number,
  ) => {
    const im = await text(label, 7.2, fg, 700);
    const width = im.width + 12;
    const x = right - width;
    box(x, y, width, 15, bg, undefined, 7.5);
    place(im, x + 6, y + (15 - im.height) / 2 + 0.4);
    return width;
  };

  // ---- Summary header ----
  await sheet.header(
    r.heading(report.name),
    r.generated(formatDate(report.at)),
  );

  // Overall progress bar.
  const { total } = report;
  const share = total ? report.done / total : 0;
  box(ML, cursor.top, CW, 6, 'greySoft', undefined, 3);
  if (share > 0)
    box(ML, cursor.top, Math.max(6, CW * share), 6, 'accent', undefined, 3);
  cursor.top += 16;

  await sheet.tiles([
    { value: `${report.done} / ${total}`, label: r.tiles.exercises },
    {
      value:
        report.average === undefined
          ? r.noGrade
          : `${report.average.toFixed(1)} ★`,
      label: r.tiles.average,
    },
    {
      value: String(report.pending),
      label: r.tiles.review,
      alert: report.pending > 0,
    },
  ]);

  // ---- The lesson ----
  const tableHead = async () => {
    let x = ML;
    for (const [key, width] of columns) {
      const im = await text(
        r.columns[key].toUpperCase(),
        6.4,
        'faint',
        700,
        0.7,
      );
      placeMiddle(im, x + 6, cursor.top, HEAD_ROW, width - 8);
      x += width;
    }
    cursor.top += HEAD_ROW;
    hline(cursor.top, 'muted');
  };

  // One row per finished attempt, oldest first: the exercise and its status only on the
  // first row, the attempts below it with the exercise cell left empty.
  // Rounds played before attempts were kept show their best score on a single row.
  const stepRows = async (step: PrintedStep, index: number) => {
    const [fg] = stepTone[step.status];
    const none = () => text(r.noGrade, 8, 'faint');
    // Red in the latest attempt.
    const mistakesCell = (value: number, alert: boolean) =>
      value ? text(String(value), 8, alert ? 'accent' : 'muted', 700) : none();
    const score = (value: number | undefined) =>
      value === undefined
        ? none()
        : text(stars(value, 5), 9.5, value >= 4 ? 'accent' : 'amber');
    const grade = (value: number | undefined) =>
      value === undefined
        ? none()
        : text(r.grades[value] ?? r.noGrade, 8, 'ink');
    const attempts: (PracticeTry | { stars?: number })[] = step.tries.length
      ? step.tries
      : [{ ...(step.best !== undefined ? { stars: step.best } : {}) }];

    for (const [n, attempt] of attempts.entries()) {
      const first = n === 0;
      if (ensure(ROW)) await tableHead();
      // Stripes go by exercise, so the attempts of one exercise read as a group.
      if (index % 2 === 1) box(ML, cursor.top, CW, ROW, 'stripe', undefined, 0);
      const cells: (PlacedImage | undefined)[] = await Promise.all([
        first ? text(stepLabel(step), 8.6, 'ink', 600) : undefined,
        first ? text(stepStatus(step), 7.8, fg, 700) : undefined,
        score(attempt.stars),
        grade(attempt.stars),
        'at' in attempt ? text(finished(attempt.at), 7.8, 'muted') : none(),
        // Attempts finished before the time was measured have none.
        ...(datesOnly
          ? []
          : [
              'at' in attempt && attempt.seconds !== undefined
                ? text(formatDuration(attempt.seconds), 7.8, 'muted')
                : none(),
            ]),
        mistakesCell(
          // The questions it did not get right; unknown for rounds without attempts.
          'at' in attempt ? attempt.total - attempt.right : 0,
          n === attempts.length - 1,
        ),
      ]);
      let x = ML;
      for (const [i, [, width]] of columns.entries()) {
        const im = cells[i];
        if (im) placeMiddle(im, x + 6, cursor.top, ROW, width - 10);
        x += width;
      }
      cursor.top += ROW;
    }
    hline(cursor.top);
  };

  // Chips that wrap onto new lines (and new pages).
  const chipFlow = async (list: ReportMistake[]) => {
    let x = ML;
    ensure(CHIP_H);
    for (const m of list) {
      const item = await text(m.item, 10.5, m.pending ? 'ink' : 'faint', 500);
      const detail = m.pending ? undefined : await text('✓', 7.6, 'faint', 600);
      const width = Math.min(
        CW,
        item.width + (detail ? detail.width + 4 : 0) + 14,
      );
      if (x > ML && x + width > ML + CW) {
        x = ML;
        cursor.top += CHIP_H + CHIP_GAP;
        ensure(CHIP_H);
      }
      box(
        x,
        cursor.top,
        width,
        CHIP_H,
        m.pending ? 'accentSoft' : undefined,
        m.pending ? 'accent' : 'line',
        9.5,
      );
      const itemW = placeMiddle(item, x + 7, cursor.top, CHIP_H, CW - 30).width;
      if (detail)
        placeMiddle(
          detail,
          x + 7 + itemW + 4,
          cursor.top,
          CHIP_H,
          Math.max(10, width - itemW - 18),
        );
      x += width + CHIP_GAP;
    }
    cursor.top += CHIP_H + 10;
  };

  const lessonBlock = async (lesson: PrintedReport) => {
    // Keep the heading with the table head and its first row.
    ensure(34 + HEAD_ROW + ROW);
    box(ML, cursor.top, 3, 28, 'accent', undefined, 0);
    const heading = await lines([
      {
        text: `${lesson.name}  ${lesson.hanzi}`.trim(),
        size: 13.5,
        weight: 700,
        tone: 'ink',
      },
      { text: lesson.title, size: 8.6, tone: 'muted' },
    ]);
    place(heading, ML + 11, cursor.top - 1, CW - 200);
    const steps = await lines(
      [
        {
          text: r.stepsLine(lesson.done, lesson.total),
          size: 7.8,
          tone: 'muted',
        },
      ],
      'right',
    );
    place(steps, RIGHT - steps.width, cursor.top + 18);
    await pill(
      r.lessonStatus[lesson.status],
      lessonTone[lesson.status],
      RIGHT,
      cursor.top,
    );
    cursor.top += 36;

    // The lesson's words, "你好 (nǐ hǎo)," wrapped over as many lines as they need.
    if (lesson.words.length) {
      ensure(14 + WORD_LINE);
      place(
        await text(wordsTitle(lesson).toUpperCase(), 7, 'muted', 700, 1),
        ML,
        cursor.top,
      );
      cursor.top += 14;
      let x = ML;
      for (const [i, { hanzi, pinyin }] of lesson.words.entries()) {
        const im = await lines([
          {
            text: r.word(hanzi, pinyin, i === lesson.words.length - 1),
            size: 9.5,
            tone: 'ink',
          },
        ]);
        const width = Math.min(im.width, CW);
        if (x > ML && x + width > ML + CW) {
          x = ML;
          cursor.top += WORD_LINE;
          ensure(WORD_LINE);
        }
        placeMiddle(im, x, cursor.top, WORD_LINE, CW);
        x += width + 7;
      }
      cursor.top += WORD_LINE + 12;
    }

    ensure(HEAD_ROW + ROW);
    await tableHead();
    for (const [i, step] of lesson.steps.entries()) await stepRows(step, i);
    cursor.top += 12;

    if (lesson.runs.length) {
      ensure(18 + HEAD_ROW + ROW);
      cursor.top += 4;
      place(
        await text(r.runs.toUpperCase(), 7, 'muted', 700, 1),
        ML,
        cursor.top,
      );
      cursor.top += 14;
      await tableHead();
      for (const [i, run] of lesson.runs.entries()) await stepRows(run, i);
      cursor.top += 12;
    }

    if (lesson.mistakes.length) {
      const title = lesson.pending ? r.toReview(lesson.pending) : r.reviewed;
      ensure(15 + CHIP_H);
      place(
        await text(title.toUpperCase(), 7, 'muted', 700, 1),
        ML,
        cursor.top,
      );
      cursor.top += 15;
      await chipFlow(lesson.mistakes);
    } else if (lesson.status !== 'notStarted') {
      ensure(16);
      place(await text(r.noMistakes, 8, 'green', 600), ML, cursor.top);
      cursor.top += 16;
    }

    cursor.top += 22;
  };

  await lessonBlock(report);

  return sheet.finish((page, pages) => r.footer(title, page, pages));
}

export const resultsFileName = ({ id, at }: PrintedReport) =>
  r.fileName(
    typeof id === 'number'
      ? `lesson-${id}`
      : isUnitId(id)
        ? `grammar-${id}`
        : id,
    localDate(at),
  );
