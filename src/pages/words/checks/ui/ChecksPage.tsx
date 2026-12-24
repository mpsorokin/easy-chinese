import { Link, useNavigate } from 'react-router';
import {
  checkReport,
  nearestText,
  readyCount,
  readyWordCount,
  timeLeftText,
  stageReports,
  startCheck,
  useWordChecks,
  type ReadyCheck,
} from '@/features/word-checks/index.ts';
import ReportFigures, {
  Figures,
} from '@/pages/words/checks/ui/ReportFigures.tsx';
import CardHeading from '@/pages/words/checks/ui/CardHeading.tsx';
import StageCard from '@/pages/words/checks/ui/StageCard.tsx';
import { checkPoolPath, vocabularyPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import '@/pages/words/checks/ui/checks.css';

// '/vocabulary/checks': which checks of the known words can be started, when the next words
// are ready, and how the checks went.
export default function ChecksPage() {
  const navigate = useNavigate();
  const { progress, statuses, checks, plan, now, checkedAt, nextAt, checkNow } =
    useWordChecks();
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

      <section className="study-card checks-card checks-now">
        <div role="status">
          <Figures
            figures={[
              { label: t.checks.wordsReady, value: readyWordCount(plan) },
              { label: t.checks.checksReady, value: readyCount(plan) },
              { label: t.checks.nextIn, value: timeLeftText(plan, now) },
            ]}
          />
          <p className="checks-note">
            {nearestText(plan, now, false) ?? t.checks.nobodyWaits}
          </p>
          <p className="checks-note">
            {t.checks.checkedAt(
              formatDateTime(checkedAt),
              formatDateTime(nextAt),
            )}
          </p>
        </div>
        <button type="button" className="checks-action" onClick={checkNow}>
          <WriteIcon name="restart" />
          {t.checks.checkNow}
        </button>
      </section>

      {plan.map((stage) => (
        <StageCard key={stage.stage} plan={stage} onStart={start} />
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
