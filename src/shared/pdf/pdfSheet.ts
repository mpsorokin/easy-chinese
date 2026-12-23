// The printed reports (lesson results, activity): A4 pages in the app's look, filled from the
// top down. All text is rendered by the browser (`renderText`, system fonts: hanzi, pinyin,
// stars) and embedded as images; lines, bars and boxes are drawn with pdf-lib.
// pdf-lib is passed in by the builder, so it still loads only when something is printed.
import type { PDFPage } from 'pdf-lib';
import { A4, pdfTextImages, type PlacedImage } from './pdfImages.ts';
import type { RenderText } from './textImage.ts';

type PdfLib = Pick<typeof import('pdf-lib'), 'PDFDocument' | 'rgb'>;

// Margins in pt; `bottom` leaves room for the footer.
export const SHEET = {
  left: 40,
  top: 40,
  bottom: 46,
  right: A4.width - 40,
  width: A4.width - 80,
} as const;

// The worksheet palette: warm ink on paper, the app's red as the accent.
const HEX = {
  ink: '#1f1a17',
  muted: '#6f6457',
  faint: '#9a8f82',
  accent: '#c2412d',
  accentSoft: '#fbe7e1',
  line: '#e6dcd3',
  stripe: '#faf6f2',
  tile: '#fdf8f5',
  green: '#2f7d4f',
  greenSoft: '#e3f1e8',
  amber: '#a8650f',
  amberSoft: '#fbefd9',
  grey: '#8a8076',
  greySoft: '#efebe7',
} as const;
export type Tone = keyof typeof HEX;
export type SheetLine = {
  text: string;
  size: number;
  tone?: Tone;
  weight?: number;
  spacing?: number;
};

// The scale that fits an image into maxWidth (never enlarged).
const fit = (im: PlacedImage, maxWidth = Infinity) =>
  Math.min(1, maxWidth / im.width);

export async function createPdfSheet(
  { PDFDocument, rgb }: PdfLib,
  renderText: RenderText,
  { title, brand }: { title: string; brand: string },
) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title, { showInWindowTitleBar: true });
  pdf.setLanguage('en');
  pdf.setCreator(brand);

  const color = (tone: Tone) => {
    const n = Number.parseInt(HEX[tone].slice(1), 16);
    return rgb(
      ((n >> 16) & 255) / 255,
      ((n >> 8) & 255) / 255,
      (n & 255) / 255,
    );
  };

  // Same text -> same embedded image (status labels and stars repeat a lot).
  const images = pdfTextImages(pdf, renderText);
  const lines = (list: readonly SheetLine[], align?: 'left' | 'right') =>
    images(
      list.map(({ tone = 'ink', ...line }) => ({ ...line, color: HEX[tone] })),
      align,
    );
  const text = (
    value: string,
    size: number,
    tone?: Tone,
    weight?: number,
    spacing?: number,
  ) =>
    lines([
      {
        text: value,
        size,
        ...(tone ? { tone } : {}),
        ...(weight ? { weight } : {}),
        ...(spacing ? { spacing } : {}),
      },
    ]);

  let page: PDFPage = pdf.addPage([A4.width, A4.height]);
  // Where the next thing goes, from the top of the page.
  const cursor = { top: SHEET.top as number };

  // Starts a new page unless `height` more fits on this one.
  const ensure = (height: number) => {
    if (
      cursor.top <= SHEET.top ||
      cursor.top + height <= A4.height - SHEET.bottom
    )
      return false;
    page = pdf.addPage([A4.width, A4.height]);
    cursor.top = SHEET.top;
    return true;
  };

  // An image at (x, y), scaled down to maxWidth when needed; returns its drawn size.
  const place = (im: PlacedImage, x: number, y: number, maxWidth?: number) => {
    const k = fit(im, maxWidth);
    const width = im.width * k;
    const height = im.height * k;
    page.drawImage(im.img, { x, y: A4.height - y - height, width, height });
    return { width, height };
  };
  // The same, centred vertically in a row of height h.
  const placeMiddle = (
    im: PlacedImage,
    x: number,
    y: number,
    h: number,
    max?: number,
  ) => place(im, x, y + (h - im.height * fit(im, max)) / 2, max);

  const box = (
    x: number,
    y: number,
    width: number,
    height: number,
    fill?: Tone,
    border?: Tone,
    radius = 4,
  ) => {
    const r = Math.min(radius, width / 2, height / 2);
    const path =
      `M ${r} 0 H ${width - r} Q ${width} 0 ${width} ${r} V ${height - r} ` +
      `Q ${width} ${height} ${width - r} ${height} H ${r} Q 0 ${height} 0 ${height - r} ` +
      `V ${r} Q 0 0 ${r} 0 Z`;
    page.drawSvgPath(path, {
      x,
      y: A4.height - y,
      ...(fill ? { color: color(fill) } : {}),
      ...(border ? { borderColor: color(border), borderWidth: 0.7 } : {}),
    });
  };
  const hline = (y: number, tone: Tone = 'line') =>
    page.drawLine({
      start: { x: SHEET.left, y: A4.height - y },
      end: { x: SHEET.right, y: A4.height - y },
      thickness: 0.6,
      color: color(tone),
    });

  // The brand, a line on the right (the date) and the heading of the first page.
  const header = async (heading: string, note: string) => {
    const { left, right } = SHEET;
    place(
      await text(brand.toUpperCase(), 8, 'accent', 700, 1.4),
      left,
      cursor.top,
    );
    const im = await lines([{ text: note, size: 8.5, tone: 'muted' }], 'right');
    place(im, right - im.width, cursor.top + 2);
    cursor.top += 14;
    place(await text(heading, 24, 'ink', 700), left, cursor.top);
    cursor.top += 38;
  };

  // A row of figures with their labels.
  const tiles = async (
    list: readonly { value: string; label: string; alert?: boolean }[],
  ) => {
    const gap = 10;
    const height = 52;
    const width = (SHEET.width - gap * (list.length - 1)) / list.length;
    for (const [i, { value, label, alert }] of list.entries()) {
      const x = SHEET.left + i * (width + gap);
      box(
        x,
        cursor.top,
        width,
        height,
        alert ? 'accentSoft' : 'tile',
        alert ? 'accent' : 'line',
        6,
      );
      place(
        await text(value, 17, alert ? 'accent' : 'ink', 700),
        x + 10,
        cursor.top + 9,
        width - 20,
      );
      place(
        await text(label.toUpperCase(), 6.4, 'muted', 700, 0.8),
        x + 10,
        cursor.top + 34,
        width - 20,
      );
    }
    cursor.top += height + 26;
  };

  // The footer of every page ("page n of N"), and the file.
  const finish = async (footer: (page: number, pages: number) => string) => {
    const pages = pdf.getPages();
    for (const [i, p] of pages.entries()) {
      const im = await lines(
        [{ text: footer(i + 1, pages.length), size: 7, tone: 'faint' }],
        'right',
      );
      p.drawLine({
        start: { x: SHEET.left, y: 30 },
        end: { x: SHEET.right, y: 30 },
        thickness: 0.5,
        color: color('line'),
      });
      p.drawImage(im.img, {
        x: SHEET.right - im.width,
        y: 16,
        width: im.width,
        height: im.height,
      });
    }
    return { bytes: await pdf.save(), pages: pages.length };
  };

  return {
    cursor,
    text,
    lines,
    ensure,
    place,
    placeMiddle,
    box,
    hline,
    header,
    tiles,
    finish,
  };
}
