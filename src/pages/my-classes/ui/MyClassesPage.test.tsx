// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import {
  classLessons,
  loadClassLesson,
  type ClassLesson,
  type ClassBlock,
} from '@/entities/class-lesson/model/classLessons.ts';
import { classHskCoverage } from '@/entities/class-lesson/model/classHsk.ts';
import {
  canPracticeClass,
  classTranslationParts,
  classTranslationWords,
} from '@/entities/class-lesson/model/classTranslation.ts';
import { legacyClassMistakes } from '@/entities/practice/index.ts';
import {
  classCardsPath,
  classMistakesPath,
  classTranslationPath,
  classWritingPath,
} from '@/shared/config/paths.ts';
import { practiceKey } from '@/entities/practice/model/progress.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import { romanNumeral } from '@/shared/lib/format/roman.ts';
import MyClassesPage, {
  ClassLessonPage,
} from '@/pages/my-classes/ui/MyClassesPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import {
  nextFrame,
  stubDialog,
  stubScrollIntoView,
} from '@/shared/lib/test/dom.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

// The lesson page shows the full notes, loaded per lesson: load them all before rendering,
// so the page renders at once.
const fullLessons = (
  await Promise.all(classLessons.map(({ id }) => loadClassLesson(id)))
).filter((lesson): lesson is ClassLesson => lesson !== undefined);

function renderClasses(entry: string) {
  return renderRoute(
    [
      { path: '/my-classes', element: <MyClassesPage /> },
      { path: '/my-classes/:lesson', element: <ClassLessonPage /> },
    ],
    entry,
  );
}

const hasAnswers = (blocks: ClassBlock[]): boolean =>
  blocks.some(
    (block) =>
      block.type === 'answers' ||
      (block.type === 'numbered' && !!block.answers),
  );

let scrolled: ReturnType<typeof stubScrollIntoView>;

beforeEach(() => {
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
  expect(screen.queryByRole('link', { name: /阅读/ })).toBeNull();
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

it('shows the progress of each lesson on its card', () => {
  _seedProgress({ classPractice: { '1:zh-en:1': 4, '1:en-zh:1': 3 } });
  renderClasses('/my-classes');
  const progress = document.getElementById('class-progress-1');
  expect(progress?.textContent).toMatch(/^1\/\d+ exercisesWriting 0\/\d+$/);
  stubDialog();
  fireEvent.click(screen.getByRole('button', { name: t.medals.rulesTitle }));
  const rules = screen.getByRole('dialog', { name: t.medals.rulesTitle });
  expect(rules.textContent).toContain(t.medals.fourRule(74));
  expect(rules.textContent).toContain(t.medals.platinumRule(4));
  fireEvent.click(screen.getByRole('button', { name: t.medals.gotIt }));
  expect(screen.queryByRole('dialog')).toBeNull();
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
  const first = fullLessons[0]!;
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

it('shows one section at a time, with previous and next links', async () => {
  const lesson = fullLessons.find((l) => l.sections.length > 2)!;
  const [first, second, third] = lesson.sections;
  const { router } = renderClasses(`/my-classes/${lesson.id}`);
  const shown = () =>
    [...document.querySelectorAll('section.class-section[id]')].map(
      (s) => s.id,
    );
  const menuLink = (anchor: string) =>
    document.querySelector(
      `.class-section-menu a[href="/my-classes/${lesson.id}#${anchor}"]`,
    )!;
  const pager = () =>
    screen.getByRole('navigation', { name: t.classSectionPages });

  expect(shown()).toEqual([first!.anchor]);
  expect(menuLink(first!.anchor).getAttribute('aria-current')).toBe('page');
  expect(pager().textContent).toContain(
    t.classSectionPage(1, lesson.sections.length),
  );
  expect(pager().querySelector('a[rel="prev"]')).toBeNull();

  act(() => {
    fireEvent.click(pager().querySelector('a[rel="next"]')!);
  });
  await act(nextFrame);
  expect(router.state.location.hash).toBe(`#${second!.anchor}`);
  expect(shown()).toEqual([second!.anchor]);
  expect(menuLink(second!.anchor).getAttribute('aria-current')).toBe('page');
  expect(menuLink(first!.anchor).getAttribute('aria-current')).toBeNull();
  expect(scrolled.mock.contexts.at(-1)).toBe(
    document.getElementById(second!.anchor),
  );
  expect(pager().querySelector('a[rel="prev"]')!.getAttribute('href')).toBe(
    `/my-classes/${lesson.id}#${first!.anchor}`,
  );
  expect(pager().querySelector('a[rel="next"]')!.getAttribute('href')).toBe(
    `/my-classes/${lesson.id}#${third!.anchor}`,
  );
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
  const lesson = fullLessons.find((l) =>
    l.sections.some((section) => hasAnswers(section.blocks)),
  )!;
  const section = lesson.sections.find((s) => hasAnswers(s.blocks))!;
  renderClasses(`/my-classes/${lesson.id}#${section.anchor}`);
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
    (lesson) => classTranslationParts(classTranslationWords(lesson)).length > 1,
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
  parts.forEach((words, i) => {
    const cards = screen.getByRole('link', {
      name: t.classTranslationPart(t.flashcards.title, romanNumeral(i + 1)),
    });
    expect(cards.getAttribute('href')).toBe(classCardsPath(long.id, i + 1));
    expect(cards.textContent).toContain(t.lessonWords(words.length));
  });
});

it('links to the class queue and shows its pending repetitions', () => {
  const lesson = classLessons[0]!;
  const word = classTranslationWords(lesson)[0]!.w;
  _seedProgress({ mistakes: legacyClassMistakes({ [lesson.id]: [word] }) });
  renderClasses(`/my-classes/${lesson.id}`);
  const link = screen.getByRole('link', { name: /Mistakes: 1 pending/ });
  expect(link.getAttribute('href')).toBe(classMistakesPath(lesson.id));
});

it('shows the saved stars on a practice card', () => {
  const practiced = classLessons.find((item) =>
    canPracticeClass(classTranslationWords(item), 'zh-en'),
  )!;
  const parts = classTranslationParts(classTranslationWords(practiced)).length;
  _seedProgress({
    classPractice: { [practiceKey(practiced.id, 'zh-en', 1)]: 5 },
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

it('offers to print the results above the exercises of a lesson', () => {
  stubDialog();
  renderClasses('/my-classes/3');
  const button = screen.getByRole('button', { name: t.results.print });
  expect(button.nextElementSibling?.className).toContain('class-exercises');
  fireEvent.click(button);
  expect(screen.getByRole('dialog').textContent).toContain(
    t.results.hint(t.lessonN(3)),
  );
});
