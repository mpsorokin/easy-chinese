// The content of every chapter, against the real stories and class vocabulary.
import { describe, expect, it } from 'vitest';
import {
  classLessons,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import {
  isRecorded,
  loadStoryLines,
  readingStory,
  storyCover,
  type ReadingLine,
} from '@/entities/story/index.ts';
import {
  checkNeed,
  inRanges,
  linesIn,
  loadChapterTasks,
  pathChapters,
  punctuation,
  STEP_KINDS,
  storyPartOf,
  type PathTask,
} from '@/entities/story-path/index.ts';
import {
  hintOf,
  isQuestionTask,
  pathQuestions,
  taskOf,
} from '@/features/story-path/model/questions.ts';
import { seeded } from '@/shared/lib/test/rng.ts';

const plain = (text: string) => text.replaceAll(punctuation, '');

// The lines a task names.
const linesOf = (task: PathTask): number[] =>
  task.type === 'choice'
    ? [...task.options, task.shows].filter((x) => typeof x === 'number')
    : task.type === 'say'
      ? [...(task.before ?? []), ...(task.original ?? [])]
      : [];

it('has a chapter for each of the 11 classes, with 22 different stories', () => {
  expect(pathChapters.map(({ lesson }) => lesson)).toEqual(
    Array.from({ length: 11 }, (_, index) => index + 1),
  );
  for (const { lesson } of pathChapters)
    expect(classLessons.some(({ id }) => id === lesson)).toBe(true);
  const stories = pathChapters.flatMap(({ main, final }) => [
    main.story,
    final.story,
  ]);
  expect(new Set(stories).size).toBe(22);
  expect(new Set(pathChapters.map(({ seal }) => seal)).size).toBe(11);
  for (const id of stories) {
    const story = readingStory(id);
    expect(story, id).toBeDefined();
    expect(story!.chapters, id).toBeUndefined();
    expect(isRecorded(story!), id).toBe(true);
    expect(storyCover(id), id).toBeTruthy();
  }
});

describe.each(pathChapters)('$id', (chapter) => {
  const load = async () => ({
    tasks: await loadChapterTasks(chapter.id),
    main: await loadStoryLines(chapter.main.story),
    final: await loadStoryLines(chapter.final.story),
  });
  const storyLines = (
    { main, final }: Awaited<ReturnType<typeof load>>,
    step: string,
  ): readonly ReadingLine[] =>
    storyPartOf(chapter, chapter.steps.find(({ id }) => id === step)!.kind) ===
    chapter.final
      ? final
      : main;

  it('has eight steps of several tasks', async () => {
    const { tasks } = await load();
    expect(chapter.steps.map(({ kind }) => kind)).toEqual([...STEP_KINDS]);
    expect(Object.keys(tasks).sort()).toEqual(
      chapter.steps.map(({ id }) => id).sort(),
    );
    const ids = Object.values(tasks).flatMap((list) =>
      list.map(({ id }) => id),
    );
    expect(new Set(ids).size).toBe(ids.length);
    for (const [step, list] of Object.entries(tasks)) {
      expect(list.length, step).toBeGreaterThanOrEqual(2);
      for (const { id } of list) expect(id.startsWith(`${step}/`)).toBe(true);
    }
  });

  it('names lines that are in its stories', async () => {
    const all = await load();
    for (const [part, lines] of [
      [chapter.main, all.main],
      [chapter.final, all.final],
    ] as const)
      for (const [from, to] of part.lines) {
        expect(from).toBeGreaterThanOrEqual(1);
        expect(to).toBeGreaterThanOrEqual(from);
        expect(to).toBeLessThanOrEqual(lines.length);
      }
    for (const [step, list] of Object.entries(all.tasks))
      for (const task of list)
        for (const line of linesOf(task))
          expect(storyLines(all, step)[line - 1], task.id).toBeDefined();
  });

  it('answers every question about a story in the lines of the short reading', async () => {
    const all = await load();
    for (const step of chapter.steps) {
      if (step.kind !== 'plot' && step.kind !== 'scene') continue;
      const { lines } = storyPartOf(chapter, step.kind);
      // Short enough to be another way than the whole story.
      expect(linesIn(lines), step.id).toBeLessThan(
        storyLines(all, step.id).length,
      );
      for (const task of all.tasks[step.id]!)
        for (const line of linesOf(task))
          expect(inRanges(lines, line), `${task.id}: line ${line}`).toBe(true);
    }
  });

  it('asks clear questions', async () => {
    const all = await load();
    const known = new Set(
      classTranslationWords(
        classLessons.find(({ id }) => id === chapter.lesson)!,
      ).map(({ w }) => w),
    );
    for (const task of Object.values(all.tasks).flat()) {
      if (task.type === 'word') expect(known, task.id).toContain(task.word);
      if (task.type === 'choice') {
        expect(task.options.length, task.id).toBeGreaterThanOrEqual(2);
        expect(new Set<string | number>(task.options).size, task.id).toBe(
          task.options.length,
        );
      }
      if (task.type === 'build') {
        const { zh, tiles } = task.answer;
        expect(tiles.join(''), task.id).toBe(plain(zh));
        // Another order uses the same tiles.
        for (const also of task.also)
          expect([...also].sort().join(''), task.id).toBe(
            [...tiles.join('')].sort().join(''),
          );
        for (const tile of task.extra)
          expect(tiles, task.id).not.toContain(tile);
      }
      if (task.type === 'say') {
        expect(task.models.length + (task.original?.length ?? 0)).toBeTruthy();
        // A model answer passes its own checklist and can be made of the tiles.
        for (const { zh } of task.models)
          for (const need of task.needs)
            expect(
              checkNeed(zh, need),
              `${task.id}: ${zh} / ${need.label}`,
            ).toBe('found');
      }
    }
  });

  it('turns every task into a question that names it', async () => {
    const all = await load();
    for (const canHear of [true, false]) {
      const tasks = Object.entries(all.tasks).flatMap(([step, list]) =>
        list
          .filter(isQuestionTask)
          .map((task) => ({ task, lines: storyLines(all, step) })),
      );
      const questions = pathQuestions(
        tasks,
        chapter.lesson,
        canHear,
        seeded(chapter.lesson),
      );
      expect(questions.map(taskOf)).toEqual(tasks.map(({ task }) => task.id));
      questions.forEach((question, index) => {
        const { task, lines } = tasks[index]!;
        if (question.kind === 'choice' && task.type === 'choice') {
          const right = task.options[0]!;
          expect(question.options[question.answer], task.id).toBe(
            typeof right === 'number' ? lines[right - 1]!.zh : right,
          );
          expect(new Set(question.options).size, task.id).toBe(
            question.options.length,
          );
          // A hint does not give the answer away.
          expect(hintOf(task, chapter.lesson) ?? '', task.id).not.toContain(
            question.options[question.answer],
          );
        }
        if (question.kind === 'build')
          expect(question.tiles.join(''), task.id).not.toBe(
            question.cells.join(''),
          );
        if (!canHear)
          expect(question.kind === 'choice' && question.mode === 'listen').toBe(
            false,
          );
      });
    }
  });
});
