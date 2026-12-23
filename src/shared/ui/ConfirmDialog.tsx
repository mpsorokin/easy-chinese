import { useId, type ReactNode } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { useModalDialog } from '@/shared/ui/useModalDialog.ts';
import WriteIcon, { type IconName } from '@/shared/ui/WriteIcon.tsx';
import '@/shared/ui/ConfirmDialog.css';

// Asks before doing something. A native modal <dialog> (see useModalDialog). A page may set
// --dialog-surface, --dialog-line and --dialog-muted to its own colours.
export default function ConfirmDialog({
  icon,
  title,
  question,
  hint,
  confirmLabel,
  closeLabel = t.cancel,
  busy = false,
  onConfirm,
  onClose,
  children,
}: {
  icon: IconName;
  title: string;
  question: ReactNode;
  hint?: ReactNode;
  confirmLabel: string;
  closeLabel?: string;
  busy?: boolean;
  onConfirm?: () => void; // without it only the close button is left
  onClose: () => void;
  children?: ReactNode; // how it went
}) {
  const modal = useModalDialog(onClose);
  const id = useId();
  return (
    <dialog
      {...modal}
      className="confirm-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-question`}
    >
      <div className="confirm-panel">
        <span className="confirm-badge" aria-hidden="true">
          <WriteIcon name={icon} />
        </span>
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-question`}>{question}</p>
        {hint && <p className="confirm-hint">{hint}</p>}
        {children}
        <div className="confirm-actions">
          <button type="button" className="btn" onClick={onClose}>
            {closeLabel}
          </button>
          {onConfirm && (
            <button
              type="button"
              className="btn confirm-yes"
              onClick={onConfirm}
              disabled={busy}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
