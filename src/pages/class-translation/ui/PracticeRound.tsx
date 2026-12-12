import type { ReactNode } from 'react';
import {
  classPracticeStars,
  type Question,
} from '@/entities/practice/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';

// One practice round over a part of the words of a class or a story: mistakes are kept
// under `session`, the best score (0 to 5 stars) goes to `saveScore`. The round earns no
// XP: class and story practice is apart from the daily activity.
export default function PracticeRound({
  session,
  title,
  context,
  contextLang,
  part,
  instructions,
  className,
  closeIcon,
  back,
  exitLabel,
  build,
  manualNext,
  saveScore,
}: {
  session: string;
  title: string;
  // The class or story the words come from, shown above the title.
  context: string;
  contextLang?: string;
  // Roman numeral of the part, when the words are practised in several.
  part?: string;
  instructions?: ReactNode;
  className: string;
  closeIcon?: ReactNode;
  back: string;
  exitLabel: string;
  build: () => Question[];
  manualNext?: boolean;
  saveScore: (score: number) => void;
}) {
  return (
    <QuizPage
      session={session}
      title={title}
      subtitle={
        <p className="class-translation-lesson" lang={contextLang}>
          {context}
          {part && ` · ${part}`}
        </p>
      }
      instructions={instructions}
      closeIcon={closeIcon}
      className={className}
      back={back}
      exitLabel={exitLabel}
      build={build}
      manualNext={manualNext}
      trackActivity={false}
      mistakes
      resultStars={classPracticeStars}
      onComplete={(answers) =>
        saveScore(
          classPracticeStars(
            answers.filter((answer) => answer.right).length,
            answers.length,
          ),
        )
      }
    />
  );
}
