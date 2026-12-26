// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  _resetProgressCache,
  getProgress,
  practiceKey,
  savePractice,
} from '@/entities/practice/index.ts';
import { readingStory } from '@/entities/story/index.ts';
import { storyProgress } from '@/features/story-practice/index.ts';
import { StoryWritingPage } from '@/pages/class-translation/ui/ClassWritingPage.tsx';
import { t } from '@/shared/i18n/index.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const ID = 'ordering-at-a-chinese-cafe';
const renderWriting = (entry: string) =>
  renderRoute(
    [
      {
        path: '/reading/:folder/:story/write/:part?',
        element: <StoryWritingPage />,
      },
      { path: '/reading/:folder/:story', element: <p>menu</p> },
    ],
    entry,
  );

afterEach(() => {
  cleanup();
  localStorage.clear();
  _resetProgressCache();
});

it('opens the copybook of a topic of a long text only', () => {
  renderWriting(`/reading/long-text/${ID}/write/2`);
  expect(screen.getByText(t.classWritingInstruction)).toBeTruthy();
  for (const entry of [
    `/reading/long-text/${ID}/write/9`,
    '/reading/hsk-0/my-new-friend/write/1',
  ]) {
    cleanup();
    renderWriting(entry);
    expect(screen.getByText('menu')).toBeTruthy();
  }
});

it('keeps the stars of the copybook, counted apart from the exercises', () => {
  savePractice('story', practiceKey(ID, 'write', 2), 5, {
    right: 20,
    total: 20,
  });
  _resetProgressCache(); // read back from the storage
  const story = readingStory(ID)!;
  const topics = story.topics!.length;
  expect(storyProgress(story, getProgress())).toMatchObject({
    done: 0,
    total: 5 * topics, // five exercises each, writing aside
    writing: { done: 1, total: topics },
  });
});
