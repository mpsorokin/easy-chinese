import { use, useEffect, useRef, useState } from 'react';
import { loadStoryLines, type ReadingLine } from '@/entities/story/index.ts';
import {
  stepOfTask,
  storyPartOf,
  type ChapterTasks,
  type Outcome,
  type PathChapter,
  type PathTask,
  type SayTask,
} from '@/entities/story-path/index.ts';
import {
  loadQuiz,
  newRoundId,
  saveQuiz,
  type QuizAnswer,
} from '@/entities/practice/index.ts';
import type { Question } from '@/entities/exercise/index.ts';
import {
  clearRound,
  finishPathRound,
  hintAt,
  loadQuestionMaker,
  saveAttempt,
  saveHint,
  savePathAnswer,
  type Attempt,
  type QuestionTask,
} from '@/features/story-path/index.ts';
import { canSpeak } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { QuizRunner } from '@/widgets/quiz/index.ts';
import type { OpenRound } from '@/pages/story-path/rounds/model/openRound.ts';
import SayRound from '@/pages/story-path/rounds/ui/SayRound.tsx';

export type RoundOutcomes = Attempt['results'];

const isSay = (task: PathTask): task is SayTask => task.type === 'say';
const isQuestion = (task: PathTask): task is QuestionTask =>
  task.type !== 'say';

// Runs tasks one by one: first those the app checks, then those the learner judges. Every
// answer is saved at once, and the round can be left and gone on with at any point: its
// result counts the answers given before that too.
export default function TaskRound({
  open: { round, attempt: before, waiting },
  chapter,
  all,
  step,
  onDone,
}: {
  open: OpenRound;
  chapter: PathChapter;
  all: ChapterTasks;
  step?: string; // the step the round passes; none for a review
  // `sealed`: an answer of this round earned the seal.
  onDone: (outcomes: RoundOutcomes, sealed: boolean) => void;
}) {
  const main = use(loadStoryLines(chapter.main.story));
  const final = use(loadStoryLines(chapter.final.story));
  const [attempt, setAttempt] = useState(before);

  const linesOf = (task: PathTask): readonly ReadingLine[] => {
    const of = chapter.steps.find(({ id }) => id === stepOfTask(task.id));
    return of && storyPartOf(chapter, of.kind) === chapter.final ? final : main;
  };
  const answer = (task: string, outcome: Outcome, question?: Question) => {
    const earned = savePathAnswer(chapter, all, task, outcome, question);
    const next: Attempt = {
      results: { ...attempt.results, [task]: outcome },
      ...((earned || attempt.sealed) && { sealed: true }),
    };
    saveAttempt(round, next);
    setAttempt(next);
    return next;
  };
  const finish = ({ results, sealed }: Attempt) => {
    clearRound(round);
    const earned = finishPathRound(chapter, all, step);
    onDone(results, sealed === true || earned);
  };

  const says = waiting.filter(isSay);
  const questions = waiting.filter(isQuestion);
  const [asking, setAsking] = useState(
    () => questions.length > 0 || loadQuiz(round)?.pendingReveal === true,
  );

  if (asking)
    return (
      <QuestionRound
        round={round}
        lesson={chapter.lesson}
        tasks={questions.map((task) => ({ task, lines: linesOf(task) }))}
        known={Object.values(all).flat().filter(isQuestion)}
        onAnswer={answer}
        onDone={() => {
          if (says.length) setAsking(false);
          else finish(attempt);
        }}
      />
    );
  // The page was left on the last answer, before its result was shown.
  if (!says.length) return <Finish onFinish={() => finish(attempt)} />;
  return (
    <SayRound
      round={round}
      tasks={says}
      follows={questions.length > 0}
      linesOf={linesOf}
      storyOf={(task) =>
        linesOf(task) === final ? chapter.final.story : chapter.main.story
      }
      onAnswer={(task, outcome, last) => {
        const next = answer(task, outcome);
        if (last) finish(next);
      }}
    />
  );
}

function Finish({ onFinish }: { onFinish: () => void }) {
  const finished = useRef(false);
  useEffect(() => {
    if (finished.current) return;
    finished.current = true;
    onFinish();
  }, [onFinish]);
  return null;
}

function QuestionRound({
  round,
  lesson,
  tasks,
  known,
  onAnswer,
  onDone,
}: {
  round: string;
  lesson: number;
  tasks: readonly { task: QuestionTask; lines: readonly ReadingLine[] }[];
  known: readonly QuestionTask[]; // of the chapter
  onAnswer: (task: string, outcome: Outcome, question: Question) => void;
  onDone: () => void;
}) {
  const { pathQuestions, taskOf, hintOf, isHeard, readInstead } =
    use(loadQuestionMaker());
  const [saved] = useState(() => {
    const quiz = loadQuiz(round);
    const answers = quiz?.answers ?? [];
    // Of the questions saved, those still waiting; the rest is asked after them.
    const kept = (quiz?.questions ?? []).filter(
      (question, index) =>
        index < answers.length ||
        tasks.some(({ task }) => task.id === taskOf(question)),
    );
    const canHear = canSpeak();
    return {
      answers,
      pendingReveal: quiz?.pendingReveal,
      roundId: quiz?.roundId ?? newRoundId(),
      draft:
        quiz?.questions[answers.length] === kept[answers.length]
          ? quiz?.draft
          : undefined,
      questions: [
        ...(canHear ? kept : readInstead(kept, answers.length, known, lesson)),
        ...pathQuestions(
          tasks.filter(
            ({ task }) =>
              !kept.some((question) => taskOf(question) === task.id),
          ),
          lesson,
          canHear,
        ),
      ],
    };
  });
  const [questions, setQuestions] = useState(saved.questions);
  const [progress, setProgress] = useState<{
    answers: QuizAnswer[];
    pending: boolean;
  }>({ answers: saved.answers, pending: saved.pendingReveal === true });
  const [hinted, setHinted] = useState(() => hintAt(round));
  // The question whose word did not sound, and whether it is read instead.
  const [silent, setSilent] = useState<{ at: number; read: boolean }>();

  const keep = (
    asked: Question[],
    { answers, pending }: typeof progress,
    draft?: readonly number[],
  ) =>
    saveQuiz(
      round,
      asked,
      answers,
      saved.roundId,
      pending && answers.length < asked.length ? true : undefined,
      undefined,
      undefined,
      draft,
    );
  const persist = (answers: QuizAnswer[], pending: boolean) => {
    keep(questions, { answers, pending });
    setProgress({ answers, pending });
  };
  const index = progress.answers.length;
  const question = progress.pending ? undefined : questions[index];
  const task = known.find(({ id }) => question && id === taskOf(question));
  const hint = task && hintOf(task, lesson);
  const read = () => {
    const next = readInstead(questions, index, known, lesson);
    keep(next, progress);
    setQuestions(next);
    setSilent({ at: index, read: true });
  };

  return (
    <div className="path-questions">
      <QuizRunner
        questions={questions}
        initialAnswers={saved.answers}
        pendingReveal={saved.pendingReveal}
        draft={saved.draft}
        onDraft={(picked) => keep(questions, progress, picked)}
        // Without a Chinese voice nothing here can be heard. Otherwise a browser may only be
        // waiting for a tap before it speaks.
        onSilent={(failure, tapped) => {
          if (tapped || failure === 'no-voice') read();
          else setSilent({ at: index, read: false });
        }}
        manualNext
        onProgress={persist}
        onRevealComplete={(answers) => persist(answers, false)}
        onAnswer={(asked, outcome) => {
          const id = taskOf(asked);
          onAnswer(
            id,
            outcome !== 'right' ? 'wrong' : hinted === id ? 'helped' : 'right',
            asked,
          );
        }}
        onComplete={onDone}
      />
      {question && silent?.at === index && (
        <p className="path-silent" role="status">
          {silent.read ? t.storyPath.noSound : t.storyPath.notPlayed}
        </p>
      )}
      {question && isHeard(question) && (
        <button type="button" className="btn path-hint-button" onClick={read}>
          <WriteIcon name="book" /> {t.storyPath.readInstead}
        </button>
      )}
      {hint &&
        (hinted === task.id ? (
          <p className="path-hint" role="status">
            <WriteIcon name="hint" /> {hint}
          </p>
        ) : (
          <button
            type="button"
            className="btn path-hint-button"
            onClick={() => {
              saveHint(round, task.id);
              setHinted(task.id);
            }}
          >
            <WriteIcon name="hint" /> {t.storyPath.hint}
          </button>
        ))}
    </div>
  );
}
