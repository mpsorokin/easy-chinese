import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import {
  countSentences,
  draftsValue,
  insertPiece,
  lineText,
  MAX_TEXT,
  saveDraft,
  submissionSlug,
  submitWriting,
  unitCard,
} from '@/entities/grammar/index.ts';
import { announceFinished } from '@/entities/practice/index.ts';
import { useGrammarUnit } from '@/features/grammar-practice/index.ts';
import {
  grammarPath,
  grammarUnitPath,
  grammarWritingPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  formatDate,
  useStorageSaved,
  useStoredValue,
} from '@/shared/lib/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import {
  GrammarLayout,
  SubmissionStatus,
} from '@/widgets/grammar-layout/index.ts';
import '@/pages/grammar/writing/ui/writing.css';

const g = t.grammar;

// '/grammar/<unit>/writing': the task, the draft and the texts handed in before.
export default function WritingPage() {
  const state = useGrammarUnit(useParams().unit);
  const card = unitCard(state?.unit.id);
  const drafts = useStoredValue(draftsValue);
  const navigate = useNavigate();
  const area = useRef<HTMLTextAreaElement>(null);
  const [failed, setFailed] = useState(false);
  const [full, setFull] = useState(false); // the last piece did not fit
  const saved = useStorageSaved();
  const id = useId();
  if (!state || !card) return <Navigate to={grammarPath} replace />;
  const { unit, submissions, open } = state;
  const back = grammarUnitPath(unit.id);
  if (!open && !submissions.length) return <Navigate to={back} replace />;

  const { writing, phrases } = unit;
  const { text, revisionOf } = drafts[unit.id] ?? { text: '' };
  const { counted, ignored } = countSentences(text);
  const write = (next: string) => {
    setFull(false);
    saveDraft(
      unit.id,
      next ? { text: next, ...(revisionOf && { revisionOf }) } : undefined,
    );
  };
  // Puts a piece where the cursor is.
  const insert = (piece: string) => {
    const field = area.current;
    const from = field?.selectionStart ?? text.length;
    const to = field?.selectionEnd ?? text.length;
    const next = insertPiece(text, piece, from, to);
    if (next === undefined) {
      setFull(true);
      return;
    }
    // The cursor moves at once: a frame later it could already be in the way of typing.
    flushSync(() => write(next));
    field?.focus();
    field?.setSelectionRange(from + piece.length, from + piece.length);
  };
  const submit = () => {
    const submission = submitWriting(unit.id, {
      text,
      ...(revisionOf && { revisionOf }),
    });
    setFailed(!submission);
    if (!submission) return;
    announceFinished('round');
    void navigate(grammarWritingPath(unit.id, submissionSlug(submission.id)));
  };

  return (
    <GrammarLayout back={{ to: back, children: g.unitN(card.n) }} reading>
      <header className="grammar-heading">
        <span className="grammar-kicker">{g.writing}</span>
        <h1>{writing.title}</h1>
      </header>
      <section className="grammar-section" aria-labelledby="writing-task">
        <h2 id="writing-task">{g.task}</h2>
        <p>{writing.task}</p>
        <ul className="grammar-bullets">
          {writing.requirements.map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      </section>
      <section className="grammar-section grammar-editor">
        {revisionOf && (
          <p className="grammar-note">
            <WriteIcon name="pencil" />
            <span>{g.revising}</span>
          </p>
        )}
        <h3>{g.starters}</h3>
        <div className="grammar-chips" lang="zh-Hans">
          {writing.starters.map((starter) => {
            const piece = starter.replace(/…+$/u, '');
            return (
              <button
                key={starter}
                type="button"
                aria-label={g.addStarter(piece)}
                onClick={() => insert(piece)}
              >
                {starter}
              </button>
            );
          })}
        </div>
        <h3>{g.bank}</h3>
        <div className="grammar-chips" lang="zh-Hans">
          {phrases.map(({ id: phrase, zh, en }) => (
            <button
              key={phrase}
              type="button"
              title={en}
              aria-label={g.addStarter(lineText(zh))}
              onClick={() => insert(lineText(zh))}
            >
              {lineText(zh)}
            </button>
          ))}
        </div>
        <label htmlFor={id}>{g.text}</label>
        <textarea
          id={id}
          ref={area}
          lang="zh-Hans"
          rows={7}
          maxLength={MAX_TEXT}
          value={text}
          placeholder={g.textPlaceholder}
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => write(event.target.value)}
        />
        <div className="grammar-count">
          <Meter
            value={Math.min(counted, writing.minSentences)}
            max={writing.minSentences}
          />
          <span>{g.sentences(counted, writing.minSentences)}</span>
          {saved && <span>{g.draftSaved}</span>}
        </div>
        {full && (
          <p className="grammar-problem" role="alert">
            {g.textFull(MAX_TEXT)}
          </p>
        )}
        {ignored > 0 && <p className="grammar-muted">{g.sentencesIgnored}</p>}
        {failed && (
          <p className="grammar-problem" role="alert">
            {g.submitFailed}
          </p>
        )}
        <button
          type="button"
          className="btn primary"
          disabled={counted < writing.minSentences}
          onClick={submit}
        >
          {g.submit}
        </button>
        <p className="grammar-muted">{g.submitHint}</p>
      </section>
      {submissions.length > 0 && (
        <section className="grammar-section" aria-labelledby="writing-past">
          <h2 id="writing-past">{g.past}</h2>
          <ul className="grammar-past" role="list">
            {submissions.map((submission) => (
              <li key={submission.id}>
                <Link
                  className="grammar-row"
                  to={grammarWritingPath(
                    unit.id,
                    submissionSlug(submission.id),
                  )}
                >
                  <span className="grammar-row-text">
                    <b className="grammar-excerpt" lang="zh-Hans">
                      {submission.text}
                    </b>
                    <span className="grammar-muted">
                      {g.submitted(formatDate(submission.at))}
                      {submission.revisionOf && ` · ${g.revision}`}
                    </span>
                  </span>
                  <SubmissionStatus submission={submission} />
                  <WriteIcon name="chevron" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </GrammarLayout>
  );
}
