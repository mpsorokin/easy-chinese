import { loadOnce } from '@/shared/lib/index.ts';

// The question maker needs the notes of every class, so it comes in a chunk of its own: the
// story reader and the class pages, which only link to Story Path, do not load it. The same
// promise every time, so React's use() can wait on it.
const load = loadOnce(
  (_: 'questions') => import('@/features/story-path/model/questions.ts'),
);
export const loadQuestionMaker = () => load('questions');
