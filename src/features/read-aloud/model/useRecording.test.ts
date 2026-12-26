// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useRecording } from '@/features/read-aloud/model/useRecording.ts';

// A fake <audio>: it plays nothing, but reports its state with the same events.
class FakeAudio extends EventTarget {
  static all: FakeAudio[] = [];
  static failure: DOMException | undefined;
  currentTime = 0;
  duration = Number.NaN;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  readyState = 1;
  error: object | null = null;
  paused = true;
  load = vi.fn(() => {
    this.error = null;
  });

  constructor(public src: string) {
    super();
    FakeAudio.all.push(this);
  }

  emit(event: string) {
    act(() => void this.dispatchEvent(new Event(event)));
  }

  play() {
    if (FakeAudio.failure) return Promise.reject(FakeAudio.failure);
    this.paused = false;
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
    this.dispatchEvent(new Event('pause'));
  }
}

const render = () => renderHook(() => useRecording('/story.ogg'));
const audio = () => FakeAudio.all.at(-1)!;

function start() {
  const view = render();
  act(() => view.result.current.play());
  audio().duration = 36;
  audio().emit('durationchange');
  return view;
}

beforeEach(() => {
  FakeAudio.all = [];
  FakeAudio.failure = undefined;
  localStorage.clear();
  vi.stubGlobal('Audio', FakeAudio);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('loads the file only when it is played, and once', () => {
  const { result } = render();
  expect(FakeAudio.all).toEqual([]);
  act(() => result.current.toggle());
  expect(result.current.playing).toBe(true);
  act(() => result.current.toggle());
  expect(result.current.playing).toBe(false);
  act(() => result.current.toggle());
  expect(FakeAudio.all.map((file) => file.src)).toEqual(['/story.ogg']);
});

it('follows the position and the length of the file', () => {
  const { result } = start();
  audio().currentTime = 12.4;
  audio().emit('timeupdate');
  expect(result.current.time).toBe(12.4);
  expect(result.current.duration).toBe(36);
});

it('seeks and skips within the file', () => {
  const { result } = start();
  act(() => result.current.seek(20));
  act(() => result.current.skip(5));
  expect(audio().currentTime).toBe(25);
  expect(result.current.time).toBe(25);
  act(() => result.current.skip(50));
  expect(audio().currentTime).toBe(36);
  act(() => result.current.seek(3));
  act(() => result.current.skip(-5));
  expect(audio().currentTime).toBe(0);
});

it('changes the speed while playing and remembers it', () => {
  const first = start();
  act(() => first.result.current.changeSpeed(0.75));
  expect(audio().playbackRate).toBe(0.75);
  expect(first.result.current.playing).toBe(true);
  first.unmount();
  const { result } = start();
  expect(result.current.speed).toBe(0.75);
  expect(audio().playbackRate).toBe(0.75);
  expect(audio().defaultPlaybackRate).toBe(0.75);
});

it('shows a pause made by the system', () => {
  const { result } = start();
  audio().emit('pause');
  expect(result.current.playing).toBe(false);
});

it('reports a file that does not load and tries it again', () => {
  const { result } = start();
  audio().error = {};
  audio().emit('error');
  expect(result.current.error).toBe(true);
  expect(result.current.playing).toBe(false);
  act(() => result.current.play());
  expect(audio().load).toHaveBeenCalledOnce();
  expect(result.current.error).toBe(false);
});

it('reports a refused start, but not one that was paused in time', async () => {
  const { result } = render();
  FakeAudio.failure = new DOMException('', 'AbortError');
  await act(() => Promise.resolve(result.current.play()));
  expect(result.current.error).toBe(false);
  FakeAudio.failure = new DOMException('', 'NotAllowedError');
  await act(() => Promise.resolve(result.current.play()));
  expect(result.current.error).toBe(true);
});

it('stops when the reader closes', () => {
  const { unmount } = start();
  unmount();
  expect(audio().paused).toBe(true);
});

it('plays a piece of the file and stops at its end', () => {
  vi.useFakeTimers();
  try {
    const { result } = start();
    act(() => result.current.playPiece(4, 7));
    expect(audio().currentTime).toBe(4);
    expect(result.current.piece).toEqual({ from: 4, to: 7 });
    audio().currentTime = 6.9;
    act(() => void vi.advanceTimersByTime(100));
    expect(result.current.playing).toBe(true);
    audio().currentTime = 7;
    act(() => void vi.advanceTimersByTime(100));
    expect(result.current.playing).toBe(false);
    // From there on it is the whole file again.
    act(() => result.current.play());
    act(() => void vi.advanceTimersByTime(100));
    expect(result.current.piece).toBeUndefined();
    expect(result.current.playing).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});

it('starts a piece at its place when the file has not loaded yet', () => {
  const { result } = render();
  act(() => result.current.play());
  audio().readyState = 0;
  act(() => result.current.playPiece(4, 7));
  audio().currentTime = 0; // a browser that forgets the place while loading
  audio().emit('loadedmetadata');
  expect(audio().currentTime).toBe(4);
});

it('plays several files one after another with one element', () => {
  const files = ['/1.ogg', '/2.ogg'];
  const { result } = renderHook(() => useRecording(files));
  act(() => result.current.play());
  expect(result.current.track).toBe(0);
  audio().emit('pause');
  audio().emit('ended');
  expect(result.current.track).toBe(1);
  expect(result.current.playing).toBe(true);
  expect(audio().src).toBe('/2.ogg');
  // After the last one the first one waits to be played again.
  audio().emit('pause');
  audio().emit('ended');
  expect(result.current.track).toBe(0);
  expect(result.current.playing).toBe(false);
  act(() => result.current.playTrack(1));
  expect(result.current.track).toBe(1);
  expect(audio().src).toBe('/2.ogg');
  expect(FakeAudio.all).toHaveLength(1);
});
