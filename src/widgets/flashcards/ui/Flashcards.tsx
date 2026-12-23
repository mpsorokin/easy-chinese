import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { exampleRuby } from '@/entities/radical/index.ts';
import { Meter, SpeakButton } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { shuffle, stopSpeaking } from '@/shared/lib/index.ts';
import { drawExamples, reshuffled } from '@/widgets/flashcards/model/order.ts';
import {
  exampleWord,
  sentenceParts,
} from '@/widgets/flashcards/model/words.ts';
import CharacterGrid from '@/widgets/flashcards/ui/CharacterGrid.tsx';
import '@/widgets/flashcards/ui/flashcards.css';

export type FlashcardExample = {
  zh: string;
  py: string;
  en: string;
  // Its words and punctuation marks, when it comes divided into them.
  tokens?: readonly string[];
  // Indexes of the characters to underline: where the card's word stands.
  marks: ReadonlySet<number>;
};

export type Flashcard = {
  // The character or word on the face.
  zh: string;
  py: string;
  en: string;
  // What it is built of (讠 + 兑 → 说), on the back.
  parts?: string;
  // Strokes at the start of each character to draw in red: its radical.
  leading?: number;
  // What to speak, when a voice misreads the word alone.
  speech?: string;
  examples: readonly FlashcardExample[];
};

// A horizontal swipe on the card longer than this moves to the next or previous card.
const SWIPE = 50;

// The sentence with the card's word underlined wherever it stands; with `pinyin`,
// each character carries its syllable above it, as in the course dialogues. A tap on a word
// opens its card.
function Sentence({
  example: { zh, py, marks, tokens = [zh] },
  word,
  pinyin,
  onWord,
}: {
  example: FlashcardExample;
  word: HskWord; // the card's own
  pinyin: boolean;
  onWord: (entry: HskWord) => void;
}) {
  const chars = exampleRuby(zh, py).map(({ ch, py: syllable }, i) => {
    const text = marks.has(i) ? (
      <u className="flashcard-example-word">{ch}</u>
    ) : (
      ch
    );
    return pinyin && syllable ? (
      <ruby key={i}>
        {text}
        <rt lang="zh-Latn">
          <span>{syllable}</span>
        </rt>
      </ruby>
    ) : (
      <span key={i}>{text}</span>
    );
  });
  const parts = sentenceParts(tokens, (w) =>
    w === word.w ? word : exampleWord(w),
  );
  return parts.map(({ start, length, entry }, i) => {
    if (!entry && i > 0 && parts[i - 1]!.entry) return null; // drawn with the word before
    const end = start + length;
    const after = entry && parts[i + 1];
    return (
      // A mark stays on the line of the word it follows; the line may break before a word
      // (Chromium needs the <wbr> to break between two nowrap spans).
      <Fragment key={start}>
        <wbr />
        <span className="flashcard-example-part">
          {entry ? (
            <button
              type="button"
              className="flashcard-example-button"
              aria-haspopup="dialog"
              onClick={() => onWord(entry)}
            >
              {chars.slice(start, end)}
            </button>
          ) : (
            chars.slice(start, end)
          )}
          {after && !after.entry && chars.slice(end, end + after.length)}
        </span>
      </Fragment>
    );
  });
}

// Sentences with the word, on the back of the card. Pinyin and English
// stay hidden until their switch is pressed; give it a key per card so they hide again.
function Examples({
  examples,
  word,
  onWord,
}: {
  examples: readonly FlashcardExample[];
  word: HskWord;
  onWord: (entry: HskWord) => void;
}) {
  const [pinyin, setPinyin] = useState(false);
  const [english, setEnglish] = useState(false);
  return (
    <section className="flashcard-examples" aria-label={t.flashcards.examples}>
      <div className="flashcard-examples-head">
        <h2>{t.flashcards.examples}</h2>
        <button
          type="button"
          className="flashcard-examples-toggle"
          aria-pressed={pinyin}
          onClick={() => setPinyin((s) => !s)}
        >
          {t.flashcards.examplesPinyin}
        </button>
        <button
          type="button"
          className="flashcard-examples-toggle"
          aria-pressed={english}
          onClick={() => setEnglish((s) => !s)}
        >
          {t.flashcards.examplesEnglish}
        </button>
      </div>
      <ul role="list">
        {examples.map((ex) => (
          <li key={ex.zh}>
            <span className="flashcard-example-text">
              <span
                className={
                  'flashcard-example-zh' + (pinyin ? ' with-pinyin' : '')
                }
                lang="zh-Hans"
              >
                <Sentence
                  example={ex}
                  word={word}
                  pinyin={pinyin}
                  onWord={(entry) => {
                    stopSpeaking();
                    onWord(entry);
                  }}
                />
              </span>
              {english && <span className="flashcard-example-en">{ex.en}</span>}
            </span>
            <SpeakButton
              className="radical-audio"
              text={ex.zh}
              label={t.flashcards.listenSentence(ex.zh)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

// The face of a card: each character in its own practice square.
function Characters({ card }: { card: Flashcard }) {
  return [...card.zh].map((c, i) => (
    <CharacterGrid key={i} c={c} leading={card.leading} />
  ));
}

// A deck of flashcards in a random order, for a `radical-screen` page: the card, then
// Previous, Flip, Next. `header` gets the deck's progress to show in the page's hero.
// With `examplesShown` a card shows that many of its sentences, drawn anew for every round.
// Practice only: nothing is written to progress.
export default function Flashcards({
  cards: given,
  examplesShown,
  header,
  onWord,
}: {
  cards: readonly Flashcard[];
  examplesShown?: number;
  header: (progress: ReactNode) => ReactNode;
  // Opens the card of a word tapped in a sentence.
  onWord: (entry: HskWord) => void;
}) {
  // The deck as it was opened: `given` can change under it (a sync brings mistakes made or
  // worked through on another device), and `order` would then point past its end.
  const [cards] = useState(given);
  // A new random order on every visit, and again after the last card.
  const [order, setOrder] = useState(() => shuffle(cards.map((_, i) => i)));
  const [examples, setExamples] = useState(() =>
    drawExamples(cards, examplesShown),
  );
  const [index, setIndex] = useState(0);
  // 'new' is a card not turned yet: face up like 'front', but without the turning animation.
  const [side, setSide] = useState<'new' | 'front' | 'back'>('new');
  const flipped = side === 'back';
  const flip = () => setSide((s) => (s === 'back' ? 'front' : 'back'));
  const [pinyinShown, setPinyinShown] = useState(false);
  const swipe = useRef<{ x: number; y: number } | undefined>(undefined);
  const swiped = useRef(false);
  const hintId = useId();
  const total = order.length;
  const last = index === total - 1;
  const card = cards[order[index]!]!;
  const length = [...card.zh].length;

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= total) return;
      setIndex(next);
      setSide('new');
      setPinyinShown(false);
    },
    [total],
  );
  const again = () => {
    setOrder((o) => reshuffled(o));
    setExamples(drawExamples(cards, examplesShown));
    go(0);
  };

  // ← and → move between the cards, P shows or hides the pinyin. P by its key position
  // (`code`), so it works with any keyboard layout.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // The keys belong to the word opened over the deck.
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === 'ArrowRight') go(index + 1);
      else if (e.code === 'KeyP' && !e.repeat && !flipped)
        setPinyinShown((s) => !s);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index, flipped]);

  return (
    <main className="app page-frame radical-screen flashcards-page">
      {header(
        <div className="flashcards-progress">
          <Meter value={index + 1} max={total} />
          <span>{t.stepOfTotal(index + 1, total)}</span>
        </div>,
      )}
      <div className="flashcards">
        {/* One frame for both sides, so the card keeps its width when it is turned. The
            swipe works all over it; the sentences have buttons of their own, so only the
            part above them is the flip button. */}
        <div
          className={
            'flashcard' +
            (flipped ? ' is-flipped' : side === 'front' ? ' is-returned' : '') +
            (length > 1 ? ' is-word' : '')
          }
          style={{ '--chars': length } as CSSProperties}
          onPointerDown={(e) => {
            // A swipe that ended without a click must not swallow the next tap.
            swiped.current = false;
            swipe.current = undefined;
            const button = (e.target as Element).closest('.flashcard-flip');
            // Dragging a mouse over the sentences selects their text.
            if (!button && e.pointerType === 'mouse') return;
            swipe.current = { x: e.clientX, y: e.clientY };
            // Its pointerup comes here even if the pointer leaves the card.
            button?.setPointerCapture?.(e.pointerId);
          }}
          onPointerCancel={() => {
            swipe.current = undefined;
          }}
          onPointerUp={(e) => {
            const start = swipe.current;
            swipe.current = undefined;
            if (!start) return;
            const dx = e.clientX - start.x;
            if (
              Math.abs(dx) < SWIPE ||
              Math.abs(dx) < Math.abs(e.clientY - start.y)
            )
              return;
            swiped.current = true;
            go(dx < 0 ? index + 1 : index - 1);
          }}
          onClickCapture={(e) => {
            if (!swiped.current) return;
            swiped.current = false;
            e.stopPropagation();
          }}
        >
          <button
            type="button"
            className="flashcard-flip"
            aria-pressed={flipped}
            aria-describedby={hintId}
            onClick={flip}
          >
            <span className="flashcard-front" aria-hidden={flipped}>
              <span className="flashcard-char">
                <Characters card={card} />
              </span>
              {/* Always laid out, only hidden, so showing the pinyin does not move the card. */}
              <span
                className={'flashcard-py' + (pinyinShown ? '' : ' is-hidden')}
                lang="zh-Latn"
              >
                {card.py}
              </span>
              {/* Out of the card's name, which is its face, but read as its description. */}
              <span id={hintId} className="flashcard-tap" aria-hidden="true">
                ↻ {t.flashcards.tapToFlip}
              </span>
            </span>
            {flipped && (
              <span className="flashcard-back">
                <span className="flashcard-char">
                  <Characters card={card} />
                </span>
                <span className="flashcard-meaning">
                  <span className="flashcard-py" lang="zh-Latn">
                    {card.py}
                  </span>
                  <span className="flashcard-en">{card.en}</span>
                  {card.parts && (
                    <span className="flashcard-parts" lang="zh-Hans">
                      {card.parts}
                    </span>
                  )}
                </span>
              </span>
            )}
          </button>

          <SpeakButton
            className="radical-audio"
            text={card.speech ?? card.zh}
          />
          <button
            type="button"
            className="flashcard-hint"
            aria-pressed={pinyinShown}
            disabled={flipped}
            onClick={() => setPinyinShown((s) => !s)}
          >
            {pinyinShown ? t.flashcards.hidePinyin : t.flashcards.showPinyin}
          </button>
          {flipped && (
            <Examples
              key={card.zh}
              examples={examples[order[index]!]!}
              word={{ w: card.zh, py: card.py, en: card.en }}
              onWord={onWord}
            />
          )}
        </div>
        <div className="flashcards-actions">
          <button
            type="button"
            className="radical-btn"
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            {t.flashcards.prev}
          </button>
          <button type="button" className="radical-btn" onClick={flip}>
            {t.flashcards.flipButton}
          </button>
          <button
            type="button"
            className="radical-btn radical-primary"
            onClick={last ? again : () => go(index + 1)}
          >
            {last ? t.again : t.nextArrow}
          </button>
        </div>
      </div>
    </main>
  );
}
