import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { vocabulary } from '@/entities/vocabulary/index.ts';
import { searchVocabulary } from '@/pages/vocabulary/model/searchVocabulary.ts';
import {
  useWordStatuses,
  type WordStatus,
} from '@/entities/vocabulary/index.ts';
import {
  filterVocabulary,
  practiceFilters,
  statusCounts,
  statusFilters as filters,
  type PracticeFilter,
  type StatusFilter as Filter,
} from '@/pages/vocabulary/model/filterVocabulary.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { writingStatus } from '@/entities/word-writing/index.ts';
import { useWordWritingJournals } from '@/entities/word-writing/index.ts';
import VocabularyRow from '@/pages/vocabulary/ui/VocabularyRow.tsx';
import { wordPractice } from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/vocabulary/ui/vocabulary.css';

const filterIcons = {
  all: 'layers',
  new: 'sparkles',
  learning: 'graduation-cap',
  known: 'circle-check',
} as const satisfies Record<Filter, string>;

export default function VocabularyPage() {
  const statuses = useWordStatuses();
  const { progress } = useProgress();
  const journals = useWordWritingJournals();
  const [query, setQuery] = useState('');
  const [practice, setPractice] = useState<PracticeFilter>('any');
  const [filter, setFilter] = useState<Filter>(() =>
    vocabulary.some(({ w }) => statuses[w] === 'learning') ? 'learning' : 'all',
  );
  const searchField = useRef<HTMLInputElement>(null);
  const filterGroup = useRef<HTMLDivElement>(null);
  const counts = statusCounts(vocabulary, statuses);
  // Practice of every word, worked out once per progress change rather than per keystroke;
  // the same object per word also lets an unchanged row skip rendering.
  const practiceOf = useMemo(
    () => new Map(vocabulary.map(({ w }) => [w, wordPractice(progress, w)])),
    [progress],
  );

  // Typing stays responsive: the list follows the field once React has time for it.
  const search = useDeferredValue(query);
  const searching = search.trim() !== '';
  const matches = searchVocabulary(search);
  const { results, inOtherStatuses, hiddenByPractice } = filterVocabulary(
    matches,
    {
      statuses,
      status: filter,
      practice,
      written: (w) =>
        writingStatus(journals[w]) !== 'new' ||
        practiceOf.get(w)?.written !== undefined,
    },
  );
  const hasMatchesInOtherFilters = searching && inOtherStatuses;

  function showAll() {
    setFilter('all');
    filterGroup.current?.querySelector<HTMLButtonElement>('button')?.focus();
  }

  function moveFocusBeforeRemovingWord(
    next: WordStatus,
    control: HTMLSelectElement,
  ) {
    if (filter === 'all' || filter === next) return;
    const row = control.closest('li');
    const neighbor = row?.nextElementSibling ?? row?.previousElementSibling;
    const target =
      neighbor?.querySelector('select') ??
      filterGroup.current?.querySelector<HTMLButtonElement>(
        'button[aria-pressed="true"]',
      );
    target?.focus({ preventScroll: true });
  }

  return (
    <main className="app page-frame study-page vocabulary-page">
      <StudyPageHeader
        title={t.vocabulary}
        description={t.vocabularyDescription}
        icon="book"
        iconStrokeWidth={2.3}
      />
      <div className="study-card vocabulary-controls">
        <div className="vocabulary-search" role="search">
          <WriteIcon name="search" />
          <input
            ref={searchField}
            type="search"
            value={query}
            aria-label={t.vocabularySearch}
            placeholder={t.vocabularySearchPlaceholder}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div
          className="vocabulary-filters vocabulary-status-filters"
          role="group"
          aria-label={t.vocabularyFilter}
          ref={filterGroup}
        >
          {filters.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={filter === item}
              data-word-status={item}
              onClick={() => setFilter(item)}
            >
              <span className="vocabulary-filter-label">
                <WriteIcon name={filterIcons[item]} />
                {item === 'all' ? t.vocabularyAllFilter : t.wordStatus[item]}
              </span>
              <span className="vocabulary-filter-count">{counts[item]}</span>
            </button>
          ))}
        </div>
        <div className="vocabulary-filter-footer">
          <div
            className="vocabulary-filters vocabulary-practice-filters"
            role="group"
            aria-label={t.vocabularyPracticeFilter}
          >
            {practiceFilters.map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={practice === item}
                onClick={() => setPractice(item)}
              >
                {t.vocabularyPractice[item]}
              </button>
            ))}
          </div>
          <p className="vocabulary-result-count" role="status">
            {t.vocabularyResultCount(results.length, searching)}
          </p>
        </div>
      </div>
      {results.length === 0 && hiddenByPractice ? (
        <section className="study-card vocabulary-empty">
          <h2>{t.vocabularyEmpty}</h2>
          <p>{t.vocabularyPracticeEmptyHint}</p>
          <button type="button" onClick={() => setPractice('any')}>
            {t.vocabularyPracticeReset}
          </button>
        </section>
      ) : results.length === 0 ? (
        <section className="study-card vocabulary-empty">
          <h2>
            {searching ? t.vocabularyEmpty : t.vocabularyEmptyStatus[filter]}
          </h2>
          <p>
            {searching
              ? hasMatchesInOtherFilters
                ? t.vocabularySearchOtherFilters
                : t.vocabularySearchHint
              : t.vocabularyEmptyHint[filter]}
          </p>
          {searching && !hasMatchesInOtherFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                searchField.current?.focus();
              }}
            >
              {t.vocabularyClearSearch}
            </button>
          ) : filter !== 'all' ? (
            <button type="button" onClick={showAll}>
              {searching ? t.vocabularyShowResults : t.vocabularyBrowseAll}
            </button>
          ) : null}
        </section>
      ) : (
        <ul className="vocabulary-list" role="list">
          {results.map((entry) => (
            <VocabularyRow
              key={entry.w}
              entry={entry}
              practice={
                practiceOf.get(entry.w) ?? wordPractice(progress, entry.w)
              }
              journal={journals[entry.w]}
              status={statuses[entry.w]}
              beforeStatusChange={moveFocusBeforeRemovingWord}
            />
          ))}
        </ul>
      )}
    </main>
  );
}
