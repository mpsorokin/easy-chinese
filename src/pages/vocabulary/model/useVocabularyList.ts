// What My Vocabulary shows. The search and the filters live in the URL and the number of words
// shown in the history state, so Back, a reload and the close link of "Write" return to them.
import { useState } from 'react';
import {
  NavigationType,
  useLocation,
  useNavigate,
  useNavigationType,
  type Location,
} from 'react-router';
import {
  practiceFilters,
  statusFilters,
  type PracticeFilter,
  type StatusFilter,
} from '@/pages/vocabulary/model/filterVocabulary.ts';
import {
  vocabularyPath,
  vocabularyPlace,
  vocabularyWritingPath,
  type VocabularyPlace,
} from '@/shared/config/index.ts';

// Every row has a menu and buttons, so the whole vocabulary at once opens slowly.
export const ROWS = 40;

type Filters = {
  query: string;
  status: StatusFilter | undefined; // undefined: not chosen, the page decides
  practice: PracticeFilter;
};

function toSearch({ query, status, practice }: Filters) {
  const params = new URLSearchParams({
    ...(query && { q: query }),
    ...(status && { status }),
    ...(practice !== 'any' && { writing: practice }),
  }).toString();
  return params && `?${params}`;
}

export function useVocabularyList(defaultStatus: () => StatusFilter) {
  const navigate = useNavigate();
  const { key, search, state } = useLocation() as Location<unknown>;
  const navigation = useNavigationType();
  const params = new URLSearchParams(search);
  const saved = params.get('q') ?? '';

  // The field answers at once and the URL follows it; a link, Back or Forward sets the field.
  const [query, setQuery] = useState(saved);
  const [visit, setVisit] = useState(key);
  if (key !== visit) {
    setVisit(key);
    if (navigation !== NavigationType.Replace) setQuery(saved);
  }

  const [initial] = useState(defaultStatus);
  const chosen = statusFilters.find((one) => one === params.get('status'));
  const status = chosen ?? initial;
  const practice =
    practiceFilters.find((one) => one === params.get('writing')) ?? 'any';
  const { shown = ROWS, word } = vocabularyPlace(state);

  // Another search or filter starts again from the first words, unless `place` says otherwise.
  const show = async (change: Partial<Filters>, place?: VocabularyPlace) => {
    const next = toSearch({ query, status: chosen, practice, ...change });
    if (change.query !== undefined) setQuery(change.query);
    await navigate(`${vocabularyPath}${next}`, {
      replace: true,
      preventScrollReset: true,
      state: place,
    });
    return next;
  };

  // The place is saved in this entry for Back, and handed over for the close link. The status
  // is written down too: practice can change the one the page would choose.
  const write = async (w: string, rows: number) => {
    const back = await show({ status }, { shown: rows, word: w });
    await navigate(vocabularyWritingPath(w), {
      state: { search: back, shown: rows } satisfies VocabularyPlace,
    });
  };

  return {
    query,
    status,
    practice,
    shown,
    word,
    visit,
    show,
    write,
  };
}
