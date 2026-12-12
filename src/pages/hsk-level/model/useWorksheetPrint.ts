import { useState } from 'react';
import type { CharacterJson } from 'hanzi-writer';
import { worksheetStore } from '@/pages/hsk-level/model/worksheetStore.ts';
import { wordsWith } from '@/entities/hanzi/index.ts';
import type { LevelData } from '@/entities/hanzi/index.ts';
import { presetEntry } from '@/entities/hanzi/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { loadCharData } from '@/entities/hanzi/index.ts';
import { usePersistentState } from '@/shared/lib/index.ts';
import {
  normalizePrintOptions,
  worksheetFileName,
} from '@/pages/hsk-level/model/printOptions.ts';
import type { PrintState } from '@/pages/hsk-level/ui/PrintDialog.tsx';

// What the print dialog is open for: the characters and the level label used in the PDF.
type PrintJob = { chars: string[]; level: string; meta: string };

// The PDF code (pdf-lib) loads only when a worksheet is printed. Kept outside the hook:
// React Compiler cannot compile a hook with an import() expression in it.
const loadPdfTools = () =>
  Promise.all([
    import('@/pages/hsk-level/lib/worksheetPdf.ts'),
    import('@/pages/hsk-level/lib/savePdf.ts'),
    import('@/pages/hsk-level/lib/textImage.ts'),
  ]);

// Print dialog state shared by the selection tray and the ready-made sets: which characters
// are being printed, the persisted worksheet options and the build/save status.
export function useWorksheetPrint(level: LevelData) {
  const [job, setJob] = useState<PrintJob | null>(null);
  const [printState, setPrintState] = useState<PrintState>({ status: 'idle' });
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
    setPrintState({ status: 'loading' });
    try {
      const [data, [pdf, save, text]] = await Promise.all([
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
      const { bytes, pages } = await pdf.buildWorksheetPdf(
        rows,
        printOptions,
        text.textImage,
        job.level,
      );
      save.savePdf(bytes, worksheetFileName(job.chars, job.level));
      setPrintState({ status: 'done', pages });
    } catch (e) {
      console.error(e);
      setPrintState({ status: 'error' });
    }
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
