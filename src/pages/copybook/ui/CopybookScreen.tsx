// Copybook routes: each builds the character set of its URL and opens the copybook page
// (CopybookPage.tsx) with it.
import {
  Navigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router';
import Copybook from '@/pages/copybook/ui/CopybookPage.tsx';
import { ALL } from '@/entities/hanzi/index.ts';
import {
  hskCharEntry,
  lessonChars,
  lessonWords,
  levelData,
  normalizeHskChars,
  selectableEntry,
} from '@/entities/hanzi/index.ts';
import { courseLesson, coursePart } from '@/entities/course/index.ts';
import { toHskWord } from '@/entities/course/index.ts';
import { radicalById } from '@/entities/radical/index.ts';
import type { HskChar } from '@/entities/hanzi/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  courseLessonPath,
  fromJourney,
  journeyPath,
  lessonPath,
  levelCharsPath,
  levelLessonsPath,
  levelPath,
  radicalPath,
  radicalsPath,
} from '@/shared/config/index.ts';

const entries = (chars: readonly HskChar[]) => chars.map(hskCharEntry);

// '/write' the decks; '/write/<level>' a whole HSK level; '/write/<level>?set=…' characters
// chosen on that level's list ('&from=write' when they came from the Write tool).
export default function CopybookScreen() {
  const { level: levelId } = useParams();
  const [search] = useSearchParams();
  const level = levelData(levelId);
  if (!levelId)
    return (
      <Copybook
        set={{
          id: 'decks',
          list: ALL,
          lastKey: 'last',
          back: { to: '/', label: t.homeLabel },
          exitable: false,
          wrap: true,
        }}
      />
    );
  if (!level?.chars.length) return <Navigate to="/" replace />;

  const chosen = search.get('set');
  if (chosen !== null) {
    const mode = search.get('from') === 'write' ? 'write' : undefined;
    const backTo = levelCharsPath(level.id, mode);
    const chars = normalizeHskChars([...chosen], level);
    if (!chars.length) return <Navigate to={backTo} replace />;
    return (
      <Copybook
        set={{
          id: `s${level.id}:${chars.join('')}`,
          list: entries(chars.flatMap((c) => selectableEntry(c, level) ?? [])),
          lastKey: `last:s${level.id}`,
          back: { to: backTo, label: mode ? t.freeWrite : t.tabAllChars },
          level: level.id,
          exitable: true,
        }}
      />
    );
  }
  return (
    <Copybook
      set={{
        id: `l${level.id}`,
        list: entries(level.chars),
        lastKey: `last:${level.id}`,
        back: { to: levelPath(level.id), label: t.levelTitle(level.id) },
        level: level.id,
        exitable: false,
      }}
    />
  );
}

// '/hsk/<level>/topics/<n>/write': the characters of a themed topic.
export function TopicCopybookScreen() {
  const params = useParams();
  const level = levelData(params.level);
  const idx = level
    ? level.lessons.findIndex((l) => String(l.id) === params.lesson)
    : -1;
  const lesson = level?.lessons[idx];
  if (!level) return <Navigate to="/" replace />;
  if (!lesson) return <Navigate to={levelPath(level.id)} replace />;
  const back = lessonPath(level.id, lesson.id);
  const chars = lessonChars(level, idx);
  if (!chars.length) return <Navigate to={back} replace />;
  return (
    <Copybook
      set={{
        id: `t${level.id}:${lesson.id}`,
        list: entries(chars),
        lastKey: `last:t${level.id}:${lesson.id}`,
        back: { to: back, label: t.lessonN(lesson.id) },
        level: level.id,
        exitable: true,
        words: lessonWords(level, idx),
      }}
    />
  );
}

// '/hsk/<level>/lessons/<n>/write/<part>': one part of a lesson of the Lessons tab.
export function CourseCopybookScreen() {
  const params = useParams();
  const { search } = useLocation();
  const level = levelData(params.level);
  const lesson = courseLesson(params.lesson);
  const partNumber = Number(params.part);
  const part = lesson && coursePart(lesson, partNumber);
  if (!level) return <Navigate to="/" replace />;
  if (!lesson) return <Navigate to={levelLessonsPath(level.id)} replace />;
  // Opened from the journey map: the close link returns there.
  const toMap = fromJourney(search);
  const back = toMap
    ? journeyPath(level.id)
    : courseLessonPath(level.id, lesson.id);
  if (!part?.length) return <Navigate to={back} replace />;
  return (
    <Copybook
      set={{
        id: `c${level.id}:${lesson.id}:${partNumber}`,
        list: entries(part),
        lastKey: `last:c${level.id}:${lesson.id}:${partNumber}`,
        back: {
          to: back,
          label: toMap ? t.journey.toMap : t.lessonN(lesson.id),
        },
        level: level.id,
        exitable: true,
        // All the lesson's words, also those finished in a later part.
        words: (lesson.words ?? []).map(toHskWord),
      }}
    />
  );
}

// '/radicals/<id>/write': the characters of a radical.
export function RadicalCopybookScreen() {
  const r = radicalById(useParams().radical);
  if (!r) return <Navigate to={radicalsPath} replace />;
  return (
    <Copybook
      set={{
        id: `r:${r.id}`,
        list: entries(r.chars),
        lastKey: `last:r:${r.id}`,
        back: { to: radicalPath(r.id), label: `${t.radicalLabel} ${r.form}` },
        exitable: true,
      }}
    />
  );
}
