import { Link } from 'react-router';
import {
  enoughText,
  progressText,
  type ReadyCheck,
  type StagePlan,
} from '@/features/word-checks/index.ts';
import { waitingWordsId } from '@/pages/words/checks/model/waitingWords.ts';
import CardHeading from '@/pages/words/checks/ui/CardHeading.tsx';
import { checkPoolPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

const stageIcons = {
  check1: 'check',
  check2: 'circle-check',
  mastered: 'medal',
} as const;

// Why there is nothing to start: too few words are ready, and when enough will be.
function waitingNote({ stage, readyWords, waiting, opensAt }: StagePlan) {
  if (!waiting.length) return t.checks.noWords;
  const enough = enoughText({ opensAt }, waiting);
  return opensAt === undefined
    ? enough
    : `${t.checks.fewReady(readyWords, t.wordStatus[stage])}. ${enough}`;
}

// One stage: the checks under way, those that can be started and the words still waiting. The
// check at the top of the page is left out, and so is a stage with nothing else.
export default function StageCard({
  plan,
  shownAbove,
  onStart,
}: {
  plan: StagePlan;
  shownAbove: string | undefined; // the id of a check
  onStart: (check: ReadyCheck) => void;
}) {
  const { stage, waiting, next } = plan;
  const others = <T extends { id: string }>(checks: readonly T[]) =>
    checks.filter((check) => check.id !== shownAbove);
  const started = others(plan.started);
  const ready = others(plan.ready);
  const above =
    started.length < plan.started.length || ready.length < plan.ready.length;
  if (above && !started.length && !ready.length && !waiting.length) return null;

  const id = `checks-${stage}`;
  return (
    <section
      className="study-card checks-card"
      data-word-status={stage}
      aria-labelledby={id}
    >
      <CardHeading
        id={id}
        icon={stageIcons[stage]}
        title={t.wordStatus[stage]}
        note={t.checks.rule[stage]}
      />

      {started.length > 0 && (
        <ul className="checks-list" role="list">
          {started.map((check) => (
            <li key={check.id}>
              <Link className="checks-row" to={checkPoolPath(check.id)}>
                <span>
                  <strong>{check.title}</strong>
                  <span className="checks-note">{progressText(check)}</span>
                </span>
                <span className="checks-action">
                  {t.checks.resume}
                  <WriteIcon name="arrow" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {ready.length > 0 && (
        <ul className="checks-list" role="list">
          {ready.map((check) => (
            <li key={check.id} className="checks-row">
              <span>
                <strong>{t.checks.ready(check.words.length)}</strong>
                <span className="checks-note" lang="zh-Hans">
                  {check.words.map(({ w }) => w).join('、')}
                </span>
              </span>
              <button
                type="button"
                className="checks-action"
                aria-label={t.checks.startLabel(
                  t.wordStatus[stage],
                  check.words.map(({ w }) => w).join('、'),
                )}
                onClick={() => onStart(check)}
              >
                {t.checks.start}
                <WriteIcon name="arrow" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {plan.ready.length === 0 && (
        <p className="checks-note">{waitingNote(plan)}</p>
      )}

      {next && (
        <p className="checks-note">
          {t.checks.nextWord}{' '}
          <span lang="zh-Hans">
            <b>{next.word.w}</b>
          </span>
          {' · '}
          {formatDateTime(next.readyAt)}
        </p>
      )}

      {waiting.length > 0 && (
        <details className="checks-words" id={waitingWordsId(stage)}>
          <summary>{t.checks.waiting(waiting.length)}</summary>
          <ul role="list">
            {waiting.map(({ word: { w, py, en }, readyAt }) => (
              <li key={w}>
                <span>
                  <b lang="zh-Hans">{w}</b>{' '}
                  <span lang="zh-Latn-pinyin">{py}</span>
                  <span className="checks-note">{en}</span>
                </span>
                <time dateTime={new Date(readyAt).toISOString()}>
                  {formatDateTime(readyAt)}
                </time>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
