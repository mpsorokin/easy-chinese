import type { Question } from '@/entities/exercise/model/types.ts';
import { isRecord } from '@/shared/lib/index.ts';

const isStr = (x: unknown): x is string => typeof x === 'string';
const isStrs = (x: unknown): x is string[] =>
  Array.isArray(x) && x.every(isStr);
const isInts = (x: unknown): x is number[] =>
  Array.isArray(x) && x.every((n) => Number.isInteger(n) && n >= 0);

// Enough checking that the quiz screens can render a stored question.
export function isQuestion(x: unknown): x is Question {
  if (!isRecord(x) || !isStr(x.prompt) || !isStr(x.reveal)) return false;
  if (
    (x.item !== undefined && !isStr(x.item)) ||
    (x.mistake !== undefined && !isStr(x.mistake)) ||
    (x.hint !== undefined && !isStr(x.hint)) ||
    (x.kind !== 'text' && x.label !== undefined && !isStr(x.label)) ||
    (x.explanation !== undefined && !isStr(x.explanation)) ||
    (x.audio !== undefined &&
      (!isRecord(x.audio) ||
        !isStr(x.audio.text) ||
        (x.audio.afterAnswer !== undefined &&
          typeof x.audio.afterAnswer !== 'boolean')))
  )
    return false;
  if (x.kind === 'choice')
    return (
      (x.mode === undefined ||
        x.mode === 'show' ||
        x.mode === 'listen' ||
        x.mode === 'listenOnly' ||
        x.mode === 'toWord') &&
      (x.optionLang === undefined ||
        x.optionLang === 'zh' ||
        x.optionLang === 'pinyin') &&
      isStrs(x.options) &&
      (x.optionAudio === undefined ||
        (isStrs(x.optionAudio) && x.optionAudio.length === x.options.length)) &&
      Number.isInteger(x.answer) &&
      (x.answer as number) >= 0 &&
      (x.answer as number) < x.options.length
    );
  if (x.kind === 'build')
    return (
      (x.mode === 'build' ||
        x.mode === 'listen' ||
        x.mode === 'reading' ||
        x.mode === 'gap' ||
        x.mode === 'sentence' ||
        x.mode === 'order') &&
      (x.also === undefined || isStrs(x.also)) &&
      isStrs(x.cells) &&
      isInts(x.blanks) &&
      x.blanks.every((b) => b < (x.cells as string[]).length) &&
      isStrs(x.tiles) &&
      (x.tileLang === 'zh' || x.tileLang === 'pinyin')
    );
  if (x.kind === 'write')
    return (
      (x.mode === undefined ||
        x.mode === 'class-character' ||
        x.mode === 'class-word') &&
      isStr(x.hint) &&
      isStr(x.answer) &&
      x.answer.length > 0 &&
      isRecord(x.audio) &&
      isStr(x.audio.text)
    );
  if (x.kind === 'text')
    return (
      isStr(x.label) &&
      (x.source === undefined || isStr(x.source)) &&
      (x.listen === undefined || x.listen === true) &&
      isStr(x.answer) &&
      x.answer.length > 0 &&
      isStrs(x.accept) &&
      (x.exact === undefined || x.exact === true) &&
      (x.clue === undefined || isStr(x.clue))
    );
  return false;
}
