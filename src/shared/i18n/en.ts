// All user-facing strings (English). Keep UI text here rather than in components.
import { chineseNumber as numeral, plural } from '@/shared/lib/index.ts';
import type { CharEntry, Grade } from '@/shared/content/index.ts';
import {
  CHECK_MAX,
  CHECK_MIN,
  CHECK_WAIT_HOURS,
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  type PracticeMode,
} from '@/shared/config/index.ts';

// Structural copy of an entity type (shared must not import entities).
type CourseExercise = `exercise${number}` | 'words';
const exerciseNumber = (ex: `exercise${number}`) =>
  Number(ex.slice('exercise'.length));

// Past the numerals the app writes, plain digits.
const chineseNumber = (n: number) => (n < 100 ? numeral(n) : String(n));

const count = (n: number, one: string, many?: string) =>
  `${n} ${plural(n, one, many)}`;

// 168 → "7 days", 320 → "13 days 8 hours".
const waitTime = (hours: number) =>
  [[Math.floor(hours / 24), 'day'] as const, [hours % 24, 'hour'] as const]
    .flatMap(([n, unit]) => (n ? count(n, unit) : []))
    .join(' ');

// 5242880 → "5 MB", 300 → "1 KB".
const fileSize = (bytes: number) => {
  const kb = Math.ceil(bytes / 1024);
  return kb < 1024
    ? `${kb} KB`
    : `${Number((bytes / 1024 ** 2).toFixed(1))} MB`;
};

export const t = {
  darkTheme: 'Dark theme',
  appearance: {
    title: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    follow: 'Follow device appearance',
  },
  // Header
  prev: 'Previous',
  next: 'Next',
  listenCharacter: (char: string) => `Listen to ${char}`,

  // HSK practice set (chosen on the HSK page)
  characterOf: (i: number, n: number) => `Character ${i} of ${n}`,
  practiceExit: 'Exit set',
  homeLabel: 'Home',
  // The main menu (app/TabBar on phones, app/SideNav on wide screens).
  tabBar: {
    label: 'Main menu',
    classes: 'Classes',
    streak: 'Current streak',
  },
  // A page that failed to load
  errorTitle: 'Something went wrong',
  errorText:
    'This page could not be loaded. The app may have just been updated, or the connection dropped.',
  reload: 'Reload',
  // The browser refused to save (storage full or blocked)
  storageNotSaved:
    "Progress isn't being saved: this browser's storage is full or blocked. It is kept only until this page is closed.",

  // Home
  appTitle: 'Easy Chinese',
  hsk: 'HSK',
  allLevels: 'All levels',
  allClasses: 'All classes',
  writingTools: 'Writing tools',
  homePractice: 'Practice',
  homeVocabulary: 'Vocabulary',
  homeStats: 'Stats',
  homeReadingHint: 'Stories & audio',
  homeVocabularyHint: 'Review words',
  homeRadicalsHint: 'Character parts',
  homeGrammarHint: 'Rules & sentences',
  reminders: {
    title: 'Practice reminders',
    schedule: 'Every day · 08:00 and 20:00, and 09:00 if a word check is ready',
    test: 'notify in 5m',
    calendar: 'Add to calendar',
    calendarHint: 'Save the event in your calendar with alerts on.',
    calendarTitle: '复习一下吧！ · Easy Chinese',
    calendarBody: 'Time to do your exercises.',
    testTitle: 'test notification',
    calendarDaily: 'Save both daily events once. Manage alerts in Calendar.',
    calendarTest:
      'Save this one-time event with its alert to test in 5 minutes.',
    pending: (time: string) => `Test for all devices scheduled for ${time}`,
    denied: 'Allow notifications in your device settings, then try again.',
    dismissed: 'Allow notifications to schedule a reminder.',
    install:
      'On iPhone, add Easy Chinese to your Home Screen and open it there.',
    unsupported: 'Open the installed app over HTTPS to enable notifications.',
    offline: 'Could not reach the reminder service. Please try again.',
  },
  appVersion: (version: string) => `Version ${version}`,
  // Home card that offers to install the app (features/install-app).
  install: {
    title: 'Install Easy Chinese',
    text: 'Open it from your home screen, full screen and offline.',
    button: 'Install',
    // iPhone and iPad: "Tap [Share icon] Share, then …"
    iosStart: 'Tap',
    iosEnd: 'Share, then “Add to Home Screen”.',
    dismiss: 'Not now',
  },
  openLesson: 'Open lesson',
  viewCourse: 'View course',
  myClasses: 'My Classes',
  reading: 'Reading',
  readingHskZero: 'HSK-0',
  readingHskZeroPlus: 'HSK-0+',
  readingHskOne: 'HSK-1',
  readingLongText: 'Long Texts',
  readingHskZeroSubtitle: 'Everyday life & first conversations',
  readingHskZeroPlusSubtitle: 'Little adventures & unexpected twists',
  readingHskOneSubtitle: 'Travel, friendship & life in Asia',
  readingLongTextSubtitle: 'Immersive stories & podcasts',
  readingFolders: 'Reading folders',
  readingChooseLevel: 'Choose a level or a long text',
  readingViewStories: 'View stories',
  readingEmpty: 'No stories yet',
  readingDescription:
    'Read short Chinese stories and listen sentence by sentence.',
  radicals: 'Radicals',
  radicalsIntro: 'Learn how one radical connects a whole family of characters.',
  radicalLabel: 'Radical',
  radicalBack: 'Back to the radical',
  radicalChars: (n: number) => `Characters (${n})`,
  radicalCharCount: (n: number) => count(n, 'character'),
  radicalCardsHint: (n: number) => `${count(n, 'character')}, 3 sentences each`,
  radicalExercisesDone: (done: number, total: number) =>
    `${done}/${total} exercises`,
  flashcards: {
    title: 'Flashcards',
    flipButton: '↻ Flip card',
    tapToFlip: 'Tap to flip',
    showPinyin: 'Show pinyin',
    hidePinyin: 'Hide pinyin',
    prev: '‹ Previous',
    examples: 'Examples',
    examplesPinyin: 'Pinyin',
    examplesEnglish: 'English',
    listenSentence: (zh: string) => `Listen to ${zh}`,
  },
  readingLines: (n: number) => count(n, 'sentence'),
  readingStoryCount: (n: number) => count(n, 'story', 'stories'),
  readingChapterCount: (n: number) => count(n, 'chapter'),
  readingLessons: (first: number, last: number) =>
    `HSK Lessons ${first}–${last}`,
  relatedStories: 'Related stories',
  readingReadText: 'Read text',
  readingReadTextHint: (n: number) =>
    `The whole story · ${count(n, 'sentence')}`,
  readingChapters: (n: number) => `Stories · ${n}`,
  readingGrammar: (n: number) => `Grammar · ${n}`,
  readingGrammarHint:
    'What this text uses beyond Lesson 5 of HSK 1, a rule per card.',
  readingGrammarRule: (n: number, total: number) => `Grammar ${n} of ${total}`,
  readingGrammarExamples: 'Examples',
  readingGrammarPrevious: 'Previous rule',
  readingGrammarNext: 'Next rule',
  readingBackToStory: 'Back to story',
  readingNewWords: (n: number) => `New words · ${n}`,
  readingPinyin: 'Pinyin',
  readingEnglish: 'English',
  readingSentence: (n: number, total: number) => `Sentence ${n} of ${total}`,
  readingSelectSentence: 'Go to sentence',
  readingListenSentence: (n: number) => `Play sentence ${n}`,
  readingListenWord: 'Listen',
  readingBackToWord: 'Back to word',
  readingStopWord: 'Stop',
  readingWordAudioError: 'Pronunciation could not play. Try Listen again.',
  readingPlayer: 'Browser voice',
  readingPlay: 'Play',
  readingPlayAll: 'Play all',
  readingStopAll: 'Stop',
  readingPause: 'Pause',
  readingPrevious: 'Previous sentence',
  readingNext: 'Next sentence',
  readingRepeat: 'Repeat sentence',
  readingSpeed: 'Playback speed',
  readingAudioError: 'Speech could not play. Try pressing Play again.',
  readingNoSpeech: 'This browser cannot read text aloud.',
  readingNoChineseVoice:
    'This browser has no Chinese voice. Add the Chinese (Simplified) voice in your system speech settings, then restart the browser.',
  recordingBadge: 'PRO',
  recordingBadgeLabel: 'Pro recording',
  recordingPlay: 'Play Pro',
  recordingPause: 'Pause Pro',
  recordingPlayer: 'PRO',
  recordingTime: (time: string, total: string) => `${time} / ${total}`,
  recordingSeek: 'Position in the recording',
  recordingBack: (seconds: number) => `Back ${seconds} seconds`,
  recordingForward: (seconds: number) => `Forward ${seconds} seconds`,
  recordingWhole: (n: number) =>
    `The whole recording · ${count(n, 'story', 'stories')}`,
  recordingPreviousStory: 'Previous story',
  recordingNextStory: 'Next story',
  recordingPlaylist: 'Playlist',
  recordingListenSentence: (n: number) => `Play sentence ${n} of the recording`,
  recordingClose: 'Close the recording',
  recordingError:
    'The recording could not play. Check your connection and press Play again.',
  vocabulary: 'My Vocabulary',
  vocabularyDescription:
    'Words move to Learning and Known as you practise them, then to Mastered by checks.',
  vocabularySearch: 'Search Chinese, pinyin, or English',
  vocabularySearchPlaceholder: 'Chinese, pinyin, or English',
  vocabularyFilter: 'Filter by word status',
  vocabularyAllFilter: 'All',
  // The filters as menus, on a phone.
  vocabularyAnyWriting: 'Any writing',
  vocabularyStatusCount: (status: string, n: number) => `${status} · ${n}`,
  vocabularyClearFilters: 'Clear filters',
  vocabularyResultCount: (n: number, searching: boolean) =>
    count(n, searching ? 'result' : 'word'),
  vocabularyEmpty: 'No words match.',
  vocabularyEmptyStatus: {
    all: 'No words yet',
    new: 'No new words',
    learning: 'No words in Learning yet',
    known: 'No known words yet',
    check1: 'No words in Check 1 yet',
    check2: 'No words in Check 2 yet',
    mastered: 'No mastered words yet',
  },
  vocabularyEmptyHint: {
    all: 'Words from stories and lessons will appear here.',
    new: 'Every word in your vocabulary has a status.',
    learning: 'A word comes here with its first answer in an exercise.',
    known: 'A word comes here once every exercise of its part is finished.',
    check1: 'Known words come here after their first check.',
    check2: 'Words come here after their second check.',
    mastered: 'Words come here after their last check.',
  },
  vocabularySearchOtherFilters:
    'Matching words are available under other statuses.',
  vocabularySearchHint:
    'Try a different spelling, Chinese characters, or an English meaning.',
  vocabularyClearSearch: 'Clear search',
  vocabularyBrowseAll: 'Browse all words',
  vocabularyShowResults: 'Show all results',
  vocabularyShowMore: (n: number) => `Show ${n} more`,
  // Why the word just written is not in the list any more.
  vocabularyLeftWritten: (word: string) =>
    `${word} is written now, so it left this list.`,
  vocabularyLeftStatus: (word: string, status: string) =>
    `${word} is under ${status} now, so it left this list.`,
  vocabularyShowAll: 'Show all',
  wordDetails: 'Word details',
  wordStatusLabel: (word: string) => `Status for ${word}`,
  wordStatus: {
    new: 'New',
    learning: 'Learning',
    known: 'Known',
    check1: 'Check 1',
    check2: 'Check 2',
    mastered: 'Mastered',
  },
  // When a word got its status, and when its next check may come.
  wordDate: (status: string, date: string) => `${status} ${date}`,
  wordNextCheck: (status: string, date: string) => `${status} from ${date}`,
  // The checks of the known words (pages/words/checks).
  checks: {
    title: 'Word checks',
    description: `Known words are checked twice, then once more to be Mastered. A check has ${CHECK_MIN} to ${CHECK_MAX} words.`,
    back: 'Back to the check',
    rule: {
      check1: `${waitTime(CHECK_WAIT_HOURS.check1)} after Known`,
      check2: `${waitTime(CHECK_WAIT_HOURS.check2)} after Check 1`,
      mastered: `${waitTime(CHECK_WAIT_HOURS.mastered)} after Check 2`,
    },
    refresh: 'Refresh',
    nextRefresh: (date: string) => `Next refresh: ${date}`,
    // What to do now, on top of the page and in the link to it.
    inProgress: (words: number) => `In progress · ${count(words, 'word')}`,
    resumeCheck: 'Resume check',
    readyFor: (words: number, status: string) =>
      `${count(words, 'word')} ready for ${status}`,
    startCheck: 'Start check',
    fewReady: (ready: number, status: string) =>
      `${ready} of ${CHECK_MIN} words ready for ${status}`,
    viewWords: 'View words',
    nothingReady: 'No words ready yet',
    markKnown: 'Mark words as Known to start your first review',
    browse: 'Browse vocabulary',
    nearest: (word: string, status: string, left: string, date: string) =>
      `Next word in ${left}: ${word}, for ${status} (${date})`,
    nearestReady: (word: string, status: string) =>
      `${word} is ready for ${status} now: press Refresh.`,
    nobodyWaits: 'No more words are waiting for a check.',
    ready: (words: number) => `Ready: ${count(words, 'word')}`,
    start: 'Start',
    startLabel: (status: string, words: string) => `Start ${status}: ${words}`,
    resume: 'Open',
    progress: (done: number, total: number, mistakes: number) =>
      `${done} of ${total} exercises` +
      (mistakes ? ` · ${count(mistakes, 'mistake')} to review` : ''),
    noWords: 'No words are waiting for this check.',
    enoughAt: (date: string) => `Enough for a check: ${date}.`,
    tooFew: (waiting: number) =>
      `${count(waiting, 'word')} waiting: ${CHECK_MIN - waiting} more needed for a check.`,
    nextWord: 'Next word:',
    waiting: (n: number) => `Waiting words (${n})`,
    optional: 'Optional',
    howToPass: (status: string) =>
      `Finish every exercise and work through the mistakes: the words become ${status}. Writing is optional.`,
    allPassed: (status: string) => `Finished. The words are ${status} now.`,
    passedAt: (date: string) => `Passed ${date}`,
    inMistakes: 'In mistakes',
    notPassed: 'Not passed yet',
    wordsPassed: 'Words passed',
    finished: 'Checks finished',
    missed: 'Words missed',
    firstTime: 'Without a mistake',
    outOf: (n: number, total: number) => `${n} of ${total}`,
    history: 'Finished checks',
  },
  wordMemory: (box: number, top: number) => `Quiz memory: ${box} of ${top}`,
  vocabularyPracticeFilter: 'Filter by writing practice',
  vocabularyPracticeEmptyHint: 'No words here match the writing filter.',
  vocabularyPracticeReset: 'Show words with any writing',
  vocabularyPractice: {
    any: 'Any',
    written: 'Written',
    unwritten: 'Not written',
  },
  auth: {
    login: {
      title: 'Log in',
      description: 'Pick up your characters where you left off.',
      submit: 'Log in',
      submitting: 'Logging in…',
      switchText: 'New here?',
      switchLink: 'Create an account',
      phraseMeaning: 'Welcome back',
    },
    register: {
      title: 'Create an account',
      description: 'One account for your words, characters and classes.',
      submit: 'Create account',
      submitting: 'Creating account…',
      switchText: 'Already have an account?',
      switchLink: 'Log in',
      phraseMeaning: 'A journey of a thousand miles begins with a single step',
    },
    name: 'Name',
    email: 'Email',
    password: 'Password',
    passwordHint: (min: number) => `At least ${min} characters`,
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    notConnected:
      'Accounts are not available yet. Your progress is still saved in this browser.',
    errors: {
      credentials: 'Wrong email or password.',
      limit: 'Too many attempts. Wait a few minutes and try again.',
      offline: 'Could not connect. Check the internet and try again.',
      other: 'Could not log in. Try again later.',
      server: 'Server error. Please try again later.',
    },
  },
  sync: {
    title: 'Sync',
    description:
      'Your progress is synced with your account after every exercise.',
    now: 'Sync now',
    running: 'Syncing…',
    last: 'Last sync on this device:',
    never: 'Not synced on this device yet.',
    results: {
      ok: 'Everything is up to date.',
      login: 'Your login has expired. Log out and log in again.',
      offline: 'Could not connect. Check the internet and try again.',
      owner:
        'The progress on this device belongs to another account. Log in to that account to sync.',
      update: 'This app version is too old to sync. Reopen the app to update.',
      size: 'Part of your progress is too large to sync. The rest is up to date.',
      storage: 'The browser is out of storage, so nothing was merged here.',
      other: 'Could not sync. Try again later.',
    },
  },
  account: {
    title: 'Account',
    guest: 'Guest',
    onDevice: 'Your progress is saved in this browser.',
    logOut: 'Log out',
    loggingOut: 'Logging out…',
    learner: (level: string) => `HSK ${level} learner`,
    review: 'Review today',
    reviewDue: (n: number) => `${count(n, 'item')} to review`,
    reviewDone: 'Nothing to review right now.',
    reviewStart: 'Review',
    learning: 'Learning',
    allStats: 'All statistics',
    words: 'Words known',
    characters: 'Characters written',
    activeDays: 'Active days',
    accuracy: 'Right answers',
    hskWords: (level: string) => `HSK ${level} words known`,
    outOf: (n: number, total: number) => `${n} of ${total}`,
    medals: 'Medals',
    medalsHint: 'From My Classes',
    details: 'Details',
    email: 'Email',
    memberSince: 'Member since',
  },
  // How full the browser's storage is (account page).
  storage: {
    title: 'Browser storage',
    used: (used: number, limit: number) =>
      `${fileSize(used)} of ${fileSize(limit)} used`,
    percent: (pct: number) =>
      pct > 0 && pct < 0.1
        ? '<0.1%'
        : `${Number(pct.toFixed(pct < 10 ? 1 : 0))}%`,
  },
  stats: {
    title: 'Statistics',
    description: 'What you practised, day by day.',
    streak: 'Streak',
    streakValue: (n: number) => count(n, 'day'),
    bestStreak: 'Best streak',
    activeDays: 'Active days',
    keepStreak: (n: number) => `Practise today to keep your ${n}-day streak.`,
    // The calendar and its period.
    calendar: 'Calendar',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    period: 'Period',
    periods: { day: 'Day', week: 'Week', month: 'Month', range: 'Range' },
    rangeHint: 'Choose the first day, then the last.',
    rangeEnd: 'Now choose the last day.',
    dayLabel: (day: string, activities: number) =>
      `${day}: ${activities ? count(activities, 'activity', 'activities') : 'no practice'}`,
    less: 'Less',
    more: 'More',
    // The activities of the period.
    activities: 'Activities',
    time: 'Time',
    timeValue: (seconds: number) => {
      const minutes = Math.max(1, Math.round(seconds / 60));
      const hours = Math.floor(minutes / 60);
      return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
    },
    accuracy: 'Accuracy',
    accuracyValue: (pct: number) => `${pct}%`,
    none: '–',
    empty: 'No practice in this period.',
    emptyHint:
      'Finished exercises, reviews and copybook characters appear here.',
    showMore: (n: number) => `Show ${count(n, 'more day')}`,
    daySummary: (activities: number, seconds: number, pct?: number): string =>
      [
        count(activities, 'activity', 'activities'),
        ...(seconds ? [t.stats.timeValue(seconds)] : []),
        ...(pct === undefined ? [] : [t.stats.accuracyValue(pct)]),
      ].join(' · '),
    right: (right: number, total: number) => `${right}/${total} right`,
    starsLabel: (n: number) => `${n} of 5 stars`,
    copybook: 'Copybook',
    copybookChars: (n: number) => count(n, 'character'),
    dayOnly: 'Practice without details',
    dayOnlyCounts: (chars: number, answers: number) =>
      [
        ...(chars ? [`${count(chars, 'character')} written`] : []),
        ...(answers ? [count(answers, 'answer')] : []),
      ].join(', ') || 'Reading or an unfinished round',
    mistakes: 'Mistakes review',
    print: 'Print',
    edit: 'Edit',
    editDone: 'Done',
    delete: 'Delete',
    deleteOne: (name: string) => `Delete ${name}`,
    deleteTitle: 'Delete this activity?',
    deleteHint:
      'Its result goes too: stars are counted again from your other rounds, so a medal or an open boss may be lost. A day left empty leaves your streak. This cannot be undone.',
    deleteDayHint:
      'The rounds of this day were not kept, so your stars stay. The day leaves your streak. This cannot be undone.',
    deleted: 'Activity deleted',
    deleteFailed: 'Could not delete. Please check browser storage.',
    // How each skill went in the period.
    skills: 'Skills',
    skillNames: {
      reading: 'Reading',
      recall: 'English → Chinese',
      listening: 'Listening',
      pronunciation: 'Pinyin',
    },
    weakest: 'Weakest',
    fewAnswers: 'Too few answers yet',
    practiseSkill: {
      reading: 'Practise reading',
      recall: 'Practise English → Chinese',
      listening: 'Practise listening',
      pronunciation: 'Practise pinyin',
    },
    // The printed activity (pages/stats/lib/activityPdf.ts).
    printTitle: 'Print activity?',
    printQuestion: (period: string, n: number) =>
      `${period}: ${count(n, 'activity', 'activities')}.`,
    printHint:
      'A PDF with the totals, the skills and every activity of the period.',
    pdf: {
      title: 'Easy Chinese · Activity',
      heading: 'Activity report',
      footer: (page: number, pages: number) =>
        `Easy Chinese · Activity · page ${page} of ${pages}`,
      columns: {
        at: 'Finished',
        activity: 'Activity',
        place: 'Where',
        score: 'Score',
        right: 'Right',
        time: 'Duration',
      },
      fileName: (from: string, to: string) =>
        `easy-chinese-activity-${from === to ? from : `${from}-to-${to}`}`,
    },
    // What waits for review.
    review: 'Review',
    reviewCount: (n: number) => `${count(n, 'item')} ready to review`,
    reviewEmpty: 'Nothing to review right now.',
    reviewNext: (n: number, day: string) => `Next: ${count(n, 'item')} ${day}.`,
    laterToday: 'later today',
    tomorrow: 'tomorrow',
    onDay: (day: string) => `on ${day}`,
    reviewRound: (n: number) => `Up to ${n} in one round.`,
    reviewStart: 'Review now',
    openMistakes: 'Mistakes to review',
    mistakesEmpty: 'No mistakes waiting for review.',
    mistakeAreas: {
      class: 'Classes',
      story: 'Stories',
      radical: 'Radicals',
      grammar: 'Grammar',
      check: 'Word checks',
    },
    lessons: 'Lessons',
    lessonsDone: (done: number, total: number) => `${done} / ${total} steps`,
    lessonPending: (n: number) => `${n} to review`,
    lessonComplete: 'Complete',
    coverageValue: (n: number, total: number) => `${n} / ${total}`,
    radicals: 'Radicals',
    stories: 'Stories',
  },
  myClassesDescription: 'Materials from lessons with your teacher',
  noClasses: 'No class materials yet.',
  backup: {
    title: 'Progress backup',
    export: 'Export progress',
    import: 'Import progress',
    description:
      'Export your progress to a file or import a backup on this device.',
    hint: 'Import keeps the best result for each exercise.',
    exportOnly:
      'Your progress stays in this browser. You can save it to a file without logging in.',
    exported: 'Progress exported.',
    exportFailed: 'Could not export progress. Please check browser storage.',
    imported: 'Progress imported and combined with what was here.',
    importFailed:
      'Could not import progress. Check that this is an Easy Chinese backup.',
  },
  classHsk: {
    label: 'Class vocabulary and HSK',
    words: 'words in classes',
    level: (id: string) => `HSK ${id}`,
    coverage: (found: number, total: number, id: string) =>
      `${found} of ${total} HSK ${id} words`,
  },
  // The grammar course (pages/grammar).
  grammar: {
    title: 'Grammar',
    heading: 'Grammar in Use',
    about:
      'Short rules, whole phrases and many small exercises, from your first sentence to a text of your own.',
    chapterN: (n: number) => `Chapter ${n}`,
    unitN: (n: number) => `Unit ${n}`,
    soon: 'Coming later',
    unitsReady: (n: number, total: number) =>
      `${n} of ${count(total, 'unit')} ready`,
    ask: {
      choose: 'Choose the right answer',
      phrase: 'Choose the phrase',
      type: 'Write in Chinese',
      change: 'Change the sentence',
      missing: 'Choose the missing word',
      writeMissing: 'Write what is missing',
      correct: 'Correct the mistake',
      dictation: 'Listen and write',
      time: 'Choose the time',
    },
    sessions: {
      words: { title: 'Words', hint: 'Know them first' },
      phrases: { title: 'Phrases', hint: 'Verb and object together' },
      partners: { title: 'Word partners', hint: 'What goes together' },
      clock: { title: 'Clock time', hint: 'Read and hear it' },
      spot: { title: 'Spot it', hint: 'Find the right pattern' },
      swap: { title: 'Swap', hint: 'Change one piece' },
      order: { title: 'Word order', hint: 'Build it from words' },
      grow: { title: 'Grow', hint: 'Add one more piece' },
      change: { title: 'Fix & change', hint: 'Correct and transform' },
      translate: { title: 'Translate', hint: 'English to Chinese' },
      micro: { title: 'Your sentences', hint: 'Say it about yourself' },
      mixed: { title: 'Mixed review', hint: 'Everything at once' },
      boss: { title: 'Unit boss', hint: 'No hints, answers at the end' },
    },
    // What the parts of a round differ in.
    partHints: {
      words: ['Choose the word', 'Hear the word', 'Fill in the sentence'],
      phrases: ['Choose the phrase', 'Write the phrase', 'Listen and write'],
    },
    session: (title: string, part: number, parts: number) =>
      parts > 1 ? `${title} · ${part}` : title,
    reference: 'Reference',
    referenceHint: 'Rules with examples and typical mistakes',
    words: 'Words & phrases',
    wordsHint: (words: number, phrases: number) =>
      `${count(words, 'word')}, ${count(phrases, 'phrase')} and flashcards`,
    alwaysOpen: 'Learn',
    practice: 'Practise',
    apply: 'Use it',
    resume: 'Resume',
    continue: 'Continue',
    start: 'Start',
    allDone: 'Unit complete',
    allDoneHint: 'Repeat any round to raise its stars.',
    locked: 'The exercises open when',
    gateKnown: (known: number, needed: number) =>
      `you know ${needed} words in My Vocabulary (now ${known})`,
    gateWords: (stars: number, title: string) =>
      `you get ${stars}+ stars in the round “${title} · 1”`,
    openVocabulary: 'My Vocabulary',
    bossRule: (stars: number) =>
      `Opens with ${stars}+ stars in every round and a text handed in`,
    bossRounds: (passed: number, total: number) =>
      `Rounds: ${passed} of ${total}`,
    bossText: (written: boolean) =>
      written ? 'Text handed in' : 'No text handed in yet',
    bossIntro: 'No hints. You see your answers after the last question.',
    backToUnit: 'Back to unit',
    // Reference
    contents: 'On this page',
    pattern: 'Pattern',
    examples: 'Examples',
    commonMistakes: 'Common mistakes',
    wrong: 'Wrong',
    right: 'Right',
    note: 'Good to know',
    related: 'See also',
    dayTitle: 'The day in Chinese',
    dayHint: 'Hours from midnight to midnight; the borders are not exact.',
    hour: (h: number) => String(h),
    spanLabel: (from: number, to: number) => {
      const at = (h: number) =>
        `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
      return `${at(from)}–${at(to)}`;
    },
    listen: (text: string) => `Listen: ${text}`,
    // Words
    toUse: 'Words to use',
    toRecognize: 'Words to recognize',
    toRecognizeHint:
      'Know them when you see them; you will not have to write them.',
    phraseBank: 'Phrases',
    phraseBankHint: 'Learn each as one piece.',
    cardsWords: 'Word cards',
    cardsPhrases: 'Phrase cards',
    // Mistakes
    mistakesTitle: 'Your mistakes',
    mistakesHint:
      'Harder than the rounds: you write, without hints. An item leaves the list once all its questions are right; a missed one comes back later.',
    byEar: (text: string) => `${text} (by ear)`,
    weakRules: 'Rules to look at again',
    // Writing
    writing: 'Write a text',
    writingHint: (n: number) =>
      `${count(n, 'sentence')} of your own, assessed by AI`,
    writingPassed: 'Passed',
    writingPending: 'Waiting for assessment',
    writingNotPassed: 'Not passed yet',
    task: 'Your task',
    requirements: 'What to include',
    starters: 'Ways to begin',
    addStarter: (text: string) => `Add “${text}”`,
    bank: 'Phrases to use',
    text: 'Your text',
    textPlaceholder: 'Write in Chinese…',
    sentences: (n: number, min: number) => `${n} of ${count(min, 'sentence')}`,
    sentencesIgnored: 'Repeated sentences and single words are not counted.',
    submit: 'Submit',
    submitHint:
      'A text cannot be changed after that. You can always write a new version.',
    draftSaved: 'The draft is kept on this device.',
    textFull: (max: number) =>
      `No room for this phrase: a text has at most ${max} characters.`,
    submitFailed:
      'Could not save the text. Free some browser storage and try again.',
    revising: 'You are writing a corrected version.',
    past: 'Your texts',
    revision: 'Corrected version',
    submitted: (date: string) => `Handed in ${date}`,
    // Assessment
    assess: 'Get it assessed',
    assessAgain: 'Assess again',
    stepCopy: 'Copy the task with your text',
    stepCopyHint:
      'It holds everything the AI needs: the rules, the scale and the format.',
    copyAll: 'Copy all',
    copied: 'Copied. Paste it into any AI chat.',
    copyFailed:
      'The browser did not allow copying. Select the text below and copy it.',
    showPrompt: 'Show the text',
    stepPaste: 'Paste the answer of the AI',
    stepPasteHint:
      'Copy its whole answer; anything around the JSON is ignored.',
    pasteLabel: 'Answer of the AI',
    pastePlaceholder: '{ "format": "easy-chinese-writing-v1", … }',
    save: 'Save the result',
    problems: {
      json: 'There is no valid JSON in this answer. Copy the whole answer, or ask the AI to send only the JSON again.',
      format:
        'This is not an answer to the copied task: its “format” is different.',
      submission:
        'This result belongs to another text. Copy the task of this text and try again.',
      errors:
        'The list “errors” is missing or has an entry without a fragment or an explanation.',
      correctedText: 'The corrected text is missing.',
      scores: (names: readonly string[]) =>
        `These scores are missing or are not whole numbers from 0 to 5: ${names.join(', ')}.`,
    },
    notSaved: 'Nothing was saved.',
    saveFailed:
      'Could not save the result. Free some browser storage and try again.',
    criteria: {
      task: 'Task',
      grammar: 'Grammar',
      wordOrder: 'Word order',
      vocabulary: 'Vocabulary',
      coherence: 'Coherence',
    },
    total: (n: number, max: number) => `${n} / ${max}`,
    passed: 'Passed',
    notPassed: 'Not passed yet',
    passRule: (total: number, each: number) =>
      `To pass: ${total} points or more, and at least ${each} in every line.`,
    marked: 'Your text with the mistakes marked',
    original: 'Your text',
    corrections: 'Corrections',
    noErrors: 'No mistakes found.',
    corrected: 'Corrected text',
    nothing: '(nothing)',
    review: 'Look again at',
    rewrite: 'Write a corrected version',
    replaceDraft:
      'You have an unfinished draft. Replace it with this text to correct?',
    replaceDraftYes: 'Replace',
    otherAssessments: 'Earlier assessments',
    pendingTitle: 'Handed in',
  },
  // Progress and medals of lessons and radicals (widgets/medals).
  medals: {
    gold: 'Gold',
    platinum: 'Platinum',
    exercises: (done: number, total: number) => `${done}/${total} exercises`,
    writing: (done: number, total: number) => `Writing ${done}/${total}`,
    rulesTitle: 'Stars & medals',
    gotIt: 'Got it',
    five: '5 stars',
    four: '4 stars',
    fiveRule: (mistakes: number) =>
      `At most ${mistakes === 1 ? 'one mistake' : count(mistakes, 'mistake')} per round.`,
    fourRule: (share: number) => `At least ${share}% correct.`,
    goldRule: (pass: number, writing: boolean) =>
      writing
        ? `Earn ${pass}+ stars in every exercise except writing.`
        : `Earn ${pass}+ stars in every exercise.`,
    platinumRule: (pass: number) => `Earn gold and ${pass}+ stars in writing.`,
  },
  // A boss closes every second lesson of My Classes.
  boss: {
    name: (lesson: number) => `Boss ${lesson}`,
    about: (lessons: readonly number[]) =>
      `Every word you missed in lessons ${lessons.join(' and ')}`,
    locked: 'Locked',
    rule: (stars: number) =>
      `Earn at least ${stars} stars in every exercise of both lessons, except writing.`,
    gate: (lesson: number, passed: number, total: number) =>
      `Lesson ${lesson}: ${passed}/${total} exercises`,
    empty:
      'You made no mistakes in these lessons, so there is nothing to repeat.',
    open: 'Open boss',
    back: 'Back to boss',
  },
  classOpenLesson: 'Open lesson',
  classBackToLesson: 'Back to lesson',
  classJourney: 'My Classes · Journey',
  classJourneyBack: 'Back to journey',
  classJourneyHint: (pass: number) =>
    `Earn ${pass} of 5 stars to complete a step. Writing is not needed for gold; with it a lesson gets platinum.`,
  classJourneyDone: 'All classes complete',
  classJourneyPart: (part: string) => `Part ${part}`,
  classJourneyStars: (score: number) => `${score} of 5 stars`,
  // Printed results of a lesson, a boss or a grammar unit (widgets/class-results).
  results: {
    print: 'Print results',
    dialogTitle: 'Print results?',
    hint: 'Create a PDF of your practice results for this lesson.',
    bossHint: 'Create a PDF of your results for this review.',
    unitHint: 'Create a PDF of your practice results for this unit.',
    bossDetail: 'Mistake review',
    done: 'The PDF is ready.',
    pdfTitle: 'Easy Chinese · Class results',
    unitPdfTitle: 'Easy Chinese · Grammar results',
    heading: (name: string) => `${name} results`,
    brand: 'Easy Chinese',
    generated: (date: string) => `Generated ${date}`,
    footer: (title: string, page: number, pages: number) =>
      `${title} · page ${page} of ${pages}`,
    tiles: {
      exercises: 'Exercises complete',
      average: 'Average score',
      review: 'Mistakes to review',
    },
    columns: {
      exercise: 'Exercise',
      status: 'Status',
      score: 'Score',
      grade: 'Grade',
      date: 'Finished',
      time: 'Time',
      mistakes: 'Mistakes',
    },
    status: {
      complete: 'Complete',
      needsWork: 'Needs work',
      inProgress: (done: number, total: number) =>
        `In progress ${done}/${total}`,
      notStarted: 'Not started',
    },
    grades: [
      'Not passed',
      'Needs work',
      'Needs work',
      'Fair',
      'Good',
      'Excellent',
    ],
    noGrade: '—',
    words: (n: number) => `Words in this lesson (${n})`,
    bossWords: (n: number) => `Words you missed (${n})`,
    unitWords: (n: number) => `Words in this unit (${n})`,
    word: (hanzi: string, pinyin: string, last: boolean) =>
      `${hanzi} (${pinyin})${last ? '' : ','}`,
    // The table of the queues of mistakes worked through.
    runs: 'Mistakes review',
    run: (n: number) => `Mistakes ${n}`,
    noMistakes: 'No mistakes here.',
    toReview: (n: number) => `Still to review (${n})`,
    reviewed: 'Mistakes, all reviewed',
    lessonStatus: {
      complete: 'Complete',
      inProgress: 'In progress',
      notStarted: 'Not started',
    },
    stepsLine: (done: number, total: number) =>
      `${done} of ${total} exercises complete`,
    // runPdfJob adds the .pdf extension.
    // `owner`: 'lesson-3', 'boss-4' or 'grammar-unit-1'.
    fileName: (owner: string, date: string) =>
      `easy-chinese-${owner}-results-${date}`,
  },
  classTranslation: {
    'zh-en': 'Chinese → English',
    'en-zh': 'English → Chinese',
    'listen-zh': 'Audio → Chinese',
    'listen-en': 'Audio → English',
  },
  classTranslationPart: (direction: string, part: string) =>
    `${direction}, part ${part}`,
  classWriting: 'Writing',
  classWritingPart: (part: string) => `Writing, part ${part}`,
  classWritingInstruction:
    'Write each character 4 times, then each longer word twice.',
  classMistakes: 'Mistakes',
  classAddToMistakes: 'Add to Mistakes',
  classAddedToMistakes: 'Added to Mistakes',
  quizSkipped: 'Skipped',
  mistakes: {
    pending: (n: number) => `${n} pending`,
    total: (n: number) => `${count(n, 'word')} to review`,
    queue: 'Review queue',
    queueN: (k: number) => `Queue ${k}`,
    empty: 'Nothing to review',
    emptyHint: 'Words you miss in the exercises will appear here.',
    drill: 'Work through mistakes',
    drillChars: (n: number) => count(n, 'character') + ' to review',
    drillHint: 'Pass every type of exercise and it leaves the list.',
    drillStart: 'Start',
    drillResume: 'Resume',
    drillEmpty:
      'Characters you miss in the radical exercises will appear here.',
    drillRule:
      'Words and exercises come in random order. A word leaves the list once all its exercises are right; a missed one comes back later.',
    drillProgress: (queue: number, queues: number, done: number, n: number) =>
      (queues > 1 ? `Queue ${queue} of ${queues} · ` : '') +
      `${done} of ${n} worked through`,
    queueDone: 'Queue worked through',
    nextQueue: 'Next queue',
    wordDone: (item: string) => `${item} worked through`,
    allDone: 'All mistakes worked through',
    cards: 'Flashcards',
    cardsHint: 'Practice without clearing mistakes.',
    cardsTitle: 'Mistakes · Flashcards',
    worked: 'Worked through',
  },
  classNoMistakes: 'No mistakes yet',
  classChooseTranslation: 'Choose the correct translation.',
  classPronunciation: 'Hanzi → Pinyin',
  classChoosePronunciation:
    'Choose the correct pinyin. Tap a speaker to hear that option.',
  quizPlayPronunciation: (pinyin: string) => `Play ${pinyin}`,
  classSections: 'Lesson sections',
  classSectionsMenu: 'Sections',
  classNeighbors: 'Other classes',
  classSectionPages: 'Section pages',
  classSectionPrevious: 'Previous',
  classSectionNext: 'Next',
  classSectionPage: (n: number, total: number) => `${n} / ${total}`,
  classAnswers: 'Answers',
  classShowAnswers: 'Show answers',
  classHideAnswers: 'Hide answers',
  levelMeta: (chars: number, words: number) =>
    `${count(chars, 'character')} · ${count(words, 'word')}`,
  topicsDone: (done: number, total: number) => `${done} of ${total} topics`,
  soon: 'soon',
  freeWrite: 'Free writing',
  printPdf: 'Print PDF',
  otherLevels: 'Coming soon',

  // Level page
  levelTitle: (id: string) => `HSK ${id}`,
  tabLessons: 'Lessons',
  tabTopics: 'Topics',
  tabAllChars: 'All characters',
  lessonN: (n: number) => `Lesson ${n}`,
  exercisesDone: (done: number, total: number) => `${done}/${total}`,
  nextUp: 'Up next',

  // Lesson page
  lessonChars: (n: number) => count(n, 'character'),
  lessonWords: (n: number) => count(n, 'word'),
  noWords: 'No new words in this lesson — characters only.',
  exercisesLabel: 'Exercises',
  partN: (n: number) => `Part ${n}`,
  studyLabel: 'Study',
  startLesson: 'Start lesson',
  continueLesson: (step: number, total: number) =>
    `Continue lesson · ${step} / ${total}`,
  nextExercise: 'Next',
  finishLesson: 'Finish lesson',
  stepOfTotal: (i: number, n: number) => `${i} / ${n}`,
  lessonProgressLabel: 'Lesson progress',
  // Exercise cards of a lesson in the "Lessons" tab (entities/course/model/lessonNav.ts).
  courseExercises: (ex: CourseExercise) =>
    ex === 'words' ? 'Words' : `Exercise ${exerciseNumber(ex)}`,
  // Chinese subtitle of a dialogue exercise.
  courseExerciseChinese: (ex: CourseExercise) =>
    ex === 'words' ? '生词' : `练习${chineseNumber(exerciseNumber(ex))}`,
  courseExerciseDescriptions: <Partial<Record<CourseExercise, string>>>{
    exercise1: 'Practice the new material',
    exercise2: 'Practice more greetings',
    exercise3: 'Say thank you',
    exercise4: 'Good and not good',
    exercise5: 'Students and school',
    exercise6: 'Plural with 们',
    exercise7: 'Teachers',
    exercise8: 'Polite 您',
    exercise9: 'Where are you from?',
    exercise10: 'Thanks and goodbye',
    exercise11: 'Thank you',
    exercise12: 'Classmates',
    exercise13: 'See you tomorrow',
    exercise14: 'Very good, very happy',
    exercise15: 'Happy and not happy',
    exercise16: 'Do you know him?',
    exercise17: 'Also with 也',
    exercise18: 'Phone calls with 喂',
    exercise19: 'Family: older sister',
    exercise20: 'Talking about work',
    exercise21: 'Still with 还',
    exercise22: 'Busy or not?',
    exercise23: 'Yes-no questions with 吗',
    exercise24: 'Right or not?',
    exercise25: 'Too much with 太…了',
    exercise26: 'Together with 一起',
    exercise27: 'Missing someone with 想',
    words: 'Learn new vocabulary',
  },
  courseExercisesAvailable: (available: number, total: number) =>
    `${available} of ${total} exercises available`,
  listenDialogueLine: (line: number) => `Listen to line ${line}`,
  exercises: {
    write: { title: 'Writing', hint: 'write each character' },
    wordWrite: {
      title: '写 Write words',
      hint: 'whole words by hand, 3 times',
    },
    pick: {
      title: '填 Pick the characters',
      hint: 'build words from 5–7 characters',
    },
    meaning: { title: '字 → meaning', hint: 'recognize the meaning' },
    pinyin: { title: '字 → pinyin', hint: 'reading and tone' },
    words: { title: '词 Words', hint: 'words of the lesson' },
    listen: { title: '听 Listen', hint: 'hear it, pick the character' },
    toChar: {
      title: 'English → 字',
      hint: 'see the meaning, pick the character',
    },
    listenMeaning: { title: '听 → English', hint: 'hear it, pick the meaning' },
  },
  writeProgress: (done: number, total: number) => `${done}/${total} characters`,
  partOfWord: 'Part of the word',
  charOfWord: (i: number, n: number) => `character ${i} of ${n}`,

  // Quiz
  quizRight: 'Correct!',
  quizWrong: 'Not quite',
  quizBuild: 'Build the word',
  quizListenBuild: 'Listen and build',
  quizReading: 'Build the reading',
  quizGap: 'Pick the characters',
  quizListenChoose: 'Listen and choose',
  quizToChar: 'Choose the character',
  quizToWord: 'Choose the word',
  quizWriteWord: 'Write the word',
  wordWritingProgress: (i: number, n: number) => `${i}/${n} repetitions`,
  wordWritingCharacters: (i: number, n: number) => `${i}/${n} characters`,
  wordWritingFinished: 'Practice complete',
  wordWritingRestart: 'Start over',
  wordWritingStart: 'Write',
  wordWritingContinue: (i: number, n: number) => `Continue · ${i}/${n}`,
  wordWritingStars: (grade: number) => `${grade} out of 3 stars`,
  wordWritingScore: (clean: number, total: number, mistakes: number) =>
    `${clean}/${total} clean repetitions · ${count(mistakes, 'stroke error')}`,
  wordWritingKnown: 'Known by writing',
  wordWritingLearned: 'Learned by writing',
  wordWritingHistory: 'Writing history',
  quizUndo: '⌫',
  quizUndoLabel: 'Undo',
  quizListen: 'Listen',
  quizPlayAudio: 'Play audio',
  quizPlayingAudio: 'Playing…',
  quizReplayAudio: 'Replay',
  quizChooseEnglish: 'Choose the English meaning',
  // The heading of a quiz result, from its stars (0 to 5).
  quizDone: (stars: number) =>
    stars >= 5 ? 'Excellent!' : stars >= 4 ? 'Good job!' : 'Worth repeating',
  quizScore: (right: number, total: number) => `${right} / ${total}`,
  round: {
    title: 'Results',
    correct: 'Correct',
    accuracy: 'Accuracy',
    time: 'Time',
    retry: 'Try again',
    continueJourney: 'Continue journey',
    written: 'Written',
    best: 'Avg. grade',
    perfect: 'Three stars',
  },
  quizToLesson: 'To lesson',
  quizMistakes: 'Mistakes',
  quizExit: '✕',
  quizReset: 'Reset lesson',
  quizResetConfirm:
    'Start this lesson over? Your answers in this round will be lost.',
  quizSentence: 'Build the sentence',
  quizOrder: 'Put the words in order',
  quizText: {
    input: 'Your answer in Chinese',
    placeholder: 'Type in Chinese',
    check: 'Check',
    clue: 'Hint',
    show: 'Show answer',
    skip: 'Skip',
    order: 'The right characters, but in another order',
    different: 'Compare with the model answer',
    alsoRight: 'My answer is also right',
    given: 'You wrote:',
  },

  // Journey map (widgets/journey)
  tabJourney: 'Journey',
  journey: {
    lessonZh: (n: number) => `第${chineseNumber(n)}课`,
    streak: (n: number) => (n === 1 ? '1 day' : `${n} days`),
    streakLabel: 'Days in a row',
    continue: 'Continue',
    startLesson: 'Start lesson',
    review: 'Review',
    allDone: 'Every step done — keep reviewing!',
    toMap: 'Back to map',
    youAreHere: 'You are here',
    start: 'Start',
    again: 'Again',
    resume: 'Resume',
    partial: (done: number, total: number) => `${done}/${total}`,
    viewJourney: 'View journey',
    // The card of an unfinished grammar round.
    grammarUnit: (unit: string) => `Grammar · ${unit}`,
    part: (n: number) => `Part ${n}`,
    question: (n: number, total: number) => `Question ${n} of ${total}`,
    classJourney: 'Class journey',
    streakDays: (n: number) => `${n}-day streak`,
    stepsDone: (done: number, total: number) => `${done} / ${total} steps`,
    kinds: {
      story: 'Story',
      learn: 'Learn',
      practice: 'Practice',
      checkpoint: 'Checkpoint',
      review: 'Review',
    },
    hints: {
      story: 'Read the lesson’s dialogues',
      learn: 'Write the part’s characters',
      practice: 'Meaning, pinyin and words, mixed',
      checkpoint: 'The whole lesson, with dialogue lines',
      review: 'Characters and words due for review',
    },
    nodeTitle: (kind: string, part?: number) =>
      part ? `${kind} · Part ${part}` : kind,
    reviewDue: (n: number) => `${count(n, 'item')} to review`,
    practiceTitle: (lesson: number, part: number) =>
      `Lesson ${lesson} · Part ${part} · Practice`,
    checkpointTitle: (lesson: number) => `Lesson ${lesson} · Checkpoint`,
    greetings: 'Greetings',
    sealed: 'Lesson sealed',
    notSealed: 'Aim for four stars',
  },

  // Story Path: from a class to its stories (pages/story-path).
  storyPath: {
    title: 'Story Path',
    tagline: 'From class to real conversations',
    description:
      'Take what you learned in class into the stories: read, answer for a character, then say something of your own.',
    lesson: (n: number) => `Lesson ${n}`,
    chapterName: (lesson: number, title: string) =>
      `Lesson ${lesson} · ${title}`,
    views: 'What to show',
    chapters: 'Chapters',
    stories: 'Stories',
    areaLessons: (from: number, to: number) => `Lessons ${from}–${to}`,
    exercises: (done: number, total: number) =>
      `${done} of ${total} exercises completed`,
    exercisesShort: (done: number, total: number) => `${done} of ${total}`,
    totalExercises: (done: number, total: number) =>
      `${done} of ${total} exercises`,
    seals: (n: number, total: number) => `${n} of ${total} seals`,
    start: 'Start',
    continue: 'Continue',
    openMap: 'Open the map',
    seeMap: 'All chapters',
    allSealed: 'Every seal is yours',
    states: {
      new: 'Not started',
      started: 'In progress',
      review: 'Needs review',
      completed: 'Completed',
      sealed: 'Seal received',
    },
    current: 'You are here',
    // The states of a step.
    steps: {
      locked: 'Locked: finish the step before it',
      current: 'Next step',
      done: 'Done',
      review: (n: number) => `Done, ${count(n, 'task')} to repeat`,
    },
    stepOf: (n: number, total: number) => `Step ${n} of ${total}`,
    kinds: {
      vocabulary: 'Vocabulary',
      translation: 'Translation',
      build: 'Build a sentence',
      connection: 'Find the connection',
      plot: 'Read and understand',
      role: 'Play a role',
      scene: 'Another story',
      challenge: 'Story Challenge',
    },
    stepsLabel: 'Steps of the chapter',
    storiesOf: 'The two stories',
    mainStory: 'Main story',
    finalStory: 'Another story',
    // In the list of stories: the exercise a story belongs to.
    exercise: (title: string) => `Exercise: ${title}`,
    toChapter: (title: string) => `Chapter: ${title}`,
    notes: 'Lesson notes',
    backToMap: 'Story Path',
    backToChapter: 'Back to the chapter',
    review: (n: number) => `Repeat ${count(n, 'hard task')}`,
    practise: (n: number) => `Practise ${count(n, 'task')} without help`,
    reviews: {
      review: {
        title: 'Hard tasks',
        done: 'Hard tasks repeated',
        left: (n: number) => `${count(n, 'task')} left for another day.`,
        clear: 'Nothing is left to repeat.',
      },
      practice: {
        title: 'Without help this time',
        done: 'Practice completed',
        left: (n: number) =>
          `${count(n, 'task')} still needed help. Try again another day.`,
        clear: 'You need no help with these tasks any more.',
      },
    },
    // Before the questions about a story.
    readFirst: 'Read the story first',
    shortReading: 'Short reading',
    shortReadingHint: (lines: number, total: number) =>
      `${lines} of ${total} lines. They answer all the questions.`,
    fullReading: 'Full reading',
    fullReadingHint: (total: number) =>
      `All ${total} lines, for more practice. The questions stay the same.`,
    readStory: 'Read the whole story',
    readOn: (line: number) => `Continue reading from line ${line}`,
    readLines: (lines: string) => `Read lines ${lines}`,
    startQuestions: 'Go to the questions',
    backToStory: 'Look at the story again',
    hint: 'Hint',
    readInstead: 'Read the word instead',
    notPlayed: 'The word did not sound. Tap the speaker to try again.',
    noSound: 'The word cannot be heard here, so read it instead.',
    // In the story reader.
    visit: (lesson: number) => `Story Path · Lesson ${lesson}`,
    visitLines: (lines: string) => `Your lines are marked: ${lines}`,
    nextLines: 'Next lines',
    backToExercise: 'Back to the exercise',
    // Links from a class and from a story.
    tryInStory: 'Try it in a story',
    fromStory: (lesson: number) => `Story Path · Lesson ${lesson}`,
    // An answer in the learner's own words.
    yourTurn: 'Your turn',
    before: 'In the story',
    theySay: 'You hear',
    input: 'Your answer in Chinese',
    inputHint: 'Tap the words, type, or say it aloud',
    clear: 'Clear',
    showOriginal: 'Show the original line',
    showModel: 'Show a good answer',
    yourAnswer: 'Your answer',
    original: 'In the story',
    goodAnswer: 'A good answer',
    alsoGood: 'Also good',
    checklist: 'What it needs',
    found: 'Found in your answer',
    missing: 'Not found in your answer',
    opposite: 'Your answer seems to say the opposite',
    howWasIt: 'How did it go?',
    independently: 'I answered independently',
    needHelp: 'I needed help',
    withTheHint: 'I answered with the hint',
    practiseAgain: 'Practise again',
    pinyin: 'Pinyin',
    english: 'English',
    listenLine: 'Listen to the line',
    // After a step.
    stepDone: 'Step completed',
    chapterDone: 'Chapter completed',
    results: (right: number, total: number) =>
      `${right} of ${total} without help`,
    toRepeat: (n: number) =>
      `${count(n, 'task')} went to your hard tasks. You can go on: they will wait for you.`,
    toStrengthen: (n: number) =>
      `${count(n, 'task')} that needed help ${n === 1 ? 'is' : 'are'} kept to practise without it.`,
    allRight: 'No mistakes at all!',
    nextStep: 'Next step',
    seeResult: 'See the result',
    sealEarned: 'You have earned the seal',
    sealName: (char: string) => `Seal “${char}”`,
    sealMissing: 'The seal is waiting',
    sealHint: 'Repeat the hard tasks, and the seal is yours.',
    sealSteps: 'Pass all the steps to earn the seal.',
    sealedOn: (date: string) => `Received on ${date}`,
    firstTry: 'Right at first',
    withHint: 'With a hint',
    hard: 'To repeat',
    tasks: 'Tasks',
    nextChapter: 'Next chapter',
    empty: 'These exercises could not be loaded.',
  },

  // Character picker
  close: 'Close',
  cancel: 'Cancel',

  // Strips
  strokeOrder: 'Stroke order',
  strokeCount: (n: number) => count(n, 'stroke'),
  strokeTitle: (i: number) => `Stroke ${i}`,
  strokeOrderHide: 'Hide',
  copybook: 'Copybook',
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  done: 'Done',

  // Controls
  show: 'Show',
  hint: 'Hint',
  restart: 'Restart',

  // Summary overlay
  again: '↺ Again',
  nextArrow: 'Next ›',
  finishSet: 'Finish ›',
  // Shown when every character of a set has been written.
  setDoneTitle: 'All characters written!',
  setDoneDetails: (n: number) =>
    `You wrote all ${n} character${n === 1 ? '' : 's'} of this set.`,
  setWriteAgain: 'Write again',
  summaryTitle: (grade: Grade) =>
    grade === 3
      ? 'Excellent, your hand remembers it!'
      : grade === 2
        ? 'Nicely done!'
        : 'Copybook complete',
  summaryDetails: (item: CharEntry, total: number) =>
    `${item.c} · ${item.py} — ${item.en}. Total mistakes: ${total}.`,

  // Stroke data loading
  loadError: 'Could not load the character',
  retry: 'Retry',

  // Settings
  settings: 'Settings',
  settingGrid: 'Grid',
  settingStrict: 'Checking strictness',
  settingHint: 'Hint after mistakes',
  settingSpeed: 'Show and Hint speed',
  // Option labels by value (entities/copybook/model/settings.ts).
  options: {
    grid: { tian: '田 four', mi: '米 eight' },
    strict: { 1.5: 'lenient', 1: 'normal', 0.7: 'strict' },
    hint: { 1: '1', 2: '2', 3: '3', 0: 'off' },
    speed: { 0.5: '0.5×', 1: '1×' },
  },

  // HSK character selection and worksheet printing
  hintChars: (max: number) =>
    `Tap characters to choose 1–${max}, then write or print them.`,
  hintWritingChars: (max: number) =>
    `Choose 1–${max} characters, then tap Write.`,
  search: 'Paste characters 我爱你 · or search hao, good',
  addAll: (n: number) => `+ Add all ${n}`,
  nothingFound: 'Nothing found',
  notInLevel: (chars: string, level: string) =>
    `Not in HSK ${level}, skipped: ${chars}`,
  selected: (n: number, max: number) => `${n} / ${max}`,
  removeLast: 'Remove last',
  remove: (c: string) => `Remove ${c}`,
  clear: 'clear',
  write: '✍ Write',
  print: '🖨 Print PDF',
  preparing: 'Preparing…',
  printTitle: 'Print worksheet?',
  // One character has no order to keep.
  printMeta: (n: number) =>
    n === 1
      ? count(n, 'character')
      : `${count(n, 'character')}, in the order you picked them`,
  printRows: 'Practice rows',
  printGrid: 'Grid',
  printGo: 'Create PDF',
  printFormat: 'PDF',
  printLaoshi: 'Print for laoshi',
  printLaoshiHint: 'Dates only · No times or durations',
  pdfTitle: (level: string) => `HSK ${level} Writing Worksheet`,
  printStrokeOrder: 'Stroke order',
  printTag: (strokes: number, level: string) =>
    `HSK ${level} · ${count(strokes, 'stroke')}`,
  printWords: (words: string[], level: string) =>
    `HSK ${level} words: ${words.slice(0, 6).join(' · ')}${words.length > 6 ? ' …' : ''}`,
  printDone: (pages: number) => `Done: ${count(pages, 'page')}`,
  printError: 'Could not create the PDF. Check the connection and try again.',
  emptyTray: 'Nothing chosen yet',
  presetTitle: (level: string) => `HSK ${level.replace('-', '–')} basics`,
  presetKicker: 'Ready-made worksheet',
  presetMeta: (n: number) =>
    `${count(n, 'character')} · stroke order · practice grid`,
  presetPrint: 'Print',
  presetPrintMeta: (n: number) => `${count(n, 'character')}, in list order`,
};

export const practiceTitles: Record<PracticeMode, string> = {
  ...t.classTranslation,
  [CLASS_WRITING]: t.classWriting,
  [CLASS_PRONUNCIATION]: t.classPronunciation,
};

export const stars = (n: number, max = 3) =>
  '★'.repeat(n) + '☆'.repeat(max - n);
