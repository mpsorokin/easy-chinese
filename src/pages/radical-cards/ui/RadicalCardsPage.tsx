import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router';
import {
  decomposition,
  exampleRuby,
  radicalById,
} from '@/entities/radical/index.ts';
import type { Radical, RadicalChar } from '@/entities/radical/index.ts';
import { RadicalHeader } from '@/widgets/radical-header/index.ts';
import { Meter, SpeakButton } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { shuffle } from '@/shared/lib/index.ts';
import {
  pendingEntries,
  radicalMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import {
  MISTAKES_ONLY,
  radicalMistakesPath,
  radicalPath,
  radicalsPath,
} from '@/shared/config/index.ts';
import { reshuffled } from '@/pages/radical-cards/model/order.ts';
import CharacterGrid from '@/pages/radical-cards/ui/CharacterGrid.tsx';
import '@/pages/radical-cards/ui/radicalCards.css';

// A horizontal swipe on the card longer than this moves to the next or previous card.
const SWIPE = 50;

// The sentence with the card's character underlined wherever it occurs; with `pinyin`,
// each character carries its syllable above it, as in the course dialogues.
function Sentence({
  zh,
  py,
  c,
  pinyin,
}: {
  zh: string;
  py: string;
  c: string;
  pinyin: boolean;
}) {
  return exampleRuby(zh, py).map(({ ch, py: syllable }, i) => {
    const text = ch === c ? <u className="radical-example-word">{ch}</u> : ch;
    return pinyin && syllable ? (
      <ruby key={i}>
        {text}
        <rt lang="zh-Latn">
          <span>{syllable}</span>
        </rt>
      </ruby>
    ) : (
      <Fragment key={i}>{text}</Fragment>
    );
  });
}

// Three sentences with the character, on the back of the card. Pinyin and English
// stay hidden until their switch is pressed; give it a key per card so they hide again.
function Examples({ entry }: { entry: RadicalChar }) {
  const [pinyin, setPinyin] = useState(false);
  const [english, setEnglish] = useState(false);
  return (
    <section className="radical-examples" aria-label={t.radicalCards.examples}>
      <div className="radical-examples-head">
        <h2>{t.radicalCards.examples}</h2>
        <button
          type="button"
          className="radical-examples-toggle"
          aria-pressed={pinyin}
          onClick={() => setPinyin((s) => !s)}
        >
          {t.radicalCards.examplesPinyin}
        </button>
        <button
          type="button"
          className="radical-examples-toggle"
          aria-pressed={english}
          onClick={() => setEnglish((s) => !s)}
        >
          {t.radicalCards.examplesEnglish}
        </button>
      </div>
      <ul role="list">
        {entry.examples.map((ex) => (
          <li key={ex.zh}>
            <span className="radical-example-text">
              <span
                className={
                  'radical-example-zh' + (pinyin ? ' with-pinyin' : '')
                }
                lang="zh-Hans"
              >
                <Sentence zh={ex.zh} py={ex.py} c={entry.c} pinyin={pinyin} />
              </span>
              {english && <span className="radical-example-en">{ex.en}</span>}
            </span>
            <SpeakButton
              className="radical-audio"
              text={ex.zh}
              label={t.radicalCards.listenSentence(ex.zh)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RadicalCards({
  r,
  chars,
  title,
  back,
  exitLabel,
}: {
  r: Radical;
  chars: readonly RadicalChar[];
  title: string;
  back: string;
  exitLabel: string;
}) {
  // A new random order on every visit, and again after the last card.
  const [order, setOrder] = useState(() => shuffle(chars.map((_, i) => i)));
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
  const entry = chars[order[index]!]!;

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
    go(0);
  };

  // ← and → move between the cards, P shows or hides the pinyin. P by its key position
  // (`code`), so it works with any keyboard layout.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === 'ArrowRight') go(index + 1);
      else if (e.code === 'KeyP' && !e.repeat && !flipped)
        setPinyinShown((s) => !s);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index, flipped]);

  return (
    <main className="app page-frame radical-screen radical-cards-page">
      <RadicalHeader
        view="cards"
        radical={r}
        title={title}
        back={{ to: back, children: exitLabel }}
      >
        <div className="radical-deck-progress">
          <Meter value={index + 1} max={total} />
          <span>{t.stepOfTotal(index + 1, total)}</span>
        </div>
      </RadicalHeader>
      <div className="radical-cards">
        {/* One frame for both sides, so the card keeps its width when it is turned. The
            swipe works all over it; the sentences have buttons of their own, so only the
            part above them is the flip button. */}
        <div
          className={
            'radical-flashcard' +
            (flipped ? ' is-flipped' : side === 'front' ? ' is-returned' : '')
          }
          onPointerDown={(e) => {
            // A swipe that ended without a click must not swallow the next tap.
            swiped.current = false;
            swipe.current = undefined;
            const button = (e.target as Element).closest(
              '.radical-flashcard-flip',
            );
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
            className="radical-flashcard-flip"
            aria-pressed={flipped}
            aria-describedby={hintId}
            onClick={flip}
          >
            <span className="radical-flashcard-front" aria-hidden={flipped}>
              <span className="radical-flashcard-char">
                <CharacterGrid c={entry.c} leading={r.leadingStrokes} />
              </span>
              {/* Always laid out, only hidden, so showing the pinyin does not move the card. */}
              <span
                className={
                  'radical-flashcard-py' + (pinyinShown ? '' : ' is-hidden')
                }
                lang="zh-Latn"
              >
                {entry.py}
              </span>
              {/* Out of the card's name, which is its face, but read as its description. */}
              <span
                id={hintId}
                className="radical-flashcard-tap"
                aria-hidden="true"
              >
                ↻ {t.radicalCards.tapToFlip}
              </span>
            </span>
            {flipped && (
              <span className="radical-flashcard-back">
                <CharacterGrid c={entry.c} leading={r.leadingStrokes} />
                <span className="radical-flashcard-meaning">
                  <span className="radical-flashcard-py" lang="zh-Latn">
                    {entry.py}
                  </span>
                  <span className="radical-flashcard-en">{entry.en}</span>
                  <span className="radical-flashcard-parts" lang="zh-Hans">
                    {decomposition(r, entry)}
                  </span>
                </span>
              </span>
            )}
          </button>

          <SpeakButton className="radical-audio" text={entry.c} />
          <button
            type="button"
            className="radical-hint"
            aria-pressed={pinyinShown}
            disabled={flipped}
            onClick={() => setPinyinShown((s) => !s)}
          >
            {pinyinShown
              ? t.radicalCards.hidePinyin
              : t.radicalCards.showPinyin}
          </button>
          {flipped && <Examples key={entry.c} entry={entry} />}
        </div>
        <div className="radical-cards-actions">
          <button
            type="button"
            className="radical-btn"
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            {t.radicalCards.prev}
          </button>
          <button type="button" className="radical-btn" onClick={flip}>
            {t.radicalCards.flipButton}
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

// The radical's characters waiting in its mistakes (the cards shuffle them anyway).
function useMistakeChars(r: Radical | undefined) {
  const { progress } = useProgress();
  if (!r) return [];
  return pendingEntries(progress.mistakes, radicalMistakeSource(r.id), r.chars);
}

// '/radicals/<id>/cards': flashcards over a radical's characters in a random order;
// with '?mistakes', over only those waiting in its mistakes. Practice only: nothing is
// written to progress.
export default function RadicalCardsPage() {
  const r = radicalById(useParams().radical);
  const mistakesOnly = useSearchParams()[0].has(MISTAKES_ONLY);
  const mistakeChars = useMistakeChars(r);
  if (!r) return <Navigate to={radicalsPath} replace />;
  if (!mistakesOnly)
    return (
      <RadicalCards
        key={r.id}
        r={r}
        chars={r.chars}
        title={t.radicalCards.title}
        back={radicalPath(r.id)}
        exitLabel={t.radicalBack}
      />
    );
  const back = radicalMistakesPath(r.id);
  if (!mistakeChars.length) return <Navigate to={back} replace />;
  return (
    <RadicalCards
      key={`${r.id}:${MISTAKES_ONLY}`}
      r={r}
      chars={mistakeChars}
      title={t.mistakes.cardsTitle}
      back={back}
      exitLabel={t.classMistakes}
    />
  );
}
