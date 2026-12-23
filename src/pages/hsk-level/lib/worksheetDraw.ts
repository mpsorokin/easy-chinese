// The look of a writing worksheet, shared by the app's HSK worksheet (worksheetPdf.ts) and
// the pdf-exports sheets (scripts/build-worksheet.ts): page geometry, colors, grid cells,
// glyphs, the stroke-order strip and page numbers. Positions are measured from the top of
// the page (`t`), as the layout code thinks of them.
// Node runs the script straight from this file: runtime imports must stay relative or
// packages (no '@/' aliases), and types only from type imports.
import {
  rgb,
  type PDFDocument,
  type PDFFont,
  type PDFImage,
  type PDFPage,
  type RGB,
} from 'pdf-lib';

export type GridKind = 'mi' | 'tian';
export type Placed = { img: PDFImage; width: number; height: number };

// Geometry in pt (A4).
export const PW = 595.28;
export const PH = 841.89;
export const ML = 40;
export const MR = 40;
export const MT = 30;
export const MB = 32;
export const CW = PW - ML - MR;
// Practice rows: 12 cells a row.
export const COLS = 12;
export const GAP = 3;
export const CELL = (CW - GAP * (COLS - 1)) / COLS;
// Stroke-order strip.
export const SB = 36;
export const SGAP = 4;
export const SCOLS = Math.floor((CW + SGAP) / (SB + SGAP));

// Vertical spacing of a character block.
export type Spacing = {
  head: number; // model cell in the header
  headGap: number; // header -> stroke-order label
  lbl: number; // "STROKE ORDER" label
  stripGap: number; // stroke order -> practice rows
  blockGap: number; // between character blocks
};
const REGULAR: Spacing = {
  head: 42,
  headGap: 8,
  lbl: 13,
  stripGap: 6,
  blockGap: 16,
};
// 4 x 2 rows: 4 * 183.4 + 3 * 10 = 763.5 <= 779.9 available (strokes on one strip row).
const COMPACT: Spacing = {
  head: 38,
  headGap: 6,
  lbl: 11,
  stripGap: 5,
  blockGap: 10,
};
// With one or two practice rows the spacing tightens; cells keep their size.
export const spacingFor = (rows: number): Spacing =>
  rows <= 2 ? COMPACT : REGULAR;

const GLYPH_PAD = 0.085; // glyph inset, share of the cell size

export const COLORS = {
  border: rgb(0.85, 0.64, 0.59),
  dash: rgb(0.9, 0.74, 0.7),
  ink: rgb(0.12, 0.1, 0.09),
  prev: rgb(0.86, 0.8, 0.69),
  cur: rgb(0.76, 0.16, 0.12),
  // Traced copies: the app's dark and light ones, and the exports' single shade.
  trace1: rgb(0.66, 0.66, 0.66),
  trace2: rgb(0.84, 0.84, 0.84),
  trace: rgb(0.736, 0.73, 0.727),
  num: rgb(0.69, 0.6, 0.54),
  box: rgb(0.995, 0.97, 0.95),
};

// Text styles (CSS colors: text is rendered by the browser, see shared/pdf/textImage.ts).
export const TEXT = {
  label: '#5a4a3e',
  meaning: '#6f6457',
  words: '#9a8f82',
  tag: '#857a6c',
};

// The header of a character or word: pinyin, meaning and an optional line of words.
export const headerLines = (py: string, en: string, words?: string) => [
  { text: py, size: 13, weight: 700 },
  { text: en, size: 8.8, color: TEXT.meaning },
  ...(words ? [{ text: words, size: 7.4, color: TEXT.words }] : []),
];

// The small capitals over the stroke-order strip.
export const labelLines = (text: string) => [
  {
    text: text.toUpperCase(),
    size: 6.6,
    weight: 700,
    color: TEXT.label,
    spacing: 1.1,
  },
];

// Stroke data is y-up (em box -124..900); pdf-lib's drawSvgPath flips y, so negate it back.
// The data only uses absolute M/L/Q/C/Z, i.e. numbers come in x,y pairs.
const flipY = (d: string) => {
  let i = 0;
  return d.replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi, (n) =>
    i++ % 2 ? String(-Number(n)) : n,
  );
};

// Writing cell with its top-left corner at (x, t): solid border and dashed guides
// (田: cross, 米: cross + diagonals).
export function drawCell(
  page: PDFPage,
  grid: GridKind,
  x: number,
  t: number,
  size: number,
) {
  const y = PH - t - size; // bottom edge
  const guide = (sx: number, sy: number, ex: number, ey: number) =>
    page.drawLine({
      start: { x: sx, y: sy },
      end: { x: ex, y: ey },
      thickness: 0.45,
      color: COLORS.dash,
      dashArray: [1.6, 1.6],
    });
  const h = size / 2;
  guide(x + h, y, x + h, y + size);
  guide(x, y + h, x + size, y + h);
  if (grid === 'mi') {
    guide(x, y, x + size, y + size);
    guide(x, y + size, x + size, y);
  }
  page.drawRectangle({
    x,
    y,
    width: size,
    height: size,
    borderColor: COLORS.border,
    borderWidth: 0.8,
  });
}

// Strokes inside the cell at (x, t), inset by GLYPH_PAD; stroke i in color(i).
export function drawGlyph(
  page: PDFPage,
  strokes: string[],
  color: (i: number) => RGB,
  x: number,
  t: number,
  size: number,
) {
  const pad = size * GLYPH_PAD;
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
}

// A filled, bordered box at (x, t).
export function drawBox(
  page: PDFPage,
  x: number,
  t: number,
  width: number,
  height: number,
) {
  page.drawRectangle({
    x,
    y: PH - t - height,
    width,
    height,
    borderColor: COLORS.border,
    borderWidth: 0.8,
    color: COLORS.box,
  });
}

// A small number in the top-left corner of the cell at (x, t).
export function drawCellNumber(
  page: PDFPage,
  font: PDFFont,
  n: number,
  x: number,
  t: number,
) {
  page.drawText(String(n), {
    x: x + 1.8,
    y: PH - t - 6.4,
    size: 5.2,
    font,
    color: COLORS.num,
  });
}

// An embedded image with its top-left corner at (x, t).
export function drawImage(page: PDFPage, im: Placed, x: number, t: number) {
  page.drawImage(im.img, {
    x,
    y: PH - t - im.height,
    width: im.width,
    height: im.height,
  });
}

// Height of the stroke-order strip of `strokes` strokes, gaps under each row included.
export const stripHeight = (strokes: number) =>
  Math.ceil(strokes / SCOLS) * (SB + SGAP);

// The stroke order from t: earlier strokes in beige, the current one in red, its number
// in the corner. Returns the strip's height (stripHeight).
export function drawStrokeStrip(
  page: PDFPage,
  grid: GridKind,
  font: PDFFont,
  strokes: string[],
  t: number,
): number {
  const n = strokes.length;
  for (let i = 0; i < n; i++) {
    const x = ML + (i % SCOLS) * (SB + SGAP);
    const tt = t + Math.floor(i / SCOLS) * (SB + SGAP);
    drawCell(page, grid, x, tt, SB);
    drawGlyph(
      page,
      strokes.slice(0, i + 1),
      (j) => (j === i ? COLORS.cur : COLORS.prev),
      x,
      tt,
      SB,
    );
    drawCellNumber(page, font, i + 1, x, tt);
  }
  return stripHeight(n);
}

// Height of a character block: header, label, stroke order and practice rows.
export const charBlockHeight = (strokes: number, rows: number, s: Spacing) =>
  s.head +
  s.headGap +
  s.lbl +
  stripHeight(strokes) +
  s.stripGap +
  rows * (CELL + GAP) -
  GAP;

// Practice rows from t, 12 cells each; `trace(col)` gives the strokes and color of a
// traced copy in the first row, if that cell has one.
export function drawPracticeRows(
  page: PDFPage,
  grid: GridKind,
  rows: number,
  t: number,
  trace: (col: number) => { strokes: string[]; color: RGB } | undefined,
) {
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < COLS; col++) {
      const x = ML + col * (CELL + GAP);
      const tt = t + row * (CELL + GAP);
      drawCell(page, grid, x, tt, CELL);
      const copy = row === 0 ? trace(col) : undefined;
      if (copy) drawGlyph(page, copy.strokes, () => copy.color, x, tt, CELL);
    }
}

// "p / N" at the bottom right of every page.
export function drawPageNumbers(pdf: PDFDocument, font: PDFFont): number {
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    const text = `${i + 1} / ${pages.length}`;
    p.drawText(text, {
      x: PW - MR - font.widthOfTextAtSize(text, 7),
      y: 16,
      size: 7,
      font,
      color: COLORS.num,
    });
  });
  return pages.length;
}
