import { useEffect } from 'react';
import { canSpeak, speakChinese } from '@/shared/lib/index.ts';

// Plays a word once when a listening question opens, and stops it when the question
// closes or moves on, so a word never plays over the next question.
export function useAutoplay(text: string | undefined) {
  useEffect(() => {
    if (text && canSpeak()) return speakChinese(text);
  }, [text]);
}
