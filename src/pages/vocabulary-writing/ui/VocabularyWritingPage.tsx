import { Navigate, useParams } from 'react-router';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { wordWriteQuestion } from '@/entities/practice/index.ts';
import { QuizHeader, WriteWordQuestion } from '@/widgets/quiz/index.ts';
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
      <QuizHeader
        title={t.quizWriteWord}
        back={vocabularyPath}
        exitLabel={t.vocabulary}
      />
      <div className="quiz">
        <WriteWordQuestion key={entry.w} q={wordWriteQuestion(entry)} />
        <WordWritingHistory journal={journals[entry.w]} />
      </div>
    </main>
  );
}
