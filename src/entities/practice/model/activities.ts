// The activity log of the statistics: every finished round and every day in the copybook.
// It is not stored on its own but read from the rounds kept with each exercise, so it always
// agrees with the results. Removing an activity takes its round out and works the best result
// out again from the rounds left. Pure data, no React or storage.
import { dayKey, withoutDays } from '@/entities/practice/model/daily.ts';
import { isGrade, type Grade } from '@/entities/practice/model/grading.ts';
import { bestStars } from '@/entities/practice/model/practiceStats.ts';
import { normalizeProgress } from '@/entities/practice/model/progress.ts';
import {
  ACTIVITY_ID,
  copybookId,
  dayId,
  resultRef,
  roundActivityId,
  type RoundStore,
} from '@/entities/practice/model/progressKeys.ts';
import type {
  CopybookDay,
  DayActivity,
  PracticeTry,
  Progress,
} from '@/entities/practice/model/progressTypes.ts';
import {
  roundsOf,
  setBestStars,
  STATS_FIELD,
  unloggedGrade,
  unloggedStars,
  withUnlogged,
} from '@/entities/practice/model/results.ts';

type ActivityBase = {
  id: string;
  day: string; // dayKey
  at: number; // when it was finished
};
// A finished round; `key` is the one it is kept under in its store.
export type RoundActivity = ActivityBase &
  PracticeTry & { kind: RoundStore; key: string };
// The characters written in the copybook on one day, in the order they were finished.
export type CopybookActivity = ActivityBase & {
  kind: 'copybook';
  chars: { char: string; times: number; best: Grade; mistakes: number }[];
};
// A day of practice with nothing else known about it: only unfinished rounds, or practice
// from before the rounds were kept.
export type DayOnlyActivity = ActivityBase & { kind: 'day' } & DayActivity;
export type Activity = RoundActivity | CopybookActivity | DayOnlyActivity;

const STORES = Object.keys(STATS_FIELD) as RoundStore[];
const noon = (day: string) => new Date(`${day}T12:00`).getTime();

function copybookActivity(day: string, chars: CopybookDay): CopybookActivity {
  const written = Object.entries(chars).sort(([, a], [, b]) => a[3] - b[3]);
  return {
    kind: 'copybook',
    id: copybookId(day),
    day,
    at: Math.max(...written.map(([, [, , , at]]) => at)),
    chars: written.map(([char, [times, best, mistakes]]) => ({
      char,
      times,
      best,
      mistakes,
    })),
  };
}

// Every activity kept, the latest first.
export function activitiesOf(p: Progress): Activity[] {
  const detailed: Activity[] = [
    ...STORES.flatMap((kind) =>
      Object.entries(p[STATS_FIELD[kind]] ?? {}).flatMap(([key, { tries }]) =>
        tries.map((round) => ({
          ...round,
          kind,
          key,
          id: roundActivityId(kind, key, round.at),
          day: dayKey(round.at),
        })),
      ),
    ),
    ...Object.entries(p.copybook ?? {}).map(([day, chars]) =>
      copybookActivity(day, chars),
    ),
  ];
  const known = new Set(detailed.map(({ day }) => day));
  const others = Object.entries(p.history ?? {})
    .filter(([day]) => !known.has(day))
    .map(([day, counts]): Activity => ({
      kind: 'day',
      id: dayId(day),
      day,
      at: noon(day),
      ...counts,
    }));
  return [...detailed, ...others].sort((a, b) => b.at - a.at);
}

// The rounds and days an activity id can name.
function parseId(id: string) {
  const [, store, key, at, kind, day] = ACTIVITY_ID.exec(id) ?? [];
  if (store && key)
    return { store: store as RoundStore, key, day: dayKey(Number(at)) };
  return day ? { kind, day } : undefined;
}
const removedPlaces = (removed: Progress['removed']) =>
  Object.keys(removed ?? {}).flatMap((id) => parseId(id) ?? []);

// Remembers what the results that `removed` touches owe to rounds that were never kept,
// while those rounds are still here to compare with.
export function keepUnlogged(
  p: Progress,
  removed: Progress['removed'],
): Progress {
  const results = removedPlaces(removed).flatMap((place) => {
    if (place.store)
      return [
        [
          resultRef(place.store, place.key),
          unloggedStars(p, place.store, place.key),
        ] as const,
      ];
    return Object.keys(p.copybook?.[place.day] ?? {}).map(
      (char) => [resultRef('char', char), unloggedGrade(p, char)] as const,
    );
  });
  return withUnlogged(p, Object.fromEntries(results));
}

// The best grade and last time of the characters whose copybook entries were taken out.
function settleChars(draft: Progress, chars: Iterable<string>) {
  const days = Object.values(draft.copybook ?? {});
  for (const char of chars) {
    const saved = draft.chars[char];
    if (!saved) continue;
    const entries = days.flatMap((day) => {
      const entry = day[char];
      return entry ? [entry] : [];
    });
    const best = Math.max(
      draft.unlogged?.[resultRef('char', char)] ?? 0,
      ...entries.map(([, grade]) => grade),
    );
    if (!isGrade(best)) {
      delete draft.chars[char];
      continue;
    }
    saved.best = best;
    if (entries.length)
      saved.lastAt = Math.max(...entries.map(([, , , at]) => at));
  }
}

// Progress without the activities in `removed`: their rounds, what these did for the best
// results, and the days left with no practice. Doing it again changes nothing.
export function applyRemoved(p: Progress): Progress {
  const places = removedPlaces(p.removed);
  if (!places.length) return p;
  const removed = p.removed ?? {};
  const draft = structuredClone(p);
  const chars = new Set<string>();

  for (const place of places) {
    if (place.store) {
      const { store, key } = place;
      const stats = draft[STATS_FIELD[store]];
      const tries = roundsOf(draft, store, key).filter(
        ({ at }) => !Object.hasOwn(removed, roundActivityId(store, key, at)),
      );
      if (tries.length) stats![key] = { tries };
      else delete stats?.[key];
      const best = Math.max(
        draft.unlogged?.[resultRef(store, key)] ?? -1,
        bestStars(tries),
      );
      setBestStars(draft, store, key, best < 0 ? undefined : best);
      continue;
    }
    const written = draft.copybook?.[place.day];
    const until = removed[copybookId(place.day)];
    if (!written || until === undefined) continue;
    // Characters written after the day was removed count again.
    for (const [char, [, , , at]] of Object.entries(written)) {
      if (at > until) continue;
      delete written[char];
      chars.add(char);
    }
    if (!Object.keys(written).length) delete draft.copybook?.[place.day];
  }
  settleChars(draft, chars);

  // History would list these days as practised, with nothing left to show for it.
  const practised = new Set(
    activitiesOf({ ...draft, history: {} }).map(({ day }) => day),
  );
  const gone = places
    .map(({ day }) => day)
    .filter((day) => !practised.has(day));
  for (const day of gone) delete draft.history?.[day];
  if (draft.daily) {
    const daily = withoutDays(draft.daily, gone);
    if (daily) draft.daily = daily;
    else delete draft.daily;
  }
  // Leaves out the maps that are empty now.
  return normalizeProgress(draft) ?? p;
}

// Takes activities out of the statistics and out of the results they made.
export function removeActivities(
  p: Progress,
  ids: readonly string[],
  now: number,
): Progress {
  const removed = {
    ...p.removed,
    ...Object.fromEntries(ids.map((id) => [id, now])),
  };
  return applyRemoved({ ...keepUnlogged(p, removed), removed });
}
