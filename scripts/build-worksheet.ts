// Builds a writing worksheet PDF for pdf-exports/ from its JSON description, following
// pdf-exports/worksheet-pdf-rules.md: character blocks, word blocks, and optional sentence,
// fill-in, question, radical and story exercises. Text is rendered by headless Chromium (system fonts, as in the
// app's src/shared/pdf/textImage.ts); glyphs are vector paths from hanzi-writer-data.
// Before building it checks that no character or word repeats one of another sheet's
// descriptions (pdf-exports/*-worksheet.json).
// Usage: npm run worksheet -- pdf-exports/lesson-9-worksheet.json
//        (writes pdf-exports/lesson-9-worksheet.pdf next to it)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { PDFPage } from 'pdf-lib';
import { chromium } from 'playwright';
import {
  CELL,
  COLORS,
  CW,
  GAP,
  MB,
  ML,
  MT,
  PH,
  PW,
  TEXT,
  charBlockHeight,
  drawBox,
  drawCell,
  drawCellNumber,
  drawGlyph,
  drawImage,
  drawPageNumbers,
  drawPracticeRows,
  drawStrokeStrip,
  headerLines,
  labelLines,
  spacingFor,
} from '../src/pages/hsk-level/lib/worksheetDraw.ts';
import type { Placed } from '../src/pages/hsk-level/lib/worksheetDraw.ts';
import { drawTextLines } from '../src/shared/pdf/textImage.ts';
import type { TextLine } from '../src/shared/pdf/textImage.ts';

type CharItem = string | { c: string; py: string; en: string };
type WordItem = { w: string; py: string; en: string };
type Worksheet = {
  rows?: number; // practice rows of a character block, 1–6 (default 2)
  grid?: 'mi' | 'tian'; // default 米
  chars: CharItem[]; // a bare character takes pinyin and meaning from the HSK data
  words: WordItem[];
  sentences?: {
    en: string;
    zh: string;
    words: { c: string; py: string; en: string; count: number }[];
  };
  // Fill-in-the-blank exercises: a word bank and sentences with a （__） gap each.
  blanks?: { words: string[]; sentences: string[] }[];
  // The teacher's questions, each with one row of cells for the answer.
  questions?: {
    en: string;
    zh: string;
    items: { n: number; text: string }[]; // n: the number on the teacher's slide
  };
  radical?: {
    char: string;
    title: string; // e.g. "Radical 口 · kǒuzìpáng (口字旁) · mouth"
    rows: { part: string; c: string; py: string; en: string }[];
  };
  story?: boolean;
};

const EXPORTS = 'pdf-exports';
const require = createRequire(import.meta.url);
const dataDir = path.dirname(require.resolve('hanzi-writer-data/package.json'));
const readJson = <T>(file: string): T =>
  JSON.parse(fs.readFileSync(file, 'utf8')) as T;

const configFile = process.argv[2];
if (!configFile?.endsWith('-worksheet.json'))
  throw new Error(
    'Usage: npm run worksheet -- pdf-exports/<name>-worksheet.json',
  );
const sheet = readJson<Worksheet>(configFile);
const outFile = configFile.replace(/\.json$/, '.pdf');

// ---- data ----
type HskChar = { c: string; py: string; en: string };
const charInfo = new Map(
  [
    ...readJson<HskChar[]>('src/entities/hanzi/data/presets/extra-chars.json'),
    ...readJson<HskChar[]>('src/entities/hanzi/data/hsk/1/chars.json'),
  ].map((e) => [e.c, e]),
);
const hskWordList = [
  ...readJson<{ w: string }[]>('src/entities/hanzi/data/hsk/1/words.json').map(
    (w) => w.w,
  ),
  ...readJson<string[]>('src/entities/hanzi/data/presets/hsk2-words.json'),
].filter((w, i, all) => all.indexOf(w) === i);

const strokesOf = (c: string): string[] => {
  const file = path.join(dataDir, `${c}.json`);
  if (!/^.$/u.test(c) || !fs.existsSync(file))
    throw new Error(`No stroke data for ${JSON.stringify(c)}`);
  return readJson<{ strokes: string[] }>(file).strokes;
};
const charEntry = (item: CharItem): HskChar => {
  if (typeof item !== 'string') return item;
  const e = charInfo.get(item);
  if (!e) throw new Error(`No HSK entry for ${item}: give { c, py, en }`);
  return e;
};
const hskWordsLine = (c: string) => {
  const list = hskWordList.filter((w) => w.includes(c));
  if (!list.length) return undefined;
  const more = list.length > 6 ? ' …' : '';
  return `HSK 1–2 words: ${list.slice(0, 6).join(' · ')}${more}`;
};

// ---- no repeats across sheets ----
const practiced = (s: Worksheet) => [
  ...s.chars.map((i) => (typeof i === 'string' ? i : i.c)),
  ...s.words.map((w) => w.w),
  ...(s.radical?.rows.map((r) => r.c) ?? []),
];
const own = new Set(practiced(sheet));
for (const file of fs.readdirSync(EXPORTS)) {
  const other = path.join(EXPORTS, file);
  if (
    !file.endsWith('-worksheet.json') ||
    path.resolve(other) === path.resolve(configFile)
  )
    continue;
  const repeats = practiced(readJson<Worksheet>(other)).filter((x) =>
    own.has(x),
  );
  if (repeats.length)
    throw new Error(`Already on ${file}: ${[...new Set(repeats)].join(' ')}`);
}

// ---- geometry (see worksheet-pdf-rules.md; shared with the app in worksheetDraw.ts) ----
// Field rows (sentences, radical and story pages): 16 smaller cells.
const FCOLS = 16;
const FGAP = 2;
const FCELL = (CW - FGAP * (FCOLS - 1)) / FCOLS;
const FROW_GAP = 7;
const ROWS = sheet.rows ?? 2;
const GRID = sheet.grid ?? 'mi';
const S = spacingFor(ROWS);

const browser = await chromium.launch();
try {
  const tab = await browser.newPage();
  await tab.setContent('<!doctype html><html><body></body></html>');

  const pdf = await PDFDocument.create();
  const helvetica = await pdf.embedFont(StandardFonts.Helvetica);
  pdf.setTitle('Writing Worksheet', { showInWindowTitleBar: true });
  pdf.setLanguage('en');

  const images = new Map<string, Promise<Placed>>();
  const image = (lines: TextLine[]): Promise<Placed> => {
    const key = JSON.stringify(lines);
    let img = images.get(key);
    if (!img) {
      img = (async () => {
        // The app's own text drawing (shared/pdf/textImage.ts), run in the browser.
        const r = await tab.evaluate<{
          url: string;
          width: number;
          height: number;
        }>(`(() => {
          const canvas = document.createElement('canvas');
          const size = (${drawTextLines.toString()})(canvas, ...${JSON.stringify([lines, 'left'])});
          return { url: canvas.toDataURL('image/png'), ...size };
        })()`);
        const png = Buffer.from(r.url.split(',')[1] ?? '', 'base64');
        return {
          img: await pdf.embedPng(png),
          width: r.width,
          height: r.height,
        };
      })();
      images.set(key, img);
    }
    return img;
  };

  let page: PDFPage = pdf.addPage([PW, PH]);
  let top = MT;
  const newPage = () => {
    page = pdf.addPage([PW, PH]);
    top = MT;
  };
  // A block never splits; one that is first on its page is always placed.
  const fits = (height: number) => top === MT || top + height <= PH - MB;
  const fit = (height: number) => {
    if (!fits(height)) newPage();
  };

  const header = (lines: TextLine[], x: number, t: number, size: number) =>
    image(lines).then((im) =>
      drawImage(page, im, x, t + size / 2 - im.height / 2),
    );
  const practice = (rows: number, t: number, traces: string[][]) =>
    drawPracticeRows(page, GRID, rows, t, (col) => {
      const strokes = traces[col];
      return strokes && { strokes, color: COLORS.trace };
    });
  const fieldRow = (t: number, trace?: string[], n?: number) => {
    for (let col = 0; col < FCOLS; col++) {
      const x = ML + col * (FCELL + FGAP);
      drawCell(page, GRID, x, t, FCELL);
      if (col === 0 && trace)
        drawGlyph(page, trace, () => COLORS.trace, x, t, FCELL);
      if (col === 0 && n) drawCellNumber(page, helvetica, n, x, t);
    }
  };

  // Word blocks, in order; they also fill the space a character block leaves at the
  // bottom of a page.
  const words = [...sheet.words];
  // Words of 3 or more characters get at least 3 practice rows.
  const wordRows = ({ w }: WordItem) =>
    [...w].length >= 3 ? Math.max(ROWS, 3) : ROWS;
  const wordHeight = (word: WordItem) =>
    S.head + S.headGap + wordRows(word) * (CELL + GAP) - GAP;
  const placeWord = async () => {
    const word = words.shift();
    if (!word) return;
    const { w, py, en } = word;
    const chars = [...w];
    const height = wordHeight(word);
    fit(height);
    const strokes = chars.map(strokesOf);
    strokes.forEach((s, i) => {
      const x = ML + i * (S.head + 3);
      drawCell(page, GRID, x, top, S.head);
      drawGlyph(page, s, () => COLORS.ink, x, top, S.head);
    });
    await header(
      headerLines(py, en),
      ML + chars.length * (S.head + 3) - 3 + 10,
      top,
      S.head,
    );
    practice(wordRows(word), top + S.head + S.headGap, strokes);
    top += height + S.blockGap;
  };

  // 1. Characters
  const label = await image(labelLines('Stroke order'));
  for (const item of sheet.chars) {
    const { c, py, en } = charEntry(item);
    const strokes = strokesOf(c);
    const height = charBlockHeight(strokes.length, ROWS, S);
    if (!fits(height)) {
      // Fill the rest of the page with the next words before starting a new one.
      while (words[0] && fits(wordHeight(words[0]))) await placeWord();
      newPage();
    }
    let t = top;
    drawCell(page, GRID, ML, t, S.head);
    drawGlyph(page, strokes, () => COLORS.ink, ML, t, S.head);
    await header(
      headerLines(py, en, hskWordsLine(c)),
      ML + S.head + 10,
      t,
      S.head,
    );
    t += S.head + S.headGap;
    drawImage(page, label, ML, t);
    t += S.lbl;
    t += drawStrokeStrip(page, GRID, helvetica, strokes, t) + S.stripGap;
    practice(ROWS, t, [strokes]);
    top = t + ROWS * (CELL + GAP) - GAP + S.blockGap;
  }

  // 2. Words: right after the characters, no page break
  while (words.length) await placeWord();

  // 3. Sentence exercise
  if (sheet.sentences) {
    newPage();
    const task = await image([
      { text: sheet.sentences.en, size: 13, weight: 700 },
      { text: sheet.sentences.zh, size: 10, color: TEXT.meaning },
    ]);
    drawImage(page, task, ML, top);
    top += task.height + 12;
    let n = 0;
    for (const { c, py, en, count } of sheet.sentences.words) {
      drawCell(page, GRID, ML, top, S.head);
      drawGlyph(page, strokesOf(c), () => COLORS.ink, ML, top, S.head);
      await header(headerLines(py, en), ML + S.head + 10, top, S.head);
      top += S.head + S.headGap;
      for (let i = 0; i < count; i++) {
        fieldRow(top, undefined, ++n);
        top += FCELL + FROW_GAP;
      }
      top += S.blockGap - FROW_GAP;
    }
  }

  // 4. Fill in the blanks: right after the words, on the same page if they fit. Each
  // exercise is one block (the task line goes with the first); blocks never split.
  if (sheet.blanks?.length) {
    const task = await image([
      {
        text: 'Fill in the blanks with the words above each exercise.',
        size: 13,
        weight: 700,
      },
      { text: '选词填空。', size: 10, color: TEXT.meaning },
    ]);
    for (const [k, { words: bank, sentences }] of sheet.blanks.entries()) {
      const bankImg = await image([
        { text: bank.join('      '), size: 13, weight: 700 },
      ]);
      const lines = await Promise.all(
        sentences.map((text, i) =>
          image([
            {
              text: `${i + 1}.  ${text.replace(/\(__\)|（__）/g, '（ ______________ ）')}`,
              size: 14,
            },
          ]),
        ),
      );
      const head = k === 0 ? task.height + 12 : 0;
      const boxH = bankImg.height + 12;
      const height =
        head + boxH + 10 + lines.reduce((h, l) => h + l.height + 8, 0) - 8;
      fit(height);
      if (k === 0) {
        drawImage(page, task, ML, top);
        top += head;
      }
      drawBox(page, ML, top, CW, boxH);
      drawImage(page, bankImg, ML + (CW - bankImg.width) / 2, top + 6);
      top += boxH + 10;
      for (const line of lines) {
        drawImage(page, line, ML + 6, top);
        top += line.height + 8;
      }
      top += 16 - 8;
    }
  }

  // 5. Teacher's questions: right after the words, as one block that never splits
  if (sheet.questions) {
    const { en, zh, items } = sheet.questions;
    const task = await image([
      { text: en, size: 13, weight: 700 },
      { text: zh, size: 10, color: TEXT.meaning },
    ]);
    const lines = await Promise.all(
      items.map(({ n, text }) => image([{ text: `${n}.  ${text}`, size: 14 }])),
    );
    const height =
      task.height +
      12 +
      lines.reduce((h, l) => h + l.height + 4 + FCELL + 10, 0) -
      10;
    fit(height);
    drawImage(page, task, ML, top);
    top += task.height + 12;
    for (const line of lines) {
      drawImage(page, line, ML, top);
      top += line.height + 4;
      fieldRow(top);
      top += FCELL + 10;
    }
    top += S.blockGap - 10;
  }

  // 6. Radical page
  if (sheet.radical) {
    newPage();
    const { char, title, rows } = sheet.radical;
    drawCell(page, GRID, ML, top, S.head);
    drawGlyph(page, strokesOf(char), () => COLORS.ink, ML, top, S.head);
    await header(
      [{ text: title, size: 13, weight: 700 }],
      ML + S.head + 10,
      top,
      S.head,
    );
    top += S.head + 14;
    for (const { part, c, py, en } of rows) {
      const line = await image([
        {
          text: `${char} + ${part} → ${c}   ${py}   ${en}`,
          size: 9.5,
          weight: 600,
        },
      ]);
      drawImage(page, line, ML, top);
      top += 13 + 3;
      fieldRow(top, strokesOf(c));
      top += FCELL + FROW_GAP;
    }
    if (top - FROW_GAP > PH - MB)
      throw new Error('Radical page: too many rows');
  }

  // 7. Story page: a blank grid, always last
  if (sheet.story) {
    newPage();
    const rows = Math.floor((PH - MT - MB + FROW_GAP) / (FCELL + FROW_GAP));
    for (let r = 0; r < rows; r++) fieldRow(MT + r * (FCELL + FROW_GAP));
  }

  const pages = drawPageNumbers(pdf, helvetica);
  fs.writeFileSync(outFile, await pdf.save());
  console.log(`${outFile}: ${pages} pages`);
} finally {
  await browser.close();
}
