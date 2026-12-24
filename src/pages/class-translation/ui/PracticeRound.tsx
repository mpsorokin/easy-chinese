import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { classJourneyPath, fromJourney } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { isClassSource, type RoundResult } from '@/entities/practice/index.ts';
import { type Question } from '@/entities/exercise/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';

// One practice round over a part of the words of a class or a story: mistakes are kept
// under `session` unless `mistakes` is false, the best score (0 to 5 stars) goes to `saveScore`.
export default function PracticeRound({
  session,
  title,
  context,
  name,
  contextLang,
  part,
  instructions,
  className,
  back,
  exitLabel,
  build,
  manualNext,
  mistakes = true,
  saveScore,
}: {
  session: string;
  title: string;
  // The class or story the words come from, shown above the title.
  context: string;
  name: string;
  contextLang?: string;
  // Roman numeral of the part, when the words are practised in several.
  part?: string;
  instructions?: ReactNode;
  className: string;
  back: string;
  exitLabel: string;
  build: () => Question[];
  manualNext?: boolean;
  mistakes?: boolean;
  saveScore: (score: number, result: RoundResult) => void;
}) {
  const { search } = useLocation();
  const journey = isClassSource(session) && fromJourney(search);
  return (
    <QuizPage
      session={session}
      title={title}
      resultHeading={{
        kicker: (
          <>
            <span lang={isClassSource(session) ? 'en' : contextLang}>
              {name}
            </span>
            {part && ` · ${part}`}
          </>
        ),
        title,
      }}
      journeyLabel={journey ? t.classJourney : undefined}
      subtitle={
        <p className="class-translation-lesson" lang={contextLang}>
          {context}
          {part && ` · ${part}`}
        </p>
      }
      instructions={instructions}
      className={className}
      back={journey ? classJourneyPath : back}
      exitLabel={journey ? t.classJourneyBack : exitLabel}
      build={build}
      manualNext={manualNext}
      trackActivity="daily"
      mistakes={mistakes}
      onFinish={(_grade, stars, result) => saveScore(stars, result)}
    />
  );
}
