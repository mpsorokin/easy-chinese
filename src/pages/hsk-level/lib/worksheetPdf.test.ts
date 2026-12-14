import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import type { CharacterJson } from 'hanzi-writer';
import { hskEntry, wordsWith } from '@/entities/hanzi/model/hsk.ts';
import { charPack } from '@/entities/hanzi/lib/charPack.ts';
import { buildWorksheetPdf } from '@/pages/hsk-level/lib/worksheetPdf.ts';
import type { WorksheetRow } from '@/pages/hsk-level/lib/worksheetPdf.ts';
import type { RenderText } from '@/shared/pdf/index.ts';
import type { PrintOptions } from '@/pages/hsk-level/model/printOptions.ts';
import { t } from '@/shared/i18n/en.ts';

// renderText runs in the browser (canvas); a 1x1 PNG stands in for it here.
const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);
const renderText: RenderText = (lines) =>
  Promise.resolve({ png: PNG, width: 40, height: lines.length * 10 });

const rows = (chars: string): WorksheetRow[] =>
  Array.from(chars).map((c) => {
    const entry = hskEntry(c);
    if (!entry) throw new Error(`not in HSK 1: ${c}`);
    const data = (
      JSON.parse(readFileSync(`public/hanzi/${charPack(c)}`, 'utf8')) as Record<
        string,
        CharacterJson
      >
    )[c];
    if (!data) throw new Error(`no stroke data: ${c}`);
    return { entry, words: wordsWith(c), strokes: data.strokes };
  });

const pageCount = async (chars: string, options: PrintOptions) => {
  const { bytes, pages } = await buildWorksheetPdf(
    rows(chars),
    options,
    renderText,
  );
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(pages);
  return { pages, title: doc.getTitle() };
};

describe('buildWorksheetPdf', () => {
  it('fits three characters with three practice rows on one A4 page', async () => {
    expect(await pageCount('再见明', { rows: 3, grid: 'mi' })).toEqual({
      pages: 1,
      title: 'HSK 1 Writing Worksheet',
    });
    expect(
      (await pageCount('再见明天下了', { rows: 3, grid: 'tian' })).pages,
    ).toBe(2);
  });

  it('fits four characters with two practice rows on one page', async () => {
    expect((await pageCount('男八爸吧', { rows: 2, grid: 'mi' })).pages).toBe(
      1,
    );
    expect(
      (await pageCount('男八爸吧白百班', { rows: 2, grid: 'mi' })).pages,
    ).toBe(2);
    expect(
      (await pageCount('再见明天下', { rows: 1, grid: 'tian' })).pages,
    ).toBe(1);
  });

  it('moves a block that does not fit to the next page', async () => {
    expect((await pageCount('再见明', { rows: 6, grid: 'mi' })).pages).toBe(2);
  });

  it('skips the words line when a character is in no word', async () => {
    const texts: string[] = [];
    const spy: RenderText = (lines, align) => {
      texts.push(...lines.map((line) => line.text));
      return renderText(lines, align);
    };
    const [row] = rows('你');
    expect(row!.words.length).toBeGreaterThan(0);
    const wordsLine = t.printWords(row!.words, '1');

    await buildWorksheetPdf([row!], { rows: 3, grid: 'mi' }, spy);
    expect(texts).toContain(wordsLine);

    texts.length = 0;
    await buildWorksheetPdf(
      [{ ...row!, words: [] }],
      { rows: 3, grid: 'mi' },
      spy,
    );
    expect(texts).not.toContain(wordsLine);
    expect(texts).toContain(row!.entry.en);
  });
});
