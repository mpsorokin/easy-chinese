import { t } from '@/shared/i18n/index.ts';
import { wordStatuses } from '@/entities/vocabulary/index.ts';
import { wordStatusLegendId } from '@/features/word-status/model/legendId.ts';
import '@/features/word-status/ui/WordStatusLegend.css';

// What each underline colour means: new, learning, known. Render it once per page.
export default function WordStatusLegend() {
  return (
    <ul className="story-legend" role="list">
      {wordStatuses.map((status) => (
        <li
          key={status}
          id={wordStatusLegendId(status)}
          data-word-status={status}
        >
          {t.wordStatus[status]}
        </li>
      ))}
    </ul>
  );
}
