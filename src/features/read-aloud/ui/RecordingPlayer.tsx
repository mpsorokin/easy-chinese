import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  recordingSpeeds,
  type Recording,
} from '@/features/read-aloud/model/useRecording.ts';
import PlaybackSpeed from './PlaybackSpeed.tsx';
import PlayerBar from './PlayerBar.tsx';

const SKIP_SECONDS = 5;

// 75 → '1:15'
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export default function RecordingPlayer({
  recording,
  onClose,
}: {
  recording: Recording;
  onClose: () => void;
}) {
  const { duration, playing } = recording;
  const position = t.recordingTime(clock(recording.time), clock(duration));
  return (
    <PlayerBar
      label={t.recordingPlayer}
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
    >
      <PlaybackSpeed
        speed={recording.speed}
        speeds={recordingSpeeds}
        presets={[0.6, 0.7, 0.75, 1, 1.5]}
        onChange={recording.changeSpeed}
      />
      <button
        type="button"
        className="story-player-skip"
        aria-label={t.recordingBack(SKIP_SECONDS)}
        title={t.recordingBack(SKIP_SECONDS)}
        disabled={!duration}
        onClick={() => recording.skip(-SKIP_SECONDS)}
      >
        −{SKIP_SECONDS}
      </button>
      <button
        type="button"
        className="story-play"
        aria-label={playing ? t.readingPause : t.readingPlay}
        onClick={recording.toggle}
      >
        <WriteIcon name={playing ? 'pause' : 'play'} />
      </button>
      <button
        type="button"
        className="story-player-skip"
        aria-label={t.recordingForward(SKIP_SECONDS)}
        title={t.recordingForward(SKIP_SECONDS)}
        disabled={!duration}
        onClick={() => recording.skip(SKIP_SECONDS)}
      >
        +{SKIP_SECONDS}
      </button>
      <button
        type="button"
        aria-label={t.recordingClose}
        title={t.recordingClose}
        onClick={onClose}
      >
        <WriteIcon name="close" />
      </button>
    </PlayerBar>
  );
}
