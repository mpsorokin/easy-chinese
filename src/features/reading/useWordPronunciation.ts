import { useEffect, useRef, useState } from 'react';
import { speakChinese } from '@/shared/lib/speech.ts';

type Playback = 'idle' | 'playing' | 'error' | 'no-voice';

// Says one word aloud: toggle() plays it or stops it. Speech is stopped on unmount, and
// callbacks of an utterance that was stopped or replaced are ignored.
export function useWordPronunciation() {
  const [playback, setPlayback] = useState<Playback>('idle');
  const request = useRef<{ stop?: () => void }>(undefined);

  function stop() {
    const current = request.current;
    request.current = undefined;
    current?.stop?.();
    setPlayback('idle');
  }

  function toggle(text: string) {
    if (request.current) {
      stop();
      return;
    }
    const current: { stop?: () => void } = {};
    request.current = current;
    setPlayback('playing');
    const finish = (status: Playback) => {
      if (request.current !== current) return;
      request.current = undefined;
      setPlayback(status);
    };
    current.stop = speakChinese(text, {
      onEnd: () => finish('idle'),
      onStop: () => finish('idle'),
      onError: (failure) =>
        finish(failure === 'no-voice' ? 'no-voice' : 'error'),
    });
  }

  useEffect(
    () => () => {
      const current = request.current;
      request.current = undefined;
      current?.stop?.();
    },
    [],
  );

  return { playback, toggle, stop };
}
