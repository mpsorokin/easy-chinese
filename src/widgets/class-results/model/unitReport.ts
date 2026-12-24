// Printed results of a grammar unit: its rounds with their attempts, the text to write and the
// items missed. Pure data, in the shape of a lesson's report. It needs every exercise of the
// course, so it loads only when a unit is printed.
import {
  grammarUnit,
  itemText,
  readingOf,
  sessionTitle,
  unitCard,
  writingsValue,
  type UnitId,
  type Writings,
} from '@/entities/grammar/index.ts';
import {
  doneItems,
  getProgress,
  grammarMistakeQueues,
  grammarMistakeSource,
  loadSessions,
  mistakesKey,
  PASS_STARS,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import {
  statusOf,
  unitProgress,
  type UnitProgress,
  type UnitRound,
} from '@/features/grammar-practice/index.ts';
import {
  mistakeRuns,
  PRINTED_TRIES,
  savedRound,
} from '@/features/journey/index.ts';
import { t } from '@/shared/i18n/index.ts';
import type {
  PrintedReport,
  PrintedStep,
} from '@/widgets/class-results/model/printedReport.ts';

const g = t.grammar;

// The text counts as done once one has passed its assessment.
function writingStep({ written, submissions }: UnitProgress): PrintedStep {
  const [latest] = submissions;
  const step = { key: 'writing', title: g.writing, tries: [] };
  if (written) return { ...step, status: 'complete', label: g.writingPassed };
  if (!latest) return { ...step, status: 'notStarted' };
  return statusOf(latest) === 'pending'
    ? { ...step, status: 'inProgress', label: g.writingPending }
    : { ...step, status: 'needsWork', label: g.writingNotPassed };
}

export function buildUnitReport(
  progress: Progress,
  sessions: Sessions,
  writings: Writings,
  id: UnitId,
  at = Date.now(),
): PrintedReport | undefined {
  const unit = grammarUnit(id);
  const card = unitCard(id);
  if (!unit || !card) return undefined;
  // The words known only open the exercises, which the report does not show.
  const state = unitProgress(unit, progress, writings, 0);
  const stats = progress.grammarPracticeStats;
  const scope = grammarMistakeSource(id);
  const runsKey = mistakesKey(id);

  const roundStep = (round: UnitRound): PrintedStep => {
    const { session, part, parts, key, stars } = round;
    const saved = savedRound(sessions.quiz[`${scope}:${session}:${part}`]);
    return {
      key,
      title: sessionTitle(id, session),
      ...(parts > 1 && { part: String(part) }),
      status:
        (stars ?? 0) >= PASS_STARS
          ? 'complete'
          : saved
            ? 'inProgress'
            : stars !== undefined
              ? 'needsWork'
              : 'notStarted',
      ...(stars !== undefined && { best: stars }),
      ...(saved && { partial: { done: saved.done, total: saved.total } }),
      tries: (stats?.[key]?.tries ?? []).slice(-PRINTED_TRIES),
    };
  };
  const steps = [
    ...state.rounds.map(roundStep),
    writingStep(state),
    roundStep(state.boss),
  ];
  const missed = (items: readonly string[], pending: boolean) =>
    items.flatMap((item) => {
      const text = itemText(unit, item);
      return text ? [{ item: text, pending }] : [];
    });
  const tried = steps.flatMap(({ best }) => (best === undefined ? [] : [best]));
  return {
    at,
    id,
    name: g.unitN(card.n),
    hanzi: card.zh,
    title: card.title,
    words: unit.words.map(({ w }) => ({ hanzi: w, pinyin: readingOf(w) })),
    status: state.medal.medal
      ? 'complete'
      : steps.some(({ status }) => status !== 'notStarted')
        ? 'inProgress'
        : 'notStarted',
    done: state.medal.done,
    total: state.medal.total,
    steps,
    ...(tried.length && {
      average: tried.reduce((a, b) => a + b, 0) / tried.length,
    }),
    runs: mistakeRuns(
      sessions,
      grammarMistakeQueues(id),
      runsKey,
      stats?.[runsKey]?.tries,
    ),
    mistakes: [
      ...missed(state.mistakes, true),
      ...missed(doneItems(progress.mistakes, scope), false),
    ],
    pending: state.mistakes.length,
  };
}

// The report as this device has it now.
export const currentUnitReport = (id: UnitId) =>
  buildUnitReport(getProgress(), loadSessions(), writingsValue.get(), id);
