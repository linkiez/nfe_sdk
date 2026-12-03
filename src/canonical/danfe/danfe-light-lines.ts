import { AsyncLocalStorage } from 'node:async_hooks';
import { PageSizes, PDFPage, rgb } from 'pdf-lib';
import type { DanfeDescriptionLine } from './danfe-description-line.js';

/** Left edge of the text of the description column, as the DANFE drawer places it. */
const COLUMN_X = PageSizes.A4[0] * 0.096 + 4;
const TOLERANCE = 0.5;
/** The standard PDF fonts have no light weight, so the light lines are drawn in grey. */
const LIGHT = rgb(0.4, 0.4, 0.4);

const rendering = new AsyncLocalStorage<DanfeDescriptionLine[]>();
let installed = false;

/** Wraps `PDFPage.drawText` once; it only acts inside {@link drawWithLightLines}. */
function install(): void {
  if (installed) return;
  installed = true;
  const drawText = PDFPage.prototype.drawText;
  PDFPage.prototype.drawText = function drawDanfeText(this: PDFPage, text, options) {
    const pending = rendering.getStore();
    const inColumn =
      options?.x !== undefined && Math.abs(options.x - COLUMN_X) < TOLERANCE;
    const index = pending && inColumn ? pending.findIndex((line) => line.text === text) : -1;
    if (!pending || index < 0) {
      drawText.call(this, text, options);
      return;
    }
    const [line] = pending.splice(0, index + 1).slice(-1);
    drawText.call(this, text, line?.light ? { ...options, color: LIGHT } : options);
  };
}

/**
 * Runs a DANFE drawing with the given lines of the description column drawn lighter.
 *
 * The drawer exposes no text styling, so `PDFPage.drawText` is intercepted for the duration of
 * the call only (scoped by `AsyncLocalStorage`, so concurrent renderings do not interfere). Lines
 * are matched in drawing order, by text and by the position of the description column.
 *
 * @param lines - Lines of the description column, in drawing order.
 * @param draw - The drawing to run.
 * @returns Whatever `draw` resolves to.
 * @example
 * ```ts
 * const pdf = await drawWithLightLines(lines, () => DANFe({ xml }));
 * ```
 */
export function drawWithLightLines<T>(
  lines: readonly DanfeDescriptionLine[],
  draw: () => Promise<T>,
): Promise<T> {
  install();

  return rendering.run([...lines], draw);
}
