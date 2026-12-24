// Chinese as the reference and the word lists show it. Every word that has a
// dictionary entry is a button that opens its card where the page gives `onWord`; the page
// renders the card.
import { Fragment, type ReactNode } from 'react';
import { dialogueTokens } from '@/entities/course/index.ts';
import {
  lineSentence,
  lineText,
  lineWords,
  type Example,
} from '@/entities/grammar/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { SpeakButton } from '@/shared/ui/index.ts';
import '@/widgets/grammar-layout/ui/grammar.css';

export type OnWord = (entry: HskWord) => void;

const isWord = (text: string) => vocabularyEntry(text) !== undefined;

// Cuts Chinese into dictionary words, each with its part of `py` (one syllable per
// character): 八点半 has no card of its own, 八, 点 and 半 do.
const cut = (text: string, py = '') => {
  const syllables = py.split(' ');
  const segments = [...text].map((ch, i) => ({ t: ch, py: syllables[i] }));
  return dialogueTokens({ segments, en: '' }, isWord).map((token) => ({
    w: token.text,
    py: token.segments.map((segment) => segment.py).join(' '),
  }));
};

function Word({
  w,
  onWord,
  children = w,
}: {
  w: string;
  onWord: OnWord | undefined;
  children?: ReactNode;
}) {
  const entry = onWord && vocabularyEntry(w);
  if (!entry) return children;
  return (
    <button
      type="button"
      className="grammar-tap"
      aria-haspopup="dialog"
      onClick={() => onWord(entry)}
    >
      {children}
    </button>
  );
}

// Pieces of a line that may break only between them; what follows the last one stays with it.
// Chromium needs the <wbr> to break between two nowrap spans.
function Pieces({
  pieces,
  end,
}: {
  pieces: readonly ReactNode[];
  end: string | undefined;
}) {
  return pieces.map((piece, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      <span className="grammar-piece">
        {piece}
        {i === pieces.length - 1 && end}
      </span>
    </Fragment>
  ));
}

const lineEnd = (line: string) =>
  lineSentence(line).slice(lineText(line).length);

// The words of a line under their pinyin, coloured by their part of the sentence.
export function Line({ line, onWord }: { line: string; onWord: OnWord }) {
  return (
    <span className="grammar-line" lang="zh-Hans">
      <Pieces
        pieces={lineWords(line).map(({ w, py, role }) =>
          cut(w, py).map((word, i) => (
            <Word key={i} w={word.w} onWord={onWord}>
              <ruby data-role={role}>
                {word.w}
                <rt lang="zh-Latn-pinyin">{word.py}</rt>
              </ruby>
            </Word>
          )),
        )}
        end={lineEnd(line)}
      />
    </span>
  );
}

// A line, or a single word, without pinyin.
export function PlainLine({ line, onWord }: { line: string; onWord: OnWord }) {
  return (
    <span lang="zh-Hans">
      <Pieces
        pieces={lineWords(line).map(({ w }) =>
          cut(w).map((word, i) => <Word key={i} w={word.w} onWord={onWord} />),
        )}
        end={lineEnd(line)}
      />
    </span>
  );
}

// English with Chinese words in it. A mark after the Chinese stays on its line.
export function Mixed({ text, onWord }: { text: string; onWord?: OnWord }) {
  return text.split(/([\p{Script=Han}…]+[.,:;”’)]*)/u).map((piece, i) => {
    if (!/\p{Script=Han}/u.test(piece))
      return <Fragment key={i}>{piece}</Fragment>;
    const [zh] = /^[\p{Script=Han}…]+/u.exec(piece)!;
    return (
      <Pieces
        key={i}
        pieces={cut(zh).map(({ w }) => (
          <span className="grammar-zh" lang="zh-Hans">
            <Word w={w} onWord={onWord} />
          </span>
        ))}
        end={piece.slice(zh.length)}
      />
    );
  });
}

export function Examples({
  examples,
  onWord,
}: {
  examples: readonly Example[];
  onWord: OnWord;
}) {
  return (
    <ul className="grammar-examples" role="list">
      {examples.map(({ zh, en }) => (
        <li key={zh}>
          <span>
            <Line line={zh} onWord={onWord} />
            <span className="grammar-muted">{en}</span>
          </span>
          <SpeakButton
            className="grammar-speak"
            text={lineText(zh)}
            label={t.grammar.listen(lineText(zh))}
          />
        </li>
      ))}
    </ul>
  );
}
