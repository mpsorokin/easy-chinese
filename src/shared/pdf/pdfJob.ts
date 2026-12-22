// The build/save status of a PDF made on request (worksheets, lesson results).
import { downloadFile } from '@/shared/lib/index.ts';

export type PdfJobState =
  | { status: 'idle' | 'loading' | 'error' }
  | { status: 'done'; pages: number };

export type PdfFile = { bytes: Uint8Array; pages: number; fileName: string };

// Builds the PDF, saves it as a download and reports each step through `setState`.
export async function runPdfJob(
  setState: (state: PdfJobState) => void,
  build: () => Promise<PdfFile>,
): Promise<void> {
  setState({ status: 'loading' });
  try {
    const { bytes, pages, fileName } = await build();
    downloadFile(bytes as BlobPart, 'application/pdf', `${fileName}.pdf`);
    setState({ status: 'done', pages });
  } catch (e) {
    console.error(e);
    setState({ status: 'error' });
  }
}
