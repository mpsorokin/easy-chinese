import { classLesson } from '@/entities/class-lesson/index.ts';
import type { ClassOwner } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  PdfDialog,
  type PdfAudience,
  type PdfJobState,
} from '@/shared/pdf/index.ts';

// Asks before printing the results of a lesson or boss.
export default function PrintResultsDialog({
  id,
  name,
  ...dialog
}: {
  id: ClassOwner;
  name: string; // of the lesson or boss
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
        lesson ? (lesson.chineseTitle ?? lesson.title) : t.results.bossDetail
      }
    >
      <p>{lesson ? t.results.hint : t.results.bossHint}</p>
    </PdfDialog>
  );
}
