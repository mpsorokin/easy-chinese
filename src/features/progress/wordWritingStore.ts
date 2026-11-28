import { useEffect, useState } from 'react';
import { openWriting, updateWriting } from '@/features/progress/wordWriting.ts';
import type {
  WordWritingJournal,
  WordWritingMode,
  WritingPosition,
} from '@/features/progress/wordWriting.ts';

const STORE = 'words';
const CHANGE = 'hanzi:word-writing';
let connection: Promise<IDBDatabase> | undefined;

function database() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(CHANGE, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: 'word' });
    request.onerror = () =>
      reject(request.error ?? new Error('Could not open the writing journal'));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        connection = undefined;
      };
      resolve(db);
    };
  }).catch((error: unknown) => {
    connection = undefined;
    throw error;
  });
  return connection;
}

async function changeWord<T>(
  word: string,
  change: (journal: WordWritingJournal) => T | undefined,
) {
  const db = await database();
  const result = await new Promise<T | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.get(word) as IDBRequest<
      WordWritingJournal | undefined
    >;
    let updated: T | undefined;
    tx.oncomplete = () => resolve(updated);
    tx.onabort = () =>
      reject(tx.error ?? new Error('Could not update the writing journal'));
    request.onsuccess = () => {
      const journal = request.result ?? { word, attempts: [] };
      updated = change(journal);
      if (updated !== undefined) store.put(journal);
    };
  });
  if (result !== undefined) window.dispatchEvent(new Event(CHANGE));
  return result;
}

export async function openWordWriting(
  word: string,
  round?: string,
  restart = false,
  mode: WordWritingMode = 'standard',
) {
  return (await changeWord(word, (journal) =>
    openWriting(journal, round, Date.now(), restart, mode),
  ))!;
}

export const saveWordWriting = (
  word: string,
  position: WritingPosition,
  action: 'show' | { mistakes: number },
) =>
  changeWord(word, (journal) =>
    updateWriting(journal, position, Date.now(), action),
  );

async function readWritingJournal() {
  const db = await database();
  return new Promise<Record<string, WordWritingJournal>>((resolve, reject) => {
    const request = db
      .transaction(STORE)
      .objectStore(STORE)
      .getAll() as IDBRequest<WordWritingJournal[]>;
    request.onsuccess = () =>
      resolve(
        Object.fromEntries(
          request.result.map((journal) => [journal.word, journal]),
        ),
      );
    request.onerror = () =>
      reject(request.error ?? new Error('Could not read the writing journal'));
  });
}

export function useWordWritingJournal() {
  const [journal, setJournal] = useState<Record<string, WordWritingJournal>>(
    {},
  );
  useEffect(() => {
    if (typeof indexedDB === 'undefined') return;
    let revision = 0;
    const refresh = () => {
      const current = ++revision;
      void readWritingJournal().then(
        (value) => {
          if (current === revision) setJournal(value);
        },
        () => {},
      );
    };
    refresh();
    window.addEventListener(CHANGE, refresh);
    window.addEventListener('focus', refresh);
    return () => {
      revision++;
      window.removeEventListener(CHANGE, refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return journal;
}
