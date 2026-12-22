# Worksheet PDF: layout rules

How the "Print worksheet (PDF)" feature builds its document. Source of truth:
`src/pages/hsk-level/lib/worksheetPdf.ts` (layout), `lib/worksheetDraw.ts` (geometry, colors,
cells and glyphs, shared with the script), `shared/pdf/textImage.ts` (text rendering),
`model/printOptions.ts` (options, file name), `model/useWorksheetPrint.ts` (flow),
`shared/lib/downloadFile.ts` (download). The sheets in this folder are built by
`scripts/build-worksheet.ts` (see Building a worksheet).

The worksheets in this folder follow these rules. They differ from the app in several ways:
one traced copy instead of five, word blocks, extra exercises (sentences, blanks,
questions, radical, story), no level/lesson labels, and section breaks (see the last section).

All text printed on a worksheet is in English or Chinese — never Russian.

## Building a worksheet

Every sheet here is built by `scripts/build-worksheet.ts` from a JSON description next to
it: `lesson-9-worksheet.json` → `lesson-9-worksheet.pdf`. Don't write a one-off generator.

1. Write `pdf-exports/lesson-N-worksheet.json` (copy the previous lesson's file):

   ```json
   {
     "rows": 2,
     "grid": "mi",
     "chars": ["开", { "c": "关", "py": "guān", "en": "to close, shut" }],
     "words": [{ "w": "开车", "py": "kāichē", "en": "to drive a car" }],
     "sentences": {
       "en": "Write five sentences with 的 (de).",
       "zh": "用“的（de）”写五个句子。",
       "words": [{ "c": "的", "py": "de", "en": "possessive particle", "count": 5 }]
     },
     "questions": {
       "en": "Answer your teacher's questions.",
       "zh": "回答老师的问题。",
       "items": [{ "n": 2, "text": "元旦你一般做什么？" }]
     },
     "radical": {
       "char": "口",
       "title": "Radical 口 · kǒuzìpáng (口字旁) · mouth",
       "rows": [{ "part": "乞", "c": "吃", "py": "chī", "en": "to eat" }]
     },
     "story": true
   }
   ```

   - `chars`: a bare character takes pinyin and meaning from the HSK data
     (`src/entities/hanzi/data/hsk/1/chars.json`, `presets/extra-chars.json`); other
     characters, or a meaning that is too vague, need `{ c, py, en }`. The script stops and
     names the character that has no entry.
   - Words, the radical rows and the sentence words always give `py` and `en` (take them from
     the lesson's glosses, `src/entities/class-lesson/model/classGlosses.ts`).
   - `sentences`, `blanks`, `questions`, `radical` and `story` are optional (sections 3–7); leave out what was not
     asked for. The lesson 7 file shows a sentence page.
2. Run `npm run worksheet -- pdf-exports/lesson-N-worksheet.json`. It needs Chromium from
   Playwright (`npx playwright install chromium` once), as the e2e tests do.
   - Before building, it fails if a character, word or radical-page character is already in
     another `*-worksheet.json` here (`Already on lesson-8-worksheet.json: …`). Drop those
     items. A character that only appears inside an earlier word may stay.
   - It also fails if the radical page has more rows than fit (max 13).
3. Look at the PDF (render the pages to PNG) and commit the `.json` and the `.pdf` together.
   The `.json` files of the sheets are the history for the repeat check: never delete one,
   even when its PDF is removed.

How to choose the content of a lesson's sheet (as in lessons 8 and 9):

- Characters: the new characters of the lesson's main slide words (15–20), in lesson order.
  Characters with a block on an earlier sheet are left out.
- Words: 7–10 main words of two or more characters, including those whose characters have
  their own blocks.
- Radical page: a radical that several of the lesson's characters share, 10–13 characters,
  mostly HSK 1–3, the lesson's characters first. Left-side forms only (口字旁: 吃、喝、听…,
  not 号).
- Practice rows 2, grid 米, story page last.

All sizes are in PDF points (1 pt = 1/72 in ≈ 0.353 mm). Vertical positions are measured
from the top of the page.

## Options (print dialog)

| Option        | Values              | Default | Stored in                    |
| ------------- | ------------------- | ------- | ---------------------------- |
| Practice rows | 1, 2, 3, 4, 5, 6    | 3       | `hskStore` → `printOptions`  |
| Grid          | 田 (`tian`), 米 (`mi`) | 米      | same                         |

- Characters are printed in the order they were picked.
- Invalid stored values fall back to the defaults (`normalizePrintOptions`).
- A character without preset entry or stroke data is skipped.

## Page

| Parameter     | Value                         |
| ------------- | ----------------------------- |
| Format        | A4 portrait, 595.28 × 841.89  |
| Left margin   | 40                            |
| Right margin  | 40                            |
| Top margin    | 30                            |
| Bottom margin | 32                            |
| Content width | 515.28 (595.28 − 40 − 40)     |
| Usable height | 779.89 (841.89 − 30 − 32)     |

## Character block

Each character is one block, top to bottom:

1. **Header** — model cell, text block. No tag on the right.
2. **Gap** `headGap`.
3. **"STROKE ORDER" label** — height `lbl`.
4. **Stroke-order strip** — one or more rows of small cells.
5. **Gap** `stripGap`.
6. **Practice rows** — N rows of 12 cells.

Blocks are separated by `blockGap`. A block is never split across pages.

### Spacing presets

Cells keep their size; only the spacing changes.

| Parameter  | Regular (3–6 rows) | Compact (1–2 rows) |
| ---------- | ------------------ | ------------------ |
| `head` (model cell size) | 42 | 38 |
| `headGap`  | 8                  | 6                  |
| `lbl`      | 13                 | 11                 |
| `stripGap` | 6                  | 5                  |
| `blockGap` | 16                 | 10                 |

### Header

- Model cell: `head × head` at the left margin, the full character in ink.
- Text block: starts 10 pt to the right of the model cell, vertically centered on it.
  - Pinyin — 13 pt, bold (700), `#1f1a17`.
  - Meaning — 8.8 pt, `#6f6457`.
  - HSK 1–2 words with this character — 7.4 pt, `#9a8f82`, format
    `HSK 1–2 words: 再 · 再见`: hanzi only, no pinyin or meaning. HSK 1 words first, then
    HSK 2 (app data: `src/entities/hanzi/data/hsk/1/words.json`,
    `src/entities/hanzi/data/presets/hsk2-words.json`); the character itself is listed if it
    is an HSK word. At most 6 words, then ` …`. Line omitted if there are no words (园).

### Stroke order

- Label `STROKE ORDER`: 6.6 pt, bold, `#5a4a3e`, letter spacing 1.1, at the left margin.
- Cell size 36, gap 4 → 12 cells per row (`floor((515.28 + 4) / 40)`).
  More than 12 strokes wrap to the next row (each extra row adds 40 pt to the block).
- Cell *i* shows strokes 1…*i*: earlier strokes beige `rgb(0.86, 0.80, 0.69)`,
  the current one red `rgb(0.76, 0.16, 0.12)`.
- Stroke number in the top-left corner: Helvetica 5.2 pt, `rgb(0.69, 0.60, 0.54)`,
  offset 1.8 pt from the left, baseline 6.4 pt below the cell top.

### Practice rows

- 12 cells per row, gap 3 → cell size `(515.28 − 3 × 11) / 12 ≈ 40.19`.
  The row spans the full content width.
- Rows are 3 pt apart.
- First row only: cell 1 has one trace copy at 30 % intensity (the ink color at 30 % on white,
  `rgb(0.736, 0.730, 0.727)`), cells 2–12 are empty.
- All other rows are empty.

### Word blocks

Words are practiced in their own blocks, after the characters:

- Header: one model cell per character (`head × head`, 3 pt apart), text block 10 pt to the
  right of the last cell (pinyin, meaning), no tag on the right.
- No stroke-order label or strip: `headGap`, then the practice rows.
- Practice rows: the same 12-cell rows; the word is written character by character
  (a 2-character word takes 2 cells).
- Row count: words of 3 or more characters get 3 practice rows instead of 2
  (`max(rows, 3)`), e.g. 乌克兰; shorter words use the chosen row count.
- First row only: one trace copy of the whole word (cells 1–2 for a 2-character word),
  the rest empty.
- Block height: `head + headGap + rows × (40.19 + 3) − 3`
  (rows per the rule above).
- All word blocks form one section and flow continuously, so a page holds as many as fit.
- Gap filling: when the next character block does not fit on a page, the next word blocks
  that fit go into the space left at the bottom first (lesson 8: 怎么样 after 怎, 有意思
  after 日); the remaining words follow the characters as usual.

| Word rows | Block height | Per page |
| --------- | ------------ | -------- |
| 2 (compact preset) | ≈ 127.4 | 5 |
| 3 (compact preset) | ≈ 170.6 | 4 |

### Sentence exercise

Free writing: the student writes their own sentences with given words. One section,
always on its own page, after the character and word sections.

1. **Task** at the left margin, no model cell:
   - English — 13 pt, bold (700), `#1f1a17`, e.g. `Write three sentences with 谁 and three with 那.`
   - Chinese — 10 pt, `#6f6457`, e.g. `用“谁”和“那”各写三个句子。`
   - No tag on the right.
   - Gap 12 to the first group.
2. **Word group** (one per word, `blockGap` between groups):
   - Header as in a character block: model cell, pinyin, meaning. No example line.
     No tag on the right.
   - `headGap`, then N sentence fields.
3. **Sentence field** — compact cells, same cell style (border, 米/田 guides):
   - Cell size 30 target, gap 2 → 16 cells per row (`floor((515.28 + 2) / 32)`),
     cell `(515.28 − 2 × 15) / 16 ≈ 30.33`; the row spans the full content width.
   - 1 row per sentence (16 cells, punctuation takes a cell).
   - Sentences 7 pt apart.
   - Sentence number (continuous across groups, 1…6) in the top-left corner of the first
     cell, styled like stroke numbers (Helvetica 5.2 pt, `rgb(0.69, 0.60, 0.54)`).
   - All cells are empty — no trace copies.
- Height: task (≈ 32) + 12 + per group `head + headGap + N × 30.33 + (N − 1) × 7`.
  With 2 words × 3 sentences ≈ 380 pt — fits one page.
- One word is also fine, e.g. `Write five sentences with 的 (de).` /
  `用“的（de）”写五个句子。` with 5 fields (lesson 7). For a particle the meaning line
  names its role (`possessive particle`).
- The page holds only the task: no word blocks or other exercises on it.
- Pinyin follows the standard readings (谁 = shéi).

### Fill in the blanks

Word-bank exercises (选词填空), JSON `blanks: [{ words, sentences }]`. They follow the word
blocks right away, on the same page if they fit (no page break), before the radical page.

- Task at the left margin, above the first exercise only:
  `Fill in the blanks with the words above each exercise.` (13 pt, bold) and `选词填空。`
  (10 pt, `#6f6457`). Gap 12.
- Per exercise: the word bank centered in a full-width box (border as cell border, light
  fill), words 13 pt bold, gap 10; then the sentences, 14 pt, 8 pt apart, numbered 1… per
  exercise, each gap `（__）` printed as a solid line `（ ______________ ）`. 16 pt between
  exercises.
- Each exercise is one block (the task goes with the first one): it never splits across
  pages and moves to a new page if it does not fit.

### Teacher's questions

Questions from the teacher's homework, JSON `questions: { en, zh, items: [{ n, text }] }`.
They follow the word blocks (and blanks) right away, on the same page if they fit.

- Task at the left margin: English 13 pt bold, Chinese 10 pt `#6f6457`. Gap 12.
- Per question: the text exactly as the teacher wrote it, 14 pt, with its number on the
  teacher's slide (`n`); gap 4; one row of empty sentence-field cells (≈ 30.33, gap 2,
  16 per row) for the answer. 10 pt between questions.
- The whole exercise is one block: it moves to a new page if it does not fit.

### Radical page

Characters that share one radical (部首). One page, its own section.

1. **Header** — model cell (`head × head`) with the radical in ink, text block 10 pt to the
   right, vertically centered: `Radical 讠 · yánzìpáng (言字旁) · speech, words`
   (13 pt, bold 700, `#1f1a17`). No rule or explanation line under it.
   Gap 14 to the first row.
2. **Character rows** — 10–13 characters, mostly HSK 1–3, each with stroke data.
   The radical itself is not practiced.
   - Text line at the left margin, 9.5 pt, weight 600: `讠 + 兑 → 说   shuō   to speak, to say`
     (decomposition, character, pinyin, English meaning). Gap 3 below it.
   - One row of sentence-field cells: cell ≈ 30.33, gap 2, 16 per row, full content width.
   - Cell 1: one trace copy at 30 % ink; cells 2–16 are empty. No ink model in the row.
   - Rows (text + cells) are 7 pt apart.
- Row height ≈ 13 + 3 + 30.33 + 7 ≈ 53.3, so 13 characters end at ≈ 773 (limit 809.89).

### Story page

The last page: a blank grid for free writing, no task text.

- Sentence-field cells (≈ 30.33, gap 2, 16 per row), rows 7 pt apart, from the top margin.
- As many rows as fit: `floor((779.89 + 7) / (30.33 + 7))` = 21.
- No numbers, no trace copies.

### Block height

```
height = head + headGap + lbl
       + ceil(strokes / 12) × 40      // stroke-order strip
       + stripGap
       + rows × (40.19 + 3) − 3       // practice rows
```

## Writing cell (all cells: model, stroke order, practice)

- Border: solid, 0.8 pt, `rgb(0.85, 0.64, 0.59)`.
- Guides: dashed, 0.45 pt, dash 1.6 / gap 1.6, `rgb(0.90, 0.74, 0.70)`.
  - 田: vertical + horizontal center lines.
  - 米: the same plus both diagonals.
- Guides are drawn first, the border on top, then the glyph.
- Glyph inset: 8.5 % of the cell size on each side. Glyphs are vector paths from the
  stroke data (em box 1024, baseline at 900), not font text.

## Pagination

- Start at the top margin; place blocks one after another.
- If a block does not fit above the bottom margin, start a new page
  (a block that is first on a page is always placed, even if too tall).
- Characters per page (blocks with ≤ 12 strokes):

| Practice rows | Preset  | Block height | Per page |
| ------------- | ------- | ------------ | -------- |
| 1             | compact | ≈ 140.2      | 5        |
| 2             | compact | ≈ 183.4      | 4        |
| 3             | regular | ≈ 236.6      | 3        |
| 4             | regular | ≈ 279.8      | 2        |
| 5             | regular | ≈ 323.0      | 2        |
| 6             | regular | ≈ 366.1      | 2        |

  Characters with more than 12 strokes are 40 pt taller and may push the next block
  to the following page.

## Page numbers

- Every page: `p / N` at the bottom right, right-aligned to the right margin,
  baseline 16 pt above the bottom edge.
- Helvetica 7 pt, `rgb(0.69, 0.60, 0.54)`.

## Text and fonts

- Header text, labels and tags are rendered by the browser on a canvas with system fonts
  (`system-ui`, Segoe UI, Roboto, …, PingFang SC, Noto Sans CJK SC, Microsoft YaHei)
  and embedded as PNG images, so pinyin tone marks and Chinese words need no embedded font.
- Canvas scale: 5 px per pt (sharp in print); line height 1.3.
- Identical text images (label, repeated tags) are embedded once and reused.
- Numbers (stroke numbers, page numbers) use the built-in Helvetica — no font file is embedded.

## Sections

- The worksheet is split into sections; there is no section heading — no lesson names are
  printed.
- Order and page breaks:
  1. Single characters — start on page 1.
  2. Words (all lessons together) — follow the characters right away, on the same page if
     they fit (no page break).
  3. Sentence exercise — new page.
  4. Fill in the blanks — follow the words right away (no page break).
  5. Teacher's questions — follow the words right away (no page break).
  6. Radical page — new page.
  7. Story page — new page, always last.
- Sections 3–7 are added only when asked for.
- Characters and words already on an earlier worksheet in this folder are not repeated;
  `npm run worksheet` checks this against the other `*-worksheet.json` files.

## Document metadata

- Title: `Writing Worksheet` (shown in the viewer's title bar); language `en`.

## Differences from the app

The app's "Print worksheet (PDF)" (`src/pages/hsk-level/lib/worksheetPdf.ts`) currently differs:

| Rule            | App                                   | This folder              |
| --------------- | ------------------------------------- | ------------------------ |
| Traced copies   | 3 dark + 2 light (cells 1–5)          | 1 at 30 % ink (cell 1)   |
| Tag             | `HSK {level} · N STROKES`             | none                     |
| Words line      | `HSK {level} words: …` (max 6, ` …`)  | `HSK 1–2 words: …` (max 6, ` …`) |
| Word blocks     | none                                  | yes                      |
| Extra pages     | none                                  | sentences, blanks, questions, radical, story |
| Sections        | none, one continuous flow             | see Sections             |
| Title           | `HSK {level} Writing Worksheet`       | `Writing Worksheet`      |
| File name       | `hsk{level}-worksheet-{chars}.pdf`    | chosen per export        |

## Colors summary

| Use                     | Color                         |
| ----------------------- | ----------------------------- |
| Cell border             | `rgb(0.85, 0.64, 0.59)`       |
| Cell guides             | `rgb(0.90, 0.74, 0.70)`       |
| Model glyph             | `rgb(0.12, 0.10, 0.09)`       |
| Stroke order: previous  | `rgb(0.86, 0.80, 0.69)`       |
| Stroke order: current   | `rgb(0.76, 0.16, 0.12)`       |
| Trace copy (30 % ink)   | `rgb(0.736, 0.730, 0.727)`    |
| Numbers                 | `rgb(0.69, 0.60, 0.54)`       |
| Pinyin                  | `#1f1a17`                     |
| Meaning                 | `#6f6457`                     |
| HSK words               | `#9a8f82`                     |
| "STROKE ORDER" label    | `#5a4a3e`                     |
