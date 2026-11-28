import type { WriteQuestion } from '@/domain/exercises/index.ts';
import type { WordWritingMode } from '@/domain/wordWriting.ts';
import Prompt from '@/features/lesson/quiz/Prompt.tsx';
import WordWritingPractice from '@/features/word-writing/WordWritingPractice.tsx';
import { t } from '@/shared/i18n/en.ts';

// "Write the word" as a quiz question: the meaning and reading above the practice.
export default function WriteWordQuestion({
  q,
  round,
  mode,
  onAnswer,
}: {
  q: WriteQuestion;
  round?: string;
  mode?: WordWritingMode;
  onAnswer?: (right: boolean) => void;
}) {
  return (
    <WordWritingPractice
      word={q.answer}
      round={round}
      mode={mode}
      onAnswer={onAnswer}
      prompt={(done) => (
        <Prompt
          text={q.prompt}
          hint={q.hint}
          small
          label={t.quizWriteWord}
          audio={q.audio}
          answered={done}
        />
      )}
    />
  );
}
