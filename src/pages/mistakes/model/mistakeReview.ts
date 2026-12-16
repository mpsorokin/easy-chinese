import {
  classLesson,
  classPronunciationQuestions,
  classTranslationQuestions,
  classTranslationWords,
  classWritingQuestions,
} from '@/entities/class-lesson/index.ts';
import { HSK1_LEVEL, hskEntry, extraEntry } from '@/entities/hanzi/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import {
  isLiveRound,
  sessionKey,
  isMistakeMode,
  mistakeModes,
  type Sessions,
  inScope,
  pendingItems,
  pendingMistakes,
  questionFormat,
  storyMistakeSource,
  type Mistake,
  type MistakeFormat,
  type MistakeMode,
  type Mistakes,
} from '@/entities/practice/index.ts';
import {
  OPTIONS,
  listenQuiz,
  pickQuiz,
  pinyinQuiz,
  wordQuiz,
  type Question,
} from '@/entities/exercise/index.ts';
import { shuffle } from '@/shared/lib/index.ts';

const pool = HSK1_LEVEL.words;
const tiles = HSK1_LEVEL.chars.map(({ c }) => c);
const han = /^\p{Script=Han}+$/u;
const revealParts = /^(.*?) · (.*?) — (.+)$/u;

type ClassWord = ReturnType<typeof classTranslationWords>[number];
// A lesson's words by hanzi, built once per lesson: a review looks up every mistake.
const lessonWords = new WeakMap<object, Map<string, ClassWord>>();
function classWord(source: string, item: string): ClassWord | undefined {
  const lesson = classLesson(/^class:(\d+)/u.exec(source)?.[1]);
  if (!lesson) return undefined;
  let words = lessonWords.get(lesson);
  if (!words) {
    words = new Map(
      // Reversed, so the first row with a word wins, as a find() over the rows would.
      [...classTranslationWords(lesson)]
        .reverse()
        .map((word) => [word.w, word]),
    );
    lessonWords.set(lesson, words);
  }
  return words.get(item);
}

function entryWord(entry: Mistake) {
  if (!han.test(entry.item) || entry.format === 'sentence') return undefined;
  const { item, question, source } = entry;
  const gloss = revealParts.exec(question?.reveal ?? '');
  if (gloss?.[1] === item && gloss[2] && gloss[3])
    return { w: item, py: gloss[2], en: gloss[3] };

  const word = classWord(source, item);
  if (word) return word;
  const char = hskEntry(item) ?? extraEntry(item);
  return (
    vocabularyEntry(item) ?? (char && { w: item, py: char.py, en: char.en })
  );
}

function reshuffle(question: Question): Question {
  if (question.kind === 'build')
    return { ...question, tiles: shuffle(question.tiles) };
  if (question.kind === 'write') return question;
  const order = shuffle(question.options.map((_, index) => index));
  const audio = question.optionAudio;
  return {
    ...question,
    options: order.map((index) => question.options[index]!),
    answer: order.indexOf(question.answer),
    ...(audio && { optionAudio: order.map((index) => audio[index]!) }),
  };
}

function candidates(
  entry: Mistake,
  word: ReturnType<typeof entryWord>,
): Map<MistakeFormat, Question> {
  const options = new Map<MistakeFormat, Question>();
  function add(question: Question | undefined) {
    if (
      !question ||
      (question.kind === 'choice' && question.options.length !== OPTIONS)
    )
      return;
    const format = questionFormat(question);
    if (!options.has(format)) options.set(format, question);
  }

  // The original prompt comes first, including its answer audio or sentence tiles.
  if (entry.question) add(reshuffle(entry.question));
  if (!word) return options;
  const single = [...word.w].length === 1;
  const translationDirection = Math.random() < 0.5 ? 'en-zh' : 'zh-en';
  add(classTranslationQuestions([word], translationDirection, pool)[0]);
  if (single) {
    const char = { ...word, c: word.w };
    add(pinyinQuiz([char], HSK1_LEVEL.chars)[0]);
    add(listenQuiz([char], HSK1_LEVEL.chars)[0]);
  } else {
    add(wordQuiz([word], pool, tiles, undefined, 'reading')[0]);
    add(classPronunciationQuestions([word], pool)[0]);
    add(wordQuiz([word], pool, tiles, undefined, 'hear')[0]);
    add(pickQuiz([word], tiles, pool)[0]);
  }
  // Stories practise no writing, so their words are not reviewed by writing either.
  if (!entry.source.startsWith(storyMistakeSource('')))
    add(classWritingQuestions([word])[0]);
  return options;
}

type Review = {
  id: string;
  entry: Mistake;
  options: Map<MistakeFormat, Question>;
  word: ReturnType<typeof entryWord>;
};

// `scope` is a source prefix: 'class:3' or 'story:my-new-friend'.
function groupReviews(mistakes: Mistakes | undefined, scope: string) {
  const groups = new Map<string, Review[]>();
  for (const [id, entry] of pendingMistakes(mistakes, scope)) {
    const group = groups.get(entry.item) ?? [];
    const word = entryWord(entry);
    group.push({ id, entry, options: candidates(entry, word), word });
    groups.set(entry.item, group);
  }
  return groups;
}

// The review rounds to offer, in mode order: those with mistakes to review and those left
// unfinished (counted by their saved questions). A round with nothing left to review is
// not offered for resuming.
export function reviewRounds(
  counts: ReadonlyMap<MistakeMode, number>,
  quiz: Sessions['quiz'],
  session: string,
  mistakes?: Mistakes,
) {
  return mistakeModes.flatMap((mode) => {
    const stored = quiz[sessionKey(mode, session)];
    const saved = stored && isLiveRound(stored, mistakes) ? stored : undefined;
    const count = counts.get(mode) ?? 0;
    return saved || count
      ? [{ mode, saved, count: saved?.questions.length ?? count }]
      : [];
  });
}

export function reviewSummary(mistakes: Mistakes | undefined, scope: string) {
  const groups = groupReviews(mistakes, scope);
  const counts = new Map<MistakeMode, number>();
  for (const reviews of groups.values()) {
    for (const { options } of reviews) {
      if (options.size) counts.set('mixed', (counts.get('mixed') ?? 0) + 1);
      for (const format of options.keys()) {
        if (isMistakeMode(format))
          counts.set(format, (counts.get(format) ?? 0) + 1);
      }
    }
  }
  const rows = [...groups].map(([item, reviews]) => {
    const word = reviews.find((review) => review.word)?.word;
    const reveal = reviews.find(({ entry }) => entry.question)?.entry.question
      ?.reveal;
    const gloss = revealParts.exec(reveal ?? '');
    return {
      item,
      count: reviews.length,
      pinyin: gloss?.[2] ?? word?.py,
      meaning: gloss?.[3] ?? word?.en ?? reveal,
    };
  });
  return { rows, counts };
}

export function buildMistakesReview(
  mistakes: Mistakes | undefined,
  mode: MistakeMode,
  scope: string,
): Question[] {
  const groups = groupReviews(mistakes, scope);
  const rounds: Question[][] = [];
  for (const reviews of groups.values()) {
    const used = new Set<MistakeFormat>();
    let index = 0;
    for (const { id, entry, options } of reviews) {
      const original = options.get(entry.format);
      const unused = [...options].find(([format]) => !used.has(format))?.[1];
      const question =
        mode === 'mixed'
          ? ((!used.has(entry.format) ? original : undefined) ??
            unused ??
            original ??
            options.values().next().value)
          : options.get(mode);
      if (!question) continue;
      used.add(questionFormat(question));
      (rounds[index++] ??= []).push({ ...question, reviewId: id });
    }
  }
  return rounds.flat();
}

// The items of a scope already worked through and not waiting again, the latest first,
// with their reading and meaning.
export function reviewedItems(mistakes: Mistakes | undefined, scope: string) {
  const pending = new Set(pendingItems(mistakes, scope));
  const latest = new Map<string, Mistake>();
  for (const entry of Object.values(mistakes ?? {})) {
    const { item, reviewedAt, source } = entry;
    if (
      reviewedAt === undefined ||
      pending.has(item) ||
      !inScope(source, scope)
    )
      continue;
    const saved = latest.get(item);
    if (!saved || reviewedAt > saved.reviewedAt!) latest.set(item, entry);
  }
  return [...latest.values()]
    .sort((a, b) => b.reviewedAt! - a.reviewedAt!)
    .map((entry) => {
      const word = entryWord(entry);
      return { item: entry.item, pinyin: word?.py, meaning: word?.en };
    });
}
