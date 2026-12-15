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
import { QuizHeader } from '@/widgets/quiz/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { canSpeak, shuffle, speakChinese } from '@/shared/lib/index.ts';
import {
  pendingItems,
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
import '@/shared/ui/quiz.css';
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

// Three sentences with the character, shown once the card is turned. Pinyin and English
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
            {canSpeak() && (
              <button
                type="button"
                className="quiz-option-speaker radical-example-play"
                onClick={() => speakChinese(ex.zh)}
                aria-label={t.radicalCards.listenSentence(ex.zh)}
              >
                <WriteIcon name="volume" />
              </button>
            )}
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
  const [flipped, setFlipped] = useState(false);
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
      setFlipped(false);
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
    <main className="app page-frame quiz-page radical-cards-page">
      <QuizHeader title={title} back={back} exitLabel={exitLabel} />

      <div className="radical-cards">
        <div className="quiz-top">
          <Meter value={index + 1} max={total} />
          <span>{t.stepOfTotal(index + 1, total)}</span>
        </div>

        <div className={'radical-flashcard' + (flipped ? ' is-flipped' : '')}>
          <button
            type="button"
            className="radical-flashcard-flip"
            aria-pressed={flipped}
            aria-describedby={hintId}
            onPointerDown={(e) => {
              // A swipe that ended without a click must not swallow the next tap.
              swiped.current = false;
              swipe.current = { x: e.clientX, y: e.clientY };
              // Its pointerup comes here even if the finger leaves the card.
              e.currentTarget.setPointerCapture?.(e.pointerId);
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
            onClick={() => {
              if (swiped.current) {
                swiped.current = false;
                return;
              }
              setFlipped((f) => !f);
            }}
          >
            <span className="radical-flashcard-inner">
              <span
                className="radical-flashcard-face radical-flashcard-front"
                aria-hidden={flipped}
              >
                <span className="radical-flashcard-char" lang="zh-Hans">
                  {entry.c}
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
              <span
                className="radical-flashcard-face radical-flashcard-back"
                aria-hidden={!flipped}
              >
                {/* Filled only when turned, so the meaning never shows through. */}
                {flipped && (
                  <>
                    <span
                      className="radical-flashcard-char-small"
                      lang="zh-Hans"
                    >
                      {entry.c}
                    </span>
                    <span className="radical-flashcard-py" lang="zh-Latn">
                      {entry.py}
                    </span>
                    <span className="radical-flashcard-en">{entry.en}</span>
                    <span className="radical-flashcard-parts" lang="zh-Hans">
                      {decomposition(r, entry)}
                    </span>
                  </>
                )}
              </span>
            </span>
          </button>
          {canSpeak() && (
            <button
              type="button"
              className="quiz-speak"
              onClick={() => speakChinese(entry.c)}
              aria-label={t.listenCharacter(entry.c)}
            >
              <WriteIcon name="volume" />
            </button>
          )}
        </div>

        <div className="radical-cards-actions">
          <button
            type="button"
            className="btn"
            aria-pressed={pinyinShown}
            disabled={flipped}
            onClick={() => setPinyinShown((s) => !s)}
          >
            {pinyinShown
              ? t.radicalCards.hidePinyin
              : t.radicalCards.showPinyin}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setFlipped((f) => !f)}
          >
            {t.radicalCards.flipButton}
          </button>
        </div>

        <div className="radical-cards-actions">
          <button
            type="button"
            className="btn"
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            {t.radicalCards.prev}
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={last ? again : () => go(index + 1)}
          >
            {last ? t.again : t.nextArrow}
          </button>
        </div>

        {/* Below the buttons, so they stay put when the card turns. */}
        {flipped && <Examples key={entry.c} entry={entry} />}
      </div>
    </main>
  );
}

// The radical's characters waiting in its mistakes, in card order.
function useMistakeChars(r: Radical | undefined) {
  const { progress } = useProgress();
  if (!r) return [];
  const pending = new Set(
    pendingItems(progress.mistakes, radicalMistakeSource(r.id)),
  );
  return r.chars.filter(({ c }) => pending.has(c));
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
        title={`${t.radicalLabel} ${r.form} · ${t.radicalCards.title}`}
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
      title={`${t.radicalLabel} ${r.form} · ${t.mistakes.cardsTitle}`}
      back={back}
      exitLabel={t.classMistakes}
    />
  );
}
