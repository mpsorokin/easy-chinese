import { getProgress, loadSessions } from '@/entities/practice/index.ts';
import { buildLessonReport } from '@/features/journey/index.ts';
import type { ClassOwner } from '@/shared/config/index.ts';
import { textImage, usePdfJob, type PdfAudience } from '@/shared/pdf/index.ts';

// The PDF code (pdf-lib) loads only when the results are printed. Kept outside the hook:
// React Compiler cannot compile a hook with an import() expression in it.
const loadResultsPdf = () =>
  import('@/widgets/class-results/lib/resultsPdf.ts');

// Reads the latest progress and saved rounds at the moment of printing.
async function buildResults(
  { id }: { id: ClassOwner; name: string },
  audience: PdfAudience,
) {
  const pdf = await loadResultsPdf();
  const report = buildLessonReport(getProgress(), loadSessions(), id);
  if (!report) throw new Error(`No results of ${id}`);
  const built = await pdf.buildResultsPdf(report, textImage, audience);
  return { ...built, fileName: pdf.resultsFileName(report) };
}

// The confirmation dialog of the Print results of a lesson or boss and the build/save status of its PDF.
export function useResultsPrint() {
  const { target, state, open: ask, close, print } = usePdfJob(buildResults);
  return { target, state, ask, close, print };
}
