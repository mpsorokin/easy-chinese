# HSK study

Start at `/hsk/1`. **Topics** is the default tab. **Lessons**, **Journey** and **All characters**
are directly addressable with `?tab=lessons`, `?tab=journey` and `?tab=chars`. Reloading such a
link reopens the same tab.

## Follow a course lesson

1. Open **Lessons** and choose a lesson (`/hsk/1/lessons/{lesson}`).
2. Select **Start lesson** to work through the dialogues in order
   (`/hsk/1/lessons/{lesson}/play/{step}`). Reveal pinyin and English when needed. Use **Next
   exercise** to move through the steps and **Finish lesson** to return to the lesson and mark
   its dialogue sequence complete. If you leave partway through, **Continue lesson** returns
   to the saved step.
3. From the lesson page, you can also open an individual dialogue or word list. If the lesson
   shows **Related stories**, open one to read with that lesson's vocabulary and use the
   story's back action to return to the lesson.
4. Use a practice card for a lesson part. A quiz opens at
   `/hsk/1/lessons/{lesson}/quiz/{part}/{exercise}`. A writing card opens the copybook at
   `/hsk/1/lessons/{lesson}/write/{part}`.

## Practice a themed topic

1. On **Topics**, choose a theme (`/hsk/1/topics/{topic}`). **Previous** and **Next** move
   between neighboring topics. The topic can become the current topic offered on Home.
2. Choose a quiz (`/hsk/1/topics/{topic}/{exercise}`) or open **Writing**
   (`/hsk/1/topics/{topic}/write`) to practice its set of characters.

Course and topic quizzes show feedback after submission. A wrong answer stays on screen until
you select **Next**. An unfinished quiz can resume after reload. Finish to see the score out of
three stars and any mistakes. Use **Again** for a fresh round or return to the lesson or topic
to see its saved result.

## Practice, take a checkpoint or review

1. Open **Journey** at `/hsk/1?tab=journey`. Select the current step or another available
   activity. A dialogue step opens the course lesson run. A practice step opens
   `/hsk/1/journey/practice/{lesson}/{part}` and can include handwriting.
2. Complete a practice round to earn XP and record progress on the Journey tab. A checkpoint
   at `/hsk/1/journey/checkpoint/{lesson}` covers the whole lesson and shows whether you sealed
   it. Two stars are enough to seal the lesson.
3. Open a review at `/hsk/1/journey/review` from Journey or Stats. Answer due character and
   word questions to update their review schedule. With no due items, the review route returns
   to Journey.

Verification: [course lessons](../../e2e/course-lesson.spec.ts), [topics](../../e2e/topics.spec.ts),
[quizzes](../../e2e/quiz.spec.ts) and [Journey](../../e2e/journey.spec.ts).
