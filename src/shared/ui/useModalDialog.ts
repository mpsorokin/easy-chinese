import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';

// A native modal <dialog> open while its component is mounted: Esc closes it, focus stays
// inside, the page behind is inert; a click on the backdrop (outside the panel) calls
// onClose too. Spread the result onto the <dialog> next to `onClose`.
export function useModalDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  // Open as a modal on mount; unmounting removes it (no close() here: under StrictMode the
  // effect re-runs, and close() would fire a 'close' event that unmounts the dialog).
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return {
    ref,
    onClose,
    onClick: (e: MouseEvent<HTMLDialogElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
  };
}
