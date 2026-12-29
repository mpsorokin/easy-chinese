import { Link } from 'react-router';
import {
  enoughText,
  nextWordText,
  progressText,
  stepText,
  type NextStep,
  type ReadyCheck,
  type StagePlan,
} from '@/features/word-checks/index.ts';
import { waitingWordsId } from '@/pages/words/checks/model/waitingWords.ts';
import { checkPoolPath, vocabularyPath } from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';

const Words = ({ words }: { words: readonly HskWord[] }) => (
  <p lang="zh-Hans">{words.map(({ w }) => w).join('、')}</p>
);

// Unfolds the words that wait for a stage, further down the page.
function openWaitingWords(id: string) {
  const words = document.getElementById(id);
  if (!(words instanceof HTMLDetailsElement)) return;
  words.open = true;
  words.querySelector('summary')?.focus({ preventScroll: true });
  words.scrollIntoView({ block: 'center' });
}

// The top of the checks page: the one thing to do now, with its button.
export default function NextStepCard({
  step,
  plan,
  now,
  onStart,
}: {
  step: NextStep;
  plan: readonly StagePlan[];
  now: number;
  onStart: (check: ReadyCheck) => void;
}) {
  switch (step.kind) {
    case 'started': {
      const { id, title, stage, entries, done, total } = step.check;
      return (
        <section className="study-card checks-card" data-word-status={stage}>
          <div className="checks-step" role="status">
            <p className="checks-kicker">
              {t.checks.inProgress(entries.length)}
            </p>
            <h2>{title}</h2>
            <p className="checks-note">{progressText(step.check)}</p>
          </div>
          <Meter value={done} max={total} />
          <Words words={entries} />
          <Link className="checks-action" to={checkPoolPath(id)}>
            {t.checks.resumeCheck}
            <WriteIcon name="arrow" />
          </Link>
        </section>
      );
    }
    case 'ready': {
      const { stage, words } = step.check;
      return (
        <section className="study-card checks-card" data-word-status={stage}>
          <div className="checks-step" role="status">
            <h2>{stepText(step, now)}</h2>
          </div>
          <Words words={words} />
          <button
            type="button"
            className="checks-action"
            onClick={() => onStart(step.check)}
          >
            {t.checks.startCheck}
            <WriteIcon name="arrow" />
          </button>
        </section>
      );
    }
    case 'few': {
      const waiting =
        plan.find(({ stage }) => stage === step.stage)?.waiting ?? [];
      return (
        <section
          className="study-card checks-card"
          data-word-status={step.stage}
        >
          <div className="checks-step" role="status">
            <h2>{stepText(step, now)}</h2>
            <p className="checks-note">{enoughText(step, waiting)}</p>
          </div>
          <button
            type="button"
            className="checks-action"
            onClick={() => openWaitingWords(waitingWordsId(step.stage))}
          >
            {t.checks.viewWords}
          </button>
        </section>
      );
    }
    case 'waiting':
      return (
        <section className="study-card checks-card">
          <div className="checks-step" role="status">
            <h2>
              {step.next.readyAt <= now
                ? t.checks.newReady
                : t.checks.nothingReady}
            </h2>
            <p className="checks-note">{nextWordText(step.next, now)}</p>
          </div>
        </section>
      );
    case 'idle':
      return (
        <section className="study-card checks-card">
          <div className="checks-step" role="status">
            <h2>{t.checks.nothingReady}</h2>
            <p className="checks-note">{t.checks.nobodyWaits}</p>
          </div>
        </section>
      );
    case 'none':
      return (
        <section className="study-card checks-card">
          <div className="checks-step" role="status">
            <h2>{t.checks.markKnown}</h2>
          </div>
          <Link className="checks-action" to={vocabularyPath}>
            {t.checks.browse}
            <WriteIcon name="arrow" />
          </Link>
        </section>
      );
  }
}
