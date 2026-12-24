import { useId, useState } from 'react';
import {
  assessmentPrompt,
  parseAssessment,
  saveAssessment,
  type AssessmentProblem,
  type GrammarUnit,
  type Submission,
} from '@/entities/grammar/index.ts';
import { announceFinished } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

const g = t.grammar;

const problemText = (problem: AssessmentProblem) =>
  problem.code === 'scores'
    ? g.problems.scores(problem.criteria.map((name) => g.criteria[name]))
    : g.problems[problem.code];

// The assessment by an AI of the learner's choice: copy the task with the text, paste the
// answer back. A wrong answer is explained and not saved.
export default function AssessSteps({
  unit,
  submission,
  onSaved,
}: {
  unit: GrammarUnit;
  submission: Submission;
  onSaved: () => void;
}) {
  const [copied, setCopied] = useState<boolean>();
  const [answer, setAnswer] = useState('');
  const [problem, setProblem] = useState<string>();
  const id = useId();
  const prompt = assessmentPrompt(unit, submission);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const save = () => {
    const parsed = parseAssessment(answer, unit, submission.id);
    if (!parsed.ok) {
      setProblem(`${problemText(parsed.problem)} ${g.notSaved}`);
      return;
    }
    if (!saveAssessment(submission.id, parsed.assessment)) {
      setProblem(g.saveFailed);
      return;
    }
    announceFinished('round');
    onSaved();
  };

  return (
    <ol className="grammar-steps" role="list">
      <li>
        <h3>{g.stepCopy}</h3>
        <p className="grammar-muted">{g.stepCopyHint}</p>
        <button
          type="button"
          className="btn primary"
          onClick={() => void copy()}
        >
          <WriteIcon name={copied ? 'check' : 'copy'} />
          {g.copyAll}
        </button>
        <p role="status" className="grammar-copied">
          {copied === undefined ? '' : copied ? g.copied : g.copyFailed}
        </p>
        <details open={copied === false}>
          <summary>{g.showPrompt}</summary>
          <textarea
            readOnly
            rows={8}
            value={prompt}
            aria-label={g.showPrompt}
            onFocus={(event) => event.target.select()}
          />
        </details>
      </li>
      <li>
        <h3>
          <label htmlFor={id}>{g.stepPaste}</label>
        </h3>
        <p className="grammar-muted">{g.stepPasteHint}</p>
        <textarea
          id={id}
          rows={6}
          value={answer}
          placeholder={g.pastePlaceholder}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-invalid={problem !== undefined}
          aria-describedby={problem && `${id}-problem`}
          onChange={(event) => {
            setAnswer(event.target.value);
            setProblem(undefined);
          }}
        />
        {problem && (
          <p className="grammar-problem" role="alert" id={`${id}-problem`}>
            {problem}
          </p>
        )}
        <button
          type="button"
          className="btn primary"
          disabled={!answer.trim()}
          onClick={save}
        >
          {g.save}
        </button>
      </li>
    </ol>
  );
}
