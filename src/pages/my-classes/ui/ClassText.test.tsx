// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import {
  COURSE_LEVEL,
  courseLessonPath,
  levelLessonsPath,
} from '@/shared/config/paths.ts';
import ClassText from '@/pages/my-classes/ui/ClassText.tsx';

const notes = import.meta.glob<string>('/private-lesson-content/lesson*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const renderText = (text: string) =>
  render(
    <MemoryRouter>
      <ClassText text={text} />
    </MemoryRouter>,
  );

it('opens a course lesson from its source file, old or current folder', () => {
  renderText(
    '[Lesson 1](../src/entities/course/data/lesson1.ts) and [Lesson 2](../src/data/lessons/lesson2.ts)',
  );
  expect(
    screen.getByRole('link', { name: 'Lesson 1' }).getAttribute('href'),
  ).toBe(courseLessonPath(COURSE_LEVEL, 1));
  expect(
    screen.getByRole('link', { name: 'Lesson 2' }).getAttribute('href'),
  ).toBe(courseLessonPath(COURSE_LEVEL, 2));
});

it('opens the lesson list from the folder and keeps only the label elsewhere', () => {
  const { container } = renderText(
    '[Lessons 2–5](../src/entities/course/data/) · [Other](https://example.com)',
  );
  expect(
    screen.getByRole('link', { name: 'Lessons 2–5' }).getAttribute('href'),
  ).toBe(levelLessonsPath(COURSE_LEVEL));
  expect(screen.queryByRole('link', { name: 'Other' })).toBeNull();
  expect(container.textContent).toContain('Other');
});

it('shows both kinds of italics and leaves the gaps of an exercise alone', () => {
  const { container } = renderText(
    '**老师** (_lǎoshī_), *nǐ hǎo*: 请______，请______。',
  );
  expect(
    [...container.querySelectorAll('em')].map((em) => em.textContent),
  ).toEqual(['lǎoshī', 'nǐ hǎo']);
  expect(container.textContent).toBe(
    '老师 (lǎoshī), nǐ hǎo: 请______，请______。',
  );
});

it('shows no raw Markdown links or italics in any class notes', () => {
  const files = Object.values(notes);
  expect(files.length).toBeGreaterThan(0);
  for (const line of files.flatMap((text) => text.split('\n'))) {
    const { container } = renderText(line);
    expect(container.textContent).not.toMatch(/\]\(/);
    // A single underscore at the edge of a word: gaps have several, file names have it inside.
    expect(container.textContent).not.toMatch(
      /(?<![_\p{L}\p{N}])_(?!_)|(?<!_)_(?![_\p{L}\p{N}])/u,
    );
    cleanup();
  }
});
