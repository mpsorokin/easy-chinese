import { getProgress, loadSessions } from '@/entities/practice/index.ts';
import { buildLessonReport } from '@/features/journey/index.ts';
import { textImage, usePdfJob, type PdfAudience } from '@/shared/pdf/index.ts';
import {
  isUnitId,
  type ResultsOwner,
} from '@/widgets/class-results/model/printedReport.ts';

// The PDF code (pdf-lib) loads only when the results are printed. Kept outside the hook:
// React Compiler cannot compile a hook with an import() expression in it.
const loadResultsPdf = () =>
  import('@/widgets/class-results/lib/resultsPdf.ts');
const loadUnitReport = () =>
  import('@/widgets/class-results/model/unitReport.ts');

// What is printed: `about` is the topic of a grammar unit; a lesson has its own title.
export type ResultsTarget = { id: ResultsOwner; name: string; about?: string };

async function buildReport(id: ResultsOwner) {
  if (!isUnitId(id))
    return buildLessonReport(getProgress(), loadSessions(), id);
  const { currentUnitReport } = await loadUnitReport();
  return currentUnitReport(id);
}

// Reads the latest progress and saved rounds at the moment of printing.
async function buildResults({ id }: ResultsTarget, audience: PdfAudience) {
  const pdf = await loadResultsPdf();
  const report = await buildReport(id);
  if (!report) throw new Error(`No results of ${id}`);
  const built = await pdf.buildResultsPdf(report, textImage, audience);
  return { ...built, fileName: pdf.resultsFileName(report) };
}

// The confirmation dialog of the Print results of a lesson, a boss or a unit and the build/save status of its PDF.
export function useResultsPrint() {
  const { target, state, open: ask, close, print } = usePdfJob(buildResults);
  return { target, state, ask, close, print };
}
