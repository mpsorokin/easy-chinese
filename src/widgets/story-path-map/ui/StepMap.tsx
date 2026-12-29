import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type {
  ChapterView,
  PathStep,
  StepState,
} from '@/entities/story-path/index.ts';
import { pathStepPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';
import Road from '@/widgets/story-path-map/ui/Road.tsx';
import '@/widgets/story-path-map/ui/stepMap.css';

const KIND_ICON = {
  vocabulary: 'layers',
  translation: 'chalkboard',
  build: 'pencil',
  connection: 'search',
  plot: 'book',
  role: 'user',
  scene: 'sparkles',
  challenge: 'target',
} as const satisfies Record<PathStep['kind'], IconName>;

const stateIcon = (state: StepState, kind: PathStep['kind']): IconName =>
  state === 'done'
    ? 'check'
    : state === 'review'
      ? 'restart'
      : state === 'locked'
        ? 'lock'
        : KIND_ICON[kind];

// The steps of a chapter along the road. A step opens once the one before it is passed;
// a passed one can be repeated. `finish` stands at the end of the road.
export default function StepMap({
  view,
  finish,
}: {
  view: ChapterView;
  finish: ReactNode;
}) {
  const { chapter, steps } = view;
  return (
    <div className={`path-steps path-area-${chapter.area}`}>
      <ol className="path-rows" role="list" aria-label={t.storyPath.stepsLabel}>
        {chapter.steps.map((step, index) => {
          const { state, review } = steps[index]!;
          const side = index % 2 ? 'right' : 'left';
          const said = t.storyPath.steps[state];
          const content = (
            <>
              <span className="path-step-dot">
                <WriteIcon
                  name={stateIcon(state, step.kind)}
                  strokeWidth={state === 'done' ? 3 : 2}
                />
              </span>
              <span className="path-step-copy">
                <span className="path-step-kind">
                  {index + 1} · {t.storyPath.kinds[step.kind]}
                </span>
                <strong>{step.title}</strong>
                <span className="path-step-state">
                  {typeof said === 'function' ? said(review) : said}
                </span>
              </span>
            </>
          );
          return (
            <li key={step.id} className={`path-row path-${side} step-${state}`}>
              <Road
                side={side}
                filled={state === 'done' || state === 'review' ? 1 : 0}
              />
              {state === 'locked' ? (
                <div className="path-step">{content}</div>
              ) : (
                <Link
                  className="path-step"
                  to={pathStepPath(chapter.id, step.id)}
                  aria-current={state === 'current' ? 'step' : undefined}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
        <li className="path-row path-finish path-left">{finish}</li>
      </ol>
    </div>
  );
}
