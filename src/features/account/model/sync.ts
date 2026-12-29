// Merges the progress on this device with the account's copy. The device stays the main
// store; the server only refuses a write over a version the device has not seen, and every
// merge rule is the app's own (mergeProgress, mergeWordMarks).
import { useSyncExternalStore } from 'react';
import { mergeProgress, progressValue } from '@/entities/practice/index.ts';
import { mergeWordMarks, wordMarksValue } from '@/entities/vocabulary/index.ts';
import { mergeWritings, writingsValue } from '@/entities/grammar/index.ts';
import { mergeStoryPath, storyPathValue } from '@/entities/story-path/index.ts';
import { fromDocs, hashDoc, toDocs } from '@/features/account/model/docs.ts';
import { loadSupabase } from '@/shared/api/index.ts';
import {
  appStore,
  createSignal,
  isChunkLoadError,
  isRecord,
  useStoredValue,
} from '@/shared/lib/index.ts';

export type SyncResult =
  | 'ok'
  | 'login'
  | 'offline'
  | 'owner'
  | 'update'
  | 'size'
  | 'storage'
  | 'other';

// The format of the documents. Raise it with any new field, key or value: an older app
// would drop what it does not know and send the rest back.
// 2: one mistake entry per word, class bosses. 3: character attempts counted per device.
// 4: finished rounds of every exercise, the copybook by day, removed activities.
// 5: grammar units with their rounds, mistakes and texts. 6: word checks: their pools, the
// statuses after Known and the dates of each word. 7: chapters of Story Path, with their classes.
const SCHEMA = 7;
// The server takes 1 MB of PostgreSQL's own text, which is a little longer than this JSON.
const MAX_BYTES = 800_000;
const MAX_ROUNDS = 4; // one, or two after another device's changes
const TIMEOUT_MS = 20_000;

type Known = { version: number; hash: string };
type SyncState = {
  owner?: string; // the account this device's progress belongs to
  docs: Record<string, Known>; // as last exchanged
  lastSyncAt?: number;
};

function normalizeSyncState(raw: unknown): SyncState {
  if (!isRecord(raw)) return { docs: {} };
  const docs = Object.entries(isRecord(raw.docs) ? raw.docs : {}).filter(
    (entry): entry is [string, Known] =>
      isRecord(entry[1]) &&
      Number.isInteger(entry[1].version) &&
      typeof entry[1].hash === 'string',
  );
  return {
    ...(typeof raw.owner === 'string' && { owner: raw.owner }),
    docs: Object.fromEntries(docs),
    ...(typeof raw.lastSyncAt === 'number' && { lastSyncAt: raw.lastSyncAt }),
  };
}

const state = appStore<{ sync: SyncState }>().key('sync', normalizeSyncState);

// When `account` last synced here, undefined if it never did.
export function useLastSync(account: string | undefined): number | undefined {
  const { owner, lastSyncAt } = useStoredValue(state);
  return owner === account ? lastSyncAt : undefined;
}

// The same, for code outside components.
export function lastSyncOf(account: string): number | undefined {
  const { owner, lastSyncAt } = state.get();
  return owner === account ? lastSyncAt : undefined;
}

// The documents on this device that differ from what was last exchanged.
const changedDocs = (known: SyncState['docs']) =>
  Object.entries(
    toDocs(
      progressValue.get(),
      wordMarksValue.get(),
      writingsValue.get(),
      storyPathValue.get(),
    ),
  )
    .map(([doc, value]) => ({ doc, value, hash: hashDoc(value) }))
    .filter(({ doc, hash }) => hash !== known[doc]?.hash);

export const hasUnsent = () => changedDocs(state.get().docs).length > 0;

type ServerDoc = {
  doc: string;
  version: number;
  schema: number;
  data: unknown;
};
type Reply = { accepted: Record<string, number>; docs: ServerDoc[] };

const isServerDoc = (x: unknown): x is ServerDoc =>
  isRecord(x) &&
  typeof x.doc === 'string' &&
  typeof x.version === 'number' &&
  typeof x.schema === 'number';

function parseReply(raw: unknown): Reply | undefined {
  if (!isRecord(raw) || !isRecord(raw.accepted) || !Array.isArray(raw.docs))
    return undefined;
  return raw.docs.every(isServerDoc)
    ? { accepted: raw.accepted as Record<string, number>, docs: raw.docs }
    : undefined;
}

function mergeHere(docs: readonly ServerDoc[]): boolean {
  const { progress, words, writings, storyPath } = fromDocs(
    docs.map(({ data }) => data),
  );
  // Only what came is written: a write calls every reader, and one of the words also plans
  // another sync (autoSync.ts).
  const hasProgress = docs.some(({ doc }) => doc !== 'words');
  const hasWords = Object.keys(words).length > 0;
  const hasWritings = Object.keys(writings).length > 0;
  const hasStoryPath = Object.keys(storyPath).length > 0;
  return (
    (!hasProgress ||
      progressValue.update((here) => mergeProgress(here, progress))) &&
    (!hasWords ||
      wordMarksValue.set(mergeWordMarks(wordMarksValue.get(), words))) &&
    (!hasWritings ||
      writingsValue.set(mergeWritings(writingsValue.get(), writings))) &&
    (!hasStoryPath ||
      storyPathValue.set(mergeStoryPath(storyPathValue.get(), storyPath)))
  );
}

async function exchange(): Promise<SyncResult> {
  const supabase = await loadSupabase();
  const { data, error } = await supabase.auth.getSession();
  if (!data.session)
    return error && (!error.status || error.status >= 500)
      ? 'offline'
      : 'login';
  const me = data.session.user.id;
  const { owner } = state.get();
  if (owner !== undefined && owner !== me) return 'owner';

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const known = state.get().docs;
    const changed = changedDocs(known);
    const sent = changed.filter(
      ({ value }) =>
        new TextEncoder().encode(JSON.stringify(value)).length <= MAX_BYTES,
    );

    const response = await supabase
      .rpc('sync_progress', {
        known: Object.fromEntries(
          Object.entries(known).map(([doc, { version }]) => [doc, version]),
        ),
        changes: sent.map(({ doc, value }) => ({
          doc,
          base: known[doc]?.version ?? 0,
          schema: SCHEMA,
          data: value,
        })),
      })
      .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
    if (response.error) {
      const { status } = response;
      if (status === 401 || status === 403) return 'login';
      return !status || status >= 500 ? 'offline' : 'other';
    }
    const reply = parseReply(response.data);
    if (!reply) return 'other';

    // The hash of what was sent, not of what is stored now: answers given meanwhile
    // still differ from it and go with the next round or sync.
    const next = { ...known };
    const received = new Set(reply.docs.map(({ doc }) => doc));
    let lost = false;
    for (const { doc, hash } of sent) {
      const version = reply.accepted[doc];
      if (version !== undefined) next[doc] = { version, hash };
      else if (!received.has(doc)) {
        // Refused, yet the account has none: it was removed there. Send it as new.
        delete next[doc];
        lost = true;
      }
    }
    const save = (more: Partial<SyncState> = {}) =>
      state.set({ ...state.get(), owner: me, docs: next, ...more });

    if (reply.docs.some(({ schema }) => schema > SCHEMA)) {
      save();
      return 'update';
    }
    // The versions are remembered only once the merge is stored; otherwise the documents
    // come again next time.
    if (reply.docs.length && !mergeHere(reply.docs)) {
      save();
      return 'storage';
    }
    for (const { doc, version, data: value } of reply.docs)
      next[doc] = { version, hash: hashDoc(value) };

    if (!reply.docs.length && !lost) {
      if (!save({ lastSyncAt: Date.now() })) return 'storage';
      return sent.length < changed.length ? 'size' : 'ok';
    }
    save();
  }
  return 'other';
}

// The sync running now and how the last one ended, started by hand or by itself.
type Status = { busy: boolean; result?: SyncResult };
let status: Status = { busy: false };
let running = 0;
const statusChanged = createSignal();
function setStatus(next: Status) {
  status = next;
  statusChanged.emit();
}
export const useSyncStatus = () =>
  useSyncExternalStore(statusChanged.subscribe, () => status);

export async function syncNow(): Promise<SyncResult> {
  running++;
  setStatus({ busy: true });
  const result = await exchangeAlone();
  running--;
  setStatus({ busy: running > 0, result });
  return result;
}

// Sends what is left, if anything, before logging out.
export async function syncUnsent(): Promise<void> {
  if (navigator.onLine && hasUnsent()) await syncNow();
}

// One tab at a time. Locks need https; without them (a phone on the dev server) the
// server's version check still protects the account's copy.
async function exchangeAlone(): Promise<SyncResult> {
  try {
    const locks = (navigator as Partial<Navigator>).locks;
    return await (locks
      ? locks.request('progress-sync', exchange)
      : exchange());
  } catch (error) {
    if (isChunkLoadError(error)) return 'offline'; // the SDK did not load
    // A broken connection is an answer of the SDK, not an exception: this is a bug.
    console.error('Sync failed:', error);
    return 'other';
  }
}
