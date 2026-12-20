import {
  decodePDFRawStream,
  PageSizes,
  PDFArray,
  PDFDocument,
  PDFName,
  PDFRawStream,
  PDFRef,
  StandardFonts,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';
import type { DanfeDescriptionLine } from './danfe-description-line.js';

/** Left edge of the text of the description column, as the DANFE drawer places it. */
const COLUMN_X = PageSizes.A4[0] * 0.096 + 4;
const TOLERANCE = 0.5;
/** The standard PDF fonts have no light weight, so the light lines are drawn in grey. */
const LIGHT = '0.4 0.4 0.4 rg';
/** One text block: fill color, position and hexadecimal string, as the drawer writes it. */
const TEXT_BLOCK =
  /[\d.]+ [\d.]+ [\d.]+ rg(\n[^\n]+ Tf\n[^\n]+ TL\n1 0 0 1 ([\d.]+) [\d.]+ Tm\n<([0-9A-Fa-f]*)> Tj)/g;

function contentRefs(page: PDFPage): PDFRef[] {
  const contents = page.node.get(PDFName.of('Contents'));
  const resolved = contents instanceof PDFRef ? page.node.context.lookup(contents) : contents;
  const items = resolved instanceof PDFArray ? resolved.asArray() : [contents];

  return items.filter((item): item is PDFRef => item instanceof PDFRef);
}

/** Recolors, in drawing order, the blocks that match the pending lines. */
function recolor(content: string, pending: DanfeDescriptionLine[], font: PDFFont): string {
  return content.replace(
    TEXT_BLOCK,
    (block: string, rest: string, x: string, hex: string) => {
      if (Math.abs(Number(x) - COLUMN_X) >= TOLERANCE) return block;
      const index = pending.findIndex(
        (line) => font.encodeText(line.text).asString() === hex.toUpperCase(),
      );
      if (index < 0) return block;
      const [line] = pending.splice(0, index + 1).slice(-1);

      return line?.light ? `${LIGHT}${rest}` : block;
    },
  );
}

/**
 * Draws the light lines of the description column of a finished DANFE in grey.
 *
 * The drawer exposes no text styling and bundles its own copy of the PDF library, so the fill
 * color is changed in the content streams of the PDF it returns. Lines are matched in drawing
 * order, by text and by the position of the description column.
 *
 * @param pdf - DANFE as returned by the drawer.
 * @param lines - Lines of the description column, in drawing order.
 * @returns The PDF with the light lines in grey (the same bytes when there is no light line).
 * @example
 * ```ts
 * const pdf = await lightenDanfeLines(await DANFe({ xml }), lines);
 * ```
 */
export async function lightenDanfeLines(
  pdf: Uint8Array,
  lines: readonly DanfeDescriptionLine[],
): Promise<Uint8Array> {
  if (!lines.some((line) => line.light)) return pdf;

  const document = await PDFDocument.load(pdf, { updateMetadata: false });
  const font = await (await PDFDocument.create()).embedFont(StandardFonts.TimesRoman);
  const pending = [...lines];
  for (const page of document.getPages()) {
    for (const ref of contentRefs(page)) {
      const stream = document.context.lookup(ref);
      if (!(stream instanceof PDFRawStream)) continue;
      const content = Buffer.from(decodePDFRawStream(stream).decode()).toString('latin1');
      const recolored = recolor(content, pending, font);
      if (recolored === content) continue;
      document.context.assign(
        ref,
        document.context.flateStream(Buffer.from(recolored, 'latin1')),
      );
    }
  }

  return document.save();
}
