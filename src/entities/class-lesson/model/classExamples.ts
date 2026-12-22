// The example sentences on the back of a class word's flashcard (data/classSentences.ts).
import { classSentences } from '@/entities/class-lesson/data/classSentences.ts';
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classTranslationWords } from '@/entities/class-lesson/model/classTranslation.ts';

export const EXAMPLES_PER_WORD = 3;

// `part`: it stands inside a longer class word.
type SentenceWord = { w: string; start: number; part?: true };

export type ClassSentence = {
  zh: string;
  py: string;
  en: string;
  // Its words with the index of their first character; of a joined word ("不+是") the
  // whole and every part.
  words: readonly SentenceWord[];
};

export type ClassExample = Pick<ClassSentence, 'zh' | 'py' | 'en'> & {
  // Indexes of the characters of the word the example is for.
  marks: ReadonlySet<number>;
};

export function parseSentence(line: string): ClassSentence {
  const [source = '', py = '', en = ''] = line.split('|');
  let zh = '';
  const words: SentenceWord[] = [];
  for (const [token] of source.matchAll(
    /[\p{Script=Han}+]+|[^\p{Script=Han}+]/gu,
  )) {
    if (token === ' ') continue;
    const parts = token.split('+');
    const whole = parts.join('');
    if (/\p{Script=Han}/u.test(whole)) {
      words.push({ w: whole, start: zh.length });
      let start = zh.length;
      if (parts.length > 1)
        for (const w of parts) {
          words.push({ w, start, part: true });
          start += w.length;
        }
    }
    zh += whole;
  }
  return { zh, py, en, words };
}

function readSentences() {
  const taught = new Map<string, number>();
  for (const lesson of classLessons)
    for (const { w } of classTranslationWords(lesson))
      if (!taught.has(w)) taught.set(w, lesson.id);
  return {
    taught,
    sentences: classSentences.trim().split('\n').map(parseSentence),
  };
}

// Parsed on first use: only the flashcards need them.
let cached: ReturnType<typeof readSentences> | undefined;

// Three sentences with the word: first those where it stands by itself (看电影 before 看书 for
// 看), then those with the fewest words not taught by `lesson`.
export function classExamples(word: string, lesson: number): ClassExample[] {
  const { sentences, taught } = (cached ??= readSentences());
  const unknown = ({ words }: ClassSentence) =>
    words.filter(({ w }) => (taught.get(w) ?? Infinity) > lesson).length;
  const inside = ({ words }: ClassSentence) =>
    !words.some(({ w, part }) => w === word && !part);
  return sentences
    .filter(({ words }) => words.some(({ w }) => w === word))
    .sort(
      (a, b) =>
        Number(inside(a)) - Number(inside(b)) || unknown(a) - unknown(b),
    )
    .slice(0, EXAMPLES_PER_WORD)
    .map(({ zh, py, en, words }) => ({
      zh,
      py,
      en,
      marks: new Set(
        words.flatMap(({ w, start }) =>
          w === word ? Array.from(w, (_, i) => start + i) : [],
        ),
      ),
    }));
}
