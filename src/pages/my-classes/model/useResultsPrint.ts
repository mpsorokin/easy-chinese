import { getProgress, loadSessions } from '@/entities/practice/index.ts';
import { buildLessonReport } from '@/features/journey/index.ts';
import { textImage, usePdfJob } from '@/shared/pdf/index.ts';

// The PDF code (pdf-lib) loads only when the results are printed. Kept outside the hook:
// React Compiler cannot compile a hook with an import() expression in it.
const loadResultsPdf = () => import('@/pages/my-classes/lib/resultsPdf.ts');

// Reads the latest progress and saved rounds at the moment of printing.
async function buildResults(lesson: number) {
  const pdf = await loadResultsPdf();
  const report = buildLessonReport(getProgress(), loadSessions(), lesson);
  if (!report) throw new Error(`No class lesson ${lesson}`);
  const built = await pdf.buildResultsPdf(report, textImage);
  return { ...built, fileName: pdf.resultsFileName(report) };
}

// The confirmation dialog of a lesson's Print results and the build/save status of its PDF.
export function useResultsPrint() {
  const {
    target: lesson,
    state,
    open: ask,
    close,
    print,
  } = usePdfJob(buildResults);
  return { lesson, state, ask, close, print };
}
