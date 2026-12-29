// Every URL of the app, as plain functions with no other dependencies, so any module (even
// the router in the entry chunk) can build links without loading data or progress code.
// Exercise ids are plain strings here: shared code knows nothing about the course entities.
type CourseExercise = `exercise${number}` | 'words';

export const hskPath = '/hsk';
export const levelPath = (level: string) => `${hskPath}/${level}`;
export const levelCharsPath = (level: string, mode?: 'write') =>
  `${levelPath(level)}?tab=chars${mode === 'write' ? '&mode=write' : ''}`;
// Themed topics of a level (the Topics tab); words are grouped by theme there.
export const lessonPath = (level: string, lesson: number) =>
  `/hsk/${level}/topics/${lesson}`;
export const topicWritePath = (level: string, lesson: number) =>
  `${lessonPath(level, lesson)}/write`;
// Copybook over characters chosen on the All characters tab.
export const selectionWritePath = (
  level: string,
  chars: readonly string[],
  mode?: 'write',
) =>
  `/write/${level}?${new URLSearchParams({ set: chars.join(''), ...(mode ? { from: mode } : {}) }).toString()}`;
export const levelLessonsPath = (level: string) =>
  `${levelPath(level)}?tab=lessons`;
// The level whose Lessons tab has the course of src/entities/course/data.
export const COURSE_LEVEL = '1';
export const courseLessonPath = (level: string, lesson: number) =>
  `/hsk/${level}/lessons/${lesson}`;
export const courseExercisePath = (
  level: string,
  lesson: number,
  ex: CourseExercise,
) => `${courseLessonPath(level, lesson)}/${ex}`;

export const courseWritePath = (level: string, lesson: number, part: number) =>
  `${courseLessonPath(level, lesson)}/write/${part}`;

// A step (1-based) of the whole-lesson run started with "Start lesson".
export const courseRunPath = (level: string, lesson: number, step: number) =>
  `${courseLessonPath(level, lesson)}/play/${step}`;

export const courseQuizPath = (
  level: string,
  lesson: number,
  part: number,
  ex: string,
) => `${courseLessonPath(level, lesson)}/quiz/${part}/${ex}`;

// The journey map (a tab of the level page) and its own rounds. Pages opened from the map
// get `?from=journey` so their close link returns to it.
export const journeyPath = (level: string) => `${levelPath(level)}?tab=journey`;
export const FROM_JOURNEY = 'from=journey';
export const fromJourney = (search: string) =>
  new URLSearchParams(search).get('from') === 'journey';
export const withJourney = (path: string, journey = true) =>
  journey ? `${path}?${FROM_JOURNEY}` : path;
// Which queue of a list of mistakes to work through, from 1.
export const QUEUE_PARAM = 'queue';
export const mistakesQueuePath = (
  mistakesPath: string,
  queue: number,
  journey = false,
) =>
  `${mistakesPath}/drill?${QUEUE_PARAM}=${queue}${journey ? `&${FROM_JOURNEY}` : ''}`;
export const journeyPracticePath = (
  level: string,
  lesson: number,
  part: number,
) => `/hsk/${level}/journey/practice/${lesson}/${part}`;
export const journeyCheckpointPath = (level: string, lesson: number) =>
  `/hsk/${level}/journey/checkpoint/${lesson}`;
export const journeyReviewPath = (level: string) =>
  `/hsk/${level}/journey/review`;

export const exercisePath = (level: string, lesson: number, ex: string) =>
  `${lessonPath(level, lesson)}/${ex}`;

// The optional '/<part>' at the end of a round's address (parts count from 1).
const partSuffix = (part?: number) => (part === undefined ? '' : `/${part}`);

// Reading: short stories.
export const readingPath = '/reading';
// Stories live in folders, by HSK level or as long texts: '/reading/<folder>' lists them, '/reading/<folder>/<story>' reads one.
export const readingFolderIds = [
  'hsk-0',
  'hsk-0-plus',
  'hsk-1',
  'long-text',
] as const;
export type ReadingFolderId = (typeof readingFolderIds)[number];
export const readingFolderPath = (folder: ReadingFolderId) =>
  `${readingPath}/${folder}`;
export const isReadingFolderId = (
  folder: string | undefined,
): folder is ReadingFolderId => readingFolderIds.some((id) => id === folder);
// Where a link to a story that does not exist (any more) goes: its folder, when that
// exists, or else the library.
export const missingStoryPath = (folder: string | undefined) =>
  isReadingFolderId(folder) ? readingFolderPath(folder) : readingPath;
export const readingHskZeroPath = readingFolderPath('hsk-0');
export const readingHskZeroPlusPath = readingFolderPath('hsk-0-plus');
export const readingHskOnePath = readingFolderPath('hsk-1');
export const readingLongTextPath = readingFolderPath('long-text');
// A story opens on its menu; '/read' is its text, '/practice/…' the rounds over its new words.
// `lesson` (an HSK lesson the story was opened from) leads the back links there.
const lessonQuery = (lesson?: number) =>
  lesson === undefined ? '' : `?lesson=${lesson}`;
export const readingStoryPath = (
  folder: ReadingFolderId,
  story: string,
  lesson?: number,
) => `${readingFolderPath(folder)}/${story}${lessonQuery(lesson)}`;
export const READ_STORY = 'read';
export const readingStoryTextPath = (
  folder: ReadingFolderId,
  story: string,
  lesson?: number,
) =>
  `${readingFolderPath(folder)}/${story}/${READ_STORY}${lessonQuery(lesson)}`;
// A long text is read chapter by chapter, numbered from 1.
export const readingStoryChapterPath = (
  folder: ReadingFolderId,
  story: string,
  chapter: number,
) => `${readingFolderPath(folder)}/${story}/${READ_STORY}/${chapter}`;
// A grammar rule of a long text, by its id.
export const readingStoryGrammarPath = (
  folder: ReadingFolderId,
  story: string,
  rule: string,
) => `${readingFolderPath(folder)}/${story}/grammar/${rule}`;
export const readingStoryPracticePath = (
  folder: ReadingFolderId,
  story: string,
  direction: PracticeMode,
  part?: number,
) =>
  direction === CLASS_WRITING
    ? `${readingFolderPath(folder)}/${story}/write${partSuffix(part)}`
    : `${readingFolderPath(folder)}/${story}/practice/${direction}${partSuffix(part)}`;
// Flashcards over the story's new words, by part: practice only, no stars.
export const readingStoryCardsPath = (
  folder: ReadingFolderId,
  story: string,
  part?: number,
) => `${readingFolderPath(folder)}/${story}/cards${partSuffix(part)}`;
export const readingStoryMistakesPath = (
  folder: ReadingFolderId,
  story: string,
) => `${readingFolderPath(folder)}/${story}/practice/mistakes`;
export const vocabularyPath = '/vocabulary';
export const vocabularyWritingPath = (word: string) =>
  `${vocabularyPath}/write/${encodeURIComponent(word)}`;
export const vocabularyRowId = (word: string) => `word-${word}`;
// Where the learner was in My Vocabulary, kept in the history state: how many words were
// shown, the word that was opened, and for the writing page the search and filters to return
// to (`?q=…`). History state survives reloads and app versions, so it is checked.
export type VocabularyPlace = {
  search?: string;
  shown?: number;
  word?: string;
};
export function vocabularyPlace(state: unknown): VocabularyPlace {
  if (typeof state !== 'object' || state === null) return {};
  const { search, shown, word } = state as Record<string, unknown>;
  return {
    ...(typeof search === 'string' && { search }),
    ...(typeof shown === 'number' &&
      Number.isInteger(shown) &&
      shown > 0 && { shown }),
    ...(typeof word === 'string' && { word }),
  };
}
// Checks of the known words: the pools, one pool, and its rounds.
export const checksPath = `${vocabularyPath}/checks`;
export const checkPoolPath = (pool: string) => `${checksPath}/${pool}`;
export const checkPracticePath = (pool: string, mode: PracticeMode) =>
  mode === CLASS_WRITING
    ? `${checkPoolPath(pool)}/write`
    : `${checkPoolPath(pool)}/practice/${mode}`;
export const checkMistakesPath = (pool: string) =>
  `${checkPoolPath(pool)}/practice/${CLASS_MISTAKES}`;
export const statsPath = '/stats';

// Accounts: the phone's tab bar opens the account; nothing links to the other two yet.
export const loginPath = '/login';
export const registerPath = '/register';
export const accountPath = '/account';

// Radicals: a list, a page per radical with its characters and exercises.
export const radicalsPath = '/radicals';
export const radicalPath = (radical: string) => `${radicalsPath}/${radical}`;
export const radicalWritePath = (radical: string) =>
  `${radicalPath(radical)}/write`;
export const radicalQuizPath = (radical: string, ex: string) =>
  `${radicalPath(radical)}/quiz/${ex}`;
export const radicalMistakesPath = (radical: string) =>
  `${radicalPath(radical)}/mistakes`;
// Flashcards over the radical's characters: practice only, no stars.
export const radicalCardsPath = (radical: string) =>
  `${radicalPath(radical)}/cards`;
// The same flashcards over only the characters waiting in the radical's mistakes.
export const MISTAKES_ONLY = 'mistakes';
export const radicalMistakeCardsPath = (radical: string) =>
  `${radicalCardsPath(radical)}?${MISTAKES_ONLY}`;
// Working through a radical's mistakes, one character at a time.
export const radicalMistakeDrillPath = (radical: string) =>
  `${radicalMistakesPath(radical)}/drill`;

// My Classes: notes from classes with a teacher, and translation rounds over their words.
export const classesPath = '/my-classes';
export const classJourneyPath = `${classesPath}/journey`;
// Whose rounds they are: a lesson by its number, or the boss that comes after a lesson.
export type BossId = `boss-${number}`;
export type ClassOwner = number | BossId;
export const bossId = (lesson: number): BossId => `boss-${lesson}`;
export const classPath = (owner: ClassOwner) => `${classesPath}/${owner}`;
// Router state for a link to the class list that scrolls it to one lesson's card.
export type ClassesScrollState = { lesson: number };
export const classesScrollState = (lesson: number): ClassesScrollState => ({
  lesson,
});
// The lesson of a history entry's state, when it is a ClassesScrollState: history state
// survives reloads and app versions, so it is checked rather than cast.
export const classesScrollLesson = (state: unknown): number | undefined =>
  typeof state === 'object' &&
  state !== null &&
  'lesson' in state &&
  Number.isInteger(state.lesson)
    ? (state.lesson as number)
    : undefined;
export const classCardId = (lesson: number) => `class-${lesson}`;

// 'listen-…' rounds only play the word: pick its characters or its meaning.
export const translationDirections = [
  'zh-en',
  'en-zh',
  'listen-zh',
  'listen-en',
] as const;
export type TranslationDirection = (typeof translationDirections)[number];

// A lesson with more words than one round takes is practised in numbered parts (from 1).
export const classTranslationPath = (
  owner: ClassOwner,
  direction: TranslationDirection,
  part?: number,
) => `${classPath(owner)}/practice/${direction}${partSuffix(part)}`;

// Working through the mistakes of a class keeps its finished queues beside the rounds'
// (practiceKey) as this.
export const CLASS_MISTAKES = 'mistakes';
// A review of the pending repetitions recorded in one class.
export const classMistakesPath = (owner: ClassOwner) =>
  `${classPath(owner)}/practice/${CLASS_MISTAKES}`;

export const CLASS_PRONUNCIATION = 'pronunciation';
export const classPronunciationPath = (owner: ClassOwner, part?: number) =>
  `${classPath(owner)}/practice/${CLASS_PRONUNCIATION}${partSuffix(part)}`;

// The copybook of a class keeps its stars beside the rounds' (practiceKey) as this.
export const CLASS_WRITING = 'write';

// The copybook of a class: its characters and words to write, by part like the rounds.
export const classWritingPath = (owner: ClassOwner, part?: number) =>
  `${classPath(owner)}/write${partSuffix(part)}`;

// Flashcards over the words of a class, by part like the rounds: practice only, no stars.
export const classCardsPath = (owner: ClassOwner, part?: number) =>
  `${classPath(owner)}/cards${partSuffix(part)}`;

// The rounds that pick an answer, at '…/practice/<mode>'; the copybook is the only other one.
export const choiceModes = [
  ...translationDirections,
  CLASS_PRONUNCIATION,
] as const;
export type ChoiceMode = (typeof choiceModes)[number];
export const isChoiceMode = (value: unknown): value is ChoiceMode =>
  choiceModes.some((mode) => mode === value);

// Rounds over the words of a class or a story.
export type PracticeMode = ChoiceMode | typeof CLASS_WRITING;

// Grammar: a curriculum of units, each with its reference, words, sessions, mistakes and a text
// to write.
export const grammarPath = '/grammar';
export const grammarUnitPath = (unit: string) => `${grammarPath}/${unit}`;
export const grammarReferencePath = (unit: string, rule?: string) =>
  `${grammarUnitPath(unit)}/reference${rule ? `#${rule}` : ''}`;
export const grammarWordsPath = (unit: string) =>
  `${grammarUnitPath(unit)}/words`;
// Flashcards: the words of the unit (part 1) or its phrases (part 2).
export const grammarCardsPath = (unit: string, part: number) =>
  `${grammarUnitPath(unit)}/cards/${part}`;
export const grammarSessionPath = (
  unit: string,
  session: string,
  part?: number,
) => `${grammarUnitPath(unit)}/practice/${session}${partSuffix(part)}`;
export const grammarMistakesPath = (unit: string) =>
  `${grammarUnitPath(unit)}/practice/mistakes`;
export const grammarWritingPath = (unit: string, submission?: string) =>
  `${grammarUnitPath(unit)}/writing${submission ? `/${submission}` : ''}`;

// Story Path: chapters that lead from a class to its stories, each with a map of steps.
export const storyPathPath = '/story-path';
export const STORY_PATH_STORIES = 'stories';
export const storyPathStoriesPath = `${storyPathPath}?view=${STORY_PATH_STORIES}`;
export const pathChapterPath = (chapter: string) =>
  `${storyPathPath}/${chapter}`;
export const pathStepPath = (chapter: string, step: string) =>
  `${pathChapterPath(chapter)}/${step}`;
export const pathReviewPath = (chapter: string) =>
  `${pathChapterPath(chapter)}/review`;
// The tasks that worked out only with help.
export const pathPracticePath = (chapter: string) =>
  `${pathChapterPath(chapter)}/practice`;
export const pathResultPath = (chapter: string) =>
  `${pathChapterPath(chapter)}/result`;
// A story opened from a step ('lesson-11/plot') marks the lines of the step and leads back
// to it.
export const PATH_PARAM = 'path';
export const withPathStep = (path: string, chapter: string, step: string) =>
  `${path}?${PATH_PARAM}=${chapter}/${step}`;
