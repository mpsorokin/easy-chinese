import type { ReactNode } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  recordingSpeeds,
  type Recording,
} from '@/features/read-aloud/model/useRecording.ts';
import PlaybackSpeed from './PlaybackSpeed.tsx';
import PlayerBar from './PlayerBar.tsx';
import Playlist, { type PlaylistTrack } from './Playlist.tsx';

const SKIP_SECONDS = 5;

// 75 → '1:15'
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function SkipButton({
  recording,
  seconds,
}: {
  recording: Recording;
  seconds: number;
}) {
  const label =
    seconds < 0 ? t.recordingBack(-seconds) : t.recordingForward(seconds);
  return (
    <button
      type="button"
      className="story-player-skip"
      aria-label={label}
      title={label}
      disabled={!recording.duration}
      onClick={() => recording.skip(seconds)}
    >
      {seconds < 0 ? `−${-seconds}` : `+${seconds}`}
    </button>
  );
}

function TrackButton({ recording, by }: { recording: Recording; by: 1 | -1 }) {
  const next = recording.track + by;
  const label = by < 0 ? t.recordingPreviousStory : t.recordingNextStory;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={next < 0 || next >= recording.trackCount}
      onClick={() => recording.playTrack(next)}
    >
      <WriteIcon name={by < 0 ? 'skip-back' : 'skip-next'} />
    </button>
  );
}

// The player of a recording. Of several files (`tracks`) it shows the title of the one that
// plays, and goes from one to another instead of some seconds back and forward: to the next one
// or, by the playlist, to any. The playlist takes the corner of the button that closes the
// player, which then stands in the heading.
export default function RecordingPlayer({
  recording,
  tracks,
  above,
  onClose,
}: {
  recording: Recording;
  tracks?: readonly PlaylistTrack[];
  above?: ReactNode;
  onClose: () => void;
}) {
  const { duration, playing } = recording;
  const track = tracks?.[recording.track];
  const position = t.recordingTime(clock(recording.time), clock(duration));
  const close = (
    <button
      type="button"
      aria-label={t.recordingClose}
      title={t.recordingClose}
      onClick={onClose}
    >
      <WriteIcon name="close" />
    </button>
  );
  return (
    <PlayerBar
      label={track ? `${track.number} · ${track.titleEn}` : t.recordingPlayer}
      action={tracks && close}
      icon="volume"
      position={position}
      seek={{
        label: t.recordingSeek,
        description: position,
        min: 0,
        max: duration,
        step: 0.1,
        value: recording.time,
        onChange: recording.seek,
      }}
      status={recording.error ? t.recordingError : undefined}
      above={above}
    >
      <PlaybackSpeed
        speed={recording.speed}
        speeds={recordingSpeeds}
        presets={[0.6, 0.7, 0.75, 1, 1.5]}
        onChange={recording.changeSpeed}
      />
      {tracks ? (
        <TrackButton recording={recording} by={-1} />
      ) : (
        <SkipButton recording={recording} seconds={-SKIP_SECONDS} />
      )}
      <button
        type="button"
        className="story-play"
        aria-label={playing ? t.readingPause : t.readingPlay}
        onClick={recording.toggle}
      >
        <WriteIcon name={playing ? 'pause' : 'play'} />
      </button>
      {tracks ? (
        <TrackButton recording={recording} by={1} />
      ) : (
        <SkipButton recording={recording} seconds={SKIP_SECONDS} />
      )}
      {tracks ? <Playlist recording={recording} tracks={tracks} /> : close}
    </PlayerBar>
  );
}
