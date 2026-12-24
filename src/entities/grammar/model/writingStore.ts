// The texts handed in, under `hanzi:grammarWritings`, and the drafts, under
// `hanzi:grammarDrafts` (see storage.ts).
import type { Assessment } from '@/entities/grammar/model/assessment.ts';
import {
  newSubmissionId,
  normalizeDrafts,
  normalizeWritings,
  type Draft,
  type Drafts,
  type Submission,
  type Writings,
} from '@/entities/grammar/model/writing.ts';
import { appStore } from '@/shared/lib/index.ts';

const store = appStore<{ grammarWritings: Writings; grammarDrafts: Drafts }>();

export const writingsValue = store.key('grammarWritings', normalizeWritings);
export const draftsValue = store.key('grammarDrafts', normalizeDrafts);

export const saveDraft = (unit: string, draft: Draft | undefined): boolean =>
  draftsValue.update((drafts) =>
    Object.fromEntries([
      ...Object.entries(drafts).filter(([id]) => id !== unit),
      ...(draft ? [[unit, draft] as const] : []),
    ]),
  );

// A refused write stays in the memory of the tab (see storage.ts). Here it is taken back: a
// text on the list has to be a saved one, and a second try must not add another.
function saveWritings(next: Writings): boolean {
  const before = writingsValue.get();
  if (writingsValue.set(next)) return true;
  writingsValue.set(before);
  return false;
}

// Hands a text in; undefined when storage refused it, and the draft stays then.
export function submitWriting(
  unit: string,
  { text, revisionOf }: Draft,
): Submission | undefined {
  const submission: Submission = {
    id: newSubmissionId(unit),
    unit,
    text: text.trim(),
    at: Date.now(),
    ...(revisionOf && { revisionOf }),
    assessments: [],
  };
  if (!saveWritings({ ...writingsValue.get(), [submission.id]: submission }))
    return undefined;
  saveDraft(unit, undefined);
  return submission;
}

// Adds an assessment; the earlier ones of the text stay.
export function saveAssessment(
  id: string,
  assessment: Omit<Assessment, 'at'>,
): boolean {
  const submission = writingsValue.get()[id];
  if (!submission) return false;
  return saveWritings({
    ...writingsValue.get(),
    [id]: {
      ...submission,
      assessments: [
        ...submission.assessments,
        { at: Date.now(), ...assessment },
      ],
    },
  });
}
