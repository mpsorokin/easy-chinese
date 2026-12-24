# User flows

These flows describe what a learner can do in Easy Chinese. Each flow identifies the entry
point, the outcome and the behavior to expect when a learner leaves, retries or hits an empty
state. Routes are relative to the app's base URL. A name in braces denotes a route parameter.

| Learner goal | Entry point | Flow |
| --- | --- | --- |
| Open a section or pick up the current topic | `/` | [Home and navigation](#home-and-navigation) |
| Work through HSK dialogues, themed topics, quizzes or review | `/hsk/1` | [HSK study](hsk-study.md) |
| Review a teacher's lesson, practice its words or transfer class progress | `/my-classes` | [My Classes](my-classes.md) |
| Read a story, listen to Chinese or track a word | `/reading`, `/vocabulary` | [Reading and vocabulary](reading-and-vocabulary.md) |
| Learn grammar by units, write a text and have it assessed | `/grammar` | [Grammar](grammar.md) |
| Practice handwriting or download a worksheet | `/hsk/1?tab=chars`, `/write` | [Handwriting and worksheets](handwriting-and-worksheets.md) |
| Check activity, streak and items due for review | `/stats` | [Stats and app settings](stats-and-settings.md) |
| Log in to an account made by the owner, see it and log out. Every other page asks for the login first; logged out, the login page only offers **Export progress**; `/register` is shown but creates nothing | `/login`, `/register`, `/account` | The session. Every finished exercise, or **Sync now**, merges results, mistakes, reviews, words and activity with the account and shows when this device last synced; unfinished rounds, handwriting and settings stay on the device. Logging out first sends what is left and turns this device's reminders off |

## Home and navigation

1. Open Home (`/`). Choose HSK 1, **My Classes**, **Reading**, **Grammar**, **My Vocabulary** or **Stats**.
2. To pick up HSK Topics, select **Open lesson** on the current-topic card. Home uses topic
   progress and the last opened topic to determine which topic to offer. Use the Journey card
   for guided study and review.
3. Use **Free writing** or **Print PDF** to open the corresponding level picker. Closing the
   picker leaves you on Home. Selecting a level opens its **All characters** tab in the chosen
   mode.
4. Use the visible back or close action to return to the parent screen or browser Back to
   retrace the navigation history. An unknown top-level route returns to Home.

Check the [router](../../src/app/router.tsx), [home tests](../../e2e/home.spec.ts) and
[navigation tests](../../e2e/navigation.spec.ts) when updating these flows.
