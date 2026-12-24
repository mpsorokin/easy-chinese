// Public API of entities/exercise: which exercises exist and how their questions are made.
// Pure TypeScript, no React or storage; results are kept by entities/practice.
export * from './model/exercises.ts';
export { isQuestion } from './model/questionValidation.ts';
export {
  checkAnswer,
  normalizeAnswer,
  type AnswerCheck,
} from './model/textAnswer.ts';
export { formatReveal } from './model/reveal.ts';
