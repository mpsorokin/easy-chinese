import { t } from '@/shared/i18n/index.ts';
import type { PdfJobState } from '@/shared/pdf/index.ts';
import { useModalDialog, WriteIcon } from '@/shared/ui/index.ts';
import './printResultsDialog.css';

// Asks before printing the results of a lesson or boss. A native modal <dialog> (see useModalDialog).
export default function PrintResultsDialog({
  name,
  state,
  onConfirm,
  onClose,
}: {
  name: string; // of the lesson or boss
  state: PdfJobState;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const modal = useModalDialog(onClose);

  const loading = state.status === 'loading';
  const done = state.status === 'done';
  return (
    <dialog
      {...modal}
      className="cj-print-dialog"
      aria-labelledby="cj-print-title"
      aria-describedby="cj-print-question"
    >
      <div className="cj-print-panel">
        <span className="cj-print-badge" aria-hidden="true">
          <WriteIcon name="printer" />
        </span>
        <h2 id="cj-print-title">{t.results.dialogTitle}</h2>
        <p id="cj-print-question">{t.results.question}</p>
        <p className="cj-print-hint">{t.results.hint(name)}</p>
        {state.status === 'error' && (
          <p className="cj-print-msg cj-print-error" role="alert">
            {t.printError}
          </p>
        )}
        {done && (
          <p className="cj-print-msg" role="status">
            {t.results.done} {t.printDone(state.pages)}
          </p>
        )}
        <div className="cj-print-actions">
          <button className="btn" onClick={onClose}>
            {done ? t.close : t.results.cancel}
          </button>
          {!done && (
            <button
              className="btn cj-print-yes"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? t.preparing : t.results.yes}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
