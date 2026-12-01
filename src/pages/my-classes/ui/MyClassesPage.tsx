import { useEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { classPracticeKey, useProgress } from '@/entities/progress/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import family from '@/shared/art/lesson/level/family.webp';
import greetings from '@/shared/art/lesson/level/introductions.webp';
import hills from '@/shared/art/lesson/level/hills.webp';
import library from '@/shared/art/lesson/level/library.webp';
import grammar from '@/shared/art/lesson/level/function-words.webp';
import people from '@/shared/art/lesson/level/people.webp';
import speaking from '@/shared/art/lesson/level/speaking.webp';
import writing from '@/shared/art/lesson/exercises/calligraphy.webp';
import {
  CLASS_WRITING,
  classesPath,
  classMistakesPath,
  classWritingPath,
  classPath,
  classTranslationPath,
  readingPath,
  translationDirections,
  type TranslationDirection,
} from '@/shared/config/index.ts';
import ClassBlocks from '@/pages/my-classes/ui/ClassBlocks.tsx';
import ClassSectionNav from '@/pages/my-classes/ui/ClassSectionNav.tsx';
import ClassText from '@/pages/my-classes/ui/ClassText.tsx';
import {
  classLesson,
  classLessons,
  type ClassLesson,
  type SectionKind,
} from '@/entities/class-lesson/index.ts';
import {
  canPracticeClass,
  classTranslationParts,
  classTranslationWords,
  useClassMistakes,
} from '@/entities/class-lesson/index.ts';
import '@/pages/my-classes/ui/myClasses.css';

const covers = new Map([
  [1, greetings],
  [2, family],
  [3, people],
  [4, library],
]);
const sectionArt: Partial<Record<SectionKind, string>> = {
  grammar,
  dialogues: speaking,
  writing,
};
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
            <span>
              {direction === 'en-zh'
                ? 'English'
                : direction === 'listen-en'
                  ? 'Audio'
                  : 'Chinese'}{' '}
              →
            </span>
            <span>
              {direction === 'en-zh' ? 'Chinese' : 'English'}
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

function ClassCover({ lesson }: { lesson: ClassLesson }) {
  return (
    <img
      className="class-cover"
      src={covers.get(lesson.id) ?? hills}
      alt=""
      decoding="async"
    />
  );
}

function ClassCatalogCard({ lesson }: { lesson: ClassLesson }) {
  const titleId = `class-title-${lesson.id}`;
  const practice = practiceModes.get(lesson.id);
  const { progress } = useProgress();

  return (
    <article className="class-card" aria-labelledby={titleId}>
      <div className="class-card-scene">
        <ClassCover lesson={lesson} />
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

function ClassCatalog() {
  return (
    <>
      <header className="classes-banner">
        <h1>{t.myClasses}</h1>
        <p>{t.myClassesDescription}</p>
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

function ClassLessonView({ lesson }: { lesson: ClassLesson }) {
  const { hash } = useLocation();
  const index = classLessons.indexOf(lesson);
  const previous = classLessons[index - 1];
  const next = classLessons[index + 1];

  useEffect(() => {
    const target = lesson.sections.find(({ anchor }) => `#${anchor}` === hash);
    if (!target) return;
    // The browser can try the fragment before the lazy lesson page has rendered.
    const frame = requestAnimationFrame(() => {
      document.getElementById(target.anchor)?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, lesson.sections]);

  return (
    <>
      <header className="classes-banner class-intro" lang="ru">
        <div className="class-intro-title">
          <div>
            <p className="class-label">
              {lesson.label}
              <span lang="zh-Hans">{lesson.hanzi}</span>
              <span lang="zh-Latn-pinyin">{lesson.pinyin}</span>
            </p>
            <h1>
              {lesson.chineseTitle && (
                <span className="class-topic" lang="zh-Hans">
                  {lesson.chineseTitle}
                </span>
              )}
              <ClassText text={lesson.title} />
            </h1>
          </div>
          <ClassCover lesson={lesson} />
        </div>
        <ClassBlocks blocks={lesson.intro} />
      </header>

      <ClassSectionNav lesson={lesson} />

      {lesson.sections.map(({ anchor, title, kind, blocks }) => {
        const art = sectionArt[kind];
        return (
          <section
            key={anchor}
            id={anchor}
            tabIndex={-1}
            className="class-section"
            lang="ru"
            aria-labelledby={`${anchor}-title`}
          >
            <header className="class-section-head">
              <h2 id={`${anchor}-title`}>
                <ClassText text={title} />
              </h2>
              {art && <img src={art} alt="" loading="lazy" decoding="async" />}
            </header>
            <ClassBlocks blocks={blocks} />
          </section>
        );
      })}

      {(previous || next) && (
        <nav className="class-neighbors" aria-label={t.classNeighbors}>
          {previous && (
            <Link to={classPath(previous.id)} lang="ru">
              {previous.label} · {previous.chineseTitle ?? previous.title}
            </Link>
          )}
          {next && (
            <Link to={classPath(next.id)} lang="ru">
              {next.label} · {next.chineseTitle ?? next.title}
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function MyClassesPage() {
  const { lesson: id } = useParams();
  const lesson = classLesson(id);
  if (id && !lesson) return <Navigate to={classesPath} replace />;

  return (
    <main className="app page-frame my-classes">
      <PageToolbar
        back={{
          to: lesson ? classesPath : '/',
          children: lesson ? t.myClasses : t.homeLabel,
        }}
      >
        {!lesson && (
          <Link className="back-link classes-reading-link" to={readingPath}>
            {t.reading} <span lang="zh-Hans">阅读</span>
          </Link>
        )}
      </PageToolbar>
      {lesson ? (
        <ClassLessonView key={lesson.id} lesson={lesson} />
      ) : (
        <ClassCatalog />
      )}
    </main>
  );
}
