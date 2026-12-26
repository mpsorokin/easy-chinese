// Public API of features/read-aloud.
export {
  readingSpeeds,
  useSentenceAudio,
  type SentenceAudio,
} from './model/useSentenceAudio.ts';
export { useRecording } from './model/useRecording.ts';
export { useWordPronunciation } from './model/useWordPronunciation.ts';
export { default as ReaderToggles } from './ui/ReaderToggles.tsx';
export type { PlaylistTrack } from './ui/Playlist.tsx';
export { default as RecordingPlayer } from './ui/RecordingPlayer.tsx';
export { default as SentencePlayer } from './ui/SentencePlayer.tsx';
