import { useEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import {
  grammarUnit,
  readingOf,
  unitCard,
  type DayPart,
  type GrammarUnit,
  type Rule,
} from '@/entities/grammar/index.ts';
import { grammarPath, grammarUnitPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { SpeakButton, WriteIcon } from '@/shared/ui/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import {
  Examples,
  GrammarLayout,
  Mixed,
  PlainLine,
  type OnWord,
} from '@/widgets/grammar-layout/index.ts';
import StudyText from '@/pages/grammar/course/ui/StudyText.tsx';
import '@/pages/grammar/course/ui/course.css';

const g = t.grammar;
const HOURS = [0, 6, 12, 18, 24];
const at = (hour: number) => `${(100 * hour) / 24}%`;

// The parts of the day on a line from midnight to midnight.
function DayLine({
  parts,
  onWord,
}: {
  parts: readonly DayPart[];
  onWord: OnWord;
}) {
  return (
    <section className="grammar-section" aria-labelledby="day-line">
      <h2 id="day-line">{g.dayTitle}</h2>
      <p className="grammar-muted">{g.dayHint}</p>
      <div className="grammar-day">
        <div className="grammar-day-hours" aria-hidden="true">
          {HOURS.map((hour) => (
            <span key={hour} style={{ left: at(hour) }}>
              {g.hour(hour)}
            </span>
          ))}
        </div>
        <ul role="list">
          {parts.map(({ w, spans, hint }) => (
            <li key={w}>
              <span className="grammar-day-word">
                <b>
                  <PlainLine line={w} onWord={onWord} />
                </b>
                <span lang="zh-Latn-pinyin">{readingOf(w)}</span>
              </span>
              <span className="grammar-day-track" aria-hidden="true">
                {spans.map(([from, to]) => (
                  <span
                    key={from}
                    style={{ left: at(from), width: at(to - from) }}
                  />
                ))}
              </span>
              <span className="grammar-day-hint">
                <span className="visually-hidden">
                  {spans.map(([from, to]) => g.spanLabel(from, to)).join(', ')}
                  .{' '}
                </span>
                {hint}
              </span>
              <SpeakButton
                className="grammar-speak"
                text={w}
                label={g.listen(w)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RuleSection({
  rule,
  unit,
  onWord,
}: {
  rule: Rule;
  unit: GrammarUnit;
  onWord: OnWord;
}) {
  const related = unit.rules.filter(({ id }) => rule.related.includes(id));
  return (
    <section
      className="grammar-section grammar-rule"
      id={rule.id}
      aria-labelledby={`${rule.id}-title`}
    >
      <h2 id={`${rule.id}-title`}>{rule.title}</h2>
      {rule.text.map((text) => (
        <p key={text}>
          <Mixed text={text} onWord={onWord} />
        </p>
      ))}
      {rule.pattern && (
        <ol className="grammar-pattern" aria-label={g.pattern}>
          {rule.pattern.map(({ role, name }) => (
            <li key={name} data-role={role}>
              <Mixed text={name} onWord={onWord} />
            </li>
          ))}
        </ol>
      )}
      <h3>{g.examples}</h3>
      <Examples examples={rule.examples} onWord={onWord} />
      <h3>{g.commonMistakes}</h3>
      <ul className="grammar-pairs" role="list">
        {rule.mistakes.map(({ wrong, right, why }) => (
          <li key={wrong}>
            <span className="grammar-wrong">
              <WriteIcon name="close" />
              <span className="visually-hidden">{g.wrong}: </span>
              <PlainLine line={wrong} onWord={onWord} />
            </span>
            <span className="grammar-right">
              <WriteIcon name="check" />
              <span className="visually-hidden">{g.right}: </span>
              <PlainLine line={right} onWord={onWord} />
            </span>
            <span className="grammar-muted">
              <Mixed text={why} onWord={onWord} />
            </span>
          </li>
        ))}
      </ul>
      {rule.note && (
        <p className="grammar-note">
          <WriteIcon name="hint" />
          <span>
            <b>{g.note}.</b> <Mixed text={rule.note} onWord={onWord} />
          </span>
        </p>
      )}
      {related.length > 0 && (
        <p className="grammar-weak">
          <span>{g.related}:</span>
          {related.map(({ id, title }) => (
            <Link key={id} to={`#${id}`}>
              {title}
            </Link>
          ))}
        </p>
      )}
    </section>
  );
}

// '/grammar/<unit>/reference[#<rule>]': the rules of a unit, open at any time. A tap on
// a Chinese word opens its card.
export default function ReferencePage() {
  const unit = grammarUnit(useParams().unit);
  const card = unitCard(unit?.id);
  const { hash, key } = useLocation();
  const word = useWordDialog();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);
  if (!unit || !card) return <Navigate to={grammarPath} replace />;

  return (
    <>
      <GrammarLayout
        back={{ to: grammarUnitPath(unit.id), children: g.unitN(card.n) }}
        reading
      >
        <header className="grammar-heading">
          <span className="grammar-kicker">{card.title}</span>
          <h1>{g.reference}</h1>
          <nav className="grammar-contents" aria-label={g.contents}>
            {unit.rules.map(({ id, title }) => (
              <Link key={id} to={`#${id}`}>
                {title}
              </Link>
            ))}
          </nav>
        </header>
        <StudyText>
          {unit.dayParts && (
            <DayLine parts={unit.dayParts} onWord={word.open} />
          )}
          {unit.rules.map((rule) => (
            <RuleSection
              key={rule.id}
              rule={rule}
              unit={unit}
              onWord={word.open}
            />
          ))}
        </StudyText>
      </GrammarLayout>
      <WordDialog {...word.dialog} />
    </>
  );
}
