// The kernel of the course content: types every layer uses for characters, words, lessons
// and grades. Pure TypeScript, no React. Kept in shared so entities, features and the UI
// strings (shared/i18n) all use the one definition instead of copies or cross-imports.

// One character in the study list.
export type CharEntry = {
  c: string; // the character itself
  py: string; // pinyin
  en: string; // English meaning
};

export type CharGroup = {
  name: string;
  items: CharEntry[];
};

// One character of an HSK level (English meaning, as on the HSK pages).
export type HskChar = {
  c: string;
  py: string;
  en: string;
};

// One word of an HSK level; may contain characters from outside the level's list.
export type HskWord = {
  w: string;
  py: string;
  en: string;
};

// A themed lesson of an HSK level: each character of the level is in exactly one lesson.
export type Lesson = {
  id: number; // 1-based, as in URLs
  title: string; // English
  chars: string[];
};

// Stars for a finished exercise.
export type Grade = 1 | 2 | 3;
