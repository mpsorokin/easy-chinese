# Handwriting and worksheets

## Select characters

1. Open **All characters** (`/hsk/1?tab=chars`) from the HSK page, or choose **Free writing** or
   **Print PDF** on Home and select a level. The Free writing entry opens
   `/hsk/1?tab=chars&mode=write` with writing as the available action.
2. Search or browse the level. Add individual characters, or add matching characters together
   when that action appears. Search reports characters outside the level and shows an empty
   state when there are no matches.
3. Check the selection tray. You can keep up to 100 characters, remove one at a time or clear
   the tray. The selection survives reload.

## Write a set in the copybook

1. Select **Write** to open `/write/{level}?set={characters}`. A topic or course lesson also
   offers **Writing** for its own set, opening the same copybook experience from that lesson.
2. Complete the eight steps for each character. Trace first against a faint outline, then a
   lighter outline, then do six repetitions without an outline. Use **Show**, **Hint** or
   **Restart** if needed, or move between characters with **Previous** and **Next**.
3. Finish the set for a summary. You can write it again or return to the originating selection,
   topic or lesson. Reopening the same set restores the last open character.

For handwriting from a word card or a teacher's lesson, see
[Reading and vocabulary](reading-and-vocabulary.md) or [My Classes](my-classes.md).

## Download a worksheet

1. With characters selected in regular **All characters**, open the print dialog.
2. Choose the grid and worksheet options, then generate the PDF. Wait for the download and
   page-count confirmation. The app remembers the print options.
3. Close the dialog to return to the same selection.

Verification: [character selection and PDF](../../e2e/characters.spec.ts) and
[copybook progress and controls](../../e2e/copybook.spec.ts).
