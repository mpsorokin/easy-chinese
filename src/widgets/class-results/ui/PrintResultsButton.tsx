import type { ClassOwner } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { useResultsPrint } from '@/widgets/class-results/model/useResultsPrint.ts';
import PrintResultsDialog from './PrintResultsDialog.tsx';
import './printResultsButton.css';

// Print results of one lesson or boss, with its dialog.
export default function PrintResultsButton({
  id,
  name,
}: {
  id: ClassOwner;
  name: string;
}) {
  const { target, state, ask, close, print } = useResultsPrint();
  return (
    <>
      <button
        className="accent-pill print-results"
        onClick={() => ask({ id, name })}
      >
        <WriteIcon name="printer" />
        {t.results.print}
      </button>
      {target && (
        <PrintResultsDialog
          {...target}
          state={state}
          onConfirm={(audience) => void print(audience)}
          onClose={close}
        />
      )}
    </>
  );
}
