import {
  DANFE_PAGE,
  type DanfeBox,
  type DanfeCanvas,
} from './danfe-canvas.js';
import {
  DANFE_ITEM_COLUMNS,
  DANFE_ITEM_LINE_HEIGHT,
  DANFE_TAX_COLUMN_GAP,
  DANFE_TAX_GAP,
  DANFE_TAX_TEXT,
  danfeTaxColumns,
  type DanfeItemRow,
} from './danfe-item-row.js';
import type { DanfeCellLine } from './danfe-model.js';
import { DANFE_TITLE_HEIGHT, drawDanfeTitle } from './draw-danfe-title.js';

const HEADING_HEIGHT = 11;
const PADDING = 2.5;
const TEXT_SIZE = 6;
type ColumnName = keyof typeof DANFE_ITEM_COLUMNS;
type Columns = Readonly<Record<ColumnName, DanfeBox>>;

/** Height of the title and column names of the product table. */
export const DANFE_ITEMS_HEADING_HEIGHT = DANFE_TITLE_HEIGHT + HEADING_HEIGHT;

function columnsAt(y: number, height: number): Columns {
  let x: number = DANFE_PAGE.margin;
  const entries = Object.entries(DANFE_ITEM_COLUMNS).map(([name, column]) => {
    const box: DanfeBox = { x, y, width: column.width, height };
    x += column.width;

    return [name, box] as const;
  });

  return Object.fromEntries(entries) as Columns;
}

/** Draws `label value` lines, the labels in gray on the left and the values on the right. */
function drawCellLines(
  canvas: DanfeCanvas,
  lines: readonly DanfeCellLine[],
  box: DanfeBox,
): void {
  lines.forEach((line, index) => {
    const y = box.y + PADDING + index * DANFE_ITEM_LINE_HEIGHT;
    const labelWidth = canvas.measure(line.label, DANFE_TAX_TEXT) + DANFE_TAX_GAP;
    canvas.text(
      line.label,
      { x: box.x, y, width: labelWidth },
      { ...DANFE_TAX_TEXT, light: true },
    );
    canvas.text(
      line.value,
      { x: box.x + labelWidth, y, width: box.width - labelWidth },
      { ...DANFE_TAX_TEXT, align: 'right' },
    );
  });
}

/** Lines of a tax cell: two by line (1st and 2nd, 3rd and 4th...) or, when large, one by line. */
function drawTaxLines(
  canvas: DanfeCanvas,
  lines: readonly DanfeCellLine[],
  box: DanfeBox,
  paired: boolean,
): void {
  const x = box.x + PADDING;
  if (!paired) {
    drawCellLines(canvas, lines, { ...box, x, width: box.width - 2 * PADDING });
    return;
  }
  const [left, right] = danfeTaxColumns(box.width);
  drawCellLines(
    canvas,
    lines.filter((_line, index) => index % 2 === 0),
    { ...box, x, width: left },
  );
  drawCellLines(
    canvas,
    lines.filter((_line, index) => index % 2 === 1),
    { ...box, x: x + left + DANFE_TAX_COLUMN_GAP, width: right },
  );
}

function drawRow(canvas: DanfeCanvas, row: DanfeItemRow, top: number): void {
  const columns = columnsAt(top, row.height);
  for (const box of Object.values(columns)) canvas.box(box);
  const inside = (box: DanfeBox): DanfeBox => ({
    ...box,
    x: box.x + PADDING,
    width: box.width - 2 * PADDING,
  });
  const { item } = row;
  row.description.forEach((line, index) =>
    canvas.text(
      line.text,
      {
        ...inside(columns.description),
        y: top + PADDING + index * DANFE_ITEM_LINE_HEIGHT,
      },
      line.style,
    ),
  );
  drawCellLines(canvas, item.situation, inside(columns.situation));
  const value = (name: ColumnName, text: string, line = 0, light = false) =>
    canvas.text(
      text,
      {
        ...inside(columns[name]),
        y: top + PADDING + line * DANFE_ITEM_LINE_HEIGHT,
      },
      { size: TEXT_SIZE, light, align: line === 0 ? 'right' : 'center' },
    );
  value('quantity', item.quantity);
  value('quantity', item.unit, 1, true);
  value('unitPrice', item.unitPrice);
  value('total', item.total);
  drawCellLines(canvas, item.bases, inside(columns.bases));
  drawTaxLines(canvas, item.rates, columns.rates, row.pairedRates);
  drawTaxLines(canvas, item.amounts, columns.amounts, row.pairedAmounts);
}

/**
 * Draws the product table of one page.
 *
 * @param canvas - Drawing surface.
 * @param rows - Products of the page.
 * @param top - Top of the table.
 * @returns The bottom of the table.
 * @example
 * ```ts
 * drawDanfeItems(canvas, page.rows, top);
 * ```
 */
export function drawDanfeItems(
  canvas: DanfeCanvas,
  rows: readonly DanfeItemRow[],
  top: number,
): number {
  let y = drawDanfeTitle(canvas, 'DADOS DOS PRODUTOS / SERVIÇOS', top);
  const headings = columnsAt(y, HEADING_HEIGHT);
  for (const [name, box] of Object.entries(headings)) {
    canvas.box(box);
    canvas.text(
      DANFE_ITEM_COLUMNS[name as ColumnName].title,
      { x: box.x + 1.5, y: y + 3, width: box.width - 3 },
      { size: 5.5, bold: true, align: 'center' },
    );
  }
  y += HEADING_HEIGHT;
  for (const row of rows) {
    drawRow(canvas, row, y);
    y += row.height;
  }

  return y;
}
