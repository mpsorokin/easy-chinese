import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import { classCatalogCopy } from '@/entities/class-catalog/index.ts';
import { PASS_STARS, useProgress } from '@/entities/practice/index.ts';
import { BOSS_STARS, useClassJourney } from '@/features/journey/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  classesPath,
  classPath,
  type ClassOwner,
} from '@/shared/config/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { practiceIcons } from '@/widgets/exercise-grid/index.ts';
import { MedalBadge } from '@/widgets/medals/index.ts';
import { BossCover } from './BossView.tsx';
import ClassCover from './ClassCover.tsx';
import PrintResultsDialog from './PrintResultsDialog.tsx';
import { useResultsPrint } from '@/pages/my-classes/model/useResultsPrint.ts';
import './classJourney.css';

type Journey = ReturnType<typeof useClassJourney>;

// One lesson or boss of the journey: its steps once opened out, and the links to its page
// and mistakes. Results can be printed, unless there are none to come:
// a locked boss, or one without words.
function JourneyRegion({
  owner,
  label,
  cover,
  name,
  about,
  locked = false,
  steps,
  done,
  total,
  medal,
  pending,
  reviewHref,
  next,
  onPrint,
}: Omit<Journey['regions'][number], 'lesson'> & {
  owner: ClassOwner;
  label: string; // its plain name
  cover: ReactNode;
  name: ReactNode;
  about?: string;
  locked?: boolean;
  next: Journey['next'];
  onPrint?: () => void;
}) {
  return (
    <details className="cj-lesson" open={owner === next?.owner}>
      <summary>
        {cover}
        <span>
          <b>{name}</b>
          {about && <small>{about}</small>}
        </span>
        <span className="cj-count">
          {locked ? (
            t.boss.locked
          ) : medal ? (
            <MedalBadge medal={medal} />
          ) : (
            total > 0 && t.stepOfTotal(done, total)
          )}
        </span>
        <WriteIcon name="chevron" />
      </summary>
      {!locked && steps.length > 0 && (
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
                    name={step.complete ? 'check' : practiceIcons[step.mode]}
                  />
                </span>
                <span>
                  {step.title}
                  {step.part && ` · ${step.part}`}
                  {step.partial && (
                    <small>
                      {t.journey.resume} ·{' '}
                      {t.journey.partial(step.partial.done, step.partial.total)}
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
      )}
      {onPrint && (
        <div className="cj-print-row">
          <button
            className="accent-pill cj-print"
            onClick={onPrint}
            aria-label={`${t.results.print} · ${label}`}
          >
            <WriteIcon name="printer" />
            {t.results.print}
          </button>
        </div>
      )}
      <footer>
        <Link to={classPath(owner)}>
          <WriteIcon name="book" />
          {typeof owner === 'number' ? t.openLesson : t.boss.open}
        </Link>
        {!locked && pending > 0 && (
          <Link to={reviewHref}>
            <WriteIcon name="target" />
            {t.classMistakes} · {pending}
          </Link>
        )}
      </footer>
    </details>
  );
}

export default function ClassJourneyPage() {
  const { progress } = useProgress();
  const { next, regions, bosses, done, total } = useClassJourney(progress);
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
                {next.place}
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
      {regions.map(({ lesson, ...region }) => (
        <Fragment key={lesson.id}>
          <JourneyRegion
            {...region}
            owner={lesson.id}
            label={t.lessonN(lesson.id)}
            cover={<ClassCover lesson={lesson} lazy />}
            name={
              <>
                {t.lessonN(lesson.id)}{' '}
                <span lang="zh-Hans">{lesson.hanzi}</span>
              </>
            }
            about={classCatalogCopy[lesson.id]?.title ?? lesson.chineseTitle}
            next={next}
            onPrint={() =>
              results.ask({ id: lesson.id, name: t.lessonN(lesson.id) })
            }
          />
          {bosses
            .filter(({ boss }) => boss.lastLesson === lesson.id)
            .map(({ boss, ...place }) => (
              <JourneyRegion
                key={boss.id}
                {...place}
                owner={boss.id}
                label={boss.name}
                cover={<BossCover boss={boss} />}
                name={boss.name}
                about={
                  boss.locked
                    ? t.boss.rule(BOSS_STARS)
                    : boss.words.length
                      ? undefined
                      : t.boss.empty
                }
                locked={boss.locked}
                next={next}
                onPrint={
                  boss.locked || !boss.words.length
                    ? undefined
                    : () => results.ask({ id: boss.id, name: boss.name })
                }
              />
            ))}
        </Fragment>
      ))}
      {results.target && (
        <PrintResultsDialog
          name={results.target.name}
          state={results.state}
          onConfirm={() => void results.print()}
          onClose={results.close}
        />
      )}
    </main>
  );
}
