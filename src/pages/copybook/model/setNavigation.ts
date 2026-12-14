// Moving through a copybook set. Pure, so the rules of a finite set (skipped characters,
// the summary at the end) are tested without rendering the page.
import { wrapAt } from '@/entities/hanzi/index.ts';

type Entry = { c: string };
type Written = Readonly<Record<string, unknown>>;

// Where a set opens without a stored character: its first character not written yet.
export const firstOpenIndex = (list: readonly Entry[], written: Written) =>
  Math.max(
    0,
    list.findIndex(({ c }) => !written[c]),
  );

// "Next" after a finished character. Decks go round and round; any other set moves on to
// the next character, then back to one skipped earlier, and after its last character is
// complete (it opens at its start next time).
export function nextInSet(
  list: readonly Entry[],
  index: number,
  wrap: boolean,
  written: Written,
): { char: string } | { complete: true; restart: string } {
  if (wrap || index < list.length - 1)
    return { char: wrapAt(list, index + 1).c };
  const skipped = list.find(({ c }, i) => i !== index && !written[c]);
  if (skipped) return { char: skipped.c };
  return { complete: true, restart: wrapAt(list, 0).c };
}
