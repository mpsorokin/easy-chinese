// The example sentences on the flashcards of a story's new words: from the stories' own
// (storySentences.ts) and then from those of the classes. Both are chunks of their own:
// only the flashcards load them.
import {
  loadClassSentences,
  parseSentences,
  pickExamples,
  type ClassExample,
} from '@/entities/class-lesson/index.ts';
import { loadOnce } from '@/shared/lib/index.ts';

export const loadStoryExamples = loadOnce<
  void,
  (word: string) => ClassExample[]
>(async () => {
  const [{ storySentences }, classSentences] = await Promise.all([
    import('@/features/story-practice/model/storySentences.ts'),
    loadClassSentences(),
  ]);
  const sentences = [...parseSentences(storySentences), ...classSentences];
  return (word) => pickExamples(sentences, word);
});
