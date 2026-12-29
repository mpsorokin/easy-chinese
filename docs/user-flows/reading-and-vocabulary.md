# Reading and vocabulary

## Read and listen to a story

1. Open **Reading** (`/reading`) from Home, enter a level: **HSK-0** (`/reading/hsk-0`),
   **HSK-0+** (`/reading/hsk-0-plus`) or **HSK-1** (`/reading/hsk-1`), and choose
   a story from a themed group. Its card shows reading details and how much of its dictionary
   vocabulary you have marked as known. Stories also open from related HSK lessons.
2. A story opens on its menu at `/reading/{folder}/{story}` (for example
   `/reading/hsk-0/my-new-friend`); an old `/reading/{story}` link moves to the story's folder.
   **Read text** opens the story at `/reading/{folder}/{story}/read`. Toggle **Pinyin** and
   **English** independently. Use the audio player to play or pause, jump to a sentence, repeat
   a sentence or change speed. You can also start playback from an individual sentence.
   A story with a recording also has **Play Pro**: it plays the recorded voice, and the bar at
   the bottom becomes its player, with a scrubber, 5-second skips and speed. The sentence being
   read is marked, and the page scrolls to it when it is out of sight. Closing it, or
   playing sentences, brings the sentence player back.
3. Select a dictionary word to open its card. Review the Chinese, pinyin and English gloss.
   Choose **Listen** for Chinese pronunciation or **Write** to practice the word inside the
   card. **Back to word** returns from writing to the word details.
4. Change the status to **New**, **Learning** or **Known** to update the same word in **My
   Vocabulary** and the story's coverage. Close the card to continue reading. A missing story
   ID falls back to the library. A story opened from an associated lesson offers a link back
   to that lesson.

A story used by [Story Path](story-path.md) has a card of its chapter on the menu. Opened from a step
of that chapter, the text marks the lines of the step and leads back to it.

## Practise a story's new words

1. On a story's menu, **Exercises** lists Chinese → English, English → Chinese, Audio → Chinese,
   Audio → English and Hanzi → Pinyin over the words picked as new in that story (no writing). A set holds up to
   15 words; longer lists are split into parts I, II, … Each round keeps its best stars.
   Each part starts with **Flashcards**: four example sentences per word, drawn at random from
   eight. They keep no score.
   The answers of a round count as practice of the day, for the streak and the activity calendar.
2. Wrong or skipped answers go to the story's own **Mistakes**
   (`/reading/{folder}/{story}/practice/mistakes`), apart from the classes and other stories. A word
   leaves the list once it has passed every type of exercise of the story, in the same queues of
   up to 6 words as in the classes.

Playback uses the browser's speech synthesis, except for **Play Pro**, which streams an audio
file and needs a connection. The reader shows a message if speech is
unavailable. The word card can report a missing Chinese voice or a playback failure.

## Read the grammar of a long text

1. The page of a long text (`/reading/long-text/{story}`) ends with **Grammar**: a tile per rule the
   text uses beyond Lesson 5 of HSK 1. There are no exercises.
2. A tile opens the rule at `/reading/long-text/{story}/grammar/{rule}`: an explanation and eight
   sentences with the words of the rule marked. **Pinyin** and **English** hide or show the readings and
   translations, and stay as they were left. Select a word to open its card, or the speaker to hear the
   sentence.
3. The tiles under the rule lead to the previous and the next one.

## Find, mark or write a word

1. Open **My Vocabulary** (`/vocabulary`) from Home or Reading. Search by Chinese, pinyin or
   English and filter by word status and writing activity. If you already have words marked
   **Learning**, that filter is selected when the page opens. The list shows 40 words;
   **Show 40 more** adds the next ones. The search and the filters look through every word and
   are kept in the address. On a phone the filters are two menus, and **Clear filters** resets
   both.
2. Statuses follow your practice in classes, stories, HSK lessons and radicals, a moment after
   each answer or finished exercise. Any answer about a word, a wrong one too, moves it from
   **New** to **Learning**. It moves to **Known** once every exercise of its lesson part is
   finished, writing aside, and it no longer waits in the mistakes of that lesson; an HSK word
   also once it has passed every review box. Practice never moves a word back. After Known come
   **Check 1**, **Check 2** and **Mastered**, which only [word checks](#check-known-words) give.
3. Change a word's status in its row. A status set by hand stays until you practise the word
   again. If it disappears from the current filter, switch to its
   new status or **All**. The status survives reload and is shared with Reading and Stats.
4. Select **Write** or **Continue** on a word (`/vocabulary/write/{word}`). Complete the series
   or resume the unfinished repetitions when you return. The writing result and history are
   saved for that word. The close link and Back return to the same search, filters and word. If
   the filters hide the word now, a note says why, and **Show all** brings it back.
5. If there are no results, follow the empty-state action to clear your search or broaden the
   filter that is hiding matches.

## Check known words

1. Open **Word checks** (`/vocabulary/checks`) from My Vocabulary. A word can take Check 1
   7 days after it became Known, Check 2 7 days after Check 1, and Mastered 13 days 8 hours
   after Check 2. A row in My Vocabulary shows these dates.
2. The top of the page, and the link to it in My Vocabulary, tell what to do now: **Resume
   check** for the check started last, **Start check** for a new one, or how many words are
   ready and when there will be enough. Six words are enough for a check, and it is offered as
   soon as the sixth is ready. Words that become ready later join it by themselves until the
   app next looks for words, every day at 09:00 or with **Refresh**; after that they join only
   at such a look. More than 15 words are split evenly into several. Each stage below shows its
   other checks, the next word with its time, and the words still waiting.
3. Select **Start check**. The words of a started check no longer change. Finish the five exercises
   (writing is optional and adds no mistakes) and work through the mistakes of the check. A word gets its new status
   once every exercise is finished and it is not in the mistakes.
4. **Statistics** counts the words passed, accuracy, missed words and time of each stage and of
   each finished check. The rounds also count in Stats.
5. To start a word again, set it to **Known**, **Learning** or **New** by hand: its later dates
   are cleared and the wait begins anew.

With reminders on, a notification comes at 09:00 when a check can be started.

Verification: [story navigation, audio and statuses](../../e2e/reading.spec.ts),
[vocabulary search and writing](../../e2e/vocabulary.spec.ts),
[word checks](../../e2e/word-checks.spec.ts).
