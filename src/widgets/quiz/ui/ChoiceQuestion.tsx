import { useEffect, useRef, useState } from 'react';
import type {
  Audio,
  ChoiceQuestion as Question,
} from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  canSpeak,
  speakChinese,
  stopSpeaking,
  type SpeechFailure,
} from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import Prompt, { SpeakerIcon } from '@/widgets/quiz/ui/Prompt.tsx';
import { useAutoplay } from '@/widgets/quiz/ui/useAutoplay.ts';
import '@/widgets/quiz/ui/choice.css';

const CHOICE_LABEL = {
  show: undefined,
  listen: t.quizListenChoose,
  toWord: t.quizToWord,
} as const;

export default function ChoiceQuestion({
  q,
  answered,
  readUnheard,
  chosen,
  onSilent,
  onAnswer,
}: {
  q: Question;
  answered: boolean;
  // A listening question that cannot be played is read instead.
  readUnheard?: boolean;
  chosen?: readonly number[]; // when the round is opened again on this answer
  // The word to listen to could not be played, by itself or after a tap on the speaker.
  onSilent?: ((failure: SpeechFailure, tapped: boolean) => void) | undefined;
  onAnswer: (right: boolean, picked: number[]) => void;
}) {
  const [picked, setPicked] = useState(chosen?.[0]);
  const [heard, setHeard] = useState(false);
  const [silent, setSilent] = useState(!canSpeak());
  const [optionSpeechError, setOptionSpeechError] = useState(false);
  const stopOption = useRef<(() => void) | undefined>(undefined);
  const mode = q.mode ?? 'show';
  const audioOnly = mode === 'listenOnly';
  const written = readUnheard && silent;
  const listenLabel = q.label ?? t.quizChooseEnglish;
  const singleChars =
    q.optionLang === 'zh' &&
    q.options.every((option) => [...option].length === 1);
  const optionSpeechAvailable = !!q.optionAudio && canSpeak();
  const optionLang =
    q.optionLang === 'zh'
      ? 'zh-Hans'
      : q.optionLang === 'pinyin'
        ? 'zh-Latn-pinyin'
        : undefined;

  useEffect(() => () => stopOption.current?.(), []);

  const playOption = (text: string) => {
    stopOption.current?.();
    setOptionSpeechError(false);
    stopOption.current = speakChinese(text, {
      onError: () => setOptionSpeechError(true),
    });
  };
  const pick = (k: number) => {
    if (answered) return;
    setPicked(k);
    onAnswer(k === q.answer, [k]);
  };
  useAutoplay(
    mode === 'listen' && !answered ? q.audio?.text : undefined,
    (failure) => onSilent?.(failure, false),
  );
  return (
    <>
      <div className="quiz-question">
        {audioOnly ? (
          <>
            <ListeningPrompt
              audio={q.audio}
              heard={heard || answered}
              onPlayed={() => setHeard(true)}
              onSilent={() => setSilent(true)}
              text={written && !answered ? q.prompt : undefined}
            />
            <p className="quiz-listening-instruction">{listenLabel}</p>
          </>
        ) : (
          <Prompt
            text={q.prompt}
            hint={q.hint}
            small={mode === 'toWord'}
            label={
              q.label ??
              (mode === 'toWord' && singleChars
                ? t.quizToChar
                : CHOICE_LABEL[mode])
            }
            audio={q.audio}
            answered={answered}
            listen={mode === 'listen'}
            onError={
              onSilent && mode === 'listen' && !answered
                ? (failure) => onSilent(failure, true)
                : undefined
            }
          />
        )}
      </div>
      <div
        className={
          singleChars ? 'quiz-options quiz-characters' : 'quiz-options'
        }
        role={audioOnly ? 'group' : undefined}
        aria-label={audioOnly ? listenLabel : undefined}
      >
        {q.options.map((option, k) => {
          const right = answered && k === q.answer;
          const wrong = picked === k && k !== q.answer;
          const speech = q.optionAudio?.[k];
          const button = (
            <button
              key={option}
              type="button"
              className={
                'quiz-option' +
                (q.optionLang === 'zh' ? ' quiz-option-zh' : '') +
                (right ? ' right' : '') +
                (wrong ? ' wrong' : '')
              }
              lang={optionLang}
              disabled={answered || (audioOnly && !heard && !written)}
              onClick={() => pick(k)}
            >
              {option}
              {right && <WriteIcon name="check" />}
              {wrong && <WriteIcon name="close" />}
            </button>
          );
          return speech ? (
            <div className="quiz-audio-option" key={option}>
              {button}
              <button
                type="button"
                className="quiz-option-speaker"
                aria-label={t.quizPlayPronunciation(option)}
                disabled={!optionSpeechAvailable}
                onClick={() => playOption(speech)}
              >
                <SpeakerIcon />
              </button>
            </div>
          ) : (
            button
          );
        })}
      </div>
      {q.optionAudio && (!optionSpeechAvailable || optionSpeechError) && (
        <p className="quiz-option-audio-error" role="status">
          {optionSpeechAvailable ? t.readingAudioError : t.readingNoSpeech}
        </p>
      )}
    </>
  );
}

function ListeningPrompt({
  audio,
  heard,
  onPlayed,
  onSilent,
  text,
}: {
  audio?: Audio;
  heard: boolean;
  onPlayed: () => void;
  onSilent: () => void;
  text?: string; // shown in place of the sound
}) {
  const [playback, setPlayback] = useState<'idle' | 'playing' | 'error'>(
    'idle',
  );
  const playable = audio && canSpeak();
  const playing = playback === 'playing';
  const label = playing
    ? t.quizPlayingAudio
    : heard
      ? t.quizReplayAudio
      : t.quizPlayAudio;

  useEffect(() => stopSpeaking, []);

  function play() {
    if (!playable || playing) return;
    setPlayback('playing');
    speakChinese(audio.text, {
      onEnd: () => {
        setPlayback('idle');
        onPlayed();
      },
      onStop: () => setPlayback('idle'),
      onError: () => {
        setPlayback('error');
        onSilent();
      },
    });
  }

  return (
    <div className="quiz-listening-prompt">
      {playable && (
        <button
          type="button"
          className="quiz-listening-play"
          aria-disabled={playing}
          onClick={play}
        >
          <span className="quiz-listening-speaker">
            <SpeakerIcon />
          </span>
          {label}
        </button>
      )}
      {(!playable || playback === 'error') && (
        <span className="quiz-listening-error" role="status">
          {playable ? t.readingAudioError : t.readingNoSpeech}
        </span>
      )}
      {text && (
        <span className="quiz-prompt-text quiz-prompt-sentence" lang="zh-Hans">
          {text}
        </span>
      )}
    </div>
  );
}
