import { Seg } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  PRINT_ROWS,
  type PrintOptions,
} from '@/pages/hsk-level/model/printOptions.ts';
import type { GridKind } from '@/entities/hanzi/index.ts';
import { PdfDialog, type PdfJobState } from '@/shared/pdf/index.ts';

const ROW_OPTIONS = PRINT_ROWS.map((n) => [n, String(n)] as const);
const GRID_OPTIONS = [
  ['tian', '田'],
  ['mi', '米'],
] as const satisfies readonly (readonly [GridKind, string])[];

// Bottom sheet shown before printing: chosen characters, rows per character and grid type.
export default function PrintDialog({
  level,
  selection,
  meta,
  options,
  printState,
  onChange,
  onPrint,
  onClose,
}: {
  level: string;
  selection: string[];
  meta: string;
  options: PrintOptions;
  printState: PdfJobState;
  onChange: (options: PrintOptions) => void;
  onPrint: () => void;
  onClose: () => void;
}) {
  return (
    <PdfDialog
      kind="worksheet"
      title={t.printTitle}
      name={t.pdfTitle(level)}
      detail={meta}
      state={printState}
      onConfirm={onPrint}
      onClose={onClose}
    >
      <div className="print-dialog-chars">{selection.join('')}</div>
      <div className="print-dialog-row">
        <span>{t.printRows}</span>
        <Seg
          value={options.rows}
          options={ROW_OPTIONS}
          onChange={(rows) => onChange({ ...options, rows })}
        />
      </div>
      <div className="print-dialog-row">
        <span>{t.printGrid}</span>
        <Seg
          value={options.grid}
          options={GRID_OPTIONS}
          onChange={(grid) => onChange({ ...options, grid })}
        />
      </div>
    </PdfDialog>
  );
}
