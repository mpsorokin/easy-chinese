import { t } from '@/shared/i18n/index.ts';
import {
  handStatuses,
  setWordStatus,
  type HandStatus,
  type WordStatus,
} from '@/entities/vocabulary/index.ts';
import '@/features/word-status/ui/WordStatusControl.css';

// Sets the status of a word by hand, as far as Known. The later ones are earned by a check:
// a word that has one shows it, and may be set back.
export default function WordStatusControl({
  word,
  status = 'new',
  beforeChange,
}: {
  word: string;
  status?: WordStatus;
  beforeChange?: (status: HandStatus, control: HTMLSelectElement) => void;
}) {
  return (
    <select
      className="word-status-control"
      data-word-status={status}
      aria-label={t.wordStatusLabel(word)}
      value={status}
      onChange={(event) => {
        const status = handStatuses.find((item) => item === event.target.value);
        if (!status) return;
        beforeChange?.(status, event.currentTarget);
        setWordStatus(word, status);
      }}
    >
      {handStatuses.map((item) => (
        <option key={item} value={item}>
          {t.wordStatus[item]}
        </option>
      ))}
      {!handStatuses.some((item) => item === status) && (
        <option value={status}>{t.wordStatus[status]}</option>
      )}
    </select>
  );
}
