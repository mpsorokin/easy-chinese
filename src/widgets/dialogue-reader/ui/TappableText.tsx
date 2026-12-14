import type { ReactNode } from 'react';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  useWordStatuses,
  vocabularyEntry,
} from '@/entities/vocabulary/index.ts';
import { wordStatusLegendId } from '@/features/word-status/index.ts';
import '@/widgets/dialogue-reader/ui/tappableText.css';

// A line of Chinese split into words: HSK words are buttons underlined in their learning
// status colour, everything else is plain text. `render` draws a token's content (for
// example with ruby); by default it is the token itself. The page renders
// WordStatusLegend once, which the underlines point to.
export default function TappableText({
  tokens,
  render,
  onWord,
}: {
  tokens: readonly string[];
  render?: (index: number) => ReactNode;
  onWord: (entry: HskWord) => void;
}) {
  const statuses = useWordStatuses();
  return tokens.map((token, position) => {
    const entry = vocabularyEntry(token);
    const content = render ? render(position) : token;
    if (!entry) return <span key={position}>{content}</span>;
    const status = statuses[token] ?? 'new';
    return (
      <button
        type="button"
        key={position}
        className="story-word"
        data-word-status={status}
        aria-describedby={wordStatusLegendId(status)}
        aria-haspopup="dialog"
        onClick={() => onWord(entry)}
      >
        {content}
      </button>
    );
  });
}
