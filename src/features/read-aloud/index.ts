// Public API of features/read-aloud.
export {
  readingSpeeds,
  useSentenceAudio,
  type SentenceAudio,
} from './model/useSentenceAudio.ts';
export { useWordPronunciation } from './model/useWordPronunciation.ts';
export { default as ReaderToggles } from './ui/ReaderToggles.tsx';
export { default as SentencePlayer } from './ui/SentencePlayer.tsx';
