import { useState } from 'react';
import type { CharacterJson } from 'hanzi-writer';
import { worksheetStore } from '@/pages/hsk-level/model/worksheetStore.ts';
import { wordsWith } from '@/entities/hanzi/index.ts';
import type { LevelData } from '@/entities/hanzi/index.ts';
import { presetEntry } from '@/entities/hanzi/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { loadCharData } from '@/entities/hanzi/index.ts';
import { usePersistentState } from '@/shared/lib/index.ts';
import { runPdfJob, textImage, type PdfJobState } from '@/shared/pdf/index.ts';
import {
  normalizePrintOptions,
  worksheetFileName,
} from '@/pages/hsk-level/model/printOptions.ts';

// What the print dialog is open for: the characters and the level label used in the PDF.
type PrintJob = { chars: string[]; level: string; meta: string };

// The PDF code (pdf-lib) loads only when a worksheet is printed. Kept outside the hook:
// React Compiler cannot compile a hook with an import() expression in it.
const loadPdfTools = () => import('@/pages/hsk-level/lib/worksheetPdf.ts');

// Print dialog state shared by the selection tray and the ready-made sets: which characters
// are being printed, the persisted worksheet options and the build/save status.
export function useWorksheetPrint(level: LevelData) {
  const [job, setJob] = useState<PrintJob | null>(null);
  const [printState, setPrintState] = useState<PdfJobState>({ status: 'idle' });
  const [printOptions, setPrintOptions] = usePersistentState(
    worksheetStore,
    'printOptions',
    normalizePrintOptions,
  );

  // label: level shown in the PDF; meta: the line under the dialog title.
  const open = (chars: string[], label?: string, meta?: string) => {
    setPrintState({ status: 'idle' });
    setJob({
      chars,
      level: label ?? level.id,
      meta: meta ?? t.printMeta(chars.length),
    });
  };
  const close = () => setJob(null);

  // Builds the worksheet PDF and saves it as a file; the dialog stays open with the result.
  const print = async () => {
    if (!job) return;
    await runPdfJob(setPrintState, async () => {
      const [data, pdf] = await Promise.all([
        Promise.all<CharacterJson>(job.chars.map(loadCharData)),
        loadPdfTools(),
      ]);
      const rows = job.chars.flatMap((c, i) => {
        const entry = presetEntry(c);
        const d = data[i];
        return entry && d
          ? [{ entry, words: wordsWith(c, level), strokes: d.strokes }]
          : [];
      });
      const built = await pdf.buildWorksheetPdf(
        rows,
        printOptions,
        textImage,
        job.level,
      );
      return { ...built, fileName: worksheetFileName(job.chars, job.level) };
    });
  };

  return {
    job,
    printState,
    printOptions,
    setPrintOptions,
    open,
    close,
    print,
  };
}
