import { useEffect, useRef } from 'react';

// A ref whose element takes focus once it mounts, without scrolling to it: a result
// heading, so keyboard and screen-reader users land on what just appeared.
// The element needs tabIndex={-1} unless it is focusable anyway.
export function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return ref;
}
