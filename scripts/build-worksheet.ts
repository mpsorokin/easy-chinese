// Builds a writing worksheet PDF for pdf-exports/ from its JSON description, following
// pdf-exports/worksheet-pdf-rules.md: character blocks, word blocks, and optional sentence,
// radical and story pages. Text is rendered by headless Chromium (system fonts, as in the
// app's src/shared/pdf/textImage.ts); glyphs are vector paths from hanzi-writer-data.
// Before building it checks that no character or word repeats one of another sheet's
// descriptions (pdf-exports/*-worksheet.json).
// Usage: npm run worksheet -- pdf-exports/lesson-9-worksheet.json
//        (writes pdf-exports/lesson-9-worksheet.pdf next to it)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { PDFFont, PDFImage, PDFPage, RGB } from 'pdf-lib';
import { chromium } from 'playwright';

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
  radical?: {
    char: string;
    title: string; // e.g. "Radical 口 · kǒuzìpáng (口字旁) · mouth"
    rows: { part: string; c: string; py: string; en: string }[];
  };
  story?: boolean;
};
type TextLine = {
  text: string;
  size: number;
  weight?: number;
  color?: string;
  spacing?: number;
};
type Placed = { img: PDFImage; width: number; height: number };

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

// ---- geometry (see worksheet-pdf-rules.md) ----
const PW = 595.28;
const PH = 841.89;
const ML = 40;
const MR = 40;
const MT = 30;
const MB = 32;
const CW = PW - ML - MR;
const COLS = 12;
const GAP = 3;
const CELL = (CW - GAP * (COLS - 1)) / COLS;
const SB = 36;
const SGAP = 4;
const SCOLS = Math.floor((CW + SGAP) / (SB + SGAP));
const FCOLS = 16;
const FGAP = 2;
const FCELL = (CW - FGAP * (FCOLS - 1)) / FCOLS;
const FROW_GAP = 7;
const ROWS = sheet.rows ?? 2;
const GRID = sheet.grid ?? 'mi';
const S =
  ROWS <= 2
    ? { head: 38, headGap: 6, lbl: 11, stripGap: 5, blockGap: 10 }
    : { head: 42, headGap: 8, lbl: 13, stripGap: 6, blockGap: 16 };
const C = {
  border: rgb(0.85, 0.64, 0.59),
  dash: rgb(0.9, 0.74, 0.7),
  ink: rgb(0.12, 0.1, 0.09),
  prev: rgb(0.86, 0.8, 0.69),
  cur: rgb(0.76, 0.16, 0.12),
  trace: rgb(0.736, 0.73, 0.727),
  num: rgb(0.69, 0.6, 0.54),
};

// ---- text images, rendered in Chromium like src/shared/pdf/textImage.ts ----
const RENDER = `async ([lines, align]) => {
  const SCALE = 5;
  const FAMILY = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
  const font = (l) => (l.weight ?? 400) + ' ' + l.size * SCALE + 'px ' + FAMILY;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const widthOf = (l) => {
    ctx.font = font(l);
    if (!l.spacing) return ctx.measureText(l.text).width;
    let w = 0;
    for (const ch of l.text) w += ctx.measureText(ch).width + l.spacing * SCALE;
    return w;
  };
  const widths = lines.map(widthOf);
  const W = Math.ceil(Math.max(0, ...widths) + 4);
  const H = Math.ceil(lines.reduce((h, l) => h + l.size * 1.3 * SCALE, 0) + 2);
  canvas.width = W;
  canvas.height = H;
  ctx.textBaseline = 'alphabetic';
  let y = 0;
  lines.forEach((l, i) => {
    ctx.font = font(l);
    ctx.fillStyle = l.color ?? '#1f1a17';
    let x = align === 'right' ? W - 2 - widths[i] : 1;
    const base = y + l.size * SCALE * 1.02;
    if (l.spacing) {
      for (const ch of l.text) {
        ctx.fillText(ch, x, base);
        x += ctx.measureText(ch).width + l.spacing * SCALE;
      }
    } else ctx.fillText(l.text, x, base);
    y += l.size * 1.3 * SCALE;
  });
  return { url: canvas.toDataURL('image/png'), width: W / SCALE, height: H / SCALE };
}`;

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
        const r = await tab.evaluate<{
          url: string;
          width: number;
          height: number;
        }>(`(${RENDER})(${JSON.stringify([lines, 'left'])})`);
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

  const draw = drawing(helvetica);
  const header = (lines: TextLine[], x: number, t: number, size: number) =>
    image(lines).then((im) =>
      draw.image(page, im, x, t + size / 2 - im.height / 2),
    );
  const practice = (rows: number, t: number, traces: string[][]) => {
    for (let r = 0; r < rows; r++)
      for (let col = 0; col < COLS; col++) {
        const x = ML + col * (CELL + GAP);
        const tt = t + r * (CELL + GAP);
        draw.cell(page, x, tt, CELL);
        const trace = r === 0 ? traces[col] : undefined;
        if (trace) draw.glyph(page, trace, () => C.trace, x, tt, CELL);
      }
  };
  const fieldRow = (t: number, trace?: string[], n?: number) => {
    for (let col = 0; col < FCOLS; col++) {
      const x = ML + col * (FCELL + FGAP);
      draw.cell(page, x, t, FCELL);
      if (col === 0 && trace)
        draw.glyph(page, trace, () => C.trace, x, t, FCELL);
      if (col === 0 && n) draw.number(page, n, x, t);
    }
  };
  const textLines = (py: string, en: string, words?: string): TextLine[] => [
    { text: py, size: 13, weight: 700 },
    { text: en, size: 8.8, color: '#6f6457' },
    ...(words ? [{ text: words, size: 7.4, color: '#9a8f82' }] : []),
  ];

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
      draw.cell(page, x, top, S.head);
      draw.glyph(page, s, () => C.ink, x, top, S.head);
    });
    await header(
      textLines(py, en),
      ML + chars.length * (S.head + 3) - 3 + 10,
      top,
      S.head,
    );
    practice(wordRows(word), top + S.head + S.headGap, strokes);
    top += height + S.blockGap;
  };

  // 1. Characters
  const label = await image([
    {
      text: 'STROKE ORDER',
      size: 6.6,
      weight: 700,
      color: '#5a4a3e',
      spacing: 1.1,
    },
  ]);
  for (const item of sheet.chars) {
    const { c, py, en } = charEntry(item);
    const strokes = strokesOf(c);
    const n = strokes.length;
    const strip = Math.ceil(n / SCOLS) * (SB + SGAP);
    const height =
      S.head +
      S.headGap +
      S.lbl +
      strip +
      S.stripGap +
      ROWS * (CELL + GAP) -
      GAP;
    if (!fits(height)) {
      // Fill the rest of the page with the next words before starting a new one.
      while (words[0] && fits(wordHeight(words[0]))) await placeWord();
      newPage();
    }
    let t = top;
    draw.cell(page, ML, t, S.head);
    draw.glyph(page, strokes, () => C.ink, ML, t, S.head);
    await header(
      textLines(py, en, hskWordsLine(c)),
      ML + S.head + 10,
      t,
      S.head,
    );
    t += S.head + S.headGap;
    draw.image(page, label, ML, t);
    t += S.lbl;
    for (let i = 0; i < n; i++) {
      const x = ML + (i % SCOLS) * (SB + SGAP);
      const tt = t + Math.floor(i / SCOLS) * (SB + SGAP);
      draw.cell(page, x, tt, SB);
      draw.glyph(
        page,
        strokes.slice(0, i + 1),
        (j) => (j === i ? C.cur : C.prev),
        x,
        tt,
        SB,
      );
      draw.number(page, i + 1, x, tt);
    }
    t += strip + S.stripGap;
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
      { text: sheet.sentences.zh, size: 10, color: '#6f6457' },
    ]);
    draw.image(page, task, ML, top);
    top += task.height + 12;
    let n = 0;
    for (const { c, py, en, count } of sheet.sentences.words) {
      draw.cell(page, ML, top, S.head);
      draw.glyph(page, strokesOf(c), () => C.ink, ML, top, S.head);
      await header(textLines(py, en), ML + S.head + 10, top, S.head);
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
      { text: '选词填空。', size: 10, color: '#6f6457' },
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
        draw.image(page, task, ML, top);
        top += head;
      }
      draw.box(page, ML, top, CW, boxH);
      draw.image(page, bankImg, ML + (CW - bankImg.width) / 2, top + 6);
      top += boxH + 10;
      for (const line of lines) {
        draw.image(page, line, ML + 6, top);
        top += line.height + 8;
      }
      top += 16 - 8;
    }
  }

  // 5. Radical page
  if (sheet.radical) {
    newPage();
    const { char, title, rows } = sheet.radical;
    draw.cell(page, ML, top, S.head);
    draw.glyph(page, strokesOf(char), () => C.ink, ML, top, S.head);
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
      draw.image(page, line, ML, top);
      top += 13 + 3;
      fieldRow(top, strokesOf(c));
      top += FCELL + FROW_GAP;
    }
    if (top - FROW_GAP > PH - MB)
      throw new Error('Radical page: too many rows');
  }

  // 6. Story page: a blank grid, always last
  if (sheet.story) {
    newPage();
    const rows = Math.floor((PH - MT - MB + FROW_GAP) / (FCELL + FROW_GAP));
    for (let r = 0; r < rows; r++) fieldRow(MT + r * (FCELL + FROW_GAP));
  }

  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    const text = `${i + 1} / ${pages.length}`;
    p.drawText(text, {
      x: PW - MR - helvetica.widthOfTextAtSize(text, 7),
      y: 16,
      size: 7,
      font: helvetica,
      color: C.num,
    });
  });
  fs.writeFileSync(outFile, await pdf.save());
  console.log(`${outFile}: ${pages.length} pages`);
} finally {
  await browser.close();
}

// Cells, glyphs, numbers and images, positioned from the top-left corner (t from the top).
function drawing(helvetica: PDFFont) {
  // Stroke data is y-up; pdf-lib's drawSvgPath flips y, so negate every y back.
  const flipY = (d: string) => {
    let i = 0;
    return d.replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi, (n) =>
      i++ % 2 ? String(-Number(n)) : n,
    );
  };
  return {
    cell(page: PDFPage, x: number, t: number, size: number) {
      const y = PH - t - size;
      const guide = (sx: number, sy: number, ex: number, ey: number) =>
        page.drawLine({
          start: { x: sx, y: sy },
          end: { x: ex, y: ey },
          thickness: 0.45,
          color: C.dash,
          dashArray: [1.6, 1.6],
        });
      const h = size / 2;
      guide(x + h, y, x + h, y + size);
      guide(x, y + h, x + size, y + h);
      if (GRID === 'mi') {
        guide(x, y, x + size, y + size);
        guide(x, y + size, x + size, y);
      }
      page.drawRectangle({
        x,
        y,
        width: size,
        height: size,
        borderColor: C.border,
        borderWidth: 0.8,
      });
    },
    glyph(
      page: PDFPage,
      strokes: string[],
      color: (i: number) => RGB,
      x: number,
      t: number,
      size: number,
    ) {
      const pad = size * 0.085;
      const k = (size - 2 * pad) / 1024;
      const baseline = PH - t - pad - 900 * k;
      strokes.forEach((d, i) =>
        page.drawSvgPath(flipY(d), {
          x: x + pad,
          y: baseline,
          scale: k,
          color: color(i),
        }),
      );
    },
    box(page: PDFPage, x: number, t: number, width: number, height: number) {
      page.drawRectangle({
        x,
        y: PH - t - height,
        width,
        height,
        borderColor: C.border,
        borderWidth: 0.8,
        color: rgb(0.995, 0.97, 0.95),
      });
    },
    number(page: PDFPage, n: number, x: number, t: number) {
      page.drawText(String(n), {
        x: x + 1.8,
        y: PH - t - 6.4,
        size: 5.2,
        font: helvetica,
        color: C.num,
      });
    },
    image(page: PDFPage, im: Placed, x: number, t: number) {
      page.drawImage(im.img, {
        x,
        y: PH - t - im.height,
        width: im.width,
        height: im.height,
      });
    },
  };
}
