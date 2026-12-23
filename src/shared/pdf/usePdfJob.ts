import { useEffect, useRef, useState } from 'react';
import {
  runPdfJob,
  type PdfAudience,
  type PdfFile,
  type PdfJobState,
} from '@/shared/pdf/pdfJob.ts';

// A dialog that makes a PDF of something on request (a worksheet, a lesson's results):
// what it is open for, and the build/save status. Opening resets the status; the dialog
// stays open after printing to show the result.
export function usePdfJob<T>(
  build: (target: T, audience: PdfAudience) => Promise<PdfFile>,
) {
  const [target, setTarget] = useState<T | undefined>();
  const [state, setState] = useState<PdfJobState>({ status: 'idle' });
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);

  const open = (next: T) => {
    job.current?.abort();
    setState({ status: 'idle' });
    setTarget(next);
  };
  const close = () => {
    job.current?.abort();
    setTarget(undefined);
  };
  const print = async (audience: PdfAudience = 'standard') => {
    if (target === undefined || state.status === 'loading') return;
    job.current = new AbortController();
    await runPdfJob(
      setState,
      (mode) => build(target, mode),
      audience,
      job.current.signal,
    );
  };

  return { target, state, open, close, print };
}
