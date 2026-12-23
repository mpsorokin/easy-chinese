import { useId, type ReactNode } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { SheetDialog, WriteIcon } from '@/shared/ui/index.ts';
import type { PdfAudience, PdfJobState } from './pdfJob.ts';
import './pdfDialog.css';

export default function PdfDialog({
  title,
  name,
  detail,
  kind,
  children,
  state,
  onConfirm,
  onClose,
}: {
  title: string;
  name: string;
  detail: string;
  kind: 'report' | 'worksheet';
  children: ReactNode;
  state: PdfJobState;
  onConfirm: (audience: PdfAudience) => void;
  onClose: () => void;
}) {
  const hintId = useId();
  const loading = state.status === 'loading';
  const done = state.status === 'done';
  return (
    <SheetDialog title={title} onClose={onClose}>
      <div className="pdf-summary">
        <span className="pdf-icon">
          <WriteIcon name="printer" />
        </span>
        <div>
          <strong>{name}</strong>
          <p>{detail}</p>
        </div>
        <span className="pdf-format">{t.printFormat}</span>
      </div>
      {children}
      {state.status === 'error' && (
        <p className="pdf-error" role="alert">
          {t.printError}
        </p>
      )}
      {done && (
        <p role="status">
          {kind === 'report' && t.results.done + ' '}
          {t.printDone(state.pages)}
        </p>
      )}
      <div className="pdf-actions">
        <button
          type="button"
          className="sheet-action sheet-action-secondary"
          onClick={(event) => event.currentTarget.closest('dialog')?.close()}
        >
          {done ? t.done : t.cancel}
        </button>
        <button
          type="button"
          className="sheet-action"
          disabled={loading}
          onClick={() => onConfirm('standard')}
        >
          {loading && state.audience === 'standard' ? t.preparing : t.printGo}
          <WriteIcon name="download" />
        </button>
      </div>
      {kind === 'report' && (
        <button
          type="button"
          className="sheet-action sheet-action-secondary pdf-laoshi"
          aria-label={t.printLaoshi}
          aria-describedby={hintId}
          disabled={loading}
          onClick={() => onConfirm('laoshi')}
        >
          <WriteIcon name="graduation-cap" />
          <span>
            {loading && state.audience === 'laoshi'
              ? t.preparing
              : t.printLaoshi}
            <small id={hintId}>{t.printLaoshiHint}</small>
          </span>
        </button>
      )}
    </SheetDialog>
  );
}
