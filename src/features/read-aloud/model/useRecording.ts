import { useEffect, useRef, useState } from 'react';
import { appStore, usePersistentState } from '@/shared/lib/index.ts';

// HTMLMediaElement.playbackRate (1 is the recording as it was made; the pitch stays the same).
export const recordingSpeeds = [
  0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5,
] as const;

const recordingStore = appStore<{ recordingSpeed: number }>();
const normalizeSpeed = (raw: unknown): number =>
  recordingSpeeds.find((speed) => speed === raw) ?? 1;

// A piece of a recording, in seconds; `to` is Infinity when it goes on to the end of the file.
type Piece = { from: number; to: number };

// How often the end of a piece is looked for, in ms: 'timeupdate' comes too seldom for it.
const PIECE_CHECK = 30;

// Plays one audio file, or several one after another, the same ones for as long as the
// component is mounted. Nothing is downloaded before the first play(). Several files share one
// <audio>: a phone lets a new one play only after a tap, so the next file could not start.
export function useRecording(source: string | readonly string[] | undefined) {
  const tracks = typeof source === 'string' ? [source] : (source ?? []);
  const element = useRef<HTMLAudioElement>(undefined);
  const opened = useRef(0); // the track in the element
  const [track, setTrack] = useState(0);
  const [piece, setPiece] = useState<Piece>(); // the last thing asked for, when not the whole file
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0); // 0 until the file's header has loaded
  const [error, setError] = useState(false);
  const [speed, setSpeed] = usePersistentState(
    recordingStore,
    'recordingSpeed',
    normalizeSpeed,
  );

  const pieceEnd = piece?.to;
  useEffect(() => {
    if (!playing || pieceEnd === undefined) return undefined;
    const timer = setInterval(() => {
      if ((element.current?.currentTime ?? 0) >= pieceEnd)
        element.current?.pause();
    }, PIECE_CHECK);
    return () => clearInterval(timer);
  }, [playing, pieceEnd]);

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
    // After the last file the first one is ready to be played again.
    listen('ended', () => {
      if (tracks.length < 2) return;
      const next = opened.current + 1;
      open(audio, next % tracks.length);
      if (next < tracks.length) start(audio);
    });
    return audio;
  }

  function open(audio: HTMLAudioElement, next: number) {
    const file = tracks[next];
    if (file === undefined) return;
    opened.current = next;
    audio.src = file;
    setTrack(next);
    setTime(0);
    setDuration(0);
  }

  function start(audio: HTMLAudioElement) {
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

  function ready(): HTMLAudioElement | undefined {
    const [first] = tracks;
    if (first !== undefined) element.current ??= create(first);
    return element.current;
  }

  function play() {
    const audio = ready();
    setPiece(undefined);
    if (audio) start(audio);
  }

  // Plays a file of several from its beginning.
  function playTrack(next: number) {
    const audio = ready();
    if (!audio || !(next in tracks)) return;
    setPiece(undefined);
    open(audio, next);
    start(audio);
  }

  // Plays only this piece of the file.
  function playPiece(from: number, to: number) {
    const audio = ready();
    if (!audio) return;
    setPiece({ from, to });
    setTime(from);
    // Before the header has loaded, this is where the playback will start, but not in every
    // browser.
    audio.currentTime = from;
    if (!audio.readyState)
      audio.addEventListener(
        'loadedmetadata',
        () => {
          audio.currentTime = from;
        },
        { once: true },
      );
    start(audio);
  }

  const pause = () => element.current?.pause();

  function seek(target: number) {
    const audio = element.current;
    if (!audio || !duration) return;
    const next = Math.min(Math.max(target, 0), duration);
    setPiece(undefined);
    audio.currentTime = next;
    setTime(next);
  }

  return {
    track,
    trackCount: tracks.length,
    piece,
    playing,
    time,
    duration,
    error,
    speed,
    play,
    playTrack,
    playPiece,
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
