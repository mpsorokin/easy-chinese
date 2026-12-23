// The lines of the flashcards' example sentences: "word word|pinyin|English". Apart from the
// sentences of the classes themselves, so the stories can read their own without them.

// `part`: it stands inside a longer class word.
type SentenceWord = { w: string; start: number; part?: true };

export type ClassSentence = {
  zh: string;
  py: string;
  en: string;
  // Its words with the index of their first character; of a joined word ("不+是") the
  // whole and every part.
  words: readonly SentenceWord[];
  // `zh` cut into whole words and punctuation marks.
  tokens: readonly string[];
};

export type ClassExample = Pick<ClassSentence, 'zh' | 'py' | 'en'> & {
  // The sentence cut into its words, a joined one whole, and punctuation marks.
  tokens: readonly string[];
  // Indexes of the characters of the word the example is for.
  marks: ReadonlySet<number>;
};

export function parseSentence(line: string): ClassSentence {
  const [source = '', py = '', en = ''] = line.split('|');
  let zh = '';
  const tokens: string[] = [];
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
    tokens.push(whole);
  }
  return { zh, py, en, words, tokens };
}

// The sentences of a data file, one per line.
export const parseSentences = (text: string): ClassSentence[] =>
  text.trim().split('\n').map(parseSentence);

// The sentence as the back of a card shows it for `word`.
export const exampleOf = (
  { zh, py, en, words, tokens }: ClassSentence,
  word: string,
): ClassExample => ({
  zh,
  py,
  en,
  tokens,
  marks: new Set(
    words.flatMap(({ w, start }) =>
      w === word ? Array.from(w, (_, i) => start + i) : [],
    ),
  ),
});
