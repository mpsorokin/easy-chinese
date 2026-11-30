# Easy Chinese — React + TypeScript + Vite

## Run

Node.js 22.22.2+, 24.15+ or 26+ (`engines` in `package.json`; jsdom needs these).

```bash
npm install
npm run dev
```

Opens http://localhost:5173. The `Network: http://192.168.x.x:5173` line is the address for a phone on the same Wi-Fi network.

## Build

```bash
npm run build     # static site in dist/, including the PWA
npm run preview   # serve the build locally
```

`vite-plugin-pwa` builds a standalone app (English, no orientation lock). PNG icons, `favicon.ico` and the Apple touch icon are generated from `public/icon.svg` and injected into the manifest and `index.html`. The manifest also has app-icon shortcuts (Continue, Free writing, My Vocabulary) and screenshots for Chrome's install dialog.

The service worker precaches the app shell, every page and every `public/hanzi/*.json`, so an installed build works offline from the first visit. The art (`*.webp`) and the worksheet PDF code (pdf-lib) are cached the first time they are used. Updates are silent: `src/app/appUpdates.ts` checks for a new service worker whenever the app is shown again and hourly, and the next page the learner opens is loaded in full with the new version. A lazy chunk of an old build that is gone after a deploy triggers one reload (`src/shared/lib/staleBuild.ts`).

The Home page offers to install the app (`features/install-app`): the browser's install dialog where there is one, the Share-menu steps on iPhone and iPad.

### Deploy

`.github/workflows/pages.yml` deploys `main` to GitHub Pages (built with `--base /<repo>/`, `404.html` as the router fallback). `.github/workflows/ci.yml` runs `npm run check` and `npm run build` on every push and pull request.

### Store images

```bash
npm run build && npm run screenshots   # public/screenshots/*.webp for the manifest
npm run shortcut-icons                 # public/shortcuts/*.png for the app-icon shortcuts
```

Both write files that are committed; keep their names in sync with `vite.config.ts`.

## Checks

```bash
npm run check         # lint, lint:fsd, format:check, typecheck and test
npm run lint          # oxlint
npm run lint:fsd      # Steiger: Feature-Sliced Design rules
npm run format:check  # oxfmt (no writes)
npm run typecheck     # TypeScript (tsc -b)
npm test              # Vitest
npm run test:coverage # Vitest with V8 coverage (70% thresholds)
npm run test:watch    # Vitest in watch mode
```

Auto-fix lint: `npm run lint:fix`. Format: `npm run format`.

### End-to-end tests

```bash
npx playwright install chromium   # once
npm run e2e                       # builds, serves with `vite preview`, runs e2e/*.spec.ts
npm run e2e:ui                    # Playwright UI mode
```

The suite covers the main flows (home, level tabs, character selection and PDF worksheet,
copybook, course lessons and quizzes, topics, journey, vocabulary, reading, My Classes, stats,
navigation, stored data, offline use) on a desktop and a mobile viewport. `e2e/fixtures.ts` seeds `hanzi:*` storage,
seeds `Math.random`, fakes speech synthesis, answers quizzes from the saved round and draws
characters along their stroke medians, so writing is checked with real strokes.

## Layout

The app follows [Feature-Sliced Design](https://feature-sliced.design/): layers
`app → pages → widgets → features → entities → shared`, each importing only from the layers
below it. `npm run lint:fsd` ([Steiger](https://github.com/feature-sliced/steiger)) checks this.

```
src/
  app/                    — composition root
    main.tsx              — entry point
    router.tsx            — all routes, each page loaded lazily as its own chunk
    RouteError.tsx        — error page; reloads a page of an older build into the new one
    appUpdates.ts         — silent PWA updates (checks on return to the app and hourly)
    redirects.tsx         — short and old addresses (e.g. '/hsk/1/3' → '/hsk/1/topics/3')
    RootLayout.tsx        — page outlet and scroll restoration
    theme/                — ThemeProvider (light/dark/system)
    styles/base.css       — CSS variables, reset, .label/.status/.btn
  pages/                  — one slice per route screen
    home, hsk-level (tabs: lessons, topics, journey, all characters), topic-lesson,
    topic-exercise, course-lesson, course-exercise, course-lesson-run, course-quiz,
    journey (practice, checkpoint, review rounds), copybook (copybook mode: useCopybook,
    steps, CopybookSteps, SummaryOverlay, Controls, SettingsPanel), reading (StoryReader,
    story audio), vocabulary, vocabulary-writing, stats, my-classes, class-translation
  widgets/                — composite blocks used by several pages
    quiz/                 — QuizPage, QuizRunner and the question types
    journey/              — journey map and the home-page journey card
    lesson-cards/         — exercise cards of a topic or lesson
    dialogue-reader/      — dialogue of a course exercise
    stats/                — practice statistics (stats.ts) and their panels
    study-header/         — header of the Vocabulary and Stats pages
  features/               — user actions
    word-writing/         — writing a word by hand (WordWritingPractice, history)
    worksheet/            — character selection (hskStore), print options, PrintDialog and
                            worksheet PDF (lib/worksheetPdf, loaded on demand)
    word-status/          — mark a word as new / learning / known
    install-app/          — install offer (beforeinstallprompt, iOS Share-menu steps)
    toggle-theme/         — ThemeControl and PageToolbar (back link + theme control)
  entities/               — business data and its stores
    hanzi/                — characters: types, decks (data/decks/*.json, edit these), HSK
                            levels (data/hsk/<level>/), presets, on-demand stroke data
                            (api/charData.ts, useCharData), WritingCell (HanziWriter wrapper,
                            contract in model/writer.ts), StrokeOrder
    exercise/             — topic exercise ids, question generators, grading
    course/               — Lessons tab: lessons (data/lesson<N>.ts), COURSE_LESSONS
                            (model/courseContent.ts), helpers (model/courseLessons.ts),
                            exercise ids (model/courseExercise.ts), lesson routing
    progress/             — per-character and per-lesson progress (v2 schema, migration),
                            SRS (Leitner boxes), daily XP goal and streak; one shared
                            in-memory copy per tab (progressStore + useSyncExternalStore)
    vocabulary/           — vocabulary list and word statuses
    word-writing/         — handwriting attempts and their store
    story/                — Reading stories and their glosses
    class-lesson/         — teacher's notes from private-lesson-content/, translation practice
    journey/              — journey map model (steps, checkpoints)
    copybook/             — copybook settings and the open character per set
  shared/                 — reusable, knows nothing about the business
    ui/                   — CanvasCell, Seg, Meter, BackLink, WriteIcon, iconPaths (line icons,
                            also used by scripts/); page.css, quiz.css, journey.css
    lib/                  — draw, storage (createStore, values shared across tabs), haptics,
                            plural, speech, staleBuild, usePersistentState, useTheme
    config/               — paths.ts (every app URL, safe to import from the entry chunk),
                            theme.ts (canvas/HanziWriter colors, layout width)
    i18n/en.ts            — all interface strings (English only)
    art/                  — pictures (*.webp by folder; art('name') → URL)
    strokes/              — GridKind and StrokePaths (no DOM, shared with scripts/)
public/icon.svg           — PWA icon source; raster icons are generated at build
public/screenshots/       — manifest screenshots (npm run screenshots)
public/shortcuts/         — app-icon shortcut icons (npm run shortcut-icons)
public/hanzi/<code>.json  — stroke data, one file per character (generated, not in git)
scripts/build-data.ts     — generator for public/hanzi/
scripts/import-hsk.ts     — one-off import of an HSK level from the official syllabus CSVs
scripts/screenshots.ts    — manifest screenshots of a seeded learner, from a preview build
scripts/shortcut-icons.ts — shortcut icons from shared/ui/iconPaths.ts
private-lesson-content/   — teacher's lesson notes (Markdown) for My Classes
pdf-exports/              — printed worksheets for the lessons and their layout rules
e2e/                      — Playwright tests
```

Imports inside `src/` use the `@/` alias for `src/`, set in `vite.config.ts` and
`tsconfig.app.json`; `scripts/` uses relative paths.

Every slice (and every `shared` segment) has an `index.ts` public API: import another slice
only through it (`@/entities/hanzi/index.ts`), never a file inside it. Inside a slice, import
files directly. An entity that needs another entity imports its `@x` API
(`@/entities/exercise/@x/progress.ts`), which re-exports only what that entity uses.
Each slice owns its localStorage keys in its own `*Store.ts` (all under the `hanzi:` prefix);
`app/` holds none.

## Add an exercise mode

Create `src/pages/<mode>/` with a hook like `useCopybook` (state machine over `QuizCallbacks`
and `WriterHandle` from `entities/hanzi/model/writer.ts`) and its components, export the page from
its `index.ts`, then add a route for it in `src/app/router.tsx`.

## Add a teacher's lesson to My Classes

Save a UTF-8 Markdown file as `private-lesson-content/lessonNN.md`. My Classes orders the
files by number and uses the first heading (`# 汉字 · Pinyin · Урок N`) and first
second-level heading for the lesson card. Other second-level headings become sections.
Use paragraphs, lists and pipe tables for the material, and `### Ответы` to fold away
the answer key. Static builds include these materials in the app.

Translation practice uses the words and pinyin in the `Основная лексика` section.
Add precise English glosses in `src/entities/class-lesson/model/classTranslation.ts` to include new words.

## Add a lesson or an exercise

A lesson is `src/entities/course/data/lesson<N>.ts`, exporting a `CourseLesson`; list it in `COURSE_LESSONS`
in `src/entities/course/model/courseContent.ts`. An exercise is three edits in that file:

1. `exercises` — append `'exerciseN'` (numbers run on with no gaps; there is no upper limit).
2. `descriptions` — the card subtitle for `exerciseN`. Once a lesson has its own descriptions they must
   cover every exercise (a test checks this), otherwise lesson 1's subtitles would show.
3. `dialogues.exerciseN` — the lines. Each line is `{ segments, en }`; a segment is one character with
   its pinyin (`{ t: '我', py: 'wǒ' }`) or text without a reading (`{ t: '，' }`, `{ t: 'AI' }`). A
   number is one segment read in full: `{ t: '2026', py: 'èr líng èr liù' }`.

Pinyin conventions used across the course: 一 and 不 carry their sandhi tone (一个 yí gè, 一些 yì xiē,
不是 bú shì), but 不 in A-不-A questions is neutral (去不去 qù bu qù); neutral tones as in the dictionary
(喜欢 xǐ huan, 东西 dōng xi, 吧 ba); 个 is always gè; 儿 is ér (哪儿 nǎ ér); 1 in phone numbers is yāo.

`parts` (the characters practised in writing and quizzes, 8–10 per part) is optional; without it the
lesson practises the characters of its `words` as one part, or has no practice if it has no words. Card art is optional too: `src/entities/course/lib/courseExerciseArt.ts`.

## Add a Reading story

In `src/entities/story/model/readingStories.ts`, separate words and punctuation with `|` and give each
sentence its pinyin and English translation. Use `spoken` if text needs a separate
reading for the speech (for example, pinyin written inside the Chinese). The `lessons` range
links the story to the course. Add entries to `src/entities/vocabulary/model/vocabulary.ts` for words outside the
HSK and course lists.

Stories have no audio files. The player reads each sentence aloud with the browser's
speech synthesis (`speechSynthesis`, `src/shared/lib/speech.ts`), and the speed menu sets the
speech rate. The voice depends on the browser and the system: without a Chinese voice it
may sound wrong, and without speech synthesis the player is disabled.

## Add characters

1. Append to a deck in `src/entities/hanzi/data/decks/` (now `01-basic.json`): `{ "c": "水", "py": "shuǐ", "en": "water" }` (or add a new group).
   A new deck is a new file there (an array of groups, same format); decks are ordered by file name.
2. That is enough. `npm run dev` and `npm run build` regenerate stroke data themselves (or run `npm run data` by hand). Stroke data is not part of the JS bundle: each character is fetched as its own file (~0.5 KB) when opened. The source is the `hanzi-writer-data` package (~9000 characters).

## Easy to change

- Step count and outline fade — `src/pages/copybook/model/steps.ts` (labels in `en.ts`, `t.steps`).
- Star scoring — `src/entities/exercise/model/grading.ts`.
- Copy — `src/shared/i18n/en.ts`.
- Interface colors — variables at the top of `src/app/styles/base.css`; canvas and writing-cell colors — `src/shared/config/theme.ts`.
- Quiz tuning (stroke width, animation speed) — `new HanziWriter(...)` in `src/entities/hanzi/ui/WritingCell.tsx`.
