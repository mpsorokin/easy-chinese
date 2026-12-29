import { useEffect, useRef, type RefObject } from 'react';

// Below the top edge of the screen: a row that only just shows is not being read.
const TOP_PX = 80;
const SAVE_AFTER_MS = 250;

// Opens a text at the row `openAt` and tells the furthest row reached from there by scrolling:
// going back up, for a button or for another look, is not reading backwards. Once the last row
// has been on the screen the text is read, and the place goes back to the start.
export function useReadingRows(
  rows: RefObject<HTMLElement[]>,
  openAt: number | undefined,
  onReach: ((row: number) => void) | undefined,
) {
  const reach = useRef(onReach);
  useEffect(() => {
    reach.current = onReach;
  });

  useEffect(() => {
    if (openAt) rows.current[openAt]?.scrollIntoView({ block: 'start' });
  }, [rows, openAt]);

  const furthest = useRef(openAt ?? 0);
  const listens = onReach !== undefined;
  useEffect(() => {
    if (!listens) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      const last = rows.current.at(-1);
      if (!last) return;
      const read = last.getBoundingClientRect().bottom <= window.innerHeight;
      const row = rows.current.findIndex(
        (item) => item.getBoundingClientRect().bottom > TOP_PX,
      );
      if (!read && row <= furthest.current) return;
      furthest.current = read ? rows.current.length : row;
      reach.current?.(read ? 0 : row);
    };
    const scrolled = () => {
      clearTimeout(timer);
      timer = setTimeout(save, SAVE_AFTER_MS);
    };
    window.addEventListener('scroll', scrolled, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', scrolled);
    };
  }, [rows, listens]);
}
