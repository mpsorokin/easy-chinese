import activities from '@/shared/art/lesson/level/activities.webp';
import dates from '@/shared/art/lesson/level/dates.webp';
import family from '@/shared/art/lesson/level/family.webp';
import greetings from '@/shared/art/lesson/level/introductions.webp';
import hills from '@/shared/art/lesson/level/hills.webp';
import leisure from '@/shared/art/lesson/level/leisure.webp';
import library from '@/shared/art/lesson/level/library.webp';
import people from '@/shared/art/lesson/level/people.webp';
import politeness from '@/shared/art/lesson/level/politeness.webp';
import school from '@/shared/art/lesson/level/school.webp';
import where from '@/shared/art/lesson/level/where.webp';
import calligraphy from '@/shared/art/lesson/exercises/calligraphy.webp';
import work from '@/shared/art/lesson/exercises/name-card.webp';
import type { ClassLesson } from '@/entities/class-lesson/index.ts';

const covers = new Map([
  [1, greetings],
  [2, family],
  [3, people],
  [4, library],
  [5, work],
  [6, politeness],
  [7, where],
  [8, leisure],
  [9, activities],
  [10, dates],
  [11, school],
  [12, calligraphy],
]);

// The picture of a class, on its catalog card and at the top of its page. Catalog cards
// load lazily; the page's own cover is at the top, so it loads at once.
export default function ClassCover({
  lesson,
  lazy = false,
}: {
  lesson: ClassLesson;
  lazy?: boolean;
}) {
  return (
    <img
      className="class-cover"
      src={covers.get(lesson.id) ?? hills}
      alt=""
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
    />
  );
}
