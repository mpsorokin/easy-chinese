import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  CLASS_WRITING,
  classMistakesPath,
  classWritingPath,
  classPath,
  classTranslationPath,
  translationDirections,
  type TranslationDirection,
} from '@/shared/config/index.ts';
import { classPracticeKey, useProgress } from '@/entities/practice/index.ts';
import {
  canPracticeClass,
  classLessons,
  classTranslationParts,
  classTranslationWords,
  useClassMistakes,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import ClassCover from '@/pages/my-classes/ui/ClassCover.tsx';
import ClassProgressBackup from '@/pages/my-classes/ui/ClassProgressBackup.tsx';
import ClassText from '@/pages/my-classes/ui/ClassText.tsx';

// The directions every part of a lesson can be practised in, and how many parts it has.
const practiceModes = new Map(
  classLessons.map((lesson) => {
    const parts = classTranslationParts(classTranslationWords(lesson));
    return [
      lesson.id,
      {
        parts: parts.length,
        words: parts.flat().length,
        directions: translationDirections.filter((direction) =>
          parts.every((words) => canPracticeClass(words, direction)),
        ),
      },
    ];
  }),
);

const lessonWords = new Map(
  classLessons.map((lesson) => [
    lesson.id,
    new Set(classTranslationWords(lesson).map(({ w }) => w)),
  ]),
);

function Stars({ score }: { score: number }) {
  return (
    <span className="class-action-stars" aria-label={`${score} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={i < score ? 'is-filled' : undefined}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </span>
  );
}

// The class copybook, one button per part like the rounds.
function WritingLinks({
  lesson,
  parts,
  results,
}: {
  lesson: ClassLesson;
  parts: number;
  results: Record<string, number>;
}) {
  return Array.from({ length: parts }, (_, index) => {
    const score =
      results[classPracticeKey(lesson.id, CLASS_WRITING, index + 1)] ?? 0;
    const numeral = parts > 1 ? romanNumeral(index + 1) : undefined;
    return (
      <Link
        key={index}
        className="class-action"
        to={classWritingPath(lesson.id, numeral ? index + 1 : undefined)}
        aria-description={`${score} out of 5 stars`}
        aria-label={numeral ? t.classWritingPart(numeral) : t.classWriting}
      >
        <span className="class-action-icon" aria-hidden="true">
          <WriteIcon name="brush" />
        </span>
        <span className="class-action-content">
          <span className="class-action-title">
            <span>
              {t.classWriting}
              {numeral && <span className="class-action-part"> {numeral}</span>}
            </span>
          </span>
          <Stars score={score} />
        </span>
      </Link>
    );
  });
}

// One button per part: "Chinese → English II" when the lesson is practised in several.
function PracticeLinks({
  lesson,
  direction,
  parts,
  results,
}: {
  lesson: ClassLesson;
  direction: TranslationDirection;
  parts: number;
  results: Record<string, number>;
}) {
  // The title wraps after the arrow: "Chinese →" over "English".
  const [from, to] = t.classTranslation[direction].split(' → ');
  return Array.from({ length: parts }, (_, index) => {
    const score =
      results[classPracticeKey(lesson.id, direction, index + 1)] ?? 0;
    const numeral = parts > 1 ? romanNumeral(index + 1) : undefined;
    return (
      <Link
        key={index}
        className="class-action"
        to={classTranslationPath(
          lesson.id,
          direction,
          numeral ? index + 1 : undefined,
        )}
        aria-description={`${score} out of 5 stars`}
        aria-label={
          numeral
            ? t.classTranslationPart(t.classTranslation[direction], numeral)
            : t.classTranslation[direction]
        }
      >
        <span className="class-action-icon" aria-hidden="true">
          <WriteIcon name={direction === 'listen-en' ? 'volume' : 'book'} />
        </span>
        <span className="class-action-content">
          <span className="class-action-title">
            <span>{from} →</span>
            <span>
              {to}
              {numeral && <span className="class-action-part"> {numeral}</span>}
            </span>
          </span>
          <Stars score={score} />
        </span>
      </Link>
    );
  });
}

// The words of the lesson answered wrong in its practice, to go over again.
function MistakesLink({ lesson }: { lesson: ClassLesson }) {
  const known = lessonWords.get(lesson.id);
  const count = (useClassMistakes()[lesson.id] ?? []).filter((w) =>
    known?.has(w),
  ).length;
  const content = (
    <>
      <span className="class-action-icon" aria-hidden="true">
        <WriteIcon name="target" />
      </span>
      <span className="class-action-content">
        <span className="class-action-title">{t.classMistakes}</span>
        <span className="class-action-note">
          {count ? t.classMistakesCount(count) : t.classNoMistakes}
        </span>
      </span>
    </>
  );
  return count ? (
    <Link
      className="class-action class-action-mistakes"
      to={classMistakesPath(lesson.id)}
    >
      {content}
    </Link>
  ) : (
    <span className="class-action class-action-mistakes" aria-disabled="true">
      {content}
    </span>
  );
}

function ClassCatalogCard({ lesson }: { lesson: ClassLesson }) {
  const titleId = `class-title-${lesson.id}`;
  const practice = practiceModes.get(lesson.id);
  const { progress } = useProgress();

  return (
    <article className="class-card" aria-labelledby={titleId}>
      <div className="class-card-scene">
        <ClassCover lesson={lesson} lazy />
      </div>
      <div className="class-card-copy" lang="ru">
        <p className="class-label" id={`class-number-${lesson.id}`}>
          {lesson.label}
        </p>
        {lesson.chineseTitle && (
          <p className="class-topic" lang="zh-Hans">
            {lesson.chineseTitle}
          </p>
        )}
        <h2 id={titleId}>
          <ClassText text={lesson.title} />
        </h2>
      </div>
      <nav
        className="class-card-actions"
        aria-labelledby={`class-number-${lesson.id}`}
      >
        <Link
          className="class-action class-action-lesson"
          to={classPath(lesson.id)}
        >
          <WriteIcon name="layers" />
          {t.classLessonMaterial}
        </Link>
        {practice?.directions.map((direction) => (
          <PracticeLinks
            key={direction}
            lesson={lesson}
            direction={direction}
            parts={practice.parts}
            results={progress.classPractice ?? {}}
          />
        ))}
        {practice && practice.words > 0 && (
          <WritingLinks
            lesson={lesson}
            parts={practice.parts}
            results={progress.classPractice ?? {}}
          />
        )}
        {practice?.directions.length ? <MistakesLink lesson={lesson} /> : null}
      </nav>
    </article>
  );
}

// Every class as a card with its material, practice, writing and mistakes.
export default function ClassCatalog() {
  return (
    <>
      <header className="classes-banner">
        <h1>{t.myClasses}</h1>
        <p>{t.myClassesDescription}</p>
        <ClassProgressBackup />
      </header>
      {classLessons.length ? (
        <ul className="class-list" role="list">
          {classLessons.map((lesson) => (
            <li key={lesson.id}>
              <ClassCatalogCard lesson={lesson} />
            </li>
          ))}
        </ul>
      ) : (
        <p>{t.noClasses}</p>
      )}
    </>
  );
}
