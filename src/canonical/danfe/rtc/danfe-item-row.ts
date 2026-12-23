import type { DanfeCanvas, DanfeTextStyle } from './danfe-canvas.js';
import type { DanfeCellLine, DanfeItem } from './danfe-model.js';

/** Columns of the product table, with their widths in points. */
export const DANFE_ITEM_COLUMNS = {
  description: { title: 'DESCRIÇÃO DO PRODUTO / SERVIÇO', width: 125 },
  situation: { title: 'CST / CFOP', width: 44 },
  quantity: { title: 'QTD / UN', width: 45 },
  unitPrice: { title: 'VLR UNIT', width: 48 },
  total: { title: 'VLR TOTAL', width: 52 },
  bases: { title: 'BASES DE CÁLCULO', width: 74 },
  rates: { title: 'ALÍQUOTAS', width: 83 },
  amounts: { title: 'VALOR DOS TRIBUTOS', width: 90.28 },
} as const;

/** Distance between two lines of a product row. */
export const DANFE_ITEM_LINE_HEIGHT = 6.8;
const PADDING = 2.5;
const TEXT = { size: 6 } satisfies DanfeTextStyle;
const LIGHT = { size: 5.5, light: true } satisfies DanfeTextStyle;

/** Texts of the tax cells. */
export const DANFE_TAX_TEXT = { size: 5.5 } satisfies DanfeTextStyle;
/** Space between a label and its value and between two columns of a tax cell. */
export const DANFE_TAX_GAP = 1.5;
export const DANFE_TAX_COLUMN_GAP = 4;

/** Line of the description cell. */
export interface DanfeDescriptionText {
  readonly text: string;
  readonly style: DanfeTextStyle;
}

/** One product ready to draw: the description broken into lines and the height it takes. */
export interface DanfeItemRow {
  readonly item: DanfeItem;
  readonly description: readonly DanfeDescriptionText[];
  readonly height: number;
  /** Whether rates and amounts are printed two by line; large values take a line each. */
  readonly pairedRates: boolean;
  readonly pairedAmounts: boolean;
}

/** Widths of the two columns of a tax cell. */
export function danfeTaxColumns(width: number): readonly [number, number] {
  const inner = width - 2 * PADDING - DANFE_TAX_COLUMN_GAP;

  return [inner * 0.53, inner * 0.47];
}

/** Whether every value fits next to its label when printed two by line. */
function fitsPaired(
  canvas: DanfeCanvas,
  lines: readonly DanfeCellLine[],
  width: number,
): boolean {
  const columns = danfeTaxColumns(width);

  return lines.every(
    (line, index) =>
      canvas.measure(line.label, DANFE_TAX_TEXT) +
        DANFE_TAX_GAP +
        canvas.measure(line.value, DANFE_TAX_TEXT) <=
      columns[index % 2 === 0 ? 0 : 1],
  );
}

/**
 * Breaks the description of a product into lines and measures its row.
 *
 * @param canvas - Surface that measures the texts.
 * @param item - Product to print.
 * @returns The row.
 * @example
 * ```ts
 * measureDanfeItemRow(canvas, item).height; // 32.2
 * ```
 */
export function measureDanfeItemRow(
  canvas: DanfeCanvas,
  item: DanfeItem,
): DanfeItemRow {
  const width = DANFE_ITEM_COLUMNS.description.width - 2 * PADDING;
  const lines = (text: string, style: DanfeTextStyle): DanfeDescriptionText[] =>
    canvas.wrap(text, width, style).map((line) => ({ text: line, style }));
  const description = [
    ...lines(item.description, TEXT),
    ...lines(item.additionalInfo, LIGHT),
    ...lines(item.codes, LIGHT),
  ];
  const pairedRates = fitsPaired(
    canvas,
    item.rates,
    DANFE_ITEM_COLUMNS.rates.width,
  );
  const pairedAmounts = fitsPaired(
    canvas,
    item.amounts,
    DANFE_ITEM_COLUMNS.amounts.width,
  );
  const lineCount = (cell: readonly DanfeCellLine[], paired: boolean) =>
    paired ? Math.ceil(cell.length / 2) : cell.length;
  const count = Math.max(
    description.length,
    item.situation.length,
    2,
    item.bases.length,
    lineCount(item.rates, pairedRates),
    lineCount(item.amounts, pairedAmounts),
  );

  return {
    item,
    description,
    height: count * DANFE_ITEM_LINE_HEIGHT + 2 * PADDING,
    pairedRates,
    pairedAmounts,
  };
}
