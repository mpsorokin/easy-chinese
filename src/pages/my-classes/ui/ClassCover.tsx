import family from '@/shared/art/lesson/level/family.webp';
import greetings from '@/shared/art/lesson/level/introductions.webp';
import hills from '@/shared/art/lesson/level/hills.webp';
import library from '@/shared/art/lesson/level/library.webp';
import people from '@/shared/art/lesson/level/people.webp';
import work from '@/shared/art/lesson/exercises/name-card.webp';
import type { ClassLesson } from '@/entities/class-lesson/index.ts';

const covers = new Map([
  [1, greetings],
  [2, family],
  [3, people],
  [4, library],
  [5, work],
]);

// The picture of a class, on its catalog card and at the top of its page.
export default function ClassCover({ lesson }: { lesson: ClassLesson }) {
  return (
    <img
      className="class-cover"
      src={covers.get(lesson.id) ?? hills}
      alt=""
      decoding="async"
    />
  );
}
