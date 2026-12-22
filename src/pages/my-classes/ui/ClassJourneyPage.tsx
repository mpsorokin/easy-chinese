import { Link } from 'react-router';
import { classCatalogCopy } from '@/entities/class-catalog/index.ts';
import { PASS_STARS, useProgress } from '@/entities/practice/index.ts';
import { useClassJourney } from '@/features/journey/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { classesPath, classPath } from '@/shared/config/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { practiceIcons } from '@/widgets/exercise-grid/index.ts';
import { MedalBadge } from '@/widgets/medals/index.ts';
import ClassCover from './ClassCover.tsx';
import PrintResultsDialog from './PrintResultsDialog.tsx';
import { useResultsPrint } from '@/pages/my-classes/model/useResultsPrint.ts';
import './classJourney.css';

export default function ClassJourneyPage() {
  const { progress } = useProgress();
  const { next, regions, done, total } = useClassJourney(progress);
  const results = useResultsPrint();
  return (
    <main className="app page-frame my-classes class-journey">
      <PageToolbar
        back={{ to: classesPath, children: t.myClasses, icon: 'chevron' }}
      >
        <Link className="back-link" to="/">
          {t.homeLabel}
        </Link>
      </PageToolbar>
      <header className="cj-heading">
        <h1>{t.classJourney}</h1>
        {total > 0 && (
          <>
            <span>{t.journey.stepsDone(done, total)}</span>
            <Meter value={done} max={total} />
            <p>{t.classJourneyHint(PASS_STARS)}</p>
          </>
        )}
        {next ? (
          <Link className="cj-next" to={next.href}>
            <span>
              <small>
                {t.lessonN(next.lesson)}
                {next.part && ` · ${t.classJourneyPart(next.part)}`}
                {next.partial &&
                  ` · ${t.journey.partial(next.partial.done, next.partial.total)}`}
              </small>
              <b>{next.title}</b>
            </span>
            <strong>
              {next.partial ? t.journey.resume : t.journey.continue}{' '}
              <WriteIcon name="arrow" />
            </strong>
          </Link>
        ) : (
          <b>{total ? t.classJourneyDone : t.noClasses}</b>
        )}
      </header>
      {regions.map(
        ({
          lesson,
          steps,
          done: passed,
          total: needed,
          medal,
          pending,
          reviewHref,
          reviews,
        }) => (
          <details
            key={lesson.id}
            className="cj-lesson"
            open={lesson.id === next?.lesson}
          >
            <summary>
              <ClassCover lesson={lesson} lazy />
              <span>
                <b>
                  {t.lessonN(lesson.id)}{' '}
                  <span lang="zh-Hans">{lesson.hanzi}</span>
                </b>
                <small>
                  {classCatalogCopy[lesson.id]?.title ?? lesson.chineseTitle}
                </small>
              </span>
              <span className="cj-count">
                {medal ? (
                  <MedalBadge medal={medal} />
                ) : (
                  t.stepOfTotal(passed, needed)
                )}
              </span>
              <WriteIcon name="chevron" />
            </summary>
            <ol>
              {steps.map((step) => (
                <li key={step.key}>
                  <Link
                    to={step.href}
                    aria-current={step.key === next?.key ? 'step' : undefined}
                    className={step.complete ? 'cj-complete' : undefined}
                  >
                    <span className="cj-marker">
                      <WriteIcon
                        name={
                          step.complete ? 'check' : practiceIcons[step.mode]
                        }
                      />
                    </span>
                    <span>
                      {step.title}
                      {step.part && ` · ${step.part}`}
                      {step.partial && (
                        <small>
                          {t.journey.resume} ·{' '}
                          {t.journey.partial(
                            step.partial.done,
                            step.partial.total,
                          )}
                        </small>
                      )}
                    </span>
                    {step.score !== undefined ? (
                      <span
                        className="cj-stars"
                        aria-label={t.classJourneyStars(step.score)}
                      >
                        {stars(step.score, 5)}
                      </span>
                    ) : (
                      <WriteIcon
                        name={step.key === next?.key ? 'play' : 'chevron'}
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ol>
            <div className="cj-print-row">
              <button
                className="accent-pill cj-print"
                onClick={() => results.ask(lesson.id)}
                aria-label={`${t.results.print} · ${t.lessonN(lesson.id)}`}
              >
                <WriteIcon name="printer" />
                {t.results.print}
              </button>
            </div>
            <footer>
              <Link to={classPath(lesson.id)}>
                <WriteIcon name="book" />
                {t.openLesson}
              </Link>
              {pending > 0 && (
                <Link
                  to={reviewHref}
                  aria-current={
                    reviews.some((r) => r.key === next?.key)
                      ? 'step'
                      : undefined
                  }
                >
                  <WriteIcon name="target" />
                  {t.classMistakes} · {pending}
                </Link>
              )}
            </footer>
          </details>
        ),
      )}
      {results.lesson !== undefined && (
        <PrintResultsDialog
          lesson={results.lesson}
          state={results.state}
          onConfirm={() => void results.print()}
          onClose={results.close}
        />
      )}
    </main>
  );
}
