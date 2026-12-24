import { DANFE_PAGE, type DanfeCanvas } from './danfe-canvas.js';

/** Height of the title of a block. */
export const DANFE_TITLE_HEIGHT = 10;

/**
 * Draws the title bar of a block.
 *
 * @param canvas - Drawing surface.
 * @param title - Title in capital letters.
 * @param top - Top of the bar.
 * @param area - Horizontal position; the whole page by default.
 * @returns The bottom of the bar.
 * @example
 * ```ts
 * drawDanfeTitle(canvas, 'TOTAL DO IBS / CBS / IS', 100); // 110
 * ```
 */
export function drawDanfeTitle(
  canvas: DanfeCanvas,
  title: string,
  top: number,
  area: { readonly x: number; readonly width: number } = {
    x: DANFE_PAGE.margin,
    width: DANFE_PAGE.width - 2 * DANFE_PAGE.margin,
  },
): number {
  canvas.box({ ...area, y: top, height: DANFE_TITLE_HEIGHT }, true);
  canvas.text(
    title,
    { x: area.x + 2.5, y: top + 2, width: area.width - 5 },
    { size: 6.5, bold: true },
  );

  return top + DANFE_TITLE_HEIGHT;
}
