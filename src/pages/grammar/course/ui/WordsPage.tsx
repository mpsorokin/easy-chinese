import { Link, Navigate, useParams } from 'react-router';
import {
  grammarUnit,
  lineText,
  readingOf,
  unitCard,
  type UnitWord,
} from '@/entities/grammar/index.ts';
import {
  grammarCardsPath,
  grammarPath,
  grammarUnitPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { SpeakButton, WriteIcon } from '@/shared/ui/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import {
  Examples,
  GrammarLayout,
  Line,
  PlainLine,
  type OnWord,
} from '@/widgets/grammar-layout/index.ts';
import StudyText from '@/pages/grammar/course/ui/StudyText.tsx';
import '@/pages/grammar/course/ui/course.css';

const g = t.grammar;

function WordList({
  words,
  onWord,
}: {
  words: readonly UnitWord[];
  onWord: OnWord;
}) {
  return (
    <ul className="grammar-words" role="list">
      {words.map(({ w, en, examples }) => (
        <li key={w}>
          <div className="grammar-word">
            <span>
              <b>
                <PlainLine line={w} onWord={onWord} />
              </b>
              <span lang="zh-Latn-pinyin">{readingOf(w)}</span>
              <span className="grammar-word-en">{en}</span>
            </span>
            <SpeakButton
              className="grammar-speak"
              text={w}
              label={g.listen(w)}
            />
          </div>
          <Examples examples={examples} onWord={onWord} />
        </li>
      ))}
    </ul>
  );
}

// '/grammar/<unit>/words': the words and phrases of a unit, open at any time. A tap
// on a Chinese word opens its card.
export default function WordsPage() {
  const unit = grammarUnit(useParams().unit);
  const card = unitCard(unit?.id);
  const word = useWordDialog();
  if (!unit || !card) return <Navigate to={grammarPath} replace />;
  const extra = unit.words.filter(({ core }) => !core);

  return (
    <>
      <GrammarLayout
        back={{ to: grammarUnitPath(unit.id), children: g.unitN(card.n) }}
        reading
      >
        <header className="grammar-heading">
          <span className="grammar-kicker">{card.title}</span>
          <h1>{g.words}</h1>
          <nav className="grammar-contents" aria-label={t.flashcards.title}>
            {[g.cardsWords, g.cardsPhrases].map((title, i) => (
              <Link key={title} to={grammarCardsPath(unit.id, i + 1)}>
                <WriteIcon name="layers" />
                {title}
              </Link>
            ))}
          </nav>
        </header>
        <StudyText>
          <section className="grammar-section" aria-labelledby="words-core">
            <h2 id="words-core">{g.toUse}</h2>
            <WordList
              words={unit.words.filter(({ core }) => core)}
              onWord={word.open}
            />
          </section>
          {extra.length > 0 && (
            <section className="grammar-section" aria-labelledby="words-extra">
              <h2 id="words-extra">{g.toRecognize}</h2>
              <p className="grammar-muted">{g.toRecognizeHint}</p>
              <WordList words={extra} onWord={word.open} />
            </section>
          )}
          <section className="grammar-section" aria-labelledby="words-phrases">
            <h2 id="words-phrases">{g.phraseBank}</h2>
            <p className="grammar-muted">{g.phraseBankHint}</p>
            <ul className="grammar-phrases" role="list">
              {unit.phrases.map(({ id, zh, en, examples }) => (
                <li key={id}>
                  <div className="grammar-phrase">
                    <Line line={zh} onWord={word.open} />
                    <b>{en}</b>
                    <SpeakButton
                      className="grammar-speak"
                      text={lineText(zh)}
                      label={g.listen(lineText(zh))}
                    />
                  </div>
                  <Examples examples={examples} onWord={word.open} />
                </li>
              ))}
            </ul>
          </section>
        </StudyText>
      </GrammarLayout>
      <WordDialog {...word.dialog} />
    </>
  );
}
