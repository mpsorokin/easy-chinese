// Stroke data is packed into a fixed number of files, by code point, instead of one file
// per character: the service worker precaches a few dozen requests instead of hundreds,
// and the app finds a character's pack without an index.
// Shared by the app (api/charData.ts) and the generator (scripts/build-data.ts).
export const PACK_COUNT = 16;

// File name of the pack holding a character, e.g. 人 (U+4EBA) → pack-a.json.
export const charPack = (c: string) => {
  const cp = c.codePointAt(0);
  if (cp === undefined) throw new Error('charPack: empty string');
  return `pack-${(cp % PACK_COUNT).toString(16)}.json`;
};
