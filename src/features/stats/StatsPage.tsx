import { useState, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router';
import { HSK1_LEVEL } from '@/data/hsk.ts';
import { vocabulary } from '@/data/vocabulary.ts';
import { DAILY_GOAL, currentStreak, todayXp } from '@/domain/daily.ts';
import { dueItems } from '@/domain/srs.ts';
import { writingSummary } from '@/domain/wordWriting.ts';
import { useProgress } from '@/features/progress/useProgress.ts';
import PageToolbar from '@/features/settings/PageToolbar.tsx';
import {
  activityCalendar,
  activityLevel,
  activityTotals,
  charStats,
  recentChars,
  weakChars,
  wordStats,
  type CharSummary,
} from '@/features/stats/stats.ts';
import { useWordWritingJournals } from '@/features/word-writing/wordWritingStore.ts';
import { useWordStatuses } from '@/features/vocabulary/vocabularyStore.ts';
import { t } from '@/shared/i18n/en.ts';
import {
  journeyReviewPath,
  levelPath,
  vocabularyPath,
} from '@/shared/paths.ts';
import Meter from '@/shared/ui/Meter.tsx';
import WriteIcon from '@/shared/ui/WriteIcon.tsx';
import '@/features/stats/stats.css';

const ACTIVITY_WEEKS = [12, 8, 4] as const;
const LIST_SIZE = 10;
const hsk1Chars = HSK1_LEVEL.chars.map(({ c }) => c);

type Icon = ComponentProps<typeof WriteIcon>['name'] | 'character';
type Tone = 'jade' | 'violet' | 'gold' | 'rose' | 'slate';

function StatsIcon({ name }: { name: Icon }) {
  return name === 'character' ? (
    <span className="stats-character-icon" aria-hidden lang="zh-Hans">
      字
    </span>
  ) : (
    <WriteIcon name={name} />
  );
}

function Stat({
  icon,
  label,
  value,
  tone,
  hint,
  goal,
}: {
  icon: Icon;
  label: string;
  value: string | number;
  tone?: Tone;
  hint?: string;
  goal?: { value: number; max: number };
}) {
  return (
    <div className="stats-tile" data-tone={tone} title={hint}>
      <dt>
        <StatsIcon name={icon} />
        {label}
      </dt>
      <dd>
        {value}
        {goal && <Meter value={goal.value} max={goal.max} />}
      </dd>
    </div>
  );
}

function SectionHeading({
  id,
  icon,
  title,
  action,
  children,
}: {
  id: string;
  icon: Icon;
  title: string;
  action?: { to: string; label: string };
  children?: ReactNode; // a control in place of the action link
}) {
  return (
    <div className="stats-section-heading">
      <h2 id={id}>
        <StatsIcon name={icon} />
        {title}
      </h2>
      {action && (
        <Link className="stats-action" to={action.to}>
          {action.label}
          <WriteIcon name="arrow" />
        </Link>
      )}
      {children}
    </div>
  );
}

function CharList({
  chars,
  empty,
}: {
  chars: readonly CharSummary[];
  empty: string;
}) {
  if (!chars.length) return <p className="stats-empty">{empty}</p>;
  return (
    <ul className="stats-chars" role="list">
      {chars.map(({ char, best, attempts }) => (
        <li
          key={char}
          aria-label={t.stats.charLabel(char, best, attempts)}
          title={t.stats.charLabel(char, best, attempts)}
        >
          <b lang="zh-Hans" aria-hidden>
            {char}
          </b>
          <span className="stats-stars" aria-hidden>
            {'★'.repeat(best)}
            <span>{'★'.repeat(3 - best)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function StatsPage() {
  const { progress } = useProgress();
  const statuses = useWordStatuses();
  const journals = useWordWritingJournals();
  // One "now" per visit, as on the journey map.
  const [now] = useState(() => Date.now());
  const [weeks, setWeeks] = useState<number>(ACTIVITY_WEEKS[0]);

  const streak = currentStreak(progress.daily, now);
  const xp = todayXp(progress.daily, now);
  const calendar = activityCalendar(progress, now, weeks);
  const totals = activityTotals(calendar);
  const words = wordStats(progress, statuses, vocabulary);
  const hsk1 = wordStats(progress, statuses, HSK1_LEVEL.words);
  const chars = charStats(progress, hsk1Chars);
  const due = dueItems(progress.srs ?? {}, now).length;
  const writing = writingSummary(
    Object.values(journals).filter((journal) => journal !== undefined),
  );

  return (
    <main className="app page-frame stats-page">
      <header className="page-header stats-hero">
        <PageToolbar back={{ to: '/', children: t.homeLabel }}>
          <WriteIcon name="chevron" className="stats-breadcrumb" />
          <Link className="toolbar-link" to={vocabularyPath}>
            {t.vocabulary}
          </Link>
        </PageToolbar>
        <h1>
          <span className="stats-hero-icon">
            <WriteIcon name="chart" strokeWidth={3.4} />
          </span>
          {t.stats.title}
        </h1>
        <p>{t.stats.description}</p>
      </header>

      <dl className="stats-tiles stats-summary">
        <Stat
          icon="flame"
          tone="rose"
          label={t.stats.streak}
          value={t.stats.streakValue(streak)}
        />
        <Stat
          icon="star"
          tone="violet"
          label={t.stats.today}
          value={t.stats.todayValue(xp, DAILY_GOAL)}
          goal={{ value: Math.min(xp, DAILY_GOAL), max: DAILY_GOAL }}
        />
        <Stat
          icon="calendar"
          tone="jade"
          label={t.stats.activeDays}
          value={t.stats.activeDaysValue(totals.activeDays, weeks)}
        />
      </dl>

      <section
        className="stats-card stats-activity"
        aria-labelledby="stats-activity"
      >
        <SectionHeading
          id="stats-activity"
          icon="calendar"
          title={t.stats.activity}
        >
          <label className="stats-period">
            <span className="visually-hidden">{t.stats.activityPeriod}</span>
            <select
              value={weeks}
              onChange={(event) => setWeeks(Number(event.currentTarget.value))}
            >
              {ACTIVITY_WEEKS.map((period) => (
                <option key={period} value={period}>
                  {t.stats.lastWeeks(period)}
                </option>
              ))}
            </select>
            <WriteIcon name="chevron" />
          </label>
        </SectionHeading>
        <div
          className="stats-calendar"
          role="img"
          aria-label={t.stats.activityLabel(totals.activeDays, weeks)}
        >
          {calendar.map((week) => (
            <div key={week[0]?.day} className="stats-week">
              {week.map(({ day, activity }) => (
                <span
                  key={day}
                  data-level={activityLevel(activity, DAILY_GOAL)}
                  title={t.stats.dayTitle(
                    day,
                    activity?.xp ?? 0,
                    activity?.chars ?? 0,
                    activity?.answers ?? 0,
                  )}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="stats-activity-footer">
          <div className="stats-legend" aria-hidden>
            {t.stats.less}
            <span className="stats-legend-scale">
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} data-level={level} />
              ))}
            </span>
            {t.stats.more}
          </div>
          {!progress.history && (
            <p className="stats-empty">
              <WriteIcon name="info" />
              {t.stats.historyNote}
            </p>
          )}
        </div>
      </section>

      <section className="stats-card stats-words" aria-labelledby="stats-words">
        <SectionHeading
          id="stats-words"
          icon="book"
          title={t.stats.words}
          action={{ to: vocabularyPath, label: t.stats.wordDetails }}
        />
        <dl className="stats-tiles stats-counts">
          <Stat
            icon="circle-check"
            tone="jade"
            label={t.stats.wordsKnown}
            value={words.known}
          />
          <Stat
            icon="graduation-cap"
            tone="violet"
            label={t.stats.wordsLearning}
            value={words.learning}
          />
          <Stat
            icon="sparkles"
            tone="gold"
            label={t.stats.wordsNew}
            value={words.fresh}
          />
          <Stat
            icon="pencil"
            tone="rose"
            label={t.stats.wordsWritten}
            value={words.written}
            hint={t.stats.wordsWrittenHint}
          />
          <Stat
            icon="layers"
            tone="slate"
            label={t.stats.wordsRemembered}
            value={words.remembered}
            hint={t.stats.wordsRememberedHint}
          />
        </dl>
      </section>

      <section
        className="stats-card stats-writing"
        aria-labelledby="stats-word-writing"
      >
        <SectionHeading
          id="stats-word-writing"
          icon="brush"
          title={t.quizWriteWord}
          action={{ to: vocabularyPath, label: t.stats.viewPractice }}
        />
        <dl className="stats-tiles stats-counts">
          <Stat
            icon="circle-check"
            tone="jade"
            label={t.wordWritingKnown}
            value={writing.known}
          />
          <Stat
            icon="book"
            tone="violet"
            label={t.wordWritingLearned}
            value={writing.learned}
          />
          <Stat
            icon="trophy"
            tone="gold"
            label={t.wordWritingCompleted}
            value={writing.completed}
          />
        </dl>
      </section>

      <section
        className="stats-card stats-coverage"
        aria-labelledby="stats-hsk1"
      >
        <SectionHeading
          id="stats-hsk1"
          icon="medal"
          title={t.stats.hsk1}
          action={{ to: levelPath(HSK1_LEVEL.id), label: t.stats.viewHsk1 }}
        />
        <ul className="stats-meters" role="list">
          {(
            [
              ['book', t.stats.hsk1Words, hsk1.known, hsk1.total],
              ['pencil', t.stats.hsk1WordsWritten, hsk1.written, hsk1.total],
              [
                'character',
                t.stats.hsk1Chars,
                chars.levelWritten,
                chars.levelTotal,
              ],
            ] as const
          ).map(([icon, label, value, max]) => (
            <li key={label}>
              <span className="stats-meter-label">
                <StatsIcon name={icon} />
                {label}
              </span>
              <span className="stats-meter-progress">
                <span>{t.stats.coverageValue(value, max)}</span>
                <Meter value={value} max={max} />
              </span>
              <b>{max ? Math.round((value / max) * 100) : 0}%</b>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="stats-card stats-characters"
        aria-labelledby="stats-chars"
      >
        <SectionHeading
          id="stats-chars"
          icon="character"
          title={t.stats.characters}
        />
        <dl className="stats-tiles stats-counts">
          <Stat
            icon="pencil"
            label={t.stats.charsWritten}
            value={chars.written}
          />
          <Stat
            icon="star"
            label={t.stats.charsMastered}
            value={chars.mastered}
          />
        </dl>
        <div className="stats-char-groups">
          <div>
            <h3>
              <WriteIcon name="clock" />
              {t.stats.recent}
            </h3>
            <CharList
              chars={recentChars(progress, LIST_SIZE)}
              empty={t.stats.recentEmpty}
            />
          </div>
          <div>
            <h3>
              <WriteIcon name="bolt" />
              {t.stats.weak}
            </h3>
            <CharList
              chars={weakChars(progress, LIST_SIZE)}
              empty={chars.written ? t.stats.weakEmpty : t.stats.recentEmpty}
            />
          </div>
        </div>
      </section>

      <section
        className="stats-card stats-review"
        aria-labelledby="stats-review"
      >
        <SectionHeading
          id="stats-review"
          icon="hourglass"
          title={t.stats.review}
          action={{
            to: journeyReviewPath(HSK1_LEVEL.id),
            label: due ? t.stats.reviewStart : t.stats.reviewOpen,
          }}
        />
        <p className="stats-empty">
          {due ? t.stats.reviewCount(due) : t.stats.reviewEmpty}
        </p>
      </section>
    </main>
  );
}
