import { Link } from 'react-router';
import {
  CRITERIA,
  hasPassed,
  markErrors,
  MAX_SCORE,
  PASS_EACH,
  PASS_TOTAL,
  totalScore,
  type Assessment,
  type GrammarUnit,
} from '@/entities/grammar/index.ts';
import { grammarReferencePath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { Mixed } from '@/widgets/grammar-layout/index.ts';

const g = t.grammar;

// One assessment of a text: the scores, the text with its mistakes marked, the corrections.
export default function AssessmentView({
  unit,
  text,
  assessment: { scores, errors, correctedText, summary },
}: {
  unit: GrammarUnit;
  text: string;
  assessment: Assessment;
}) {
  const passed = hasPassed(scores);
  const ruleOf = (id: string | undefined) =>
    unit.rules.find((rule) => rule.id === id);
  const review = [...new Set(errors.map(({ rule }) => rule))].flatMap(
    (id) => ruleOf(id) ?? [],
  );
  return (
    <>
      <section className="grammar-section grammar-scores">
        <div className="grammar-total" data-passed={passed}>
          <strong>
            {g.total(totalScore(scores), CRITERIA.length * MAX_SCORE)}
          </strong>
          <span>
            <WriteIcon name={passed ? 'circle-check' : 'restart'} />
            {passed ? g.passed : g.notPassed}
          </span>
        </div>
        <dl>
          {CRITERIA.map((criterion) => (
            <div key={criterion}>
              <dt>{g.criteria[criterion]}</dt>
              <dd>
                <Meter value={scores[criterion]} max={MAX_SCORE} />
                {g.total(scores[criterion], MAX_SCORE)}
              </dd>
            </div>
          ))}
        </dl>
        {summary && (
          <p>
            <Mixed text={summary} />
          </p>
        )}
        <p className="grammar-muted">{g.passRule(PASS_TOTAL, PASS_EACH)}</p>
      </section>

      <section className="grammar-section" aria-labelledby="assessment-text">
        <h2 id="assessment-text">{errors.length ? g.marked : g.original}</h2>
        <p className="grammar-own-text" lang="zh-Hans">
          {markErrors(text, errors).map((piece, i) =>
            piece.error === undefined ? (
              piece.text
            ) : (
              <mark key={i}>
                {piece.text}
                <sup>{piece.error + 1}</sup>
              </mark>
            ),
          )}
        </p>
      </section>

      <section className="grammar-section" aria-labelledby="assessment-errors">
        <h2 id="assessment-errors">{g.corrections}</h2>
        {errors.length ? (
          <ol className="grammar-corrections">
            {errors.map((error, i) => {
              const rule = ruleOf(error.rule);
              return (
                <li key={i}>
                  <span className="grammar-category">{error.category}</span>
                  <span className="grammar-wrong">
                    <WriteIcon name="close" />
                    <span className="visually-hidden">{g.wrong}: </span>
                    <span lang="zh-Hans">{error.original || g.nothing}</span>
                  </span>
                  <span className="grammar-right">
                    <WriteIcon name="check" />
                    <span className="visually-hidden">{g.right}: </span>
                    <span lang="zh-Hans">{error.correction || g.nothing}</span>
                  </span>
                  <span>
                    <Mixed text={error.explanation} />
                  </span>
                  {rule && (
                    <Link to={grammarReferencePath(unit.id, rule.id)}>
                      {rule.title}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <p>{g.noErrors}</p>
        )}
      </section>

      <section
        className="grammar-section"
        aria-labelledby="assessment-corrected"
      >
        <h2 id="assessment-corrected">{g.corrected}</h2>
        <p className="grammar-own-text" lang="zh-Hans">
          {correctedText}
        </p>
        {review.length > 0 && (
          <p className="grammar-weak">
            <span>{g.review}:</span>
            {review.map(({ id, title }) => (
              <Link key={id} to={grammarReferencePath(unit.id, id)}>
                {title}
              </Link>
            ))}
          </p>
        )}
      </section>
    </>
  );
}
