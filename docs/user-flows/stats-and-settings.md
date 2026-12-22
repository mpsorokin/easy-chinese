# Stats and app settings

## Check progress and start review

1. Open **Stats** (`/stats`) from Home. Check the current streak, today's XP against the daily
   goal and active days. Switch the activity calendar between 4, 8 and 12 weeks.
2. Scroll to vocabulary status counts, handwriting, HSK 1 coverage and character activity.
   Use the links to open **My Vocabulary** and inspect word-level progress.
3. If there are due items, choose **Review now** to start a Journey review. On a fresh browser,
   Stats shows empty states for activity and review. Opening the review route without due items
   returns you to Journey.

Progress, vocabulary statuses and writing history are stored in the browser. The
**Backup** section at the bottom of Stats [saves all of it to a file](my-classes.md#export-and-import-progress)
and imports it in another browser.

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
