import type {
  DialogueLine,
  DialogueSegment,
} from '@/entities/course/model/courseTypes.ts';

// A word of a dialogue line, with the segments (characters and their pinyin) it is made of.
export type DialogueToken = {
  text: string;
  segments: readonly DialogueSegment[];
};

// The longest word looked for, in segments.
const MAX_WORD = 4;

const joined = (segments: readonly DialogueSegment[]) =>
  segments.map((segment) => segment.t).join('');

// Splits a line into words, longest match first: at each position the longest run of up
// to four segments that `isWord` accepts is one token; otherwise the segment stands alone.
export function dialogueTokens(
  line: DialogueLine,
  isWord: (text: string) => boolean,
): DialogueToken[] {
  const { segments } = line;
  const tokens: DialogueToken[] = [];
  let start = 0;
  while (start < segments.length) {
    let end = Math.min(start + MAX_WORD, segments.length);
    while (end > start + 1 && !isWord(joined(segments.slice(start, end))))
      end--;
    const part = segments.slice(start, end);
    tokens.push({ text: joined(part), segments: part });
    start = end;
  }
  return tokens;
}
