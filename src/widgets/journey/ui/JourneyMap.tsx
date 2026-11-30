import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { LevelData } from '@/entities/hanzi/model/hsk.ts';
import {
  DAILY_GOAL,
  currentStreak,
  todayXp,
} from '@/entities/progress/model/daily.ts';
import { t } from '@/shared/i18n/en.ts';
import type { Progress } from '@/entities/progress/model/progress.ts';
import { loadSessions } from '@/entities/progress/model/sessionStore.ts';
import { placeJourney } from '@/entities/journey/model/journey.ts';
import { continueLabel } from '@/widgets/journey/lib/journeyLabels.ts';
import JourneyRegion from '@/widgets/journey/ui/JourneyRegion.tsx';
import '@/shared/ui/journey.css';

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function JourneyMap({
  level,
  progress,
}: {
  level: LevelData;
  progress: Progress;
}) {
  // One "now" per visit, so the review step does not flicker while answering elsewhere.
  const [now] = useState(() => Date.now());
  // Unfinished rounds, read once per visit (they only change on other pages).
  const [sessions] = useState(() => loadSessions(now));
  const placed = useMemo(
    () => placeJourney(level.id, progress, now, sessions),
    [level.id, progress, now, sessions],
  );
  const { regions } = placed;
  const nextNode = placed.next;
  const next = nextNode?.node.id;
  const [open, setOpen] = useState<string>();
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = nextRef.current;
    if (!button) return;
    const bounds = button.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      button.scrollIntoView?.({
        block: 'center',
        behavior: reducedMotion() ? 'auto' : 'smooth',
      });
    }
  }, [next]);

  const streak = currentStreak(progress.daily, now);
  const xp = todayXp(progress.daily, now);

  return (
    <section className="journey" aria-label={t.tabJourney}>
      <header className="journey-head">
        <span
          className={'journey-streak' + (streak > 0 ? ' lit' : '')}
          title={t.journey.streakLabel}
        >
          <span aria-hidden="true">🔥</span>
          <b>{t.journey.streak(streak)}</b>
        </span>
        <XpRing xp={xp} />
        {nextNode ? (
          <Link
            className="btn primary journey-continue"
            to={nextNode.node.href}
          >
            {continueLabel(nextNode)}
          </Link>
        ) : (
          <span className="journey-all-done">{t.journey.allDone}</span>
        )}
      </header>

      <div className="journey-landscape">
        {regions.map((region) => (
          <JourneyRegion
            key={region.lesson.id}
            region={region}
            next={next}
            open={open}
            onOpen={(id) => setOpen((o) => (o === id ? undefined : id))}
            nextRef={nextRef}
          />
        ))}
      </div>
    </section>
  );
}

function XpRing({ xp }: { xp: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const share = Math.min(1, xp / DAILY_GOAL);
  return (
    <span
      className={'journey-xp' + (share >= 1 ? ' met' : '')}
      title={share >= 1 ? t.journey.goalMet : undefined}
    >
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="journey-xp-track" cx="18" cy="18" r={r} />
        <circle
          className="journey-xp-fill"
          cx="18"
          cy="18"
          r={r}
          strokeDasharray={`${c * share} ${c}`}
        />
      </svg>
      <span className="journey-xp-text">
        <b>{t.journey.xpShort(xp, DAILY_GOAL)}</b> XP
      </span>
      <span className="visually-hidden">
        {t.journey.xpLabel(xp, DAILY_GOAL)}
      </span>
    </span>
  );
}
