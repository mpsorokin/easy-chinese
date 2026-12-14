// The part of a notes file that every page needs: its heading, the topic line of its
// introduction and its vocabulary section (the words practised, the journey, My Vocabulary).
// vite.config.ts serves it for `lesson*.md?class-summary`, so the full notes (grammar,
// dialogues, exercises) download only with the lesson page that shows them.
// No imports: the Vite config loads this file directly.

// The vocabulary section heading, as classLessons.ts matches it ("## 1. Основная лексика").
export const VOCABULARY_SECTION = 'Основная лексика';

export const CLASS_SUMMARY_QUERY = 'class-summary';

export function classSummary(source: string): string {
  const [heading = '', introduction = '', ...sections] = source
    .replaceAll('\r\n', '\n')
    .split(/^## /m);
  const topic = introduction.split('\n', 1)[0] ?? '';
  const vocabulary = sections.filter(
    (section) =>
      (section.split('\n', 1)[0] ?? '').replace(/^\d+\. /, '').trim() ===
      VOCABULARY_SECTION,
  );
  return [heading, `${topic}\n\n`, ...vocabulary].join('## ');
}
