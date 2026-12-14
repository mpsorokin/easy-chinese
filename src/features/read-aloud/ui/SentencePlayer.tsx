import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  readingSpeeds,
  type SentenceAudio,
} from '@/features/read-aloud/model/useSentenceAudio.ts';
import '@/features/read-aloud/ui/readAloud.css';

// The bar stuck to the bottom of a text: position, scrubber, repeat, previous, play/pause,
// next and speed, with a message when speech is missing or fails.
export default function SentencePlayer({
  audio,
  count,
}: {
  audio: SentenceAudio;
  count: number;
}) {
  return (
    <section className="story-player" aria-label={t.readingPlayer}>
      <span className="story-player-position">
        {t.readingSentence(audio.index + 1, count)}
      </span>
      <input
        className="story-player-scrubber"
        type="range"
        min={1}
        max={count}
        value={audio.index + 1}
        aria-label={t.readingSelectSentence}
        aria-valuetext={t.readingSentence(audio.index + 1, count)}
        onChange={(event) => audio.goTo(event.target.valueAsNumber - 1)}
      />
      <div className="story-player-controls">
        <button
          type="button"
          aria-label={t.readingRepeat}
          title={t.readingRepeat}
          aria-pressed={audio.repeat}
          onClick={audio.toggleRepeat}
        >
          <WriteIcon name="restart" />
        </button>
        <button
          type="button"
          aria-label={t.readingPrevious}
          disabled={audio.index === 0}
          onClick={() => audio.goTo(audio.index - 1)}
        >
          <WriteIcon name="skip-back" />
        </button>
        <button
          type="button"
          className="story-play"
          aria-label={audio.playing ? t.readingPause : t.readingPlay}
          disabled={!audio.supported}
          onClick={audio.toggle}
        >
          <WriteIcon name={audio.playing ? 'pause' : 'play'} />
        </button>
        <button
          type="button"
          aria-label={t.readingNext}
          disabled={audio.index === count - 1}
          onClick={() => audio.goTo(audio.index + 1)}
        >
          <WriteIcon name="skip-next" />
        </button>
        <select
          aria-label={t.readingSpeed}
          value={audio.speed}
          onChange={(event) => audio.changeSpeed(Number(event.target.value))}
        >
          {readingSpeeds.map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
      </div>
      {!audio.supported ? (
        <p role="status">{t.readingNoSpeech}</p>
      ) : (
        audio.error && (
          <p role="status">
            {audio.error === 'no-voice'
              ? t.readingNoChineseVoice
              : t.readingAudioError}
          </p>
        )
      )}
    </section>
  );
}
