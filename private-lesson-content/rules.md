# Adding a class lesson from a PDF

How to turn a teacher's PDF into `lessonNN.md` for the My Classes page. Source of truth for
the format, all in `src/entities/class-lesson/model/`: `classLessons.ts` (parser),
`classTranslation.ts` (translation practice), `classGlosses.ts` (English glosses),
`classWriting.ts` (the class copybook) and `classMistakes.ts` (the mistakes list). Use
`lesson05.md`–`lesson07.md` as reference examples.

The notes themselves are written in **Russian**: the parser matches Russian headings and
column names. Everything outside this folder (code, glosses, comments) stays in English.

## 1. File

- Name: `lessonNN.md` with a two-digit number (`lesson04.md`). The number is the lesson id
  and sets the order. Only `lesson*.md` files are loaded, so this file is ignored.
- UTF-8, `\n` line endings. Never rename, move or delete existing lesson files; they stay
  tracked in git and are bundled into the app.
- The folder is excluded from `oxfmt`, so format tables by hand (aligned columns are
  optional).

## 2. Reading the PDF

- Teachers' PDFs come from Telegram (`Downloads/Telegram Desktop/第N课….pdf`). The file name
  does not always match the lesson number: pick the newest file and check its content. Copy
  it into its own scratchpad folder before reading it.
- Extract the text layer first (`pdftotext -layout`). Slides are usually images without a
  text layer: render the pages to PNG and read them. Without a renderer on the machine,
  install PyMuPDF into the scratchpad only (`pip install --target <scratchpad>/pylib
  pymupdf`) and save each page with `page.get_pixmap(dpi=110)`. If a separate text version of
  the material exists (another PDF of the same lesson), use it and say so in the sources.
- Read **every** page before writing. A PDF often starts and ends with a review of the
  previous lesson: put it in `### Повторение: …` blocks (see `lesson05.md`), not in the new
  vocabulary.
- Take content only from the PDF and the Easy Chinese course lessons
  `src/entities/course/data/lessonN.ts`. The course lesson with the same number is often on
  another topic, so take phrases from any course lesson that uses this lesson's words. Do not
  invent words, dialogues or names that are not there; simple example sentences built only
  from this and earlier lessons' words are fine.
- Fix obvious OCR and typing errors in the PDF; use standard readings and translations
  rather than copying mistakes.
- Use only characters that have stroke data (see section 8). 〇 has none: write 零
  (`二零四号`) and describe the slide's circle in words. Rare components in writing hints
  have none either (**𠂉、⺆**): describe them in words.
- Note the PDF pages each part came from (`с. 25–33`) for the sources section.

## 3. Document structure

Blocks are separated by a blank line. Inside a block, every line must be of the same
kind (all table rows, all `1. ` items, or all `- ` items), otherwise it becomes a paragraph.

```md
# 第四课 · Dì sì kè · Урок 4

## 你叫什么名字？ Как тебя зовут?

После урока я могу ... В письме я могу узнать и по памяти написать **...**.

## 1. Основная лексика
## 2. Грамматика
## 3. Диалоги
## 4. Произношение
## 5. Иероглифы и письмо
## 6. Дополнительная практика из Easy Chinese
## 7. Упражнения
## Источники
```

- **Line 1:** `# <Chinese number> · <pinyin> · Урок N`, separated by ` · ` (space, middle
  dot, space). All three parts are required, or the lesson is skipped.
- **First `##`:** the lesson topic for the card: the Chinese title ending in `。！？`, a
  space, then the Russian title. Its paragraph is the goal: what I can say and which
  characters I can write after the lesson.
- **Numbered `## N. Title` sections:** the titles `Основная лексика`, `Грамматика`,
  `Диалоги`, `Иероглифы и письмо` must be spelled exactly, since they select special
  rendering. Other titles are allowed and render as plain sections. Leave out a section the
  PDF has nothing for and renumber the rest.
- **`###`** splits a section into named parts; it also becomes the label of the table below.
- Bold every Chinese word or phrase: `**你好**`. Inline pinyin goes in italics in
  parentheses after it: `**老师** (_lǎoshī_)`.

## 4. Tables

Column headers with a special meaning (spell them exactly):

| Header        | Meaning                                       |
| ------------- | --------------------------------------------- |
| `汉字`        | Characters, always bold                       |
| `Pinyin`      | Pinyin with tone marks                        |
| `Пример`      | Example: `**汉字** · Pinyin · перевод`        |
| `Кто говорит` | Speaker in a dialogue (Chinese name or role)  |
| `№`           | Item number                                   |

A table with both `汉字` and `Pinyin` shows as cards on phones. Other headers (`Перевод`,
`Черты`, `Подсказка для письма`) are plain text.

### 1. Основная лексика

- Columns: `| 汉字 | Pinyin | Перевод | Пример |` (`Пример` may be dropped in sub-tables).
- One word per row, `汉字` cell is **only** the bold word: `**朋友**`. Anything else in that
  cell (slashes, punctuation, two words) keeps the row out of practice and the copybook.
- `Пример` cells are exactly `**汉字** · Pinyin · перевод`, separated by ` · ` (space, middle
  dot, space), never ` — `. Only then the example shows on three lines, and when its bold
  part is characters and Chinese punctuation only, it gets a listen button.
- Group by topic with `###` (people, countries, drinks). Classroom phrases may go in a last
  table (`### На уроке`); they are skipped by practice because of punctuation.
- Proper names go in their own `### Имена собственные` table and get no gloss, so they stay
  out of practice.
- Every word appears in the vocabulary tables once across all lessons: never repeat a word
  of an earlier lesson, nor a word of another table of the same lesson. A test fails on any
  repeat. Mention known words in a sentence instead (`Уже знакомые профессии: …`).
- Take words not only from the slide's word list but also from the PDF's example
  sentences: every everyday word there (places, actions, adjectives, food, family, time)
  that no earlier lesson has goes into the vocabulary, grouped by topic. Use the slide
  sentences as the `Пример` of these words. Leave rare or bookish words (**精彩、传统、
  艺术**) for reading only and name a few of them in the sentence about known words.
  List the added words in the sources.
- Aim for 10–40 practice words. Up to 19 words make one round per exercise; from 20 on they
  are split evenly into parts I / II / III… of 10 to 15 words (25 → 13 + 12,
  39 → 13 + 13 + 13, 53 → 14 + 13 + 13 + 13).

### 2. Грамматика

- One `###` per point: `### 都 · все или оба`.
- Start with the pattern as a bold line with `+`: `**Кто + 都 + глагол.** explanation`.
  It renders as a rule box. Then an example table `| 汉字 | Pinyin | Перевод |`, then short
  remarks.

### 3. Диалоги

- One `###` per dialogue with a Russian title.
- Columns: `| Кто говорит | 汉字 | Pinyin | Перевод |`, one line per row. Speakers are `A` /
  `B` or the names from the PDF (`玛莎`, `学生A`).
- After a dialogue, a substitution line: `Замени **医生** на **护士、厨师…**`.
- Review dialogues of the previous lesson go last, as `### Повторение: …`.

### 4. Произношение

- A table `| Что тренировать | Как тренировать | Примеры |` or `| Тон | ... |` with the
  sounds and tones from the PDF, followed by a few reading-aloud tips.

### 5. Иероглифы и письмо

- Columns: `| 汉字 | Pinyin | Черты | Подсказка для письма |` for the new characters of the
  lesson: stroke count and components in stroke order.
- End with a paragraph listing what to write in **米字格**: single characters, then words,
  then whole phrases.

### 6. Дополнительная практика из Easy Chinese

- 5–10 phrases from `src/entities/course/data/lesson*.ts` in `| 汉字 | Pinyin | Перевод |`,
  then one line explaining the words they add (`**会** (_huì_) — «уметь»`). The course
  stores pinyin per syllable: write it as words (`péng yǒu` → `péngyou`).
- Optionally `### Чтение без пиньиня` with a short text, then `### Ответы`.

## 5. Exercises and answers

Section `## 7. Упражнения`, each list under its own `###`, items as `1. ` lines:

| `###` heading                          | Label in the answer key |
| -------------------------------------- | ----------------------- |
| `Заполни пропуски`                     | `Пропуски`              |
| `Закончи ответ`                        | `Закончи ответ`         |
| `Переведи на китайский`                | `С русского`            |
| `Собери фразы`                         | `Порядок слов`          |
| `Переведи с английского на китайский`  | `С английского`         |

- `Заполни пропуски` holds a teacher's gap-fill task from the PDF; give its word bank in a
  paragraph above the list.
- Gaps are `______`; scrambled words are `**谁 / 是 / 那**`.
- 4–6 items per list, built only from this and earlier lessons' words.
- The last block of the section is `### Ответы` with one table:

```md
| Задание    | №   | 汉字             | Pinyin              |
| ---------- | --- | ---------------- | ------------------- |
| С русского | 1   | **那是我朋友。** | Nà shì wǒ péngyou.  |
```

- Headers exactly `Задание | № | 汉字 | Pinyin` (not `Упражнение`), labels exactly as above, and the number of
  answers per label equal to the number of items in its list. Then each answer is shown
  under its exercise; otherwise the whole key is shown as one folded block.
- `### Ответы` also works in any other section (as in section 6); everything after it is
  folded away.

## 6. Pinyin and text

- Tone marks, never numbers. Words written together as in the dictionary
  (`péngyou`, `Zhōngguó rén`), sentences start with a capital letter and keep punctuation.
- 不 and 一 carry their changed tone (`bú shì`, `yí gè`). Third-tone sandhi is not marked
  (`nǐ hǎo`); mention the spoken form in the pronunciation section instead.
- Neutral tone without a mark (`māma`, `xièxie`).
- Chinese punctuation inside `汉字` cells (`，。？！`), Russian punctuation in Russian text.

## 7. Sources

Last section `## Источники` (or `## Материалы`), a bullet list. Name the pages of each part
and any PDF mistakes you corrected (`_dàfū_ → _dàifu_`):

```md
- **第四课.pdf** — материал частного урока. Лексика на с. 2–5, диалоги на с. 8–10.
- [Easy Chinese · Lesson 4](../src/entities/course/data/lesson4.ts) — дополнительные фразы.
```

## 8. App changes after adding a lesson

From its vocabulary alone, every lesson card gets: **Lesson**; the three translation rounds
(Chinese → English, English → Chinese, Audio → English), split into parts I / II / III… when
there are 20 words or more; **Writing** (each character 4 times, then each word of several
characters twice, by the same parts); and **Mistakes** (words answered wrong, to go over
again).

1. **Translation glosses.** Every bold word of `Основная лексика` needs an English gloss to
   appear in practice. HSK 1 words fall back to the HSK list; for other words, or where the
   HSK gloss is too vague to tell words apart, add an entry to `classGlosses` in
   `src/entities/class-lesson/model/classGlosses.ts` (one `word: 'gloss'` line, after the
   previous lesson's entries). Skip words that already have an entry. Glosses must differ
   within a lesson.
2. **Cover.** Import an image from `src/shared/art/lesson/` that fits the topic and add
   `[N, image]` to `covers` in `src/pages/my-classes/ui/ClassCover.tsx` (otherwise it shows
   hills).
   **Card text.** Add the lesson's English title and English/Chinese summary to
   `classCatalogCopy` in `src/entities/class-catalog/model/classCatalogCopy.ts`; a test fails
   without it.
3. **Stroke data.** `npm run data` writes the stroke data for every Han character of the
   lesson files into packs `public/hanzi/pack-<n>.json`, which Writing needs. It prints
   `No data for: …` when a character has none; replace that character in the lesson file,
   or the stroke-data test fails.
4. **Flashcard sentences.** Every practice word needs at least 8 example sentences in
   `src/entities/class-lesson/data/classSentences.ts`, or `classExamples.test.ts` fails. The
   format is at the top of that file. Sentences of earlier lessons count too, so first check
   which words still lack some. A sentence must not repeat one there or in
   `src/features/story-practice/model/storySentences.ts`.
5. **Checks.** Run `npm test` (each part needs at least 4 distinct meanings; a test checks that
   the stroke packs hold exactly the characters used), `npm run typecheck`, `npm run lint` and
   `npm run e2e -- my-classes`.
6. **HSK counter.** The tiles under the progress backup on My Classes (words in classes,
   HSK 1 · X / 300, HSK 2 · Y / 200, HSK 3 · Z / 500) are counted from the bold words of every `Основная
   лексика` and update by themselves; nothing to edit. Check that the numbers grew after
   the new lesson. The HSK 2 and HSK 3 lists (2025 syllabus) live in
   `src/entities/hanzi/data/presets/hsk2-words.json` and `hsk3-words.json`.
7. **Look at the page.** Open My Classes, check the card title and cover, the part buttons,
   the section nav, the tables on a narrow screen and that answers appear under their
   exercises.

## 9. Checklist

- [ ] `lessonNN.md`, first line `# 汉字 · pinyin · Урок N`
- [ ] First `##` is `<Chinese title>。/！/？ <Russian title>` with a goal paragraph
- [ ] Special section titles and column headers spelled exactly
- [ ] Every PDF page read; the review of the previous lesson kept apart
- [ ] Vocabulary `汉字` cells hold one bold word each, none repeated in this or earlier lessons
- [ ] HSK 1 / HSK 2 / HSK 3 tiles on My Classes show the new words
- [ ] `Пример` cells use ` · `, not ` — `
- [ ] Blank line between blocks, no mixed lines inside a block
- [ ] Exercise answers: header `Задание`, labels match, counts match the lists
- [ ] Pinyin with tone marks, 不/一 sandhi marked
- [ ] `npm run data` prints no `No data for: …` (no 〇)
- [ ] Sources list the PDF, pages and corrected mistakes
- [ ] Every practice word has 8 flashcard sentences
- [ ] Glosses and cover added, `npm run data`, `npm test`, typecheck and lint pass
