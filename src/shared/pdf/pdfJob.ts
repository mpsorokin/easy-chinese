// The build/save status of a PDF made on request (worksheets, lesson results).
import { downloadFile } from '@/shared/lib/index.ts';

export type PdfAudience = 'standard' | 'laoshi';

export type PdfJobState =
  | { status: 'idle' | 'error' }
  | { status: 'loading'; audience: PdfAudience }
  | { status: 'done'; pages: number };

export type PdfFile = { bytes: Uint8Array; pages: number; fileName: string };

// Builds the PDF, saves it as a download and reports each step through `setState`.
export async function runPdfJob(
  setState: (state: PdfJobState) => void,
  build: (audience: PdfAudience) => Promise<PdfFile>,
  audience: PdfAudience,
  signal: AbortSignal,
): Promise<void> {
  setState({ status: 'loading', audience });
  try {
    const { bytes, pages, fileName } = await build(audience);
    // A dismissed dialog must not download a stale copy or update a new dialog.
    if (signal.aborted) return;
    const suffix = audience === 'laoshi' ? '-laoshi' : '';
    downloadFile(
      bytes as BlobPart,
      'application/pdf',
      `${fileName}${suffix}.pdf`,
    );
    setState({ status: 'done', pages });
  } catch (e) {
    if (signal.aborted) return;
    console.error(e);
    setState({ status: 'error' });
  }
}
