// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  coursePart,
  courseLesson,
} from '@/entities/course/model/courseLessons.ts';
import { STEPS } from '@/pages/copybook/model/steps.ts';
import { NEXT_STEP_DELAY } from '@/pages/copybook/model/useCopybook.ts';
import type { AttemptComplete } from '@/entities/hanzi/model/writer.ts';
import { _resetProgressCache } from '@/entities/practice/model/progressStore.ts';
import { t } from '@/shared/i18n/en.ts';
import CopybookScreen, {
  CourseCopybookScreen,
  RadicalCopybookScreen,
  TopicCopybookScreen,
} from '@/pages/copybook/ui/CopybookScreen.tsx';

// The writing cell is replaced by a button that reports a clean attempt.
vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: ({
    onComplete,
    children,
  }: {
    onComplete: (r: AttemptComplete) => void;
    children: ReactNode;
  }) => (
    <div>
      <button
        type="button"
        data-testid="write"
        onClick={() => onComplete({ totalMistakes: 0, paths: [] })}
      />
      {children}
    </div>
  ),
}));
// jsdom has no canvas: the stroke drawings are left out.
vi.mock('@/pages/copybook/ui/CopybookSteps.tsx', () => ({
  default: () => null,
}));
vi.mock('@/entities/hanzi/ui/StrokeOrder.tsx', () => ({
  default: () => null,
}));
vi.mock('@/entities/hanzi/model/useCharData.ts', () => ({
  useCharData: () => ({
    status: 'ready',
    data: { strokes: ['M0 0'], medians: [[]] },
    retry: () => {},
  }),
}));

const chars = coursePart(courseLesson('1')!, 1)!.map((e) => e.c);

function renderPart() {
  const router = createMemoryRouter(
    [
      {
        path: '/hsk/:level/lessons/:lesson/write/:part',
        element: <CourseCopybookScreen />,
      },
    ],
    { initialEntries: ['/hsk/1/lessons/1/write/1'] },
  );
  return render(<RouterProvider router={router} />).container;
}

// The header arrows (the word strip has arrows with the same labels).
const arrow = (label: string) =>
  document.querySelector<HTMLButtonElement>(
    `.write-header > button[aria-label="${label}"]`,
  )!;
const glyph = (c: HTMLElement) => c.querySelector('.write-glyph')!.textContent;

// Every step of the open character, then the summary's next button.
function writeChar() {
  for (let i = 0; i < STEPS.length; i++) {
    fireEvent.click(screen.getByTestId('write'));
    act(() => {
      vi.advanceTimersByTime(NEXT_STEP_DELAY);
    });
  }
}

describe('course copybook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    _resetProgressCache();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('has more than one character to test with', () => {
    expect(chars.length).toBeGreaterThan(1);
  });

  it('ends the set after the last character instead of starting over', () => {
    const c = renderPart();
    expect(glyph(c)).toBe(chars[0]);
    expect(arrow(t.prev)).toHaveProperty('disabled', true);

    chars.forEach((ch, i) => {
      expect(glyph(c)).toBe(ch);
      writeChar();
      const last = i === chars.length - 1;
      fireEvent.click(
        screen.getByText(last ? t.finishSet : t.nextArrow, {
          selector: '.copybook-summary button',
        }),
      );
    });

    expect(screen.getByText(t.setDoneTitle)).toBeTruthy();
    expect(c.querySelector('.write-glyph')).toBeNull();

    // "Write again" starts a new pass at the first character.
    fireEvent.click(screen.getByText(t.setWriteAgain));
    expect(glyph(c)).toBe(chars[0]);
  });

  it('comes back to a skipped character after the last one', () => {
    const c = renderPart();
    // Skip the first character with the arrow, then write the rest.
    fireEvent.click(arrow(t.next));
    for (const ch of chars.slice(1)) {
      expect(glyph(c)).toBe(ch);
      writeChar();
      fireEvent.click(
        screen.getByText(t.nextArrow, { selector: '.copybook-summary button' }),
      );
    }
    expect(glyph(c)).toBe(chars[0]);
    expect(arrow(t.next)).toHaveProperty('disabled', false);
  });

  it('disables the next arrow on the last character', () => {
    const c = renderPart();
    for (let i = 1; i < chars.length; i++) fireEvent.click(arrow(t.next));
    expect(glyph(c)).toBe(chars.at(-1));
    expect(arrow(t.next)).toHaveProperty('disabled', true);
    fireEvent.click(arrow(t.next));
    expect(glyph(c)).toBe(chars.at(-1));
  });

  it('reopens the stored character and stores every move', () => {
    const key = 'hanzi:last:c1:1:1';
    localStorage.setItem(key, JSON.stringify(chars[1]));
    const c = renderPart();
    expect(glyph(c)).toBe(chars[1]);
    fireEvent.click(arrow(t.prev));
    expect(glyph(c)).toBe(chars[0]);
    expect(localStorage.getItem(key)).toBe(JSON.stringify(chars[0]));
  });

  it('keeps its own open character when another tab moves on', () => {
    const key = 'hanzi:last:c1:1:1';
    const c = renderPart();
    expect(glyph(c)).toBe(chars[0]);
    act(() => {
      localStorage.setItem(key, JSON.stringify(chars[1]));
      window.dispatchEvent(new StorageEvent('storage', { key }));
    });
    expect(glyph(c)).toBe(chars[0]);
  });

  it('returns to the journey map when the part was opened from it', () => {
    renderPartFrom('/hsk/1/lessons/1/write/1?from=journey');
    expect(screen.getByRole('link', { name: t.journey.toMap })).toBeTruthy();
  });

  it('sends a missing level, lesson or part back', () => {
    expect(
      renderPartFrom('/hsk/9/lessons/1/write/1').router.state.location.pathname,
    ).toBe('/');
    cleanup();
    expect(
      renderPartFrom('/hsk/1/lessons/99/write/1').router.state.location,
    ).toMatchObject({ pathname: '/hsk/1', search: '?tab=lessons' });
    cleanup();
    expect(
      renderPartFrom('/hsk/1/lessons/1/write/99').router.state.location
        .pathname,
    ).toBe('/hsk/1/lessons/1');
  });
});

function renderPartFrom(entry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/hsk/:level/lessons/:lesson/write/:part',
        element: <CourseCopybookScreen />,
      },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>level</p> },
      { path: '/hsk/:level/lessons', element: <p>lessons</p> },
      { path: '/hsk/:level/lessons/:lesson', element: <p>lesson</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

function renderRoute(
  entry: string | { pathname: string; state?: unknown },
  path: string,
  element: ReactNode,
) {
  const router = createMemoryRouter(
    [
      { path, element },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>level</p> },
      { path: '/hsk/:level/topics/:lesson', element: <p>topic</p> },
      { path: '/radicals', element: <p>radicals</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

describe('other copybooks', () => {
  beforeEach(() => {
    localStorage.clear();
    _resetProgressCache();
  });
  afterEach(cleanup);

  it('opens the whole deck and wraps around it', () => {
    const { container } = renderRoute(
      '/write',
      '/write/:level?',
      <CopybookScreen />,
    );
    const first = glyph(container);
    fireEvent.click(arrow(t.next));
    expect(glyph(container)).not.toBe(first);
    fireEvent.click(arrow(t.prev));
    expect(glyph(container)).toBe(first);
    expect(screen.getByRole('link', { name: t.homeLabel })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.options.grid.tian }));
    fireEvent.click(
      screen.getByRole('button', { name: t.options.strict[1.5] }),
    );
    fireEvent.click(screen.getByRole('button', { name: t.options.hint[0] }));
    fireEvent.click(screen.getByRole('button', { name: t.options.speed[0.5] }));
    expect(
      screen.getByRole('button', { name: t.options.grid.tian }).className,
    ).toContain('on');
  });

  it('opens one level, a chosen set, or leaves when the set is empty', () => {
    renderRoute('/write/1', '/write/:level?', <CopybookScreen />);
    expect(screen.getByRole('link', { name: t.levelTitle('1') })).toBeTruthy();
    cleanup();

    renderRoute(
      '/write/1?set=人&from=write',
      '/write/:level?',
      <CopybookScreen />,
    );
    expect(screen.getByText('人')).toBeTruthy();
    expect(screen.getByRole('link', { name: t.freeWrite })).toBeTruthy();
    cleanup();

    renderRoute('/write/1?set=人', '/write/:level?', <CopybookScreen />);
    expect(screen.getByRole('link', { name: t.tabAllChars })).toBeTruthy();
    cleanup();

    const empty = renderRoute(
      '/write/1?set=',
      '/write/:level?',
      <CopybookScreen />,
    );
    expect(empty.router.state.location.pathname).toBe('/hsk/1');
    cleanup();

    const unknown = renderRoute(
      '/write/2',
      '/write/:level?',
      <CopybookScreen />,
    );
    expect(unknown.router.state.location.pathname).toBe('/');
  });

  it('opens a topic and a radical, including a requested start character', () => {
    const topic = renderRoute(
      '/hsk/1/topics/1/write',
      '/hsk/:level/topics/:lesson/write',
      <TopicCopybookScreen />,
    );
    expect(glyph(topic.container)).toBe('一');
    expect(screen.getByRole('link', { name: t.lessonN(1) })).toBeTruthy();
    cleanup();

    const missing = renderRoute(
      '/hsk/1/topics/999/write',
      '/hsk/:level/topics/:lesson/write',
      <TopicCopybookScreen />,
    );
    expect(missing.router.state.location.pathname).toBe('/hsk/1');
    cleanup();

    const badStart = renderRoute(
      { pathname: '/radicals/yan/write', state: { start: 'nope' } },
      '/radicals/:radical/write',
      <RadicalCopybookScreen />,
    );
    expect(glyph(badStart.container)).toBe('说');
    cleanup();

    const radical = renderRoute(
      { pathname: '/radicals/yan/write', state: { start: '话' } },
      '/radicals/:radical/write',
      <RadicalCopybookScreen />,
    );
    expect(glyph(radical.container)).toBe('话');
    cleanup();

    const gone = renderRoute(
      '/radicals/nope/write',
      '/radicals/:radical/write',
      <RadicalCopybookScreen />,
    );
    expect(gone.router.state.location.pathname).toBe('/radicals');
  });
});
