import type { ReactNode } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  readingSpeeds,
  type SentenceAudio,
} from '@/features/read-aloud/model/useSentenceAudio.ts';
import PlaybackSpeed from './PlaybackSpeed.tsx';
import PlayerBar from './PlayerBar.tsx';

export default function SentencePlayer({
  audio,
  count,
  above,
}: {
  audio: SentenceAudio;
  count: number;
  above?: ReactNode;
}) {
  const number = audio.index + 1;
  const status = !audio.supported
    ? t.readingNoSpeech
    : audio.error === 'no-voice'
      ? t.readingNoChineseVoice
      : audio.error
        ? t.readingAudioError
        : undefined;
  return (
    <PlayerBar
      label={t.readingPlayer}
      icon="book"
      position={`${number} / ${count}`}
      seek={{
        label: t.readingSelectSentence,
        description: t.readingSentence(number, count),
        min: 1,
        max: count,
        step: 1,
        value: number,
        onChange: (value) => audio.goTo(value - 1),
      }}
      status={status}
      above={above}
    >
      <PlaybackSpeed
        speed={audio.speed}
        speeds={readingSpeeds}
        presets={[0.65, 0.7, 0.75, 0.85, 1]}
        onChange={audio.changeSpeed}
      />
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
      <button
        type="button"
        aria-label={t.readingRepeat}
        title={t.readingRepeat}
        aria-pressed={audio.repeat}
        onClick={audio.toggleRepeat}
      >
        <WriteIcon name="restart" />
      </button>
    </PlayerBar>
  );
}
