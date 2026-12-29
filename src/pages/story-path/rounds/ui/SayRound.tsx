import { useEffect, useId, useRef, useState } from 'react';
import type { ReadingLine } from '@/entities/story/index.ts';
import {
  checkNeed,
  type NeedState,
  type Outcome,
  type Phrase,
  type SayTask,
} from '@/entities/story-path/index.ts';
import {
  hintAt,
  saveHint,
  saveSayPlace,
  sayPlace,
  type SayPlace,
} from '@/features/story-path/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon, type IconName } from '@/shared/ui/index.ts';
import StoryLines, {
  PhraseLine,
} from '@/pages/story-path/rounds/ui/StoryLines.tsx';
import '@/shared/ui/quiz.css';

// What was judged before, then what still waits. The answer being written is kept only for
// the task it was written for.
function openPlace(round: string, tasks: readonly SayTask[]): SayPlace {
  const saved = sayPlace(round);
  const waiting = tasks.map(({ id }) => id);
  const judged = saved?.tasks.slice(0, saved.done) ?? [];
  const ahead = (saved?.tasks.slice(judged.length) ?? []).filter((id) =>
    waiting.includes(id),
  );
  const rest = [...new Set([...ahead, ...waiting])];
  const same = saved && saved.tasks[saved.done] === rest[0];
  return {
    tasks: [...judged, ...rest],
    done: judged.length,
    text: same ? saved.text : '',
    ...(same && saved.shown && { shown: true }),
  };
}

// The learner answers for a character, or says something of their own: with word tiles, the
// keyboard or aloud. Then the answer is compared with the model, and the learner judges it.
export default function SayRound({
  round,
  tasks,
  follows,
  linesOf,
  storyOf,
  onAnswer,
}: {
  round: string;
  tasks: readonly SayTask[]; // those not judged yet
  follows: boolean; // comes after the questions of the round
  linesOf: (task: SayTask) => readonly ReadingLine[];
  storyOf: (task: SayTask) => string;
  onAnswer: (task: string, outcome: Outcome, last: boolean) => void;
}) {
  const [place, setPlace] = useState(() => openPlace(round, tasks));
  const [hinted, setHinted] = useState(() => hintAt(round));
  const move = (next: SayPlace) => {
    saveSayPlace(round, next);
    setPlace(next);
  };

  // A task is judged at the bottom of the page: the next one starts from its top.
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(follows ? -1 : place.done);
  useEffect(() => {
    if (seen.current === place.done) return;
    seen.current = place.done;
    root.current?.focus({ preventScroll: true });
    root.current?.scrollIntoView({ block: 'start' });
  }, [place.done]);

  const task = tasks.find(({ id }) => id === place.tasks[place.done]);
  if (!task) return null;

  return (
    <div className="quiz path-say" ref={root} tabIndex={-1}>
      <div className="quiz-top">
        <Meter value={place.done + 1} max={place.tasks.length} />
        <span>{t.stepOfTotal(place.done + 1, place.tasks.length)}</span>
      </div>
      <SayCard
        key={place.done}
        task={task}
        lines={linesOf(task)}
        story={storyOf(task)}
        text={place.text}
        shown={place.shown === true}
        hinted={hinted === task.id}
        onHint={() => {
          saveHint(round, task.id);
          setHinted(task.id);
        }}
        onText={(text) => move({ ...place, text })}
        onShow={() => move({ ...place, shown: true })}
        onJudge={(outcome) => {
          const last = place.done + 1 >= place.tasks.length;
          onAnswer(task.id, outcome, last);
          if (!last)
            move({ tasks: place.tasks, done: place.done + 1, text: '' });
        }}
      />
    </div>
  );
}

function SayCard({
  task,
  lines,
  story,
  text,
  shown,
  hinted,
  onHint,
  onText,
  onShow,
  onJudge,
}: {
  task: SayTask;
  lines: readonly ReadingLine[];
  story: string;
  text: string;
  shown: boolean;
  hinted: boolean;
  onHint: () => void;
  onText: (text: string) => void;
  onShow: () => void;
  onJudge: (outcome: Outcome) => void;
}) {
  const id = useId();
  const [first, ...others] = task.models;

  return (
    <>
      <div className="path-scene">
        <span className="label">{t.storyPath.yourTurn}</span>
        <p>{task.scene}</p>
      </div>
      {task.before && (
        <section className="path-context" aria-label={t.storyPath.before}>
          <h2>{t.storyPath.before}</h2>
          <StoryLines story={story} lines={lines} numbers={task.before} />
        </section>
      )}
      {task.cue && (
        <section className="path-context" aria-label={t.storyPath.theySay}>
          <h2>{t.storyPath.theySay}</h2>
          <PhraseLine phrase={task.cue} />
        </section>
      )}

      {!shown ? (
        <>
          <div className="path-input">
            <label htmlFor={id}>{t.storyPath.input}</label>
            <textarea
              id={id}
              lang="zh-Hans"
              rows={2}
              value={text}
              placeholder={t.storyPath.inputHint}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(event) => onText(event.target.value)}
            />
            {text && (
              <button
                type="button"
                className="path-clear"
                aria-label={t.storyPath.clear}
                title={t.storyPath.clear}
                onClick={() => onText('')}
              >
                <WriteIcon name="close" />
              </button>
            )}
          </div>
          <div className="path-tiles">
            {task.tiles.map((tile) => (
              <button
                key={tile}
                type="button"
                lang="zh-Hans"
                onClick={() => onText(text + tile)}
              >
                {tile}
              </button>
            ))}
          </div>
          {hinted && (
            <p className="path-hint" role="status">
              <WriteIcon name="hint" /> {task.hint}
            </p>
          )}
          <div className="path-actions">
            <button type="button" className="btn primary" onClick={onShow}>
              {task.original ? t.storyPath.showOriginal : t.storyPath.showModel}
            </button>
            {task.hint && !hinted && (
              <button type="button" className="btn" onClick={onHint}>
                <WriteIcon name="hint" /> {t.storyPath.hint}
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {text && (
            <section className="path-context">
              <h2>{t.storyPath.yourAnswer}</h2>
              <p className="path-given" lang="zh-Hans">
                {text}
              </p>
            </section>
          )}
          <Checklist task={task} text={text} />
          {task.original && (
            <section className="path-context path-original">
              <h2>{t.storyPath.original}</h2>
              <StoryLines
                story={story}
                lines={lines}
                numbers={task.original}
                open
              />
            </section>
          )}
          {first && (
            <Models
              title={
                task.original ? t.storyPath.alsoGood : t.storyPath.goodAnswer
              }
              models={task.original ? task.models : [first]}
            />
          )}
          {!task.original && others.length > 0 && (
            <Models title={t.storyPath.alsoGood} models={others} />
          )}
          <fieldset className="path-judge">
            <legend>{t.storyPath.howWasIt}</legend>
            {!hinted && (
              <button
                type="button"
                className="path-judge-right"
                onClick={() => onJudge('right')}
              >
                <WriteIcon name="check" /> {t.storyPath.independently}
              </button>
            )}
            {/* The hint was help: the app remembers it for the learner. */}
            <button type="button" onClick={() => onJudge('helped')}>
              <WriteIcon name="hint" />{' '}
              {hinted ? t.storyPath.withTheHint : t.storyPath.needHelp}
            </button>
            <button
              type="button"
              className="path-judge-again"
              onClick={() => onJudge('wrong')}
            >
              <WriteIcon name="restart" /> {t.storyPath.practiseAgain}
            </button>
          </fieldset>
        </>
      )}
    </>
  );
}

const NEED: Record<NeedState, { icon: IconName; said: string }> = {
  found: { icon: 'circle-check', said: t.storyPath.found },
  missing: { icon: 'arrow', said: t.storyPath.missing },
  opposite: { icon: 'close', said: t.storyPath.opposite },
};

// What a good answer has. In a written answer the app looks for it, and tells apart 忙 and
// 不忙; an answer said aloud is left to the learner.
function Checklist({ task, text }: { task: SayTask; text: string }) {
  if (!task.needs.length) return null;
  return (
    <section className="path-context">
      <h2>{t.storyPath.checklist}</h2>
      <ul className="path-checklist" role="list">
        {task.needs.map((need) => {
          const state = text.trim() ? checkNeed(text, need) : undefined;
          return (
            <li key={need.label} className={state}>
              <WriteIcon name={state ? NEED[state].icon : 'arrow'} />
              <span>
                {need.label}
                {state && (
                  <span
                    className={
                      state === 'opposite'
                        ? 'path-need-opposite'
                        : 'visually-hidden'
                    }
                  >
                    {' '}
                    ({NEED[state].said})
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Models({
  title,
  models,
}: {
  title: string;
  models: readonly Phrase[];
}) {
  return (
    <section className="path-context">
      <h2>{title}</h2>
      {models.map((phrase) => (
        <PhraseLine key={phrase.zh} phrase={phrase} open />
      ))}
    </section>
  );
}
