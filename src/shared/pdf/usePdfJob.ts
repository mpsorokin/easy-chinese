import { useState } from 'react';
import {
  runPdfJob,
  type PdfFile,
  type PdfJobState,
} from '@/shared/pdf/pdfJob.ts';

// A dialog that makes a PDF of something on request (a worksheet, a lesson's results):
// what it is open for, and the build/save status. Opening resets the status; the dialog
// stays open after printing to show the result.
export function usePdfJob<T>(build: (target: T) => Promise<PdfFile>) {
  const [target, setTarget] = useState<T | undefined>();
  const [state, setState] = useState<PdfJobState>({ status: 'idle' });

  const open = (next: T) => {
    setState({ status: 'idle' });
    setTarget(next);
  };
  const close = () => setTarget(undefined);
  const print = async () => {
    if (target === undefined) return;
    await runPdfJob(setState, () => build(target));
  };

  return { target, state, open, close, print };
}
