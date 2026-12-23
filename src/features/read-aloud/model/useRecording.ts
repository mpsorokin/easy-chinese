import { useEffect, useRef, useState } from 'react';
import { appStore, usePersistentState } from '@/shared/lib/index.ts';

// HTMLMediaElement.playbackRate (1 is the recording as it was made; the pitch stays the same).
export const recordingSpeeds = [
  0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5,
] as const;

const recordingStore = appStore<{ recordingSpeed: number }>();
const normalizeSpeed = (raw: unknown): number =>
  recordingSpeeds.find((speed) => speed === raw) ?? 1;

// Plays one audio file, the same one for as long as the component is mounted. Nothing is
// downloaded before the first play().
export function useRecording(src: string | undefined) {
  const element = useRef<HTMLAudioElement>(undefined);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0); // 0 until the file's header has loaded
  const [error, setError] = useState(false);
  const [speed, setSpeed] = usePersistentState(
    recordingStore,
    'recordingSpeed',
    normalizeSpeed,
  );

  useEffect(
    () => () => {
      element.current?.pause();
      element.current = undefined;
    },
    [],
  );

  function create(file: string): HTMLAudioElement {
    const audio = new Audio(file);
    // Loading a file resets playbackRate to defaultPlaybackRate.
    audio.defaultPlaybackRate = speed;
    audio.playbackRate = speed;
    const listen = (event: string, update: () => void) =>
      audio.addEventListener(event, () => {
        if (element.current === audio) update();
      });
    // The element's own events, so a pause made by the system (a call, unplugged
    // headphones) or by the end of the file shows too.
    listen('play', () => setPlaying(true));
    listen('pause', () => setPlaying(false));
    listen('timeupdate', () => setTime(audio.currentTime));
    listen('durationchange', () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0),
    );
    listen('error', () => {
      setPlaying(false);
      setError(true);
    });
    return audio;
  }

  function play() {
    if (!src) return;
    const audio = (element.current ??= create(src));
    setError(false);
    if (audio.error) audio.load();
    audio.play().catch((reason: unknown) => {
      // AbortError: paused before the sound started.
      if (reason instanceof DOMException && reason.name === 'AbortError')
        return;
      if (element.current !== audio) return;
      setPlaying(false);
      setError(true);
    });
  }

  const pause = () => element.current?.pause();

  function seek(target: number) {
    const audio = element.current;
    if (!audio || !duration) return;
    const next = Math.min(Math.max(target, 0), duration);
    audio.currentTime = next;
    setTime(next);
  }

  return {
    playing,
    time,
    duration,
    error,
    speed,
    play,
    pause,
    toggle: () => (playing ? pause() : play()),
    seek,
    skip: (seconds: number) =>
      seek((element.current?.currentTime ?? 0) + seconds),
    changeSpeed: (next: number) => {
      setSpeed(next);
      const audio = element.current;
      if (!audio) return;
      audio.defaultPlaybackRate = next;
      audio.playbackRate = next;
    },
  };
}

export type Recording = ReturnType<typeof useRecording>;
