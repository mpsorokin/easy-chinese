import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  CRITERIA,
  draftsValue,
  MAX_SCORE,
  saveDraft,
  submissionId,
  totalScore,
  unitCard,
} from '@/entities/grammar/index.ts';
import {
  latestAssessment,
  useGrammarUnit,
} from '@/features/grammar-practice/index.ts';
import AssessmentView from '@/pages/grammar/writing/ui/AssessmentView.tsx';
import AssessSteps from '@/pages/grammar/writing/ui/AssessSteps.tsx';
import { grammarPath, grammarWritingPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { ConfirmDialog, WriteIcon } from '@/shared/ui/index.ts';
import {
  GrammarLayout,
  SubmissionStatus,
} from '@/widgets/grammar-layout/index.ts';
import '@/pages/grammar/writing/ui/writing.css';

const g = t.grammar;

// '/grammar/<unit>/writing/<submission>': one text and its assessment.
export default function SubmissionPage() {
  const params = useParams();
  const state = useGrammarUnit(params.unit);
  const card = unitCard(state?.unit.id);
  const navigate = useNavigate();
  const [again, setAgain] = useState(false);
  const [asking, setAsking] = useState(false);
  if (!state || !card) return <Navigate to={grammarPath} replace />;
  const { unit, submissions } = state;
  const list = grammarWritingPath(unit.id);
  const id = submissionId(unit.id, params.submission);
  const submission = submissions.find((one) => one.id === id);
  if (!submission) return <Navigate to={list} replace />;

  const latest = latestAssessment(submission);
  const earlier = submission.assessments.slice(0, -1).reverse();
  const rewrite = () => {
    saveDraft(unit.id, { text: submission.text, revisionOf: submission.id });
    void navigate(list);
  };
  const askRewrite = () => {
    const draft = draftsValue.get()[unit.id];
    if (draft && draft.text !== submission.text) setAsking(true);
    else rewrite();
  };

  return (
    <GrammarLayout back={{ to: list, children: g.past }} reading>
      <header className="grammar-heading">
        <span className="grammar-kicker">
          {g.unitN(card.n)} · {g.submitted(formatDateTime(submission.at))}
          {submission.revisionOf && ` · ${g.revision}`}
        </span>
        <h1>{unit.writing.title}</h1>
        <SubmissionStatus submission={submission} />
      </header>
      {latest ? (
        <AssessmentView
          key={latest.at}
          unit={unit}
          text={submission.text}
          assessment={latest}
        />
      ) : (
        <section className="grammar-section" aria-labelledby="own-text">
          <h2 id="own-text">{g.original}</h2>
          <p className="grammar-own-text" lang="zh-Hans">
            {submission.text}
          </p>
        </section>
      )}
      {(!latest || again) && (
        <section className="grammar-section" aria-labelledby="assess">
          <h2 id="assess">{latest ? g.assessAgain : g.assess}</h2>
          <AssessSteps
            unit={unit}
            submission={submission}
            onSaved={() => {
              setAgain(false);
              document.scrollingElement?.scrollTo(0, 0);
            }}
          />
        </section>
      )}
      {latest && (
        <div className="grammar-actions">
          <button type="button" className="btn primary" onClick={askRewrite}>
            <WriteIcon name="pencil" />
            {g.rewrite}
          </button>
          {!again && (
            <button
              type="button"
              className="btn"
              onClick={() => setAgain(true)}
            >
              <WriteIcon name="restart" />
              {g.assessAgain}
            </button>
          )}
        </div>
      )}
      {earlier.length > 0 && (
        <section className="grammar-section" aria-labelledby="earlier">
          <h2 id="earlier">{g.otherAssessments}</h2>
          <ul className="grammar-bullets">
            {earlier.map(({ at, scores }) => (
              <li key={at}>
                {formatDateTime(at)}:{' '}
                {g.total(totalScore(scores), CRITERIA.length * MAX_SCORE)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {asking && (
        <ConfirmDialog
          icon="pencil"
          title={g.rewrite}
          question={g.replaceDraft}
          confirmLabel={g.replaceDraftYes}
          onConfirm={rewrite}
          onClose={() => setAsking(false)}
        />
      )}
    </GrammarLayout>
  );
}
