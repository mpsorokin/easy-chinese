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
  OPTIONS,
  isMistakeMode,
  mistakeModes,
  type Sessions,
  listenQuiz,
  pendingMistakes,
  pickQuiz,
  pinyinQuiz,
  questionFormat,
  shuffle,
  storyMistakeSource,
  wordQuiz,
  type Mistake,
  type MistakeFormat,
  type MistakeMode,
  type Mistakes,
  type Question,
} from '@/entities/practice/index.ts';

const pool = HSK1_LEVEL.words;
const tiles = HSK1_LEVEL.chars.map(({ c }) => c);
const han = /^\p{Script=Han}+$/u;
const revealParts = /^(.*?) · (.*?) — (.+)$/u;

function entryWord(entry: Mistake) {
  if (!han.test(entry.item) || entry.format === 'sentence') return undefined;
  const { item, question, source } = entry;
  const gloss = revealParts.exec(question?.reveal ?? '');
  if (gloss?.[1] === item && gloss[2] && gloss[3])
    return { w: item, py: gloss[2], en: gloss[3] };

  const lesson = classLesson(/^class:(\d+)/u.exec(source)?.[1]);
  const word =
    lesson && classTranslationWords(lesson).find(({ w }) => w === item);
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

// Class reviews keep their old session keys ('mistakes:3:mixed'); stories add theirs.
export const sessionKey = (mode: MistakeMode, session: string) =>
  `mistakes:${session}:${mode}`;

type SavedRound = Sessions['quiz'][string];

// Whether a saved review round still has something to review: a question left to answer
// whose mistake is still pending. The others were closed meanwhile in another mode or tab.
export function isLiveRound(
  saved: SavedRound,
  mistakes: Mistakes | undefined,
): boolean {
  const left = saved.questions.slice(saved.answers.length);
  return (
    !left.length ||
    left.some(
      ({ reviewId }) =>
        reviewId === undefined ||
        (mistakes?.[reviewId] !== undefined &&
          mistakes[reviewId].reviewedAt === undefined),
    )
  );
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
