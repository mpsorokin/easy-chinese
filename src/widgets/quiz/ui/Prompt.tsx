import type { Audio } from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  canSpeak,
  speakChinese,
  type SpeechFailure,
} from '@/shared/lib/index.ts';

// A longer prompt is a sentence, in smaller characters.
const SENTENCE = 6;

// The question's prompt shared by every question kind: the text, its hint, a label and
// a speaker button.
export default function Prompt({
  text,
  hint,
  small,
  label,
  audio,
  answered,
  listen,
  lang = small ? undefined : 'zh-Hans',
  onError,
}: {
  text: string;
  hint?: string;
  small?: boolean;
  label?: string;
  audio?: Audio;
  answered: boolean;
  listen?: boolean; // only the sound until answered
  lang?: string;
  onError?: ((failure: SpeechFailure) => void) | undefined; // of the speaker button
}) {
  const supported = canSpeak();
  const playable =
    audio && supported && (!audio.afterAnswer || answered) ? audio : null;
  const hidden = listen && !answered && supported;

  return (
    <div
      className={
        (small ? 'quiz-prompt quiz-prompt-build' : 'quiz-prompt') +
        (hidden ? ' quiz-prompt-listen' : '')
      }
    >
      {playable && (
        <button
          type="button"
          className={hidden ? 'quiz-speak quiz-speak-big' : 'quiz-speak'}
          aria-label={t.quizListen}
          title={t.quizListen}
          onClick={() =>
            onError
              ? speakChinese(playable.text, { onError })
              : speakChinese(playable.text)
          }
        >
          <SpeakerIcon />
        </button>
      )}
      {label && <span className="label">{label}</span>}
      {!hidden && (
        <>
          {/* A line does not break inside a gap: U+2060 joins its two halves. */}
          <span
            className={
              small || text.length === 1
                ? 'quiz-prompt-text'
                : text.length > SENTENCE
                  ? 'quiz-prompt-text quiz-prompt-sentence'
                  : 'quiz-prompt-text quiz-prompt-word'
            }
            lang={lang}
          >
            {text.replaceAll('＿＿', '＿\u2060＿')}
          </span>
          {hint && <span className="quiz-prompt-hint">{hint}</span>}
        </>
      )}
    </div>
  );
}

export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path
        d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
