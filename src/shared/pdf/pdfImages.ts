// Text drawn into a PDF as images (see textImage.ts), shared by the PDF builders.
// Type-only pdf-lib imports: pdf-lib itself still loads only with a builder.
import type { PDFDocument, PDFImage } from 'pdf-lib';
import type { RenderText, TextLine } from './textImage.ts';

// A4 in pt.
export const A4 = { width: 595.28, height: 841.89 } as const;

// An embedded image and its size in pt.
export type PlacedImage = { img: PDFImage; width: number; height: number };

// Renders and embeds text lines; the same text is rendered and embedded once.
export function pdfTextImages(pdf: PDFDocument, renderText: RenderText) {
  const images = new Map<string, Promise<PlacedImage>>();
  return (
    lines: TextLine[],
    align: 'left' | 'right' = 'left',
  ): Promise<PlacedImage> => {
    const key = JSON.stringify([lines, align]);
    let img = images.get(key);
    if (!img) {
      img = renderText(lines, align).then(async (rendered) => ({
        img: await pdf.embedPng(rendered.png),
        width: rendered.width,
        height: rendered.height,
      }));
      images.set(key, img);
    }
    return img;
  };
}
