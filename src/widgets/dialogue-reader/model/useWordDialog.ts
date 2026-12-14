import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { HskWord } from '@/entities/hanzi/index.ts';

// State for WordDialog: open(entry) shows the card of a word; spread `dialog` on
// <WordDialog>. A new id per opening starts a fresh card each time.
export function useWordDialog() {
  const [word, setWord] = useState<{ entry: HskWord; id: number }>();
  const ref = useRef<HTMLDialogElement>(null);

  function open(entry: HskWord) {
    // Render the new word before the dialog opens, so it never shows the previous one.
    flushSync(() => setWord((open) => ({ entry, id: (open?.id ?? 0) + 1 })));
    ref.current?.showModal();
  }

  return {
    open,
    dialog: { ref, word, onClose: () => setWord(undefined) },
  };
}
