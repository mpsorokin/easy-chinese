# Grammar

The course (`/grammar`, from Home) lists 20 units in four chapters. A unit without content yet
is marked **Coming later** and does not open. Unit 1, *Talking About Time*, Unit 2, *Daily
Activities and Places*, and Unit 3, *Frequency and Habits*, are ready.

## Work through a unit

1. A unit (`/grammar/{unit}`) always offers its **Reference**
   (`/grammar/{unit}/reference`; `#{rule}` opens at a rule; a tap on a
   Chinese word opens its card, as in the stories), its **Words & phrases**
   (`/grammar/{unit}/words`; its words open their cards too). On both pages **Pinyin** and **English**
   show what is hidden at first. Then there are flashcards (`/grammar/{unit}/cards/{1|2}`, no score) and the
   rounds on them: **Time words**, **Place words** or **Frequency words** (choose, hear, fill in a sentence), **Phrases** (choose,
   write, dictation), **Word partners** and, in Unit 1, **Clock time**.
2. The exercises of any unit, in any order, open when enough words are
   **Known** in My Vocabulary (20 for Unit 1, 30 for Unit 2, 40 for Unit 3) and the first round over the unit's words has 3+
   stars. The page lists what is missing. The limits are in
   [curriculum.ts](../../src/entities/grammar/model/curriculum.ts).
3. A round (`/grammar/{unit}/practice/{session}/{part}`) asks to choose, to order words or to
   type Chinese. Spaces, punctuation and other usual ways to say the same do not matter. An
   answer the app does not know is shown next to the model answer; **My answer is also right**
   counts it as right, unless **Show answer** was used. Leaving a round keeps its answers for
   14 days, an open comparison with the model answer and the feedback not left yet included. Home
   and the page of the unit offer the round left last with **Resume**.
4. A wrong or skipped item goes to the unit's **Mistakes**
   (`/grammar/{unit}/practice/mistakes`) and is worked through there in queues of up to six,
   harder than in the rounds: no hints, and what was chosen or built from tiles is written. A word or
   phrase is written on its own, in a sentence and in a dictation; an exercise is followed by
   another on the same rule. Words only to recognize are still chosen. The item leaves the list once
   all its questions are right; a missed question comes back later. A word or phrase
   missed when it was only heard waits there on its own and is heard again, also in a sentence; one
   that cannot be played is shown. The unit names the rules behind them. Finishing the round over the words moves them to **Learning**, never to
   **Known**.
5. The **Unit boss** opens with 3+ stars in every round and a text handed in. One of its
   questions is only heard, or shown where the device cannot play it. It gives no hints
   and shows the answers, and puts the missed ones on the Mistakes, only at the end. Every round and the boss with 4+ stars give gold; a
   text that has passed its assessment as well, platinum.

6. **Print results** makes an A4 PDF for the teacher, as in My Classes: every round with its
   attempts, the state of the text to write, and the items missed.

## Write a text and have it assessed

1. **Write a text** (`/grammar/{unit}/writing`) keeps a draft on the device. Repeated sentences
   and ones shorter than three characters do not count; a sentence ends with 。, a Latin full stop
   or a new line, and another time (7点, 8点) makes it another sentence. **Submit** hands
   it in: the text does not change any more and waits for its assessment.
2. On its page (`/grammar/{unit}/writing/{text}`), **Copy all** copies the task, the rules, the
   scale, the text and the format of the answer. Paste it into any AI chat, copy the whole
   answer and paste it under step 2. The app itself sends nothing to an AI.
3. The app checks the answer: the text it belongs to, five scores from 0 to 5, the list of
   errors. It says what is wrong and saves nothing then. It counts the total itself: 15 of 25
   and at least 2 in every line is a pass.
4. The result shows the scores, the text with the mistakes marked, the corrections and the
   corrected text. **Assess again** adds an assessment, the latest one counts. **Write a
   corrected version** starts a new text; the first one stays.

Rounds, mistakes and texts sync with the account and are part of the progress backup. Drafts
and unfinished rounds stay on the device.

Check the [grammar tests](../../e2e/grammar.spec.ts) when updating these flows.
