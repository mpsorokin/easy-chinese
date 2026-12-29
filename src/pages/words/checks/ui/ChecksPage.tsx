import { Link, useNavigate } from 'react-router';
import {
  checkReport,
  nextStep,
  nextWord,
  nextWordText,
  stageReports,
  startCheck,
  useWordChecks,
  type ReadyCheck,
} from '@/features/word-checks/index.ts';
import CardHeading from '@/pages/words/checks/ui/CardHeading.tsx';
import NextStepCard from '@/pages/words/checks/ui/NextStepCard.tsx';
import ReportFigures from '@/pages/words/checks/ui/ReportFigures.tsx';
import StageCard from '@/pages/words/checks/ui/StageCard.tsx';
import { checkPoolPath, vocabularyPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import '@/pages/words/checks/ui/checks.css';

// '/vocabulary/checks': the check to go on with or to start, the others of every stage, when
// the next words are ready, and how the checks went.
export default function ChecksPage() {
  const navigate = useNavigate();
  const { progress, statuses, checks, plan, now, nextAt, checkNow } =
    useWordChecks();
  const step = nextStep(plan, statuses);
  // A word that became ready since the last look: only another look puts it in a check.
  const next = step.kind === 'waiting' ? undefined : nextWord(plan);
  const finished = checks.filter((check) => check.finished);

  const start = (check: ReadyCheck) => {
    startCheck(check);
    void navigate(checkPoolPath(check.id));
  };

  return (
    <main className="app page-frame study-page checks-page">
      <StudyPageHeader
        back={{ to: vocabularyPath, children: t.vocabulary }}
        title={t.checks.title}
        description={t.checks.description}
        kicker="检查"
        banner
        icon="target"
      />

      <NextStepCard step={step} plan={plan} now={now} onStart={start} />

      <div className="checks-refresh">
        <div>
          {next && next.readyAt <= now && (
            <p className="checks-note">{nextWordText(next, now)}</p>
          )}
          <p className="checks-note">
            {t.checks.nextRefresh(formatDateTime(nextAt))}
          </p>
        </div>
        <button type="button" onClick={checkNow}>
          <WriteIcon name="restart" />
          {t.checks.refresh}
        </button>
      </div>

      {plan.map((stage) => (
        <StageCard
          key={stage.stage}
          plan={stage}
          shownAbove={'check' in step ? step.check.id : undefined}
          onStart={start}
        />
      ))}

      <section
        className="study-card checks-card"
        aria-labelledby="checks-statistics"
      >
        <CardHeading
          id="checks-statistics"
          icon="chart"
          title={t.stats.title}
        />
        {stageReports(progress, checks, statuses).map((report) => (
          <div
            key={report.stage}
            className="checks-stage"
            data-word-status={report.stage}
          >
            <h3>{t.wordStatus[report.stage]}</h3>
            <ReportFigures
              report={report}
              more={[
                { label: t.checks.wordsPassed, value: report.passed },
                {
                  label: t.checks.finished,
                  value: t.checks.outOf(report.finished, report.started),
                },
              ]}
            />
          </div>
        ))}
        {finished.length > 0 && (
          <>
            <h3>{t.checks.history}</h3>
            <ul className="checks-list" role="list">
              {finished.map((check) => (
                <li key={check.id} data-word-status={check.stage}>
                  <Link className="checks-row" to={checkPoolPath(check.id)}>
                    <span>
                      <strong>{check.title}</strong>
                      <ReportFigures report={checkReport(progress, check)} />
                    </span>
                    <WriteIcon name="chevron" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
