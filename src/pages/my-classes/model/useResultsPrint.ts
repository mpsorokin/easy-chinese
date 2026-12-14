import { useState } from 'react';
import { getProgress, loadSessions } from '@/entities/practice/index.ts';
import { buildLessonReport } from '@/features/journey/index.ts';
import { runPdfJob, textImage, type PdfJobState } from '@/shared/pdf/index.ts';

// The PDF code (pdf-lib) loads only when the results are printed. Kept outside the hook:
// React Compiler cannot compile a hook with an import() expression in it.
const loadResultsPdf = () => import('@/pages/my-classes/lib/resultsPdf.ts');

// The confirmation dialog of a lesson's Print results and the build/save status of its PDF.
export function useResultsPrint() {
  // The lesson whose results the dialog is open for.
  const [lesson, setLesson] = useState<number | undefined>();
  const [state, setState] = useState<PdfJobState>({ status: 'idle' });

  const ask = (id: number) => {
    setState({ status: 'idle' });
    setLesson(id);
  };
  const close = () => setLesson(undefined);

  // Reads the latest progress and saved rounds at the moment of printing.
  const print = async () => {
    if (lesson === undefined) return;
    await runPdfJob(setState, async () => {
      const pdf = await loadResultsPdf();
      const report = buildLessonReport(getProgress(), loadSessions(), lesson);
      if (!report) throw new Error(`No class lesson ${lesson}`);
      const built = await pdf.buildResultsPdf(report, textImage);
      return { ...built, fileName: pdf.resultsFileName(report) };
    });
  };

  return { lesson, state, ask, close, print };
}
