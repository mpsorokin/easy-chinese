import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import grammar from '@/shared/art/lesson/level/function-words.webp';
import speaking from '@/shared/art/lesson/level/speaking.webp';
import writing from '@/shared/art/lesson/exercises/calligraphy.webp';
import { classPath } from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  classLessons,
  type ClassLesson,
  type SectionKind,
} from '@/entities/class-lesson/index.ts';
import { chapterOfLesson } from '@/entities/story-path/index.ts';
import { PathLink } from '@/features/story-path/index.ts';
import { lessonUnit } from '@/features/journey/index.ts';
import ClassBlocks from '@/pages/my-classes/ui/ClassBlocks.tsx';
import ClassCover from '@/pages/my-classes/ui/ClassCover.tsx';
import ClassExercises from '@/pages/my-classes/ui/ClassExercises.tsx';
import ClassSectionNav from '@/pages/my-classes/ui/ClassSectionNav.tsx';
import ClassText from '@/pages/my-classes/ui/ClassText.tsx';

const sectionArt: Partial<Record<SectionKind, string>> = {
  grammar,
  dialogues: speaking,
  writing,
};

// The notes of one class: intro, section links, one section at a time with links to the
// sections around it, and the neighbouring classes. The address fragment names the section.
export default function ClassLessonView({ lesson }: { lesson: ClassLesson }) {
  const { hash } = useLocation();
  const index = classLessons.findIndex(({ id }) => id === lesson.id);
  const previous = classLessons[index - 1];
  const next = classLessons[index + 1];
  const { sections } = lesson;
  const chapter = chapterOfLesson(lesson.id);
  const page = Math.max(
    0,
    sections.findIndex(({ anchor }) => `#${anchor}` === hash),
  );
  const section = sections[page];
  const previousSection = sections[page - 1];
  const nextSection = sections[page + 1];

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

      <ClassSectionNav lesson={lesson} current={section} />

      <ClassExercises unit={lessonUnit(lesson)} />

      {chapter && <PathLink chapter={chapter} title={t.storyPath.tryInStory} />}

      {section && (
        <section
          key={section.anchor}
          id={section.anchor}
          tabIndex={-1}
          className="class-section"
          lang="ru"
          aria-labelledby={`${section.anchor}-title`}
        >
          <header className="class-section-head">
            <h2 id={`${section.anchor}-title`}>
              <ClassText text={section.title} />
            </h2>
            {sectionArt[section.kind] && (
              <img
                src={sectionArt[section.kind]}
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
          </header>
          <ClassBlocks blocks={section.blocks} />
        </section>
      )}

      {sections.length > 1 && (
        <nav className="class-pager" aria-label={t.classSectionPages}>
          {previousSection ? (
            <Link
              className="class-pager-previous"
              to={{ hash: previousSection.anchor }}
              rel="prev"
            >
              <WriteIcon name="back" />
              <span>
                <small>{t.classSectionPrevious}</small>
                <span lang="ru">
                  <ClassText text={previousSection.title} />
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          <span className="class-pager-position">
            {t.classSectionPage(page + 1, sections.length)}
          </span>
          {nextSection ? (
            <Link
              className="class-pager-next"
              to={{ hash: nextSection.anchor }}
              rel="next"
            >
              <span>
                <small>{t.classSectionNext}</small>
                <span lang="ru">
                  <ClassText text={nextSection.title} />
                </span>
              </span>
              <WriteIcon name="arrow" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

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
