// Builds the printed results of one lesson as an A4 PDF: a summary header, then the lesson
// block with a table of its exercises (status and, for every attempt, score, grade, when
// it was finished, time spent, mistakes), the words missed in each exercise as chips and a
// "still to review" box.
// All text is rendered by the browser (`renderText`, system fonts: hanzi, pinyin, stars)
// and embedded as images; lines, bars and boxes are drawn with pdf-lib.
import { PDFDocument, rgb } from 'pdf-lib';
import type { PDFPage } from 'pdf-lib';
import type {
  LessonReport,
  LessonStatus,
  ReportMistake,
  ReportStep,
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
  A4,
  pdfTextImages,
  type PlacedImage,
  type RenderText,
} from '@/shared/pdf/index.ts';

const r = t.results;

// Geometry in pt (A4), distances measured from the top of the page.
const PW = A4.width;
const PH = A4.height;
const ML = 40;
const MR = 40;
const MT = 40;
const MB = 46; // room for the footer
const CW = PW - ML - MR;

// The worksheet palette: warm ink on paper, the app's red as the accent.
const HEX = {
  ink: '#1f1a17',
  muted: '#6f6457',
  faint: '#9a8f82',
  accent: '#c2412d',
  accentSoft: '#fbe7e1',
  line: '#e6dcd3',
  stripe: '#faf6f2',
  tile: '#fdf8f5',
  green: '#2f7d4f',
  greenSoft: '#e3f1e8',
  amber: '#a8650f',
  amberSoft: '#fbefd9',
  grey: '#8a8076',
  greySoft: '#efebe7',
} as const;
type Tone = keyof typeof HEX;
const color = (tone: Tone) => {
  const n = Number.parseInt(HEX[tone].slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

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
const COLS = [
  ['exercise', 136],
  ['status', 82],
  ['score', 64],
  ['grade', 56],
  ['date', 88],
  ['time', 38],
  ['mistakes', CW - 136 - 82 - 64 - 56 - 88 - 38],
] as const;
const ROW = 21;
const HEAD_ROW = 18;
const CHIP_H = 19;
const WORD_LINE = 16;
const CHIP_GAP = 5;

const stepStatus = (step: ReportStep) =>
  step.status !== 'inProgress'
    ? r.status[step.status]
    : r.status.inProgress(step.partial?.done ?? 0, step.partial?.total ?? 0);

const mistakeCount = (list: ReportMistake[]) =>
  list.reduce((sum, m) => sum + m.times, 0);

const stepLabel = (step: ReportStep) =>
  step.part ? `${step.title} · ${step.part}` : step.title;

// The scale that fits an image into maxWidth (never enlarged).
const fit = (im: PlacedImage, maxWidth = Infinity) =>
  Math.min(1, maxWidth / im.width);

export async function buildResultsPdf(
  report: LessonReport,
  renderText: RenderText,
): Promise<{ bytes: Uint8Array; pages: number }> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(r.pdfTitle, { showInWindowTitleBar: true });
  pdf.setLanguage('en');
  pdf.setCreator(r.brand);

  // Same text -> same embedded image (status labels and stars repeat a lot).
  const image = pdfTextImages(pdf, renderText);
  const text = (
    value: string,
    size: number,
    tone: Tone = 'ink',
    weight?: number,
    spacing?: number,
  ) =>
    image([
      {
        text: value,
        size,
        color: HEX[tone],
        ...(weight ? { weight } : {}),
        ...(spacing ? { spacing } : {}),
      },
    ]);

  let page: PDFPage = pdf.addPage([PW, PH]);
  let top = MT;
  const newPage = () => {
    page = pdf.addPage([PW, PH]);
    top = MT;
  };
  // Starts a new page unless `height` more fits on this one.
  const ensure = (height: number) => {
    if (top > MT && top + height > PH - MB) {
      newPage();
      return true;
    }
    return false;
  };

  // An image at (x, top), scaled down to maxWidth when needed; returns its drawn size.
  const place = (im: PlacedImage, x: number, y: number, maxWidth?: number) => {
    const k = fit(im, maxWidth);
    const width = im.width * k;
    const height = im.height * k;
    page.drawImage(im.img, { x, y: PH - y - height, width, height });
    return { width, height };
  };
  // The same, centred vertically in a row of height h.
  const placeMiddle = (
    im: PlacedImage,
    x: number,
    y: number,
    h: number,
    max?: number,
  ) => place(im, x, y + (h - im.height * fit(im, max)) / 2, max);

  const box = (
    x: number,
    y: number,
    width: number,
    height: number,
    fill?: Tone,
    border?: Tone,
    radius = 4,
  ) => {
    const rr = Math.min(radius, width / 2, height / 2);
    const path =
      `M ${rr} 0 H ${width - rr} Q ${width} 0 ${width} ${rr} V ${height - rr} ` +
      `Q ${width} ${height} ${width - rr} ${height} H ${rr} Q 0 ${height} 0 ${height - rr} ` +
      `V ${rr} Q 0 0 ${rr} 0 Z`;
    page.drawSvgPath(path, {
      x,
      y: PH - y,
      ...(fill ? { color: color(fill) } : {}),
      ...(border ? { borderColor: color(border), borderWidth: 0.7 } : {}),
    });
  };
  const hline = (y: number, tone: Tone = 'line', x = ML, width = CW) =>
    page.drawLine({
      start: { x, y: PH - y },
      end: { x: x + width, y: PH - y },
      thickness: 0.6,
      color: color(tone),
    });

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
  place(await text(r.brand.toUpperCase(), 8, 'accent', 700, 1.4), ML, top);
  const date = await image(
    [{ text: r.generated(formatDate(report.at)), size: 8.5, color: HEX.muted }],
    'right',
  );
  place(date, PW - MR - date.width, top + 2);
  top += 14;
  place(await text(r.lessonHeading(report.id), 24, 'ink', 700), ML, top);
  top += 38;

  // Overall progress bar.
  const total = report.steps.length;
  const share = total ? report.done / total : 0;
  box(ML, top, CW, 6, 'greySoft', undefined, 3);
  if (share > 0)
    box(ML, top, Math.max(6, CW * share), 6, 'accent', undefined, 3);
  top += 16;

  // Tiles: exercises, average, mistakes to review.
  const tiles: [string, string][] = [
    [`${report.done} / ${total}`, r.tiles.exercises],
    [
      report.average === undefined
        ? r.noGrade
        : `${report.average.toFixed(1)} ★`,
      r.tiles.average,
    ],
    [String(report.pending), r.tiles.review],
  ];
  const tileGap = 10;
  const tileW = (CW - tileGap * (tiles.length - 1)) / tiles.length;
  const tileH = 52;
  for (const [i, [value, label]] of tiles.entries()) {
    const x = ML + i * (tileW + tileGap);
    const alert = i === tiles.length - 1 && report.pending > 0;
    box(
      x,
      top,
      tileW,
      tileH,
      alert ? 'accentSoft' : 'tile',
      alert ? 'accent' : 'line',
      6,
    );
    place(
      await text(value, 17, alert ? 'accent' : 'ink', 700),
      x + 10,
      top + 9,
      tileW - 20,
    );
    place(
      await text(label.toUpperCase(), 6.4, 'muted', 700, 0.8),
      x + 10,
      top + 34,
      tileW - 20,
    );
  }
  top += tileH + 26;

  // ---- The lesson ----
  const tableHead = async () => {
    let x = ML;
    for (const [key, width] of COLS) {
      const im = await text(
        r.columns[key].toUpperCase(),
        6.4,
        'faint',
        700,
        0.7,
      );
      placeMiddle(im, x + 6, top, HEAD_ROW, width - 8);
      x += width;
    }
    top += HEAD_ROW;
    hline(top, 'muted');
  };

  // One row per finished attempt, oldest first: the exercise, its status and its mistakes
  // only on the first row, the attempts below it with the exercise cell left empty.
  // Rounds played before attempts were kept show their best score on a single row.
  const stepRows = async (step: ReportStep, index: number) => {
    const [fg] = stepTone[step.status];
    const count = mistakeCount(step.mistakes);
    const pending = step.mistakes.some((m) => m.pending);
    const none = () => text(r.noGrade, 8, 'faint');
    // Red while the latest attempt still has mistakes waiting for review.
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
      if (index % 2 === 1) box(ML, top, CW, ROW, 'stripe', undefined, 0);
      const cells: (PlacedImage | undefined)[] = await Promise.all([
        first ? text(stepLabel(step), 8.6, 'ink', 600) : undefined,
        first ? text(stepStatus(step), 7.8, fg, 700) : undefined,
        score(attempt.stars),
        grade(attempt.stars),
        'at' in attempt
          ? text(formatDateTime(attempt.at), 7.8, 'muted')
          : none(),
        // Attempts finished before the time was measured have none.
        'at' in attempt && attempt.seconds !== undefined
          ? text(formatDuration(attempt.seconds), 7.8, 'muted')
          : none(),
        mistakesCell(
          // A kept attempt: the questions it did not get right. Older rounds without
          // attempts: every mistake saved for the exercise.
          'at' in attempt ? attempt.total - attempt.right : count,
          'at' in attempt ? n === attempts.length - 1 && pending : pending,
        ),
      ]);
      let x = ML;
      for (const [i, [, width]] of COLS.entries()) {
        const im = cells[i];
        if (im) placeMiddle(im, x + 6, top, ROW, width - 10);
        x += width;
      }
      top += ROW;
    }
    hline(top);
  };

  // Chips that wrap onto new lines (and new pages).
  const chipFlow = async (list: ReportMistake[]) => {
    let x = ML;
    ensure(CHIP_H);
    for (const m of list) {
      const item = await text(m.item, 10.5, m.pending ? 'ink' : 'faint', 500);
      // Only how often it was missed (from twice on), and a tick once reviewed.
      const label = [
        ...(m.times > 1 ? [`×${m.times}`] : []),
        ...(m.pending ? [] : ['✓']),
      ].join(' ');
      const detail = label
        ? await text(label, 7.6, m.pending ? 'accent' : 'faint', 600)
        : undefined;
      const width = Math.min(
        CW,
        item.width + (detail ? detail.width + 4 : 0) + 14,
      );
      if (x > ML && x + width > ML + CW) {
        x = ML;
        top += CHIP_H + CHIP_GAP;
        ensure(CHIP_H);
      }
      box(
        x,
        top,
        width,
        CHIP_H,
        m.pending ? 'accentSoft' : undefined,
        m.pending ? 'accent' : 'line',
        9.5,
      );
      const itemW = placeMiddle(item, x + 7, top, CHIP_H, CW - 30).width;
      if (detail)
        placeMiddle(
          detail,
          x + 7 + itemW + 4,
          top,
          CHIP_H,
          Math.max(10, width - itemW - 18),
        );
      x += width + CHIP_GAP;
    }
    top += CHIP_H + 10;
  };

  const lessonBlock = async (lesson: LessonReport) => {
    // Keep the heading with the table head and its first row.
    ensure(34 + HEAD_ROW + ROW);
    page.drawRectangle({
      x: ML,
      y: PH - top - 28,
      width: 3,
      height: 28,
      color: color('accent'),
    });
    const heading = await image([
      {
        text: `${t.lessonN(lesson.id)}  ${lesson.hanzi}`,
        size: 13.5,
        weight: 700,
        color: HEX.ink,
      },
      { text: lesson.title, size: 8.6, color: HEX.muted },
    ]);
    place(heading, ML + 11, top - 1, CW - 200);
    const steps = await image(
      [
        {
          text: r.stepsLine(lesson.done, lesson.steps.length),
          size: 7.8,
          color: HEX.muted,
        },
      ],
      'right',
    );
    place(steps, PW - MR - steps.width, top + 18);
    await pill(
      r.lessonStatus[lesson.status],
      lessonTone[lesson.status],
      PW - MR,
      top,
    );
    top += 36;

    // The lesson's words, "你好 (nǐ hǎo)," wrapped over as many lines as they need.
    if (lesson.words.length) {
      ensure(14 + WORD_LINE);
      place(
        await text(
          r.words(lesson.words.length).toUpperCase(),
          7,
          'muted',
          700,
          1,
        ),
        ML,
        top,
      );
      top += 14;
      let x = ML;
      for (const [i, { hanzi, pinyin }] of lesson.words.entries()) {
        const im = await image([
          {
            text: r.word(hanzi, pinyin, i === lesson.words.length - 1),
            size: 9.5,
            color: HEX.ink,
          },
        ]);
        const width = Math.min(im.width, CW);
        if (x > ML && x + width > ML + CW) {
          x = ML;
          top += WORD_LINE;
          ensure(WORD_LINE);
        }
        placeMiddle(im, x, top, WORD_LINE, CW);
        x += width + 7;
      }
      top += WORD_LINE + 12;
    }

    ensure(HEAD_ROW + ROW);
    await tableHead();
    for (const [i, step] of lesson.steps.entries()) await stepRows(step, i);
    top += 12;

    const groups = [
      ...lesson.steps
        .filter((s) => s.mistakes.length)
        .map((s) => [stepLabel(s), s.mistakes] as const),
      ...(lesson.earlier.length ? [[r.earlier, lesson.earlier] as const] : []),
    ];
    if (groups.length) {
      ensure(16 + CHIP_H);
      place(
        await text(r.mistakesTitle.toUpperCase(), 7, 'muted', 700, 1),
        ML,
        top,
      );
      top += 15;
      for (const [title, list] of groups) {
        ensure(13 + CHIP_H);
        place(await text(title, 8, 'ink', 700), ML, top);
        top += 13;
        await chipFlow(list);
      }
    } else if (lesson.status !== 'notStarted') {
      ensure(16);
      place(await text(r.noMistakes, 8, 'green', 600), ML, top);
      top += 16;
    }

    if (lesson.toReview.length) {
      // Measure the items first: the box wraps them.
      const items = await Promise.all(
        lesson.toReview.map((item) => text(item, 11.5, 'ink', 500)),
      );
      const inner = CW - 24;
      const lines: PlacedImage[][] = [[]];
      let lineW = 0;
      for (const im of items) {
        const w = Math.min(im.width, inner) + 12;
        if (lineW > 0 && lineW + w > inner) {
          lines.push([]);
          lineW = 0;
        }
        lines.at(-1)?.push(im);
        lineW += w;
      }
      const lineH = 18;
      const title = await text(
        r.toReview(lesson.toReview.length),
        8,
        'accent',
        700,
      );
      // Split long boxes across pages, one part per page.
      let at = 0;
      while (at < lines.length) {
        ensure(22 + lineH);
        const room = Math.max(1, Math.floor((PH - MB - top - 22 - 8) / lineH));
        const part = lines.slice(at, at + room);
        const height = 22 + part.length * lineH + 6;
        box(ML, top, CW, height, 'accentSoft', 'accent', 6);
        place(title, ML + 12, top + 8);
        let y = top + 22;
        for (const line of part) {
          let x = ML + 12;
          for (const im of line) {
            x += placeMiddle(im, x, y, lineH, inner).width + 12;
          }
          y += lineH;
        }
        top += height;
        at += part.length;
        if (at < lines.length) newPage();
      }
      top += 8;
    }
    top += 22;
  };

  await lessonBlock(report);

  // Footer on every page: a rule and "page n of N".
  const pages = pdf.getPages();
  for (const [i, p] of pages.entries()) {
    const im = await image(
      [{ text: r.footer(i + 1, pages.length), size: 7, color: HEX.faint }],
      'right',
    );
    p.drawLine({
      start: { x: ML, y: 30 },
      end: { x: PW - MR, y: 30 },
      thickness: 0.5,
      color: color('line'),
    });
    p.drawImage(im.img, {
      x: PW - MR - im.width,
      y: 16,
      width: im.width,
      height: im.height,
    });
  }

  return { bytes: await pdf.save(), pages: pages.length };
}

export const resultsFileName = (report: LessonReport) =>
  r.lessonFileName(report.id, localDate(report.at));
