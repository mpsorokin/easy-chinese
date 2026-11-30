// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { speakChinese, stopSpeaking } from '@/shared/lib/speech.ts';

type Voice = { lang: string; localService?: boolean };
type Utterance = {
  text: string;
  lang?: string;
  rate?: number;
  voice?: Voice;
  onstart?: (() => void) | null;
  onend?: (() => void) | null;
  onerror?: ((event: { error: string }) => void) | null;
};

// A stuck engine: speak() is accepted but nothing starts until cancel() is called.
function installSpeech({
  paused = false,
  speaking = false,
  voices = [] as Voice[],
} = {}) {
  const spoken: Utterance[] = [];
  let queued: Utterance | undefined;
  const synth = {
    paused,
    speaking,
    get pending() {
      return queued !== undefined;
    },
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

it('speaks anyway when the voice list has not loaded yet', () => {
  const { synth, spoken } = installSpeech();
  speakChinese('你好', { rate: 1.2 });
  expect(synth.speak).toHaveBeenCalledTimes(1);
  expect(spoken[0]?.rate).toBe(1.2);
  expect(spoken[0]?.lang).toBe('zh-CN');
});

it('prefers a local mainland voice, then any local Chinese voice', () => {
  const mainland = installSpeech({
    voices: [
      { lang: 'zh-TW', localService: true },
      { lang: 'zh-CN', localService: false },
      { lang: 'zh-CN', localService: true },
    ],
  });
  speakChinese('你好');
  expect(mainland.spoken[0]?.voice).toMatchObject({
    lang: 'zh-CN',
    localService: true,
  });

  const taiwan = installSpeech({
    voices: [
      { lang: 'zh-TW', localService: false },
      { lang: 'zh-TW', localService: true },
    ],
  });
  speakChinese('好');
  expect(taiwan.spoken[0]?.voice).toMatchObject({
    lang: 'zh-TW',
    localService: true,
  });
});

it('reports a stop and a real speech error', () => {
  const { spoken } = installSpeech();
  const onStop = vi.fn();
  const onError = vi.fn();
  speakChinese('你好', { onStop, onError });
  spoken[0]?.onerror?.({ error: 'interrupted' });
  expect(onStop).toHaveBeenCalledTimes(1);
  expect(onError).not.toHaveBeenCalled();

  const failed = installSpeech();
  const onFailed = vi.fn();
  speakChinese('好', { onError: onFailed });
  failed.spoken[0]?.onerror?.({ error: 'synthesis-failed' });
  expect(onFailed).toHaveBeenCalledWith('failed');
});

it('stops the current utterance, and returns nothing without throwing when speech synthesis is missing', () => {
  const { synth } = installSpeech({ speaking: true });
  const stop = speakChinese('你好');
  expect(synth.cancel).toHaveBeenCalled();
  stop?.();
  expect(synth.cancel).toHaveBeenCalledTimes(2);
  stopSpeaking();
  expect(synth.cancel).toHaveBeenCalledTimes(3);

  const desc = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
  Reflect.deleteProperty(window, 'speechSynthesis');
  try {
    expect(speakChinese('你好')).toBeUndefined();
    stopSpeaking();
  } finally {
    if (desc) Object.defineProperty(window, 'speechSynthesis', desc);
  }
});
