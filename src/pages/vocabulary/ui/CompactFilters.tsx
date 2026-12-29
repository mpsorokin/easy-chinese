import type { Ref } from 'react';
import {
  practiceFilters,
  statusFilters,
  type PracticeFilter,
  type StatusFilter,
} from '@/pages/vocabulary/model/filterVocabulary.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

function Menu<T extends string>({
  label,
  value,
  options,
  nameOf,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[]; // the first one filters nothing
  nameOf: (option: T) => string;
  onChange: (option: T) => void;
}) {
  return (
    <span className="vocabulary-menu">
      <select
        aria-label={label}
        value={value}
        data-on={value === options[0] ? undefined : ''}
        onChange={(event) => {
          const chosen = options.find((one) => one === event.target.value);
          if (chosen) onChange(chosen);
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {nameOf(option)}
          </option>
        ))}
      </select>
      <WriteIcon name="chevron" />
    </span>
  );
}

// The filters of My Vocabulary on a phone, in one line.
export default function CompactFilters({
  ref,
  status,
  practice,
  counts,
  onChange,
}: {
  ref: Ref<HTMLDivElement>;
  status: StatusFilter;
  practice: PracticeFilter;
  counts: Record<StatusFilter, number>;
  onChange: (change: {
    status?: StatusFilter;
    practice?: PracticeFilter;
  }) => void;
}) {
  return (
    <div className="vocabulary-menus" ref={ref}>
      <Menu
        label={t.vocabularyFilter}
        value={status}
        options={statusFilters}
        nameOf={(one) =>
          t.vocabularyStatusCount(
            one === 'all' ? t.vocabularyAllFilter : t.wordStatus[one],
            counts[one],
          )
        }
        onChange={(next) => onChange({ status: next })}
      />
      <Menu
        label={t.vocabularyPracticeFilter}
        value={practice}
        options={practiceFilters}
        nameOf={(one) =>
          one === 'any' ? t.vocabularyAnyWriting : t.vocabularyPractice[one]
        }
        onChange={(next) => onChange({ practice: next })}
      />
    </div>
  );
}
