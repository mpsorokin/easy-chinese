// A Chinese line as the data writes it: words with spaces between them, some with their part of
// the sentence ("我/s 明天/t 学习/v 汉语/o").
import { readingOf } from '@/entities/grammar/model/readings.ts';
import type { Role } from '@/entities/grammar/model/types.ts';

export type LineWord = { w: string; py: string; role?: Role };

export const lineWords = (line: string): LineWord[] =>
  line.split(' ').map((token) => {
    const [w = '', role] = token.split('/') as [string, Role?];
    return { w, py: readingOf(w), ...(role && { role }) };
  });

export const lineText = (line: string) =>
  lineWords(line)
    .map(({ w }) => w)
    .join('');

export const linePinyin = (line: string) =>
  lineWords(line)
    .map(({ py }) => py)
    .join(' ');

// A line with a subject is a sentence and ends with a full stop; a phrase does not.
const isSentence = (line: string) => /(?:^| )[我你他她是]/u.test(line);
export const lineSentence = (line: string) =>
  lineText(line) + (isSentence(line) ? '。' : '');
