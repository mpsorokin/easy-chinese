// The printed activity of a period as an A4 PDF: the totals and the skills, then every
// activity in a table, day by day from the first. The pages, palette and drawing are
// shared/pdf's sheet.
import { PDFDocument, rgb } from 'pdf-lib';
import {
  activityNamer,
  activitySummary,
  byDay,
} from '@/pages/stats/model/activityLog.ts';
import { dayTime } from '@/pages/stats/model/period.ts';
import { skillStats, weakestSkill } from '@/pages/stats/model/skills.ts';
import type { ActivityReport } from '@/pages/stats/model/useActivityPrint.ts';
import type { Activity } from '@/entities/practice/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatWeekday,
} from '@/shared/lib/index.ts';
import {
  createPdfSheet,
  SHEET,
  type PdfAudience,
  type RenderText,
} from '@/shared/pdf/index.ts';

const s = t.stats;
const { left, right, width: CW } = SHEET;

// Table columns, widths in pt; they add up to the content width.
const PLACE = CW - 86 - 134 - 62 - 44 - 50;
const tableColumns = (datesOnly: boolean) =>
  [
    ['at', 86],
    ['activity', 134],
    ['place', datesOnly ? PLACE + 50 : PLACE],
    ['score', 62],
    ['right', 44],
    ...(datesOnly ? [] : [['time', 50] as const]),
  ] as const;
const HEAD_ROW = 18;
const DAY_ROW = 24;
const ROW = 20;
const LINE = 12; // each further line of characters
const CHARS_PER_LINE = 12;
const SECTION = 20; // the heading of the skills
const SKILL_ROW = 17;

// The characters of a copybook day, a few to a line.
const charLines = (chars: readonly string[]) =>
  Array.from({ length: Math.ceil(chars.length / CHARS_PER_LINE) }, (_, i) =>
    chars.slice(i * CHARS_PER_LINE, (i + 1) * CHARS_PER_LINE).join(' '),
  );

export async function buildActivityPdf(
  { progress, activities, period }: ActivityReport,
  renderText: RenderText,
  audience: PdfAudience = 'standard',
  now = Date.now(),
): Promise<{ bytes: Uint8Array; pages: number }> {
  const datesOnly = audience === 'laoshi';
  const columns = tableColumns(datesOnly);
  const finished = datesOnly ? formatDate : formatDateTime;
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
    ...(datesOnly
      ? []
      : [
          {
            value: summary.seconds ? s.timeValue(summary.seconds) : s.none,
            label: s.time,
          },
        ]),
    {
      value:
        summary.accuracy === undefined
          ? s.none
          : s.accuracyValue(Math.round(100 * summary.accuracy)),
      label: s.accuracy,
    },
  ]);

  const skills = skillStats(activities);
  if (skills.length) {
    const weakest = weakestSkill(skills);
    placeMiddle(
      await text(s.skills, 11, 'ink', 700),
      left,
      cursor.top,
      SECTION,
    );
    cursor.top += SECTION;
    for (const { skill, right: correct, total, accuracy } of skills) {
      const weak = skill === weakest;
      const put = async (im: ReturnType<typeof text>, x: number) =>
        placeMiddle(await im, left + x, cursor.top, SKILL_ROW);
      const name = s.skillNames[skill];
      await put(
        text(
          weak ? `${name} · ${s.weakest}` : name,
          8.6,
          weak ? 'accent' : 'ink',
          600,
        ),
        0,
      );
      const bar = 220;
      const y = cursor.top + SKILL_ROW / 2 - 2.5;
      if (accuracy !== undefined) {
        box(left + 160, y, bar, 5, 'line', undefined, 2.5);
        if (accuracy > 0)
          box(
            left + 160,
            y,
            bar * accuracy,
            5,
            weak ? 'accent' : 'muted',
            undefined,
            2.5,
          );
      }
      await put(
        accuracy === undefined
          ? text(s.fewAnswers, 8, 'muted')
          : text(s.accuracyValue(Math.round(100 * accuracy)), 8.6, 'ink', 700),
        accuracy === undefined ? 160 : 392,
      );
      await put(text(s.right(correct, total), 8, 'muted'), 430);
      cursor.top += SKILL_ROW;
    }
    cursor.top += 14;
  }

  const tableHead = async () => {
    let x: number = left;
    for (const [key, width] of columns) {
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
          : finished(activity.at),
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
      !datesOnly && round?.seconds !== undefined
        ? text(formatDuration(round.seconds), 7.8, 'muted')
        : undefined,
    ]);
    let x: number = left;
    for (const [i, [, width]] of columns.entries()) {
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
    if (!datesOnly && seconds) {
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
