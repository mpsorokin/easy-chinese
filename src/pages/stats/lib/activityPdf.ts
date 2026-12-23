// The printed activity of a period as an A4 PDF: the totals, then every activity in a table,
// day by day from the first. The pages, palette and drawing are shared/pdf's sheet.
import { PDFDocument, rgb } from 'pdf-lib';
import {
  activityNamer,
  activitySummary,
  byDay,
} from '@/pages/stats/model/activityLog.ts';
import { dayTime } from '@/pages/stats/model/period.ts';
import type { ActivityReport } from '@/pages/stats/model/useActivityPrint.ts';
import type { Activity } from '@/entities/practice/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatWeekday,
} from '@/shared/lib/index.ts';
import { createPdfSheet, SHEET, type RenderText } from '@/shared/pdf/index.ts';

const s = t.stats;
const { left, right, width: CW } = SHEET;

// Table columns, widths in pt; they add up to the content width.
const PLACE = CW - 86 - 134 - 62 - 44 - 50;
const COLS = [
  ['at', 86],
  ['activity', 134],
  ['place', PLACE],
  ['score', 62],
  ['right', 44],
  ['time', 50],
] as const;
const HEAD_ROW = 18;
const DAY_ROW = 24;
const ROW = 20;
const LINE = 12; // each further line of characters
const CHARS_PER_LINE = 12;

// The characters of a copybook day, a few to a line.
const charLines = (chars: readonly string[]) =>
  Array.from({ length: Math.ceil(chars.length / CHARS_PER_LINE) }, (_, i) =>
    chars.slice(i * CHARS_PER_LINE, (i + 1) * CHARS_PER_LINE).join(' '),
  );

export async function buildActivityPdf(
  { progress, activities, period }: ActivityReport,
  renderText: RenderText,
  now = Date.now(),
): Promise<{ bytes: Uint8Array; pages: number }> {
  const sheet = await createPdfSheet({ PDFDocument, rgb }, renderText, {
    title: s.pdf.title,
    brand: t.results.brand,
  });
  const { cursor, text, lines, ensure, place, placeMiddle, box, hline } = sheet;
  const nameOf = activityNamer(progress);

  await sheet.header(s.pdf.heading, t.results.generated(formatDate(now)));
  place(await text(period, 12, 'muted', 600), left, cursor.top);
  cursor.top += 28;

  const summary = activitySummary(activities);
  await sheet.tiles([
    { value: String(summary.days), label: s.activeDays },
    { value: String(summary.activities), label: s.activities },
    {
      value: summary.seconds ? s.timeValue(summary.seconds) : s.none,
      label: s.time,
    },
    {
      value:
        summary.accuracy === undefined
          ? s.none
          : s.accuracyValue(Math.round(100 * summary.accuracy)),
      label: s.accuracy,
    },
  ]);

  const tableHead = async () => {
    let x: number = left;
    for (const [key, width] of COLS) {
      const label = s.pdf.columns[key].toUpperCase();
      placeMiddle(
        await text(label, 6.4, 'faint', 700, 0.7),
        x + 6,
        cursor.top,
        HEAD_ROW,
        width - 8,
      );
      x += width;
    }
    cursor.top += HEAD_ROW;
    hline(cursor.top, 'muted');
  };

  const row = async (activity: Activity) => {
    const { title, place: where } = nameOf(activity);
    const round =
      activity.kind === 'copybook' || activity.kind === 'day'
        ? undefined
        : activity;
    const placeLines =
      activity.kind === 'copybook'
        ? charLines(activity.chars.map(({ char }) => char))
        : [where];
    const height = ROW + LINE * (placeLines.length - 1);
    if (ensure(height)) await tableHead();
    const cells = await Promise.all([
      // Practice without details has no time of its own, only its day.
      text(
        activity.kind === 'day'
          ? formatDate(dayTime(activity.day))
          : formatDateTime(activity.at),
        7.8,
        'muted',
      ),
      text(title, 8.6, 'ink', 600),
      lines(
        placeLines.map((value) => ({ text: value, size: 8, tone: 'muted' })),
      ),
      round &&
        text(stars(round.stars, 5), 9.5, round.stars >= 4 ? 'accent' : 'amber'),
      round && text(`${round.right}/${round.total}`, 8, 'ink'),
      round?.seconds !== undefined
        ? text(formatDuration(round.seconds), 7.8, 'muted')
        : undefined,
    ]);
    let x: number = left;
    for (const [i, [, width]] of COLS.entries()) {
      const im = cells[i];
      if (im) placeMiddle(im, x + 6, cursor.top, height, width - 10);
      x += width;
    }
    cursor.top += height;
    hline(cursor.top);
  };

  const days = [...byDay(activities)].reverse();
  if (days.length) await tableHead();
  else place(await text(s.empty, 9, 'muted'), left, cursor.top);
  for (const [day, list] of days) {
    // The day stays with its first activity.
    if (ensure(DAY_ROW + ROW)) await tableHead();
    box(left, cursor.top, CW, DAY_ROW, 'stripe', undefined, 0);
    const date = `${formatWeekday(day)}, ${formatDate(dayTime(day))}`;
    placeMiddle(
      await text(date, 9, 'accent', 700),
      left + 6,
      cursor.top,
      DAY_ROW,
    );
    const { seconds } = activitySummary(list);
    if (seconds) {
      const total = await text(s.timeValue(seconds), 8, 'muted');
      placeMiddle(total, right - total.width - 6, cursor.top, DAY_ROW);
    }
    cursor.top += DAY_ROW;
    for (const activity of [...list].reverse()) await row(activity);
  }

  return sheet.finish(s.pdf.footer);
}

export const activityFileName = ({ from, to }: ActivityReport) =>
  s.pdf.fileName(from, to);
