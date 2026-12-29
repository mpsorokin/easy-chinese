# My Classes

Open **My Classes** at `/my-classes`. Each card shows a teacher's lesson with its topic and a
short summary in English and Chinese.

## Read lesson material

1. Select **Open lesson** to open `/my-classes/{lesson}`.
2. Jump to a section using the contents links. Read the notes and, where provided, expand the
   answer key. Use the neighboring lesson links or return to the catalog.
   The card under **Exercises** opens the chapter of [Story Path](story-path.md) for this lesson.

## Practice translation, listening or writing

Open the lesson and choose an activity under **Exercises**. When the vocabulary is divided into
several parts, the exercise cards display a Roman numeral for each part. Every exercise of a part
asks each of its words once.

| Action | What to do | Route below `/my-classes/{lesson}` |
| --- | --- | --- |
| Chinese → English | Read the Chinese word and select its English meaning. | `/practice/zh-en` |
| English → Chinese | Read the English prompt and select the Chinese answer. Use the pronunciation control beside the prompt if you want to hear the Chinese word. | `/practice/en-zh` |
| Audio → Chinese | Listen to the word and select its characters. No other option sounds the same. | `/practice/listen-zh` |
| Audio → English | Play the Chinese audio prompt. When playback finishes, the English choices become selectable. | `/practice/listen-en` |
| Writing | Write each word of the part four times, its characters in turn, with the outline fading. | `/write` |
| Hanzi → Pinyin | Read the word and choose its pinyin. The speaker beside each option plays that option without submitting it. | `/practice/pronunciation` |

You can append `/{part}` to translation, listening, writing and pronunciation routes to address a numbered part, starting at `1`. Translation
rounds show feedback after each answer and wait for **Next**. Finish the round to see the result
out of five stars. The lesson page shows the best score for each activity and part. Use **Again**
to retry or **Back to lesson** to return to the lesson. An unknown lesson returns to the catalog.
An invalid part or practice direction for a valid lesson returns to its material.
If listening is unavailable or playback fails, the round shows an audio message. You can try
playback again when the control is available.

**Flashcards** have example sentences on the back of each card. Tap a word in a sentence to open
its reading, meaning and status, listen to it or write it, as in the stories. Flashcards of stories
and radicals work the same way.

## Stars, gold and platinum

- **5 stars**: no more than one mistake in the round. **4 stars**: at least 74% right answers.
- **Gold**: four stars or more in every exercise and part except **Writing**. The lesson counts
  as done.
- **Platinum**: gold, and four stars or more in every **Writing** part too.

The catalog card of each lesson shows its progress and medal. Radicals follow the same rules.

## Save and review mistakes

1. A wrong answer in a lesson exercise puts the word on that lesson's **Mistakes** list, once,
   however often or in whichever exercise it is missed. In a four-choice lesson exercise, you can
   also select **Add to Mistakes** before answering. This saves the word, reveals the correct
   answer and advances to the next question.
2. Return to the lesson and open **Mistakes** under **Exercises**
   (`/my-classes/{lesson}/practice/mistakes`), then **Work through mistakes**. The words are split
   into queues of up to 6, each with its own **Start**, in any order. Each word goes through every type of exercise of the lesson except
   writing, with the words and exercises of the queue in random order. A missed question comes
   back later in the queue. The wrong options always include words that are not on the list.
3. A word that has passed them all leaves the list. A queue left midway resumes on this device.
   A new miss in a lesson exercise puts the word back on the list.
4. **Print results** on the same page, above the lesson's **Exercises** or in the class journey
   prints the lesson's exercises and, in a table of its own, every run through a queue of
   mistakes: score, date, time and wrong answers.

## Boss after every second lesson

1. **Boss 2** follows lessons 1 and 2, **Boss 4** lessons 3 and 4, and so on
   (`/my-classes/boss-{lesson}`), in the catalog and in the journey.
2. It is locked until every exercise and part of both lessons, except **Writing**, has at least
   three stars. Its page shows how many are left in each lesson.
3. It holds every word missed in the two lessons, also those already worked through. Words never
   missed are left out; with none missed there is nothing to repeat.
4. It has the flashcards and all the exercises of a lesson, its own stars and medal, and its own
   **Mistakes** list, worked through the same way. A mistake in the boss does not go to the lessons.
5. In the journey, **Print results** makes a PDF of an open boss, as for a lesson.

## Export and import progress

1. On the account page (`/account`) open **Progress backup** and select **Export progress**. The
   download is a JSON file named `easy-chinese-progress-YYYY-MM-DD.json`. It contains all learning
   progress: results of the course, classes and stories, review schedule, streak,
   mistakes, unfinished rounds, word statuses, handwriting and Story Path. Settings such as the theme stay
   on the device.
2. On the destination browser, open the same page, select **Import progress** and choose that
   file. Import merges it into what is there: the better result of each activity stays, and
   importing the same file again changes nothing.
3. Confirm that the success message appears and that the exercise cards reflect the merged progress.
   An invalid file shows an error and changes nothing. Older `my-classes-progress-*.json` files
   can still be imported.

Verification: [class navigation and practice](../../e2e/my-classes.spec.ts),
[mistake controls](../../src/pages/class-translation/ui/ClassTranslationPage.test.tsx) and
[backup handling](../../src/features/progress-backup/model/progressBackup.test.ts).
