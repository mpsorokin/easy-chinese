// Writes stroke data, packed by code point (src/entities/hanzi/lib/charPack.ts), to
// public/hanzi/pack-<n>.json from the hanzi-writer-data package, for every character in the decks in src/entities/hanzi/data/decks/
// in the HSK lists, in the print-preset extras and in the app's vocabulary.
// The app fetches these files on demand (see src/entities/hanzi/api/charData.ts).
// Usage: npm run data
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { charPack } from '../src/entities/hanzi/lib/charPack.ts';
import type { CharGroup, HskWord } from '../src/entities/hanzi/model/types.ts';
import { collectVocabulary } from '../src/entities/course/model/collectVocabulary.ts';
import { COURSE_LESSONS } from '../src/entities/course/model/courseContent.ts';
import { RADICALS } from '../src/entities/radical/model/radicals.ts';
import { grammarGlosses } from '../src/entities/grammar/model/glosses.ts';
import { storyGlosses } from '../src/entities/story/model/storyGlosses.ts';
import { exampleGlosses } from '../src/widgets/flashcards/data/exampleGlosses.ts';

const require = createRequire(import.meta.url);
const dataDir = path.dirname(require.resolve('hanzi-writer-data/package.json'));
const DECKS_DIR = 'src/entities/hanzi/data/decks';
const HSK_DIR = 'src/entities/hanzi/data/hsk';
const PRESET_EXTRAS = 'src/entities/hanzi/data/presets/extra-chars.json';
const OUT_DIR = 'public/hanzi';

// A deck entry's `c` becomes part of a file path below, so it must be exactly one
// code point (no '/', '..' or empty strings). chars.test.ts checks the same, but it runs later.
const SINGLE_CHAR = /^.$/u;

const isObject = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === 'object';

function checkChar(file: string, it: unknown): string {
  const c = isObject(it) ? it.c : undefined;
  if (typeof c !== 'string' || !SINGLE_CHAR.test(c))
    throw new Error(`${file}: bad character ${JSON.stringify(c)}`);
  return c;
}

function readDeck(file: string): CharGroup[] {
  const groups: unknown = JSON.parse(
    fs.readFileSync(path.join(DECKS_DIR, file), 'utf8'),
  );
  if (!Array.isArray(groups)) throw new Error(`${file}: deck is not an array`);
  for (const g of groups as unknown[]) {
    if (!isObject(g) || !Array.isArray(g.items))
      throw new Error(`${file}: group without items`);
    for (const it of g.items as unknown[]) checkChar(file, it);
  }
  return groups as CharGroup[];
}

const groups = fs
  .readdirSync(DECKS_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .flatMap(readDeck);

// Every file `name` of the HSK levels (src/entities/hanzi/data/hsk/<level>/<name>), as one list.
function readHskLists(name: string): { file: string; list: unknown[] }[] {
  return fs
    .readdirSync(HSK_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => {
      const file = path.join(HSK_DIR, d.name, name);
      if (!fs.existsSync(file)) return [];
      const list: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!Array.isArray(list)) throw new Error(`${file}: not an array`);
      return [{ file, list: list as unknown[] }];
    });
}

const readHskChars = () =>
  readHskLists('chars.json').flatMap(({ file, list }) =>
    list.map((it) => checkChar(file, it)),
  );

const readHskWords = () =>
  readHskLists('words.json').flatMap(({ file, list }) =>
    list.map((it) => {
      if (!isObject(it) || typeof it.w !== 'string')
        throw new Error(`${file}: invalid word`);
      return it as HskWord;
    }),
  );

function readPresetExtras(): string[] {
  const list: unknown = JSON.parse(fs.readFileSync(PRESET_EXTRAS, 'utf8'));
  if (!Array.isArray(list)) throw new Error(`${PRESET_EXTRAS}: not an array`);
  return (list as unknown[]).map((it) => checkChar(PRESET_EXTRAS, it));
}

// Every character of the notes from classes: their words are written in the class copybook.
const CLASS_NOTES_DIR = 'private-lesson-content';
function readClassChars(): string[] {
  if (!fs.existsSync(CLASS_NOTES_DIR)) return [];
  return fs
    .readdirSync(CLASS_NOTES_DIR)
    .filter((f) => /^lesson.*\.md$/.test(f))
    .flatMap((f) =>
      [...fs.readFileSync(path.join(CLASS_NOTES_DIR, f), 'utf8')].filter((c) =>
        /\p{Script=Han}/u.test(c),
      ),
    );
}

// The sources overlap; each character is written once.
const chars = new Set([
  ...groups.flatMap((g) => g.items.map((it) => it.c)),
  ...readHskChars(),
  ...readPresetExtras(),
  ...readClassChars(),
  // The Radicals section writes its characters in the copybook.
  ...RADICALS.flatMap((r) => r.chars.map((e) => e.c)),
  // Vocabulary words are written character by character in "Write the word".
  ...[
    ...collectVocabulary(COURSE_LESSONS, [
      ...readHskWords(),
      ...storyGlosses,
      ...grammarGlosses,
      ...exampleGlosses,
    ]).keys(),
  ].flatMap((word) => [...word]),
]);

// Start clean so removed characters don't leave stale files behind.
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

let written = 0;
const missing: string[] = [];
const packs = new Map<string, Record<string, unknown>>();
for (const c of chars) {
  const file = path.join(dataDir, `${c}.json`);
  if (!fs.existsSync(file)) {
    missing.push(c);
    continue;
  }
  const j = JSON.parse(fs.readFileSync(file, 'utf8')) as {
    strokes: string[];
    medians: number[][][];
  };
  // radStrokes is omitted: radical coloring is disabled in WritingCell.
  const out = { strokes: j.strokes, medians: j.medians };
  const pack = packs.get(charPack(c)) ?? {};
  pack[c] = out;
  packs.set(charPack(c), pack);
  written++;
}
// Sorted keys keep a pack's bytes, and so its precache revision, stable between builds.
for (const [file, pack] of packs) {
  const sorted = Object.fromEntries(
    Object.entries(pack).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  fs.writeFileSync(path.join(OUT_DIR, file), JSON.stringify(sorted));
}
console.log(`Done, characters: ${written} in ${packs.size} packs`);
if (missing.length) console.warn('No data for:', missing.join(' '));
