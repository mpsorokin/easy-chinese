import { Link, Navigate, useParams } from 'react-router';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { wordWriteQuestion } from '@/entities/exercise/index.ts';
import { WriteWordQuestion } from '@/widgets/quiz/index.ts';
import { ThemeControl } from '@/features/toggle-theme/index.ts';
import { WordWritingHistory } from '@/features/word-writing/index.ts';
import { useWordWritingJournals } from '@/entities/word-writing/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { vocabularyPath } from '@/shared/config/index.ts';
import '@/shared/ui/quiz.css';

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
