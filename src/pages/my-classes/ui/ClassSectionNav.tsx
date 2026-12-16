import { useRef } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import type { ClassLesson } from '@/entities/class-lesson/index.ts';
import ClassText from '@/pages/my-classes/ui/ClassText.tsx';

// The sticky bar over a class: the section on screen and a menu of every section. Sections
// are pages: each menu link opens one through the address fragment.
export default function ClassSectionNav({
  lesson,
  current,
}: {
  lesson: ClassLesson;
  current: ClassLesson['sections'][number] | undefined;
}) {
  const menu = useRef<HTMLDetailsElement>(null);

  if (!lesson.sections.length) return null;

  return (
    <nav className="class-section-nav" aria-label={t.classSections}>
      <span className="class-section-position" lang="ru">
        <strong>{lesson.label}</strong>
        {current && (
          <span>
            <ClassText text={current.title} />
          </span>
        )}
      </span>
      <details
        ref={menu}
        className="class-section-menu"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }}
      >
        <summary>{t.classSectionsMenu}</summary>
        <ul role="list" lang="ru">
          {lesson.sections.map(({ anchor, title }) => (
            <li key={anchor}>
              <Link
                to={{ hash: anchor }}
                aria-current={anchor === current?.anchor ? 'page' : undefined}
                onClick={() => {
                  if (menu.current) menu.current.open = false;
                }}
              >
                <ClassText text={title} />
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
