import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  useResultsPrint,
  type ResultsTarget,
} from '@/widgets/class-results/model/useResultsPrint.ts';
import PrintResultsDialog from './PrintResultsDialog.tsx';
import './printResultsButton.css';

// Print results of one lesson, boss or grammar unit, with its dialog.
export default function PrintResultsButton(results: ResultsTarget) {
  const { target, state, ask, close, print } = useResultsPrint();
  return (
    <>
      <button
        className="accent-pill print-results"
        onClick={() => ask(results)}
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
