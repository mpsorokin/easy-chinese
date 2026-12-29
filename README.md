# Easy Chinese

A small app for learning to read and write Chinese characters. You trace characters in a
copybook, work through course lessons and HSK topics, take quizzes, read short stories aloud
and keep track of the words you know. It installs on a phone like a native app and works
offline.

Built with React, TypeScript and Vite.

See [User flows](docs/user-flows/README.md) for learner journeys, saved progress and edge cases.

## Getting started

You'll need Node.js 22.22.2+, 24.15+ or 26+. jsdom needs one of these versions, and they're
also listed under `engines` in `package.json`.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. Want to try it on your phone? Vite also prints a
`Network: http://192.168.x.x:5173` line. Open that address on any device on the same Wi-Fi.

## Building

```bash
npm run build     # static site in dist/, PWA included
npm run preview   # serve that build locally
```

The build is a full PWA (via `vite-plugin-pwa`): a standalone app in English with no
orientation lock. You only maintain one icon, `public/icon.svg`. The PNG icons, `favicon.ico`
and the Apple touch icon are generated from it at build time. The manifest also has app-icon
shortcuts (Continue, Free writing, My Vocabulary) and screenshots for Chrome's install dialog.

**Offline.** The service worker precaches the app shell, every page and the stroke-data
packs in `public/hanzi/`, so an installed app works offline from the very first visit. The bigger
things are cached the first time they're used: the artwork (`*.webp`) and the PDF code
(the `pdf-lib` chunk and the worksheet and lesson-results builders), and the Supabase SDK
(the `supabase-sdk` chunk).

**Updates.** Updates are silent, with no "new version available" popup.
`src/app/appUpdates.ts` checks for a new service worker every time the app comes back to the
foreground, and once an hour. The next page the learner opens then loads with the new version.
Sometimes an open tab tries to load a lazy chunk from an old build that was removed by a
deploy. In that case the page reloads once (`src/shared/lib/staleBuild.ts`). A chunk that loads
in the background, for a sync, never reloads the page.

**Install prompt.** The Home page offers to install the app (`features/install-app`). Browsers
that have an install dialog get that dialog. On iPhone and iPad, where there isn't one, the card
explains how to add the app from the Share menu.

### Practice reminders

The account page has a switch for two reminders a day, at 08:00 and 20:00 in the device's time zone.
With reminders on, one more comes at 09:00 on days when a word check can be started.
**notify in 5m** sends one "test notification" to every device that has reminders on, whoever
pressed it, and turns them on for the device it was pressed on. Only one test waits at a time.

The reminders are Web Push messages sent from Supabase, so no computer has to stay on. A cron
job in the database looks for due reminders every minute and calls the Edge Function
`send-reminders`. Devices are kept in `push_devices`; one is removed when its push service
reports it gone. The 09:00 one is decided from the synced words, by `private.checks_ready`: its
waits and pool size repeat `src/shared/config/checks.ts`, so change both together. No lesson
data is sent. Logging out turns the reminders of that device off, even
without a connection; after the next login they have to be turned on again.

Everybody has to turn reminders on once per device, because browsers ask for permission. On
iPhone the app must be on the Home Screen and opened from there. Delivery can be delayed by
connectivity and device settings.

Without `VITE_VAPID_PUBLIC_KEY`, without accounts, and in `npm run dev`, the buttons create
calendar files instead.

To set it up:

1. Run `supabase/migrations/20261223120000_reminders.sql`, then
   `20261225120000_word_checks.sql`, in the project's SQL Editor, and
   save the project's address there: `select vault.create_secret('https://your-project-ref.supabase.co', 'project_url');`
2. Make the signing keys with `npx web-push generate-vapid-keys` and put them in
   `supabase/functions/.env` (not tracked). Keep them: with new keys everybody has to turn
   reminders on again.

   ```
   VITE_VAPID_PUBLIC_KEY=...
   VAPID_PRIVATE_KEY=...
   VAPID_SUBJECT=https://address-of-the-app/
   ```

3. Send the keys and the function to the project:

   ```bash
   npx supabase login
   npx supabase secrets set --env-file supabase/functions/.env --project-ref your-project-ref
   npx supabase functions deploy send-reminders --use-api --project-ref your-project-ref
   ```

4. Set `VITE_VAPID_PUBLIC_KEY` in `.env.local` and as a GitHub Actions variable, and deploy.

If nothing arrives, look at the function's logs in the dashboard, then at
`select * from cron.job_run_details order by start_time desc limit 5;` and
`select * from net._http_response order by created desc limit 5;`.

### Accounts

Accounts are optional and live in Supabase. The owner creates them in the dashboard
(Authentication > Users); sign-ups are closed, and the
register form only waits and reports an error. Learning progress is kept on the device
and merged with the account's copy after every finished exercise, when the app is opened,
hidden or back online, before logging out, and with **Sync now** on the account page. Logged out, only the
export of the progress on the device is left, on the login page.

1. Run the SQL in `supabase/migrations/` in the project's SQL Editor, in the order of the file
   names. Run a new file before deploying the app version that needs it: until then the
   server refuses the documents it does not know and the sync fails.
2. Copy `.env.example` to `.env.local` and fill it in. For the published site, set
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as GitHub Actions variables.
   Without them the app is built without accounts and open to everybody; with them, only
   `/login` and `/register` open without an account. This closes the interface, not the
   files: the site is static, so lesson texts can still be downloaded from it.
3. For a forgotten password, put `SUPABASE_SECRET_KEY` in `.env.local` and run
   `npm run reset-password -- student@example.com`. It prints a new password.

### Deploying

`.github/workflows/ci.yml` runs lint, lint:fsd, format:check, typecheck and build on every
push and pull request. It runs no tests: run `npm test` (and `npm run e2e`) locally.
On `main` the same build, made with `--base /<repo>/` and `404.html` as the router fallback,
is then published to GitHub Pages by a separate `deploy` job. Only that job may publish, and
it runs no npm code. Actions are pinned to commits, so update them by hand.

### Versioning

A git `post-commit` hook (`.githooks/post-commit` → `scripts/bump-version.ts`) bumps
`"version"` in `package.json` and `package-lock.json` and amends it into the commit you just
made. Every commit bumps it: `!` or `BREAKING CHANGE:` the major version, `feat:` the minor,
anything else (any other type, or no type) the patch. No tags or releases. `npm install` turns the hook on
(`prepare` sets `core.hooksPath`). Commit messages must follow Conventional Commits — see
`.cursor/rules/commit-messages.mdc`.

### Store images

```bash
npm run build && npm run screenshots   # public/screenshots/*.webp for the manifest
npm run shortcut-icons                 # public/shortcuts/*.png for the app-icon shortcuts
```

Both scripts write files that get committed. If you rename anything, update `vite.config.ts`
too.

## Checks and tests

`npm run check` runs everything CI runs, plus the unit tests. The individual commands are
below if you only need one:

```bash
npm run check         # lint, lint:fsd, format:check, typecheck and test
npm run lint          # oxlint
npm run lint:fsd      # Steiger: Feature-Sliced Design rules
npm run format:check  # oxfmt (doesn't write anything)
npm run typecheck     # TypeScript (tsc -b)
npm test              # Vitest
npm run test:coverage # Vitest with V8 coverage (70%, branches 75%)
npm run test:watch    # Vitest in watch mode
```

`npm run lint:fix` fixes what the linter can fix on its own, and `npm run format` formats the
code.

### End-to-end tests

```bash
npx playwright install chromium   # once
npm run e2e                       # builds, serves with `vite preview`, runs e2e/*.spec.ts
npm run e2e:ui                    # Playwright UI mode
npm run e2e:video                 # records the main flows to flow-videos/ (not in git)
```

The e2e suite goes through the app the way a learner would: home, the level tabs, picking
characters and printing a worksheet, the copybook, course lessons and quizzes, topics, the
journey, vocabulary, word checks, reading, radicals, My Classes, stats, navigation, saved data and offline
use. It runs on a desktop and a mobile viewport. No page may scroll sideways from 320px up, and
any uncaught error of a page fails its test.

The login and the sync (`e2e/accounts.spec.ts`) run on a second build, made with accounts; the
test plays the server, so nothing leaves the browser.

`e2e/fixtures.ts` makes all of this deterministic. It seeds the `hanzi:*` storage and
`Math.random`, fakes speech synthesis, and answers quizzes from the saved round. It also draws
characters along their real stroke medians, so writing is tested with actual strokes, not
mocks.

`e2e/flows/*.flow.ts` are the flows to watch rather than to test: `npm run e2e:video` records
each one on a desktop and a phone as `flow-videos/<desktop|mobile>/<flow>.webm`, with pauses and
a visible pointer. The videos have no sound. Record one flow with
`npm run e2e:video -- reading`.

## How the code is organized

The app follows [Feature-Sliced Design](https://feature-sliced.design/). There are six layers,
`app → pages → widgets → features → entities → shared`, and each one may only import from the
layers below it. `npm run lint:fsd` ([Steiger](https://github.com/feature-sliced/steiger))
enforces this.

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
    home/                 — home page
    hsk-level/            — level tabs: lessons, topics, journey, all characters; character
                            selection, PrintDialog and worksheet PDF (lib/worksheetPdf,
                            loaded on demand; lib/worksheetDraw is shared with
                            scripts/build-worksheet.ts)
    topic-lesson/         — a topic and its exercises
    topic-exercise/       — one topic exercise
    course-lesson/        — a course lesson and its exercises
    course-exercise/      — one course exercise (dialogue)
    course-lesson-run/    — "Start lesson": the dialogues in a row, one per step
    course-quiz/          — a quiz over one part of a lesson
    journey/              — practice, checkpoint and review rounds
    copybook/             — copybook mode: useCopybook, steps, CopybookSteps,
                            SummaryOverlay, Controls, SettingsPanel
    reading/              — story list and StoryReader
    story-path/           — Story Path: map/ (chapters and their stories), chapter/ (its steps and
                            result), rounds/ (a step, the repeat of hard tasks)
    vocabulary/           — My Vocabulary
    vocabulary-writing/   — "Write the word" for one vocabulary word
    words/checks/         — word checks: what is ready, a started check, their statistics
    stats/                — practice statistics
    my-classes/           — teacher's lessons, class journey and printed lesson results
                            (lib/resultsPdf, loaded on demand)
    class-translation/    — practice rounds and flashcards of a class, a boss or a story
                            (one PracticeUnit for all three), and the copybook of a class
  widgets/                — composite blocks used by several pages
    flashcards/           — deck of flashcards (radicals, class words)
    quiz/                 — QuizPage, QuizRunner and the question types
    journey/              — journey map and the home-page journey card
    lesson-cards/         — exercise cards of a topic or lesson
    dialogue-reader/      — reader of course dialogues: tappable words (TappableText),
                            WordDialog, separate pinyin and English toggles
    stats/                — practice statistics (stats.ts) and their panels
    story-path-map/       — the winding road with chapters or steps, the card above it
    study-header/         — header of the Vocabulary and Stats pages
  features/               — user actions
    journey/              — journey map model (steps, checkpoints) over course and practice,
                            and the printed lesson report of a class (classReport)
    story-path/           — runs a chapter: its tasks as quiz questions, saving answers, places
                            on this device, a story opened from a step (usePathVisit)
    word-writing/         — writing a word by hand (WordWritingPractice, history)
    read-aloud/           — sentence player and word pronunciation (speech synthesis),
                            player of recorded stories,
                            reader toggles; shared by stories and course dialogues
    progress-backup/      — export and import of all learning progress as one file (merged
                            into what is saved), on Stats and My Classes
    word-status/          — mark a word as new / learning / known, and the status legend
    word-checks/          — Check 1, Check 2 and Mastered: which words are ready, how they are
                            split into checks, who passed (model/, pure) and useWordChecks
    install-app/          — install offer (beforeinstallprompt, iOS Share-menu steps)
    toggle-theme/         — ThemeControl and PageToolbar (back link + theme control)
  entities/               — business data and its stores
    hanzi/                — characters: types, decks (data/decks/*.json, edit these), HSK
                            levels (data/hsk/<level>/), presets, on-demand stroke data
                            (api/charData.ts, useCharData), WritingCell (HanziWriter wrapper,
                            contract in model/writer.ts; every use of HanziWriter's private
                            API is in lib/hanziWriterAdapter.ts), StrokeOrder
    course/               — Lessons tab: lessons (data/lesson<N>.ts), COURSE_LESSONS
                            (model/courseContent.ts), their dialogues
                            (data/lesson<N>.dialogues.ts, a chunk per lesson loaded by
                            loadDialogues in model/courseDialogues.ts), helpers
                            (model/courseLessons.ts),
                            exercise ids (model/courseExercise.ts), splitting a dialogue
                            line into words (model/dialogueWords.ts), lesson routing
                            (model/lessonRoute.ts; model/courseRoute.ts, which needs the
                            lesson data, only for the course pages)
    exercise/             — exercise ids and question generators (character, word,
                            pinyin and sentence quizzes, mixed rounds), question validation;
                            pure TypeScript, no storage
    practice/             — what the learner has done: grading; progress (v2 shape in progressTypes.ts, storage keys in
                            progressKeys.ts, loading in progress.ts, changes in
                            progressUpdates.ts, views in progressQueries.ts), SRS (Leitner
                            boxes), daily
                            streak, writing attempts counted per device
                            (charAttempts.ts), unfinished rounds (sessionStore), the last 20 tries of
                            each class practice round (practiceStats.ts, for the printed
                            results); save* functions write
                            progress, useProgress() reads it
    vocabulary/           — vocabulary list, word statuses and the date of each
    word-writing/         — handwriting attempts and their store
    story/                — Reading stories and their glosses; the text of each is a chunk of
                            its own (loadStoryLines); useStoryRoute reads a story's address
    story-path/           — chapters (model/chapters.ts), their tasks (data/lesson-<n>.ts, a chunk
                            each), progress, hard tasks and seals (model/pathProgress.ts)
    class-lesson/         — teacher's notes from private-lesson-content/ (every page gets
                            only each lesson's heading and vocabulary, lib/classSummary.ts;
                            the lesson page loads the full notes, loadClassLesson), class
                            practice
    copybook/             — copybook settings and the open character per set
  shared/                 — reusable, knows nothing about the business
    ui/                   — CanvasCell, Seg, Meter, BackLink, WriteIcon, iconPaths (line icons,
                            also used by scripts/), useModalDialog (isBackdropClick),
                            useElementSize, useFocusOnMount; page.css,
                            quiz.css
    pdf/                  — A4 PDF helpers: system-font text as images (textImage,
                            pdfImages), the status of a PDF made on request (pdfJob,
                            usePdfJob for its dialog)
    lib/                  — draw, storage (createStore: one shared value per key, in step
                            across components and tabs), appStore (the app's `hanzi:`
                            store; refuses keys missing from STORAGE_KEYS; storageHealth and
                            useStorageSaved report a write the browser refused), data/ (guards,
                            mergeRecords, createSignal for listeners, loadOnce for React's
                            use()), downloadFile,
                            format/ (local dates, plurals, Roman numerals), haptics, speech,
                            staleBuild, usePersistentState, useTheme
    config/               — paths.ts (every app URL, safe to import from the entry chunk),
                            storage.ts (the `hanzi:` prefix and the list of every key),
                            theme.ts (canvas/HanziWriter colors, layout width)
    i18n/en.ts            — all interface strings (English only)
    art/                  — pictures (*.webp by folder; art('name') → URL)
    strokes/              — GridKind and StrokePaths (no DOM, shared with scripts/)
    content/              — content types every layer uses: CharEntry, HskWord, Lesson, Grade
public/icon.svg           — PWA icon source; raster icons are generated at build
public/screenshots/       — manifest screenshots (npm run screenshots)
public/shortcuts/         — app-icon shortcut icons (npm run shortcut-icons)
public/hanzi/pack-<n>.json — stroke data in 16 packs by code point (generated, not in git)
scripts/build-data.ts     — generator for public/hanzi/
scripts/import-hsk.ts     — one-off import of an HSK level from the official syllabus CSVs
scripts/screenshots.ts    — manifest screenshots of a seeded learner, from a preview build
scripts/shortcut-icons.ts — shortcut icons from shared/ui/iconPaths.ts
private-lesson-content/   — teacher's lesson notes (Markdown) for My Classes
story-audio/              — recordings of the Reading stories (<story id>.ogg) and the starts of their sentences (.json)
tts-comparison/           — makes those recordings (record.py, Python) and compares TTS models
melotts/                  — the first voice, MeloTTS; tts-comparison/ uses its generate.py
pdf-exports/              — printed worksheets for the lessons and their layout rules
e2e/                      — Playwright tests
```

A few import rules:

- Inside `src/`, imports use the `@/` alias for `src/` (set in `vite.config.ts` and
  `tsconfig.app.json`). `scripts/` uses relative paths.
- Every slice, and every `shared` segment, has an `index.ts` that serves as its public API.
  Import another slice only through it (`@/entities/hanzi/index.ts`), never through a file deep
  inside it. Within a slice, import files directly.
- When one entity needs another, it imports that entity's `@x` API
  (`@/entities/practice/@x/course.ts`), which names only the parts it actually uses.
- Each slice owns its localStorage keys in its own `*Store.ts`, all under the `hanzi:` prefix.
  `app/` doesn't keep any keys.

## Common tasks

### Add an exercise mode

Create `src/pages/<mode>/` with a hook like `useCopybook`. That hook is a state machine over
`QuizCallbacks` and `WriterHandle` from `entities/hanzi/model/writer.ts`. Add the hook's
components, export the page from the slice's `index.ts`, and add a route in
`src/app/router.tsx`.

### Add a teacher's lesson to My Classes

Save the notes as a UTF-8 Markdown file named `private-lesson-content/lessonNN.md`.
My Classes sorts the files by number. The lesson card is built from:

- the first heading (`# 汉字 · Pinyin · Урок N`)
- the first second-level heading

Every other second-level heading becomes a section. Write the material as paragraphs, lists
and pipe tables. A `### Ответы` heading folds the answer key away. These notes are bundled
into static builds: each lesson's full notes as a chunk of their own, loaded by its page,
and only their heading and vocabulary (`?class-summary`, a plugin in `vite.config.ts`) for
the rest of the app.

Practice uses the words and pinyin from the `Основная лексика` section. A new word only
shows up there once it has an English gloss. Add precise glosses in
`src/entities/class-lesson/model/classGlosses.ts`.

A lesson with 20 words or more is split into even parts (I, II, III) of 10 to 15. Every exercise
of a part asks each of its words once, in random order: Chinese → English, English → Chinese,
Audio → Chinese, Audio → English (homophones share one question), Writing (each word written four times,
its characters in turn) and Hanzi → Pinyin. Choice options are drawn anew every round, with
the right answer at a random place. Each part also has Flashcards over the same words, which
keep no score. Tests in `src/entities/class-lesson/model/` check this
for every lesson.

Each lesson on the class journey has **Print results**: an A4 PDF with the status of every
exercise, the score, grade, finish date and time and time spent (mm:ss) of each attempt, and
the words missed. A grammar unit has the same button: its rounds, the text to write and the
missed exercises. The time runs from the first question to the last answer, only while the
exercise is on screen: leaving the page or the app pauses it. The progress backup
(export/import) carries these attempts too.

### Add a course lesson or exercise

A lesson is a file, `src/entities/course/data/lesson<N>.ts`, that exports a `CourseLesson`.
List it in `COURSE_LESSONS` in `src/entities/course/model/courseContent.ts`. Its dialogues are
in `lesson<N>.dialogues.ts` next to it, which only the pages that show them load.

Adding an exercise takes three edits, two in the lesson and one in its dialogues:

1. **`exercises`**: append `'exerciseN'`. The numbers run on with no gaps, and there's no upper
   limit.
2. **`descriptions`**: the card subtitle for `exerciseN`. Once a lesson has its own descriptions,
   they must cover every exercise, and a test checks this. Otherwise lesson 1's subtitles would
   show up instead.
3. **`exerciseN`** in `lesson<N>.dialogues.ts`: the lines. Every listed exercise needs them, and
   a test checks this. Each line is `{ segments, en }`. A segment is either one
   character with its pinyin (`{ t: '我', py: 'wǒ' }`) or text with no reading (`{ t: '，' }`,
   `{ t: 'AI' }`). A number is a single segment read in full:
   `{ t: '2026', py: 'èr líng èr liù' }`.

The whole course follows the same pinyin conventions:

- 一 and 不 carry their sandhi tone: 一个 yí gè, 一些 yì xiē, 不是 bú shì.
- In A-不-A questions 不 is neutral: 去不去 qù bu qù.
- Neutral tones follow the dictionary: 喜欢 xǐ huan, 东西 dōng xi, 吧 ba.
- 个 is always gè.
- 儿 is ér: 哪儿 nǎ ér.
- 1 in phone numbers is yāo.

`parts` is optional. It lists the characters practised in writing and quizzes, 8–10 per part.
Without it, the lesson practises the characters of its `words` as a single part, and a lesson
with no words has no practice at all. Card art is optional too
(`src/entities/course/lib/courseExerciseArt.ts`).

### Add a grammar unit

A unit is a folder in `src/entities/grammar/data/`, listed in `GRAMMAR_UNITS` in
`src/entities/grammar/model/units.ts`. The full steps, with the rules for its examples and
exercises, are in [`.cursor/rules/grammar-units.mdc`](.cursor/rules/grammar-units.mdc).

### Add a chapter of Story Path

1. List the chapter in `src/entities/story-path/model/chapters.ts`: its lesson, two stories of
   **Reading** with the lines it looks at (counted from 1), its seal and the titles of its steps.
2. Write its tasks in `src/entities/story-path/data/<chapter id>.ts` with the short forms of
   `model/tasks.ts`. The right option comes first. A line of a story is named by its number, never
   copied.
3. Keep the ids of chapters, steps and tasks once released: saved progress is kept under them.

`src/features/story-path/model/chapters.test.ts` checks every chapter against the stories and the
vocabulary of the class. The stories' `lessons` field belongs to HSK and is not used here.

### Add a Reading story

A story is two files in `src/entities/story/data/`: `<id>.ts` has its titles, new words and
number of lines, `<id>.lines.ts` its text, which only the story's own page loads. List the story
in `readingStories` in `src/entities/story/model/storyContent.ts`. The full steps, with the cover
and the flashcard sentences, are in
[`.cursor/rules/reading-stories.mdc`](.cursor/rules/reading-stories.mdc).

- Separate words and punctuation with `|`.
- Give each sentence its pinyin and an English translation.
- If the text needs a different reading for speech, for example when pinyin is written inside
  the Chinese, use `spoken`.
- The `lessons` range links the story to the course.

If a story uses words that aren't in the HSK, course or class lists, add them to
`src/entities/story/model/storyGlosses.ts`.

A story can have a recording, `story-audio/<story id>.ogg`: its text then gets a **Play Pro**
button with a scrubber, 5-second skips and speeds from 0.5× to 1.5×. Recordings are made with
the Serena voice of Qwen3-TTS; how to make one is in
[`tts-comparison/README.md`](tts-comparison/README.md). They are streamed, so
they need a connection.

A long text (`/reading/long-text`) is a story in chapters, cut from a recording of its own:
`story-audio/<story id>-<chapter>.ogg`. Its page plays them one after another, every sentence can
be heard as its piece of the recording, and its words are practised by topic.
How to add one, and in which stages, is in
[`.cursor/rules/long-texts.mdc`](.cursor/rules/long-texts.mdc).

Everything else is read by the browser. The player reads each sentence aloud with the browser's
own speech synthesis (`speechSynthesis`, via `src/shared/lib/speech.ts`; the player is in
`src/features/read-aloud/`, and course dialogues use it too), and the speed menu
sets the speech rate. So the voice depends on the browser and the OS. Without a Chinese voice
it may sound off, and without speech synthesis at all the player is disabled.

### Add characters

1. Append the character to a deck in `src/entities/hanzi/data/decks/`. Right now there's one,
   `01-basic.json`. An entry looks like `{ "c": "水", "py": "shuǐ", "en": "water" }`, and you
   can also add a new group. A new deck is just a new file in that folder, an array of groups
   in the same format. Decks are ordered by file name.
2. That's it. `npm run dev` and `npm run build` regenerate the stroke data on their own, or you
   can run `npm run data` by hand.

Stroke data isn't part of the JS bundle. It comes in 16 packs split by code point
(`src/entities/hanzi/lib/charPack.ts`); opening a character fetches its pack, which also
brings its neighbors in the pack. The data comes from the `hanzi-writer-data` package, which has
about 9000 characters.

## Quick tweaks

- **Copybook steps and how the outline fades**: `src/pages/copybook/model/steps.ts`.
- **Star scoring**: `src/entities/practice/model/grading.ts`; gold and platinum medals:
  `src/entities/practice/model/medals.ts`.
- **Any interface text**: `src/shared/i18n/en.ts`.
- **Colors**: interface colors are the variables at the top of `src/app/styles/base.css`.
  Canvas and writing-cell colors are in `src/shared/config/theme.ts`.
- **Screen widths**: the layout changes at 370, 420, 620, 760, 850 and 1140 px (the side
  menu, `src/app/styles/sideNav.css`, instead of the bottom bar) and nowhere else
  (`src/app/styles/breakpoints.test.ts` checks this). Write them as `(width < 760px)` or
  `(width >= 760px)`; a component that depends on its own width uses `@container`.
- **Quiz writing feel** (stroke width, animation speed): the `new HanziWriter(...)` call in
  `src/entities/hanzi/ui/WritingCell.tsx`.
