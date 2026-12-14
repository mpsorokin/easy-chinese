import { useEffect, useRef, useState } from 'react';
import {
  appStore,
  canSpeak,
  speakChinese,
  stopSpeaking,
  usePersistentState,
  type SpeechFailure,
} from '@/shared/lib/index.ts';

// Speech rates for SpeechSynthesisUtterance.rate (1 is the voice's normal speed).
export const readingSpeeds = [
  0.5, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 1, 1.1,
] as const;

// The chosen speed is kept app-wide, so every story and exercise starts at the last one picked.
const readingStore = appStore<{ readingSpeed: number }>();
const normalizeSpeed = (raw: unknown): number =>
  readingSpeeds.find((speed) => speed === raw) ?? 1;

// Reads lines aloud one by one with the browser's speech synthesis.
// There are no audio files: the voice and the speed come from the browser alone.
// Pause stops the sentence; Play starts it again from its beginning (speechSynthesis.pause
// is unreliable across browsers).
export function useSentenceAudio(
  sentences: readonly string[],
  scrollTo: (index: number) => void,
) {
  const supported = canSpeak();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<SpeechFailure | false>(false);
  const [repeat, setRepeat] = useState(false);
  const [speed, setSpeed] = usePersistentState(
    readingStore,
    'readingSpeed',
    normalizeSpeed,
  );
  // Speech callbacks outlive the render that created them: read settings through refs,
  // and ignore callbacks from an utterance that was replaced or stopped.
  const settings = useRef({ repeat, speed });
  useEffect(() => {
    settings.current = { repeat, speed };
  }, [repeat, speed]);
  const request = useRef(0);

  useEffect(
    () => () => {
      request.current++;
      stopSpeaking();
    },
    [],
  );

  function pause() {
    request.current++;
    stopSpeaking();
    setPlaying(false);
  }

  function play(target: number, speed?: number) {
    const text = sentences[target];
    const rate = speed ?? settings.current.speed;
    if (!supported || text === undefined) return;
    const token = ++request.current;
    setIndex(target);
    setError(false);
    setPlaying(true);
    scrollTo(target);
    speakChinese(text, {
      rate,
      onEnd: () => {
        if (request.current !== token) return;
        if (settings.current.repeat) play(target);
        else if (target + 1 < sentences.length) play(target + 1);
        else setPlaying(false);
      },
      // Our own stops bump `request` first, so this is speech started elsewhere.
      onStop: () => {
        if (request.current === token) setPlaying(false);
      },
      onError: (failure) => {
        if (request.current !== token) return;
        pause();
        setError(failure);
      },
    });
  }

  function goTo(target: number) {
    if (target < 0 || target >= sentences.length || target === index) return;
    if (playing) {
      play(target);
    } else {
      setIndex(target);
      setError(false);
      scrollTo(target);
    }
  }

  return {
    supported,
    playing,
    error,
    index,
    repeat,
    speed,
    pause,
    playSentence: (target: number) => play(target),
    toggle: () => (playing ? pause() : play(index)),
    goTo,
    toggleRepeat: () => setRepeat((value) => !value),
    // A rate cannot change mid-utterance, so the current sentence restarts at the new one.
    changeSpeed: (next: number) => {
      setSpeed(next);
      if (playing) play(index, next);
    },
  };
}

export type SentenceAudio = ReturnType<typeof useSentenceAudio>;
