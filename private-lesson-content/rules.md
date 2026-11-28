# Adding a class lesson from a PDF

How to turn a teacher's PDF into `lessonNN.md` for the My Classes page. Source of truth for
the format: `src/features/my-classes/classLessons.ts` (parser) and `classTranslation.ts`
(translation practice). Use `lesson03.md` as the reference example.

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

- Extract the text layer first. For pages without one (scans, slides as images), read the
  page images; if a separate text version of the material exists (another PDF of the same
  lesson, `Easy_Chinese_Lesson_NN.pdf`), use it and say so in the sources section.
- Take content only from the PDF and the matching course lesson
  `src/data/lessons/lessonN.ts`. Do not invent words, dialogues or names that are not there.
- Fix obvious OCR and typing errors in the PDF; use standard readings and translations
  rather than copying mistakes.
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
  cell (slashes, punctuation, two words) keeps the row out of translation practice.
- Group by topic with `###` (people, countries, drinks). Classroom phrases may go in a last
  table; they are skipped by practice because of punctuation.
- Do not repeat a word already taught in an earlier lesson's vocabulary unless the PDF
  gives it a new meaning.

### 2. Грамматика

- One `###` per point: `### 都 · все или оба`.
- Start with the pattern as a bold line with `+`: `**Кто + 都 + глагол.** explanation`.
  It renders as a rule box. Then an example table `| 汉字 | Pinyin | Перевод |`, then short
  remarks.

### 3. Диалоги

- One `###` per dialogue with a Russian title.
- Columns: `| Кто говорит | 汉字 | Pinyin | Перевод |`, one line per row.

### 4. Произношение

- A table `| Что тренировать | Как тренировать | Примеры |` or `| Тон | ... |` with the
  sounds and tones from the PDF, followed by a few reading-aloud tips.

### 5. Иероглифы и письмо

- Columns: `| 汉字 | Pinyin | Черты | Подсказка для письма |` for the new characters of the
  lesson: stroke count and components in stroke order.
- End with a paragraph listing what to write in **米字格**: single characters, then words,
  then whole phrases.

### 6. Дополнительная практика из Easy Chinese

- 5–10 phrases from `src/data/lessons/lessonN.ts` in `| 汉字 | Pinyin | Перевод |`.
- Optionally `### Чтение без пиньиня` with a short text, then `### Ответы`.

## 5. Exercises and answers

Section `## 7. Упражнения`, each list under its own `###`, items as `1. ` lines:

| `###` heading                          | Label in the answer key |
| -------------------------------------- | ----------------------- |
| `Закончи ответ`                        | `Закончи ответ`         |
| `Переведи на китайский`                | `С русского`            |
| `Собери фразы`                         | `Порядок слов`          |
| `Переведи с английского на китайский`  | `С английского`         |

- Gaps are `______`; scrambled words are `**谁 / 是 / 那**`.
- 4–6 items per list, built only from this and earlier lessons' words.
- The last block of the section is `### Ответы` with one table:

```md
| Задание    | №   | 汉字             | Pinyin              |
| ---------- | --- | ---------------- | ------------------- |
| С русского | 1   | **那是我朋友。** | Nà shì wǒ péngyou.  |
```

- Headers exactly `Задание | № | 汉字 | Pinyin`, labels exactly as above, and the number of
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

Last section `## Источники` (or `## Материалы`), a bullet list:

```md
- **第四课.pdf** — материал частного урока. Лексика на с. 2–5, диалоги на с. 8–10.
- [Easy Chinese · Lesson 4](../src/data/lessons/lesson4.ts) — дополнительные фразы.
```

## 8. App changes after adding a lesson

1. **Translation glosses.** Every bold word of `Основная лексика` needs an English gloss to
   appear in translation practice. HSK 1 words fall back to the HSK list; for other words,
   or where the HSK gloss is too vague to tell words apart, add an entry to `english` in
   `src/features/my-classes/classTranslation.ts`.
2. **Checks.** Run `npm test` (the test "every class lesson with vocabulary can be practised"
   needs at least 4 distinct meanings) and `npm run e2e -- my-classes`.
3. **Look at the page.** Open My Classes, check the card title, the section nav, the tables
   on a narrow screen and that answers appear under their exercises.

## 9. Checklist

- [ ] `lessonNN.md`, first line `# 汉字 · pinyin · Урок N`
- [ ] First `##` is `<Chinese title>。/！/？ <Russian title>` with a goal paragraph
- [ ] Special section titles and column headers spelled exactly
- [ ] Vocabulary `汉字` cells hold one bold word each
- [ ] Blank line between blocks, no mixed lines inside a block
- [ ] Exercise answers: labels match, counts match the lists
- [ ] Pinyin with tone marks, 不/一 sandhi marked
- [ ] Sources list the PDF and pages
- [ ] Glosses added for new non-HSK words, `npm test` passes
