# My Classes

Open **My Classes** at `/my-classes`. Each card represents a teacher's lesson. Its actions depend
on the practice material available for that lesson. When the vocabulary is divided into several
parts, the practice cards display a Roman numeral for each part.

## Read lesson material

1. Select **Lesson** to open `/my-classes/{lesson}`.
2. Jump to a section using the contents links. Read the notes and, where provided, expand the
   answer key. Use the neighboring lesson links or return to the catalog.

## Practice translation, listening or writing

| Action | What to do | Route below `/my-classes/{lesson}` |
| --- | --- | --- |
| Chinese → English | Read the Chinese word and select its English meaning. | `/practice/zh-en` |
| English → Chinese | Read the English prompt and select the Chinese answer. Use the pronunciation control beside the prompt if you want to hear the Chinese word. | `/practice/en-zh` |
| Audio → English | Play the Chinese audio prompt. When playback finishes, the English choices become selectable. | `/practice/listen-en` |
| Writing | Write each character four times, then each multi-character word twice. | `/write` |

You can append `/{part}` to these routes to address a numbered part, starting at `1`. Translation
rounds show feedback after each answer and wait for **Next**. Finish the round to see the result
out of five stars. The catalog keeps the best score for each activity and part. Use **Again**
to retry or **My Classes** to return to the catalog. An unknown lesson returns to the catalog.
An invalid part or practice direction for a valid lesson returns to its material.
If listening is unavailable or playback fails, the round shows an audio message. You can try
playback again when the control is available.

## Save and review mistakes

1. A wrong translation or listening answer automatically saves the question's words to that
   lesson's **Mistakes** list. After answering, you can also select **Add to Mistakes** below
   **Next** to save the word manually, including after a correct answer. The button then shows
   **Added to Mistakes**. This changes the lesson's review list while preserving the word's
   vocabulary status.
2. Return to the catalog and open **Mistakes** on that lesson's card
   (`/my-classes/{lesson}/practice/mistakes`). The card shows the count and is disabled when the
   list is empty. Opening an empty review by URL returns to the catalog.
3. Answer correctly in the Mistakes round to remove the reviewed word. Words you miss remain
   available for another round.

## Export and import progress

1. At the top of the catalog, select **Export progress**. The download is a JSON file named
   `my-classes-progress-YYYY-MM-DD.json` and contains the class stars and mistakes.
2. On the destination browser, open **My Classes**, select **Import progress** and choose that
   file. Import keeps the higher score for each activity and part and combines the mistake lists
   without duplicates.
3. Confirm that the success message appears and that the cards reflect the merged progress.
   An invalid file shows an error. The backup covers My Classes stars and mistakes only.

Verification: [class navigation and practice](../../e2e/my-classes.spec.ts),
[mistake controls](../../src/pages/class-translation/ui/ClassTranslationPage.test.tsx) and
[backup handling](../../src/pages/my-classes/ui/classProgressBackup.test.ts).
