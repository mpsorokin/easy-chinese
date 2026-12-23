import { t } from '@/shared/i18n/index.ts';
import { ConfirmDialog } from '@/shared/ui/index.ts';
import type { PdfJobState } from './pdfJob.ts';

// Asks before making a PDF (see usePdfJob) and shows how it went.
export default function PdfDialog({
  title,
  question,
  hint,
  state,
  onConfirm,
  onClose,
}: {
  title: string;
  question: string;
  hint: string;
  state: PdfJobState;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const loading = state.status === 'loading';
  const done = state.status === 'done';
  return (
    <ConfirmDialog
      icon="printer"
      title={title}
      question={question}
      hint={hint}
      confirmLabel={loading ? t.preparing : t.results.yes}
      closeLabel={done ? t.close : t.cancel}
      busy={loading}
      onConfirm={done ? undefined : onConfirm}
      onClose={onClose}
    >
      {state.status === 'error' && (
        <p className="confirm-message confirm-error" role="alert">
          {t.printError}
        </p>
      )}
      {done && (
        <p className="confirm-message" role="status">
          {t.results.done} {t.printDone(state.pages)}
        </p>
      )}
    </ConfirmDialog>
  );
}
