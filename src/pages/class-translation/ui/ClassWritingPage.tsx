// '/my-classes/<n>/write[/<part>]': the copybook of a class or a boss. Every word of the part, in
// random order, is written four times, its characters in turn.
import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  classMistakeSource,
  practiceKey,
  savePractice,
  useProgress,
} from '@/entities/practice/index.ts';
import PracticeRound from '@/pages/class-translation/ui/PracticeRound.tsx';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
import { classWritingQuestions } from '@/entities/class-lesson/index.ts';
import { classUnit, type ClassUnit } from '@/features/journey/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  CLASS_WRITING,
  classesPath,
  classPath,
} from '@/shared/config/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

function ClassWritingRound({
  unit,
  words,
  partNumber,
  part,
}: {
  unit: ClassUnit;
  words: readonly HskWord[];
  partNumber: number;
  // Roman numeral of the part, when the lesson is written in several.
  part?: string;
}) {
  const roundKey = practiceKey(unit.id, CLASS_WRITING, partNumber);
  return (
    <PracticeRound
      session={classMistakeSource(roundKey)}
      title={t.classWriting}
      name={unit.name}
      context={unit.context}
      contextLang={unit.contextLang}
      part={part}
      instructions={
        <p className="class-translation-instruction">
          {t.classWritingInstruction}
        </p>
      }
      className="class-translation-page"
      back={unit.back.to}
      exitLabel={unit.back.children}
      build={() => classWritingQuestions(words)}
      saveScore={(score, result) =>
        savePractice('class', roundKey, score, result)
      }
    />
  );
}

export default function ClassWritingPage() {
  const { lesson: id, part } = useParams();
  const { progress } = useProgress();
  const unit = classUnit(id, progress);
  if (!unit) return <Navigate to={classesPath} replace />;
  const { parts } = unit;
  const index = partIndex(part);
  const words = parts[index];
  if (!words || unit.locked)
    return <Navigate to={classPath(unit.id)} replace />;
  return (
    <ClassWritingRound
      key={`${unit.id}:${index}`}
      unit={unit}
      words={words}
      partNumber={index + 1}
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
    />
  );
}
