// "Hanzi → Pinyin": each word of a part is shown in characters, to pick its pinyin from four;
// the wrong options are the pinyin of other words of the lesson, and every option can be
// heard by speaking the word it belongs to.
import {
  choice,
  OPTIONS,
  pick,
  type ChoiceQuestion,
  type Rng,
} from '@/entities/exercise/@x/class-lesson.ts';
import { shuffle } from '@/shared/lib/index.ts';
import type { HskWord } from '@/shared/content/index.ts';

// A Mandarin voice reads these characters alone in another tone: speak a homophone instead.
const audioHomophones: Record<string, string> = {
  好: '郝',
  都: '兜',
  要: '耀',
  教: '交',
  还: '孩',
};

const pinyinKey = (py: string) => py.toLowerCase().normalize().trim();

// One reading per distinct pinyin of `words`, with the word that says it.
function readings(words: readonly HskWord[]) {
  const byPinyin = new Map<string, HskWord>();
  for (const word of words) {
    const key = pinyinKey(word.py);
    if (!byPinyin.has(key)) byPinyin.set(key, word);
  }
  return byPinyin;
}

// What to speak to say `word` (some single characters through a homophone).
export const wordSpeech = (word: HskWord) => audioHomophones[word.w] ?? word.w;

export const canPracticeClassPronunciation = (
  words: readonly HskWord[],
): boolean => readings(words).size >= OPTIONS;

// Asks every word once; the wrong options come from `pool` (by default the same words):
// up to SAME_LENGTH of them as long as the asked word, the rest from any word, so the
// options change from round to round even when few words have that length.
const SAME_LENGTH = 2;

export function classPronunciationQuestions(
  words: readonly HskWord[],
  pool: readonly HskWord[] = words,
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  const others = readings(pool);
  return shuffle(words, rng).flatMap((word): ChoiceQuestion[] => {
    const right = word.py;
    const length = [...word.w].length;
    const candidates = [...others.values()].filter(
      (other) => pinyinKey(other.py) !== pinyinKey(right),
    );
    const wrong = pick(
      [
        shuffle(
          candidates.filter((other) => [...other.w].length === length),
          rng,
        ).slice(0, SAME_LENGTH),
        candidates,
      ].map((group) => group.map(({ py }) => py)),
      OPTIONS - 1,
      new Set([right]),
      rng,
    );
    if (wrong.length < OPTIONS - 1) return [];
    const answers = choice(right, wrong, rng);
    return [
      {
        kind: 'choice',
        optionLang: 'pinyin',
        prompt: word.w,
        ...answers,
        optionAudio: answers.options.map((option) =>
          option === right
            ? wordSpeech(word)
            : wordSpeech(others.get(pinyinKey(option))!),
        ),
        reveal: `${word.w} · ${word.py} — ${word.en}`,
        item: word.w,
      },
    ];
  });
}
