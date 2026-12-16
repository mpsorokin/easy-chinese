// Builds the HSK writing worksheet as an A4 PDF. Per character: a header with the model
// in a grid cell, pinyin, meaning, HSK words and stroke count; a stroke-order strip;
// then practice rows, the first starting with traced copies.
// Characters are vector paths from stroke data. Header text is rendered by the browser
// (`renderText`, system fonts, so tone marks and Chinese words work) and embedded as
// images; numbers use the built-in Helvetica, so no font is embedded.
// Layout follows the original single-file worksheet: three characters with three
// practice rows fit one page. With one or two practice rows the spacing tightens
// (cells keep their size), so five or four characters fit a page.
import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { PDFFont, PDFPage } from 'pdf-lib';
import type { HskChar } from '@/entities/hanzi/index.ts';
import { t } from '@/shared/i18n/index.ts';
import type { PrintOptions } from '@/pages/hsk-level/model/printOptions.ts';
import {
  pdfTextImages,
  type PlacedImage,
  type RenderText,
} from '@/shared/pdf/index.ts';
import {
  COLORS,
  MB,
  ML,
  MR,
  MT,
  PH,
  PW,
  TEXT,
  charBlockHeight,
  drawCell,
  drawGlyph,
  drawImage,
  drawPageNumbers,
  drawPracticeRows,
  drawStrokeStrip,
  headerLines,
  labelLines,
  spacingFor,
  type Spacing,
} from '@/pages/hsk-level/lib/worksheetDraw.ts';

// words: HSK words with the character, printed under its meaning.
export type WorksheetRow = {
  entry: HskChar;
  words: string[];
  strokes: string[];
};

export async function buildWorksheetPdf(
  rows: WorksheetRow[],
  options: PrintOptions,
  renderText: RenderText,
  level = '1',
): Promise<{ bytes: Uint8Array; pages: number }> {
  const pdf = await PDFDocument.create();
  const helvetica = await pdf.embedFont(StandardFonts.Helvetica);
  pdf.setTitle(t.pdfTitle(level), { showInWindowTitleBar: true });
  pdf.setLanguage('en');

  // Same text -> same embedded image (the label and the stroke-count tags repeat).
  const image = pdfTextImages(pdf, renderText);
  const label = await image(labelLines(t.printStrokeOrder));

  const spacing = spacingFor(options.rows);
  let page = pdf.addPage([PW, PH]);
  let top = MT;
  for (const row of rows) {
    const height = charBlockHeight(row.strokes.length, options.rows, spacing);
    if (top > MT && top + height > PH - MB) {
      page = pdf.addPage([PW, PH]);
      top = MT;
    }
    const { entry, words, strokes } = row;
    const header = await image(
      headerLines(
        entry.py,
        entry.en,
        words.length ? t.printWords(words, level) : undefined,
      ),
    );
    const tag = await image(
      [
        {
          text: t.printTag(strokes.length, level).toUpperCase(),
          size: 7,
          color: TEXT.tag,
          spacing: 0.9,
        },
      ],
      'right',
    );
    drawBlock(page, row, options, spacing, top, {
      header,
      tag,
      label,
      helvetica,
    });
    top += height + spacing.blockGap;
  }

  const pages = drawPageNumbers(pdf, helvetica);
  return { bytes: await pdf.save(), pages };
}

function drawBlock(
  page: PDFPage,
  { strokes }: WorksheetRow,
  { rows, grid }: PrintOptions,
  s: Spacing,
  top: number,
  r: {
    header: PlacedImage;
    tag: PlacedImage;
    label: PlacedImage;
    helvetica: PDFFont;
  },
) {
  // Header: model, text block centered on it, stroke-count tag on the right.
  let t = top;
  drawCell(page, grid, ML, t, s.head);
  drawGlyph(page, strokes, () => COLORS.ink, ML, t, s.head);
  drawImage(
    page,
    r.header,
    ML + s.head + 10,
    t + s.head / 2 - r.header.height / 2,
  );
  drawImage(
    page,
    r.tag,
    PW - MR - r.tag.width,
    t + s.head / 2 - r.tag.height / 2,
  );
  t += s.head + s.headGap;

  drawImage(page, r.label, ML, t);
  t += s.lbl;
  t += drawStrokeStrip(page, grid, r.helvetica, strokes, t) + s.stripGap;

  // Practice rows; the first starts with three dark and two light traced copies.
  drawPracticeRows(page, grid, rows, t, (col) =>
    col < 5
      ? { strokes, color: col < 3 ? COLORS.trace1 : COLORS.trace2 }
      : undefined,
  );
}
