import { Link } from 'react-router';
import {
  CHAPTERS,
  UNIT_CARDS,
  type UnitCard as Card,
} from '@/entities/grammar/index.ts';
import {
  useGrammarUnits,
  type UnitProgress,
} from '@/features/grammar-practice/index.ts';
import { grammarUnitPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { LessonProgress, MedalRules } from '@/widgets/medals/index.ts';
import { GrammarLayout } from '@/widgets/grammar-layout/index.ts';
import '@/pages/grammar/course/ui/course.css';

const g = t.grammar;

function UnitCard({ card, state }: { card: Card; state?: UnitProgress }) {
  const content = (
    <>
      <span className="grammar-card-zh" lang="zh-Hans" aria-hidden="true">
        {card.zh}
      </span>
      <span className="grammar-card-text">
        <span className="grammar-kicker">{g.unitN(card.n)}</span>
        <b>{card.title}</b>
        <span className="grammar-muted">{card.about}</span>
      </span>
      {state ? (
        <>
          <WriteIcon name="chevron" />
          <LessonProgress progress={state.medal} />
        </>
      ) : (
        <span className="grammar-soon">
          <WriteIcon name="lock" />
          {g.soon}
        </span>
      )}
    </>
  );
  return state ? (
    <Link className="grammar-card" to={grammarUnitPath(card.id)}>
      {content}
    </Link>
  ) : (
    <div className="grammar-card grammar-card-locked">{content}</div>
  );
}

// '/grammar': the whole course, four chapters of five units.
export default function GrammarPage() {
  const units = useGrammarUnits();
  return (
    <GrammarLayout back={{ to: '/', children: t.homeLabel }}>
      <header className="grammar-banner grammar-banner-course">
        <span className="grammar-kicker" lang="zh-Hans">
          语法
        </span>
        <h1>{g.heading}</h1>
        <p>{g.about}</p>
        <p className="grammar-muted">
          {g.unitsReady(units.length, UNIT_CARDS.length)}
        </p>
      </header>
      {CHAPTERS.map((chapter) => (
        <section
          key={chapter.n}
          className="grammar-chapter"
          aria-labelledby={`chapter-${chapter.n}`}
        >
          <h2 id={`chapter-${chapter.n}`}>
            <span aria-hidden="true">{romanNumeral(chapter.n)}</span>
            <span className="visually-hidden">
              {g.chapterN(chapter.n)}:
            </span>{' '}
            {chapter.title}
          </h2>
          <ul role="list">
            {chapter.units.map((card) => (
              <li key={card.id}>
                <UnitCard
                  card={card}
                  state={units.find(({ unit }) => unit.id === card.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <MedalRules />
    </GrammarLayout>
  );
}
