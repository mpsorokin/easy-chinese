# Story Path

Story Path (`/story-path`) takes the words of a class into the reading stories. It has a chapter
for each of the 11 lessons of My Classes. A chapter uses two stories of **Reading**, with their own
text, translation, pictures and recording.

## Choose a chapter

1. Open **Story Path** from Home, at the start of **Practice**. The card names the chapter to go on
   with, its progress and the seals received. **Start** or **Continue** opens the next step at once.
2. The map has two views. **Chapters** shows them along a road, in three areas: *First
   conversations* (lessons 1–3), *Everyday life* (4–7) and *Plans and experiences* (8–11).
   **Stories** (`/story-path?view=stories`) lists the 22 stories. A story opens its own page in
   Reading; the link under it leads to its exercise, or to the chapter while that is still locked.
3. Every chapter can be started at any time. Its state is told by a word and an icon as well as a
   colour: *Not started*, *In progress*, *Needs review*, *Completed*, *Seal received*.
4. A lesson of My Classes and the menu of a linked story have a card that opens their chapter. The
   chapter links back to the lesson notes and to both stories.

## Pass the steps

The steps of a chapter (`/story-path/lesson-{n}`) open one after another. The address of a locked
step leads back to the chapter. A passed step can be repeated.

| Step | What to do |
| --- | --- |
| Vocabulary | Recognise the words of the lesson, by eye, from English and by ear. |
| Translation | Choose the meaning of a phrase, or the phrase for a meaning. |
| Build a sentence | Put the words in order. Other right orders are accepted. |
| Find the connection | Find the line of the story that does the same job as a phrase of the lesson. |
| Read and understand | Read the first story, then answer questions about it. |
| Play a role | Answer for a character, then compare with the original line. |
| Another story | Meet the same words in the second story. |
| Story Challenge | Say something of your own after a condition has changed. |

1. Before the questions there are two ways to read. **Short reading** opens the story at the lines
   that answer all the questions; **Full reading** opens it from the start, or where it was left.
   Both use the reader of the Reading section: the lines of the step are marked, and each sentence
   can also be heard in the recording. **Next lines** and **Back to the exercise** stay by the player
   at the bottom. The furthest line reached is kept on this device; scrolling back up does not
   change it. Reading alone does not pass the step.
2. An answer in the learner's own words is made with word tiles, typed or said aloud. Then the
   learner compares it with the original line or a good answer and chooses **I answered
   independently**, **I needed help** or **Practise again**. Nothing is recorded or scored. The
   app only looks for what a good answer needs, and says when a written answer seems to say the
   opposite (*不忙* where *忙* is asked for).
3. **Hint** helps with a question; a right answer after it counts as *with a hint*. After a hint
   **I answered independently** is not offered.
4. A word that cannot be heard (no Chinese voice, no speech in the browser, a failed playback) is
   read instead. **Read the word instead** does the same at any time.
5. A step left midway goes on from the same question on this device, with the words already placed
   in a sentence or the draft of an answer. Its result counts the answers given before that. On
   another device it asks only the tasks that have no answer yet.

## Repeat hard tasks and earn the seal

1. A wrong answer, or **Practise again**, puts the task among the hard tasks. It never stops the
   learner: the next step and the other chapters stay open.
2. **Repeat … hard tasks** (`/story-path/lesson-{n}/review`) asks only those. A right answer takes a
   task off the list. How the task went at first is kept. A review left midway leaves out what has
   been put right since.
3. A task that worked out only with help is not a hard one. **Practise … without help**
   (`/story-path/lesson-{n}/practice`) asks it again until it needs none. The seal does not wait for
   these tasks.
4. A chapter is *completed* once its eight steps are passed. Its seal is given when no hard task is
   left as well. A seal is given once and is never taken back, also when it was earned by two
   devices together.
5. The result (`/story-path/lesson-{n}/result`) shows the seal and how the tasks went at first.

The answers count for the day's activity and the streak. They change no stars, medals, mistakes or
word checks of the other sections. The progress is part of the progress backup and syncs with the
account, inside the document of its class. Rounds left midway are part of the backup too; drafts
and places in the stories stay on the device.

Verification: [the journey](../../e2e/story-path.spec.ts),
[the content of the chapters](../../src/features/story-path/model/chapters.test.ts) and
[progress and seals](../../src/entities/story-path/model/pathProgress.test.ts).
