import { useEffect, useEffectEvent } from 'react';
import {
  canSpeak,
  speakChinese,
  type SpeechFailure,
} from '@/shared/lib/index.ts';

// Plays a word once when a listening question opens, and stops it when the question
// closes or moves on, so a word never plays over the next question.
export function useAutoplay(
  text: string | undefined,
  onError?: (failure: SpeechFailure) => void,
) {
  const failed = useEffectEvent((failure: SpeechFailure) => onError?.(failure));
  useEffect(() => {
    if (text && canSpeak())
      return speakChinese(text, { onError: (failure) => failed(failure) });
  }, [text]);
}
