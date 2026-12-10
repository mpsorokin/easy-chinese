import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  classMistakesPath,
  classWritingPath,
  classTranslationPath,
  classPronunciationPath,
  translationDirections,
} from '@/shared/config/index.ts';
import { classPracticeKey, useProgress } from '@/entities/practice/index.ts';
import {
  canPracticeClass,
  canPracticeClassPronunciation,
  classTranslationParts,
  classTranslationWords,
  useClassMistakes,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';

function Stars({ score }: { score: number }) {
  return (
    <span className="class-action-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < score ? 'is-filled' : undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

const exerciseTitles = {
  ...t.classTranslation,
  [CLASS_WRITING]: t.classWriting,
  [CLASS_PRONUNCIATION]: t.classPronunciation,
};

const exerciseIcons = {
  'zh-en': 'book',
  'en-zh': 'book',
  'listen-en': 'volume',
  [CLASS_WRITING]: 'brush',
  [CLASS_PRONUNCIATION]: 'volume',
} as const;

type ExerciseMode = keyof typeof exerciseTitles;

function ExerciseLink({
  lesson,
  mode,
  part,
  partStart,
  score,
}: {
  lesson: number;
  mode: ExerciseMode;
  part?: number;
  partStart?: boolean;
  score: number;
}) {
  const writing = mode === CLASS_WRITING;
  const pronunciation = mode === CLASS_PRONUNCIATION;
  const title = exerciseTitles[mode];
  const path = writing
    ? classWritingPath(lesson, part)
    : pronunciation
      ? classPronunciationPath(lesson, part)
      : classTranslationPath(lesson, mode, part);
  const numeral = part === undefined ? undefined : romanNumeral(part);
  let label = title;
  if (numeral) {
    label = writing
      ? t.classWritingPart(numeral)
      : t.classTranslationPart(title, numeral);
  }

  return (
    <Link
      className={
        partStart ? 'class-action class-action-part-start' : 'class-action'
      }
      to={path}
      aria-description={`${score} out of 5 stars`}
      aria-label={label}
    >
      <span className="class-action-icon">
        <WriteIcon name={exerciseIcons[mode]} />
      </span>
      <span className="class-action-title">
        {title}
        {numeral && <span className="class-action-part"> {numeral}</span>}
      </span>
      <Stars score={score} />
    </Link>
  );
}

// The words of the lesson answered wrong in its practice, to go over again.
function MistakesLink({
  lesson,
  known,
}: {
  lesson: ClassLesson;
  known: ReadonlySet<string>;
}) {
  const count = (useClassMistakes()[lesson.id] ?? []).filter((w) =>
    known.has(w),
  ).length;
  const status = count ? t.classMistakesCount(count) : t.classNoMistakes;
  const content = (
    <>
      <span className="class-action-icon">
        <WriteIcon name="target" />
      </span>
      <span className="class-action-title">{t.classMistakes}</span>
      <span className="class-mistakes-count">{status}</span>
    </>
  );
  return count ? (
    <Link
      className="class-action class-action-mistakes"
      to={classMistakesPath(lesson.id)}
      aria-label={`${t.classMistakes}: ${status}`}
    >
      {content}
      <WriteIcon name="chevron" />
    </Link>
  ) : (
    <span className="class-action class-action-mistakes" aria-disabled="true">
      {content}
    </span>
  );
}

export default function ClassExercises({ lesson }: { lesson: ClassLesson }) {
  const { progress } = useProgress();
  const words = classTranslationWords(lesson);
  if (!words.length) return null;

  const parts = classTranslationParts(words);
  const directions = translationDirections.filter((direction) =>
    parts.every((part) => canPracticeClass(part, direction)),
  );
  const pronunciation = parts.every(canPracticeClassPronunciation);
  const modes: ExerciseMode[] = [...directions, CLASS_WRITING];
  if (pronunciation) modes.push(CLASS_PRONUNCIATION);
  const results = progress.classPractice ?? {};

  return (
    <section
      className="class-section class-exercises"
      aria-labelledby="class-exercises-title"
    >
      <header className="class-section-head">
        <h2 id="class-exercises-title">{t.exercisesLabel}</h2>
      </header>
      <div
        className={
          modes.length === 5
            ? 'class-exercise-grid class-exercise-grid-five'
            : 'class-exercise-grid'
        }
      >
        {parts.flatMap((_, index) => {
          const part = index + 1;
          return modes.map((mode, modeIndex) => {
            const key = classPracticeKey(lesson.id, mode, part);
            return (
              <ExerciseLink
                key={key}
                lesson={lesson.id}
                mode={mode}
                part={parts.length > 1 ? part : undefined}
                partStart={parts.length > 1 && modeIndex === 0}
                score={results[key] ?? 0}
              />
            );
          });
        })}
      </div>
      {directions.length > 0 && (
        <MistakesLink
          lesson={lesson}
          known={new Set(words.map(({ w }) => w))}
        />
      )}
    </section>
  );
}
