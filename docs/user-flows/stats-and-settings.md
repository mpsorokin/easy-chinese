# Stats and app settings

## Check progress and start review

1. Open **Stats** (`/stats`) from Home. Check the current streak, the best streak and
   active days. While today has no practice yet, a line reminds you to keep the streak.
2. If there are due items, choose **Review now** to start a Journey review, up to 12 items in
   one round. With nothing due, the card says when the next review is. On a fresh browser,
   Stats shows empty states for activity and review. Opening the review route without due items
   returns you to Journey.
3. In **Calendar** choose a day, a week, a month or a range. **Skills** shows the accuracy of
   reading, English → Chinese, listening and pinyin over that period. A skill needs 20 answers
   to be compared; the weakest one offers its worst recent exercise.
4. Below, open a day to see its activities. **Print** makes a PDF with the totals, the skills
   and every activity, with a copy for laoshi. **Edit** shows the buttons
   that delete one activity or all of the period, together with their results.
5. **Lessons** shows how far each class lesson, the radicals and the stories have come.

Progress, vocabulary statuses and writing history are stored in the browser. The
**Backup** section of the account page and of My Classes [saves all of it to a file](my-classes.md#export-and-import-progress)
and imports it in another browser. **Browser storage** on the account page shows how much of
the browser's limit (5 MB for the whole site) is used.

## Change appearance or install the app

1. Use the **Dark theme** switch on Home or in a page toolbar. The selected theme applies
   across the app and persists after reload.
2. On a supported browser, use the Home install card for the native install prompt. On iPhone
   or iPad, follow the card's Share menu instructions to add the app to the Home Screen.
3. After the production app has loaded online and its service worker is active, core pages and
   handwriting data can open offline. Larger resources such as illustrations and the PDF
   generator may need a prior online visit or use.

Verification: [stats](../../e2e/stats.spec.ts), [theme](../../e2e/home.spec.ts),
[saved data](../../e2e/persistence.spec.ts) and [offline access](../../e2e/offline.spec.ts).
