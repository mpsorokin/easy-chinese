import { useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { t } from '@/shared/i18n/index.ts';
import { useModalDialog } from './useModalDialog.ts';
import WriteIcon, { type IconName } from './WriteIcon.tsx';
import './actionSheet.css';

type SheetContent = {
  title: string;
  children: ReactNode;
  doneLabel?: string;
};

export function SheetDialog({
  title,
  children,
  doneLabel,
  onClose,
}: SheetContent & { onClose: () => void }) {
  const modal = useModalDialog(dismiss);
  const titleId = useId();
  const dragStart = useRef(0);

  // Let the browser return focus to the opener before React removes the dialog.
  function dismiss() {
    if (modal.ref.current?.open) modal.ref.current.close();
    else onClose();
  }

  return createPortal(
    <dialog {...modal} className="action-sheet" aria-labelledby={titleId}>
      <div
        className="sheet-handle"
        aria-hidden="true"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          dragStart.current = event.clientY;
        }}
        onPointerUp={(event) => {
          if (event.clientY - dragStart.current > 48) dismiss();
        }}
      />
      <header className="sheet-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" aria-label={t.close} onClick={dismiss}>
          <WriteIcon name="close" strokeWidth={1.7} />
        </button>
      </header>
      <div className="sheet-content">
        {children}
        {doneLabel && (
          <button type="button" className="sheet-action" onClick={dismiss}>
            {doneLabel}
            <WriteIcon name="check" />
          </button>
        )}
      </div>
    </dialog>,
    document.body,
  );
}

export default function ActionSheet({
  icon,
  value,
  ...content
}: SheetContent & { icon: IconName; value?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="sheet-trigger"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <WriteIcon name={icon} />
        <span>{content.title}</span>
        {value && <span className="sheet-value">{value}</span>}
        <WriteIcon name="chevron" />
      </button>
      {open && <SheetDialog {...content} onClose={() => setOpen(false)} />}
    </>
  );
}
