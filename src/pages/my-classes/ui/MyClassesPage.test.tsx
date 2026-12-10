// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { ClassBlock } from '@/entities/class-lesson/model/classLessons.ts';
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classHskCoverage } from '@/entities/class-lesson/model/classHsk.ts';
import {
  canPracticeClass,
  classTranslationParts,
  classTranslationWords,
  PART_MAX,
} from '@/entities/class-lesson/model/classTranslation.ts';
import {
  addClassMistakes,
  removeClassMistakes,
  resetClassMistakes,
} from '@/entities/class-lesson/model/classMistakes.ts';
import {
  classMistakesPath,
  classTranslationPath,
  classWritingPath,
} from '@/shared/config/paths.ts';
import { classPracticeKey } from '@/entities/practice/model/progress.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import { romanNumeral } from '@/shared/lib/roman.ts';
import MyClassesPage, {
  ClassLessonPage,
} from '@/pages/my-classes/ui/MyClassesPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import {
  nextFrame,
  stubRect,
  stubScrollIntoView,
} from '@/shared/lib/testDom.ts';

function renderClasses(entry: string) {
  const router = createMemoryRouter(
    [
      { path: '/my-classes', element: <MyClassesPage /> },
      { path: '/my-classes/:lesson', element: <ClassLessonPage /> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

const hasAnswers = (blocks: ClassBlock[]): boolean =>
  blocks.some(
    (block) =>
      block.type === 'answers' ||
      (block.type === 'numbered' && !!block.answers),
  );

let scrolled: ReturnType<typeof stubScrollIntoView>;

beforeEach(() => {
  localStorage.clear();
  scrolled = stubScrollIntoView();
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
  _resetProgressCache();
});

it('lists every class with English and Chinese summaries and a link to its lesson', () => {
  renderClasses('/my-classes');
  expect(screen.getByRole('heading', { name: t.myClasses })).toBeTruthy();
  expect(screen.getByRole('link', { name: /阅读/ })).toBeTruthy();
  const first = classLessons[0]!;
  expect(screen.getByText(t.lessonN(first.id))).toBeTruthy();
  expect(screen.queryByText(first.label)).toBeNull();
  expect(
    screen.getAllByRole('link', { name: new RegExp(t.classOpenLesson) }),
  ).toHaveLength(classLessons.length);
  for (const language of ['en', 'zh-Hans']) {
    expect(
      document.querySelectorAll(`.class-card-summary p[lang="${language}"]`),
    ).toHaveLength(classLessons.length);
  }
  expect(
    screen.queryByRole('link', { name: t.classTranslation['zh-en'] }),
  ).toBeNull();
});

it('shows how many class words each HSK level lists', () => {
  renderClasses('/my-classes');
  const { words, levels } = classHskCoverage();
  const stats = screen.getByRole('group', { name: t.classHsk.label });

  expect(stats.textContent).toContain(`${t.classHsk.words}${words}`);
  for (const { id, found, total } of levels)
    expect(stats.textContent).toContain(t.classHsk.coverage(found, total, id));
});

it('sends an unknown class back to the catalog', () => {
  const { router } = renderClasses('/my-classes/99999');
  expect(router.state.location.pathname).toBe('/my-classes');
});

it('shows a lesson and scrolls to the section in the address', async () => {
  const first = classLessons[0]!;
  const target = first.sections[0]!.anchor;
  renderClasses(`/my-classes/${first.id}#${target}`);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
    first.title.replace(/\*/g, ''),
  );
  expect(
    screen.getByRole('navigation', { name: t.classNeighbors }),
  ).toBeTruthy();
  expect(screen.queryByRole('link', { name: /阅读/ })).toBeNull();

  await act(nextFrame);
  expect(scrolled).toHaveBeenCalledOnce();
  expect(scrolled.mock.contexts[0]).toBe(document.getElementById(target));
});

it('marks the section in the address once the page is scrolled', async () => {
  const lesson = classLessons.find((l) => l.sections.length > 1)!;
  const [first, second] = lesson.sections;
  renderClasses(`/my-classes/${lesson.id}`);
  const menuLink = (anchor: string) =>
    document.querySelector(`.class-section-menu a[href="#${anchor}"]`)!;

  // jsdom has no layout, so the page always counts as scrolled to the bottom: the last
  // section is current unless the address points at one still below the bar.
  window.location.hash = `#${second!.anchor}`;
  stubRect(document.getElementById(second!.anchor)!, 400);
  await act(async () => {
    fireEvent.scroll(window);
    await nextFrame();
  });
  expect(menuLink(second!.anchor).getAttribute('aria-current')).toBe(
    'location',
  );
  expect(menuLink(first!.anchor).getAttribute('aria-current')).toBeNull();
});

it('closes the section menu on Escape and after picking a section', () => {
  const first = classLessons[0]!;
  renderClasses(`/my-classes/${first.id}`);
  const menu = screen
    .getByText(t.classSectionsMenu)
    .closest('details') as HTMLDetailsElement;

  menu.open = true;
  fireEvent.keyDown(menu, { key: 'Escape' });
  expect(menu.open).toBe(false);

  menu.open = true;
  fireEvent.click(menu.querySelector('a')!);
  expect(menu.open).toBe(false);
});

it('reveals the answers of an exercise', () => {
  const lesson = classLessons.find((l) =>
    l.sections.some((section) => hasAnswers(section.blocks)),
  )!;
  renderClasses(`/my-classes/${lesson.id}`);
  const show = screen.getAllByText(t.classShowAnswers)[0]!;
  const answers = show.closest('details')!;
  expect(answers.open).toBe(false);
  fireEvent.click(show);
  expect(answers.open).toBe(true);
});

it('links the last class back to the previous one only', () => {
  const last = classLessons[classLessons.length - 1]!;
  const previous = classLessons[classLessons.length - 2]!;
  renderClasses(`/my-classes/${last.id}`);
  const neighbours = screen.getByRole('navigation', {
    name: t.classNeighbors,
  });
  const links = [...neighbours.querySelectorAll('a')].map((a) =>
    a.getAttribute('href'),
  );
  expect(links).toEqual([expect.stringContaining(String(previous.id))]);
});

it('splits the practice of a long class into numbered parts', () => {
  const long = classLessons.find(
    (lesson) => classTranslationWords(lesson).length > PART_MAX,
  );
  if (!long) return;
  renderClasses(`/my-classes/${long.id}`);
  const parts = classTranslationParts(classTranslationWords(long));
  const name = t.classTranslationPart(
    t.classTranslation['zh-en'],
    romanNumeral(parts.length),
  );
  const links = screen
    .getAllByRole('link', { name })
    .map((link) => link.getAttribute('href'));
  expect(links).toContain(classTranslationPath(long.id, 'zh-en', parts.length));
});

it('opens the mistakes of a class once it has some', () => {
  const lesson = classLessons[0]!;
  resetClassMistakes();
  renderClasses(`/my-classes/${lesson.id}`);
  expect(screen.queryByRole('link', { name: /Mistakes/ })).toBeNull();
  cleanup();

  const word = classTranslationWords(lesson)[0]!.w;
  act(() => addClassMistakes(lesson.id, [word, 'not a word']));
  renderClasses(`/my-classes/${lesson.id}`);
  const link = screen.getByRole('link', { name: /Mistakes: 1 word/ });
  expect(link.getAttribute('href')).toBe(classMistakesPath(lesson.id));
  act(() => removeClassMistakes(lesson.id, [word, 'not a word']));
});

it('shows the saved stars on a practice card', () => {
  const practiced = classLessons.find((item) =>
    canPracticeClass(classTranslationWords(item), 'zh-en'),
  )!;
  const parts = classTranslationParts(classTranslationWords(practiced)).length;
  _seedProgress({
    classPractice: { [classPracticeKey(practiced.id, 'zh-en', 1)]: 5 },
  });
  renderClasses(`/my-classes/${practiced.id}`);
  const href = classTranslationPath(
    practiced.id,
    'zh-en',
    parts > 1 ? 1 : undefined,
  );
  expect(
    document
      .querySelector(`a[href="${href}"]`)
      ?.getAttribute('aria-description'),
  ).toBe('5 out of 5 stars');
});

it('links the copybook from the lesson page', () => {
  const first = classLessons[0]!;
  renderClasses(`/my-classes/${first.id}`);
  expect(
    screen
      .getAllByRole('link', { name: t.classWriting })
      .map((link) => link.getAttribute('href')),
  ).toContain(classWritingPath(first.id));
});
