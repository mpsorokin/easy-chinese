import { Link, Navigate, useParams } from 'react-router';
import { vocabularyEntry } from '@/data/vocabulary.ts';
import { wordWriteQuestion } from '@/domain/exercises/index.ts';
import WriteWordQuestion from '@/features/lesson/quiz/WriteWordQuestion.tsx';
import ThemeControl from '@/features/settings/ThemeControl.tsx';
import WordWritingHistory from '@/features/word-writing/WordWritingHistory.tsx';
import { useWordWritingJournals } from '@/features/word-writing/wordWritingStore.ts';
import { t } from '@/shared/i18n/en.ts';
import { vocabularyPath } from '@/shared/paths.ts';
import '@/features/lesson/quiz/quiz.css';

// "Write the word" for one vocabulary word, outside any lesson, with its past series.
export default function VocabularyWritingPage() {
  const { word } = useParams();
  const journals = useWordWritingJournals();
  const entry = word && vocabularyEntry(word);
  if (!entry) return <Navigate to={vocabularyPath} replace />;

  return (
    <main className="app page-frame quiz-page">
      <header className="quiz-head">
        <Link
          className="quiz-close"
          to={vocabularyPath}
          aria-label={t.vocabulary}
        >
          {t.quizExit}
        </Link>
        <h1>{t.quizWriteWord}</h1>
        <ThemeControl />
      </header>
      <div className="quiz">
        <WriteWordQuestion key={entry.w} q={wordWriteQuestion(entry)} />
        <WordWritingHistory journal={journals[entry.w]} />
      </div>
    </main>
  );
}
