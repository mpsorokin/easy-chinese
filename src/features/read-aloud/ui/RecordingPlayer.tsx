import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  recordingSpeeds,
  type Recording,
} from '@/features/read-aloud/model/useRecording.ts';
import '@/features/read-aloud/ui/readAloud.css';

const SKIP_SECONDS = 5;

// 75 → '1:15'
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

// The bar of a recorded text, in the place of SentencePlayer: time, scrubber, close,
// 5 seconds back, play/pause, 5 seconds on and speed.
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
    <section className="story-player" aria-label={t.recordingPlayer}>
      <span className="story-player-position">{position}</span>
      <input
        className="story-player-scrubber"
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={recording.time}
        disabled={!duration}
        aria-label={t.recordingSeek}
        aria-valuetext={position}
        onChange={(event) => recording.seek(event.target.valueAsNumber)}
      />
      <div className="story-player-controls">
        <button
          type="button"
          aria-label={t.recordingClose}
          title={t.recordingClose}
          onClick={onClose}
        >
          <WriteIcon name="close" />
        </button>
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
        <select
          aria-label={t.readingSpeed}
          value={recording.speed}
          onChange={(event) =>
            recording.changeSpeed(Number(event.target.value))
          }
        >
          {recordingSpeeds.map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
      </div>
      {recording.error && <p role="status">{t.recordingError}</p>}
    </section>
  );
}
