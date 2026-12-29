import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  type MouseEvent,
} from 'react';
import { Link } from 'react-router';
import {
  vocabulary,
  useWordDates,
  useWordStatuses,
  type WordStatus,
} from '@/entities/vocabulary/index.ts';
import { searchVocabulary } from '@/pages/vocabulary/model/searchVocabulary.ts';
import {
  filterVocabulary,
  practiceFilters,
  statusCounts,
  statusFilters as filters,
} from '@/pages/vocabulary/model/filterVocabulary.ts';
import {
  ROWS,
  useVocabularyList,
} from '@/pages/vocabulary/model/useVocabularyList.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import {
  writingStatus,
  useWordWritingJournals,
} from '@/entities/word-writing/index.ts';
import CompactFilters from '@/pages/vocabulary/ui/CompactFilters.tsx';
import VocabularyRow from '@/pages/vocabulary/ui/VocabularyRow.tsx';
import { wordPractice } from '@/widgets/stats/index.ts';
import {
  nextStep,
  stepText,
  useWordChecks,
} from '@/features/word-checks/index.ts';
import { checksPath, vocabularyRowId } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/vocabulary/ui/vocabulary.css';

// Scrolls to a row, and once more when the rows around it are painted: until then those off
// screen have a guessed height.
function showRow(row: Element, block: ScrollLogicalPosition) {
  const scroll = () => row.scrollIntoView({ block });
  scroll();
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(scroll);
  });
  return () => cancelAnimationFrame(frame);
}

// Where the known words are checked: the check to go on with or to start, or the next word.
function ChecksLink() {
  const { plan, statuses, now } = useWordChecks();
  return (
    <Link className="study-card vocabulary-checks" to={checksPath}>
      <WriteIcon name="target" />
      <span>
        <strong>{t.checks.title}</strong>
        <span>{stepText(nextStep(plan, statuses), now)}</span>
      </span>
      <WriteIcon name="chevron" />
    </Link>
  );
}

export default function VocabularyPage() {
  const statuses = useWordStatuses();
  const dates = useWordDates();
  const { progress } = useProgress();
  const journals = useWordWritingJournals();
  const {
    query,
    status: filter,
    practice,
    shown,
    word,
    visit,
    show,
    write,
  } = useVocabularyList(() =>
    vocabulary.some(({ w }) => statuses[w] === 'learning') ? 'learning' : 'all',
  );
  const list = useRef<HTMLUListElement>(null);
  const leftNotice = useRef<HTMLElement>(null);
  const firstNewRow = useRef<number>(undefined);
  const searchField = useRef<HTMLInputElement>(null);
  const filterGroup = useRef<HTMLDivElement>(null);
  const filterMenus = useRef<HTMLDivElement>(null);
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
  const written = (w: string) =>
    writingStatus(journals[w]) !== 'new' ||
    practiceOf.get(w)?.written !== undefined;
  const { results, inOtherStatuses, hiddenByPractice } = filterVocabulary(
    matches,
    { statuses, status: filter, practice, written },
  );
  const hasMatchesInOtherFilters = searching && inOtherStatuses;

  // The word that was opened to write: its row is among those shown, or a note says why the
  // filters hide it now.
  const wordAt = results.findIndex(({ w }) => w === word);
  const limit = Math.max(shown, Math.ceil((wordAt + 1) / ROWS) * ROWS);
  const more = Math.min(ROWS, results.length - limit);
  const left =
    word === undefined || wordAt >= 0 || !matches.some(({ w }) => w === word)
      ? undefined
      : practice === 'unwritten' && written(word)
        ? t.vocabularyLeftWritten(word)
        : t.vocabularyLeftStatus(word, t.wordStatus[statuses[word] ?? 'new']);

  // Return to that word, on Back too: the scroll position the router restores there misses it.
  useEffect(() => {
    if (word === undefined) return;
    const row = document.getElementById(vocabularyRowId(word));
    const target = row
      ? row.querySelector('a')
      : leftNotice.current?.querySelector('button');
    if (!target || target === document.activeElement) return;
    target.focus({ preventScroll: true });
    if (!row) {
      leftNotice.current?.scrollIntoView({ block: 'nearest' });
      return;
    }
    return showRow(row, 'center');
  }, [word, visit]);

  // After "Show more" the focus goes on to the first of the new rows.
  useEffect(() => {
    if (firstNewRow.current === undefined) return;
    const row = list.current?.children[firstNewRow.current];
    firstNewRow.current = undefined;
    if (!row) return;
    row.querySelector('a')?.focus({ preventScroll: true });
    return showRow(row, 'nearest');
  }, [limit]);

  function showMore() {
    firstNewRow.current = limit;
    void show({}, { shown: limit + ROWS });
  }

  function openWriting(event: MouseEvent, w: string) {
    // A new tab or window opens the plain link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    void write(w, limit);
  }

  // The filters are menus on a phone and buttons on a wider screen: the hidden ones take no
  // focus.
  function focusStatusFilter(button = 'button[aria-pressed="true"]') {
    filterMenus.current
      ?.querySelector('select')
      ?.focus({ preventScroll: true });
    filterGroup.current
      ?.querySelector<HTMLButtonElement>(button)
      ?.focus({ preventScroll: true });
  }

  function showAll() {
    void show({ status: 'all' });
    focusStatusFilter('button');
  }

  function clearFilters() {
    void show({ status: 'all', practice: 'any' });
    focusStatusFilter('button');
  }

  function moveFocusBeforeRemovingWord(
    next: WordStatus,
    control: HTMLSelectElement,
  ) {
    if (filter === 'all' || filter === next) return;
    const row = control.closest('li');
    const neighbor = row?.nextElementSibling ?? row?.previousElementSibling;
    const target = neighbor?.querySelector('select');
    if (target) target.focus({ preventScroll: true });
    else focusStatusFilter();
  }

  return (
    <main className="app page-frame study-page vocabulary-page">
      <StudyPageHeader
        title={t.vocabulary}
        kicker="词汇"
        banner
        description={t.vocabularyDescription}
        icon="book"
        iconStrokeWidth={2.3}
      />
      <ChecksLink />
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
            onChange={(event) => void show({ query: event.target.value })}
          />
        </div>
        <CompactFilters
          ref={filterMenus}
          status={filter}
          practice={practice}
          counts={counts}
          onChange={(change) => void show(change)}
        />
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
              onClick={() => void show({ status: item })}
            >
              <span className="vocabulary-filter-label">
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
                onClick={() => void show({ practice: item })}
              >
                {t.vocabularyPractice[item]}
              </button>
            ))}
          </div>
          <p className="vocabulary-result-count" role="status">
            {t.vocabularyResultCount(results.length, searching)}
          </p>
          {(filter !== 'all' || practice !== 'any') && (
            <button
              type="button"
              className="vocabulary-clear"
              onClick={clearFilters}
            >
              {t.vocabularyClearFilters}
            </button>
          )}
        </div>
      </div>
      {left && (
        <section className="study-card vocabulary-empty" ref={leftNotice}>
          <p>{left}</p>
          <button
            type="button"
            onClick={() =>
              void show({ status: 'all', practice: 'any' }, { word })
            }
          >
            {t.vocabularyShowAll}
          </button>
        </section>
      )}
      {left && results.length === 0 ? null : results.length === 0 &&
        hiddenByPractice ? (
        <section className="study-card vocabulary-empty">
          <h2>{t.vocabularyEmpty}</h2>
          <p>{t.vocabularyPracticeEmptyHint}</p>
          <button type="button" onClick={() => void show({ practice: 'any' })}>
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
                void show({ query: '' });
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
        <ul className="vocabulary-list" role="list" ref={list}>
          {results.slice(0, limit).map((entry) => (
            <VocabularyRow
              key={entry.w}
              entry={entry}
              practice={
                practiceOf.get(entry.w) ?? wordPractice(progress, entry.w)
              }
              journal={journals[entry.w]}
              status={statuses[entry.w]}
              dates={dates[entry.w]}
              beforeStatusChange={moveFocusBeforeRemovingWord}
              onWrite={openWriting}
            />
          ))}
        </ul>
      )}
      {more > 0 && (
        <button type="button" className="vocabulary-more" onClick={showMore}>
          {t.vocabularyShowMore(more)}
        </button>
      )}
    </main>
  );
}
