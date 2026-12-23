import { DANFE_PAGE, type DanfeCanvas } from './danfe-canvas.js';
import type { DanfeField } from './danfe-model.js';

/** Height of one row of fields. */
export const DANFE_FIELD_ROW_HEIGHT = 18;
const PADDING = 2.5;
const LABEL_SIZE = 5;
const VALUE_SIZE = 7.5;

/**
 * Draws rows of fields across the page: each one with a gray label above its value.
 *
 * @param canvas - Drawing surface.
 * @param rows - Rows, from top to bottom.
 * @param top - Top of the first row.
 * @returns The bottom of the last row.
 * @example
 * ```ts
 * drawDanfeFields(canvas, [[{ label: 'UF', value: 'SP', width: 1 }]], 100); // 118
 * ```
 */
export function drawDanfeFields(
  canvas: DanfeCanvas,
  rows: readonly (readonly DanfeField[])[],
  top: number,
): number {
  let y = top;
  for (const row of rows) {
    const total = row.reduce((sum, field) => sum + field.width, 0);
    let x: number = DANFE_PAGE.margin;
    for (const field of row) {
      const width =
        ((DANFE_PAGE.width - 2 * DANFE_PAGE.margin) * field.width) / total;
      const inner = { x: x + PADDING, width: width - 2 * PADDING };
      canvas.box({ x, y, width, height: DANFE_FIELD_ROW_HEIGHT });
      canvas.text(
        field.label,
        { ...inner, y: y + 2 },
        { size: LABEL_SIZE, light: true },
      );
      canvas.text(
        field.value,
        { ...inner, y: y + 9 },
        { size: VALUE_SIZE, ...(field.align ? { align: field.align } : {}) },
      );
      x += width;
    }
    y += DANFE_FIELD_ROW_HEIGHT;
  }

  return y;
}
