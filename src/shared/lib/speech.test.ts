// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { speakChinese } from '@/shared/lib/speech.ts';

type Utterance = {
  text: string;
  onstart?: (() => void) | null;
  onend?: (() => void) | null;
  onerror?: ((event: { error: string }) => void) | null;
};

// A stuck engine: speak() is accepted but nothing starts until cancel() is called.
function installSpeech({
  paused = false,
  voices = [] as { lang: string }[],
} = {}) {
  const spoken: Utterance[] = [];
  let queued: Utterance | undefined;
  const synth = {
    paused,
    get pending() {
      return queued !== undefined;
    },
    speaking: false,
    getVoices: () => voices,
    speak: vi.fn((u: Utterance) => {
      spoken.push(u);
      queued = u;
    }),
    cancel: vi.fn(() => {
      const u = queued;
      queued = undefined;
      synth.paused = false;
      u?.onerror?.({ error: 'canceled' });
    }),
    resume: vi.fn(() => {
      synth.paused = false;
    }),
  };
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(public text: string) {}
    },
  );
  vi.stubGlobal('speechSynthesis', synth);
  return { synth, spoken };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('wakes a paused engine before speaking', () => {
  const { synth } = installSpeech({ paused: true });
  speakChinese('你好');
  expect(synth.cancel).toHaveBeenCalled();
  expect(synth.paused).toBe(false);
  expect(synth.speak).toHaveBeenCalledTimes(1);
});

it('restarts the engine once when the utterance never starts', () => {
  const { synth, spoken } = installSpeech();
  const onStop = vi.fn();
  const onEnd = vi.fn();
  speakChinese('你好', { onStop, onEnd });
  vi.advanceTimersByTime(3000);
  expect(synth.cancel).toHaveBeenCalledTimes(1);
  expect(synth.speak).toHaveBeenCalledTimes(2);
  expect(onStop).not.toHaveBeenCalled();
  spoken[1]!.onstart?.();
  spoken[1]!.onend?.();
  expect(onEnd).toHaveBeenCalledTimes(1);
});

it('reports an error when the engine stays silent after the restart', () => {
  installSpeech();
  const onError = vi.fn();
  const onStop = vi.fn();
  speakChinese('你好', { onError, onStop });
  vi.advanceTimersByTime(6000);
  expect(onError).toHaveBeenCalledTimes(1);
  expect(onStop).not.toHaveBeenCalled();
});

it('leaves a started utterance alone', () => {
  const { synth, spoken } = installSpeech();
  speakChinese('你好');
  spoken[0]!.onstart?.();
  vi.advanceTimersByTime(10000);
  expect(synth.speak).toHaveBeenCalledTimes(1);
  expect(synth.cancel).not.toHaveBeenCalled();
});

it('reports a missing Chinese voice instead of reading in silence', () => {
  const { synth } = installSpeech({ voices: [{ lang: 'ru-RU' }] });
  const onError = vi.fn();
  speakChinese('你好', { onError });
  expect(onError).toHaveBeenCalledWith('no-voice');
  expect(synth.speak).not.toHaveBeenCalled();
});
