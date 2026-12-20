import { inflateSync } from 'node:zlib';

/** One string drawn in a PDF and the fill color in force when it was drawn. */
export interface PdfTextRun {
  /** Drawn string (single-byte encoding of the standard fonts). */
  readonly text: string;
  /** RGB operands of the last `rg` operator before the string, e.g. `0 0 0`. */
  readonly color: string;
}

/**
 * Lists the strings drawn with the standard fonts: every `<hex> Tj` of the content streams.
 *
 * @param pdf - PDF bytes.
 * @returns The drawn strings, in drawing order.
 */
export function pdfTextRuns(pdf: Uint8Array): PdfTextRun[] {
  const raw = Buffer.from(pdf).toString('latin1');
  const runs: PdfTextRun[] = [];
  for (const [, body = ''] of raw.matchAll(
    /stream\r?\n([\s\S]*?)\r?\nendstream/g,
  )) {
    let content: string;
    try {
      content = inflateSync(Buffer.from(body, 'latin1')).toString('latin1');
    } catch {
      continue;
    }
    let color = '';
    for (const [, rgb, hex] of content.matchAll(
      /([\d.]+ [\d.]+ [\d.]+) rg\b|<([0-9A-Fa-f]*)>\s*Tj/g,
    )) {
      if (rgb !== undefined) color = rgb;
      else
        runs.push({
          text: Buffer.from(hex ?? '', 'hex').toString('latin1'),
          color,
        });
    }
  }

  return runs;
}
