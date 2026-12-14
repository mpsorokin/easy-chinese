// Everything that reaches into HanziWriter's private API lives here, so a library upgrade
// has one file to check (the version is pinned in package.json for the same reason).
import HanziWriter from 'hanzi-writer';
import type { HanziWriterOptions } from 'hanzi-writer';

type DocumentListener = Parameters<Document['addEventListener']>;

// HanziWriter adds `mouseup` and `touchend` listeners to `document` in its constructor and
// has no way to remove them, so every unmounted cell would stay reachable from `document`
// (with its SVG) and keep answering every touch. Record what `create` adds there, and
// return a function that removes it.
export function trackDocumentListeners<T>(create: () => T): [T, () => void] {
  const added: DocumentListener[] = [];
  const own = Object.getOwnPropertyDescriptor(document, 'addEventListener');
  // An own property shadows Document.prototype's method; deleting it restores the original.
  Object.defineProperty(document, 'addEventListener', {
    configurable: true,
    value: (...args: DocumentListener) => {
      added.push(args);
      Document.prototype.addEventListener.apply(document, args);
    },
  });
  try {
    const value = create();
    return [
      value,
      () => {
        for (const args of added) document.removeEventListener(...args);
      },
    ];
  } finally {
    if (own) Object.defineProperty(document, 'addEventListener', own);
    else Reflect.deleteProperty(document, 'addEventListener');
  }
}

// A writer in `host` and the function that tears it down completely: quiz, running Show or
// Hint animations (which would otherwise keep their frames going), document listeners, SVG.
export function createWriter(
  host: HTMLElement,
  options: Partial<HanziWriterOptions>,
): [HanziWriter, () => void] {
  const [writer, removeDocumentListeners] = trackDocumentListeners(
    () => new HanziWriter(host, options),
  );
  return [
    writer,
    () => {
      writer.cancelQuiz();
      writer._renderState?.cancelAll();
      removeDocumentListeners();
      host.innerHTML = '';
    },
  ];
}

// HanziWriter reads its options on every animation and highlight, so changing them in place
// takes effect at once, without restarting a running quiz.
export function setWriterOptions(
  writer: HanziWriter,
  options: Partial<HanziWriterOptions>,
): void {
  Object.assign(writer._options, options);
}
