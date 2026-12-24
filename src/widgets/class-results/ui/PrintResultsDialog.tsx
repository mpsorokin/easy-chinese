import { classLesson } from '@/entities/class-lesson/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  PdfDialog,
  type PdfAudience,
  type PdfJobState,
} from '@/shared/pdf/index.ts';
import type { ResultsTarget } from '@/widgets/class-results/model/useResultsPrint.ts';

// Asks before printing the results of a lesson, a boss or a grammar unit.
export default function PrintResultsDialog({
  id,
  name,
  about,
  ...dialog
}: ResultsTarget & {
  state: PdfJobState;
  onConfirm: (audience: PdfAudience) => void;
  onClose: () => void;
}) {
  const lesson = classLesson(String(id));
  return (
    <PdfDialog
      {...dialog}
      title={t.results.dialogTitle}
      kind="report"
      name={name}
      detail={
        about ??
        (lesson ? (lesson.chineseTitle ?? lesson.title) : t.results.bossDetail)
      }
    >
      <p>
        {about
          ? t.results.unitHint
          : lesson
            ? t.results.hint
            : t.results.bossHint}
      </p>
    </PdfDialog>
  );
}
