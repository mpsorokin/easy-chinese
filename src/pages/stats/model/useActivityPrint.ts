import type { Activity, Progress } from '@/entities/practice/index.ts';
import { textImage, usePdfJob, type PdfAudience } from '@/shared/pdf/index.ts';

export type ActivityReport = {
  progress: Progress; // for the names of its lessons
  activities: readonly Activity[]; // the latest first
  period: string; // as shown on the page
  from: string;
  to: string;
};

// The PDF code (pdf-lib) loads only when something is printed. Kept outside the hook: React
// Compiler cannot compile a hook with an import() expression in it.
const loadActivityPdf = () => import('@/pages/stats/lib/activityPdf.ts');

async function buildActivity(report: ActivityReport, audience: PdfAudience) {
  const pdf = await loadActivityPdf();
  const built = await pdf.buildActivityPdf(report, textImage, audience);
  return { ...built, fileName: pdf.activityFileName(report) };
}

// The dialog that prints the activities of a period, and the state of its PDF.
export const useActivityPrint = () => usePdfJob(buildActivity);
