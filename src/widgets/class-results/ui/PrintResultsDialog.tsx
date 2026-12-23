import { t } from '@/shared/i18n/index.ts';
import { PdfDialog, type PdfJobState } from '@/shared/pdf/index.ts';

// Asks before printing the results of a lesson or boss.
export default function PrintResultsDialog({
  name,
  ...dialog
}: {
  name: string; // of the lesson or boss
  state: PdfJobState;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <PdfDialog
      {...dialog}
      title={t.results.dialogTitle}
      question={t.results.question}
      hint={t.results.hint(name)}
    />
  );
}
