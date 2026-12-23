import type { DanfeItemRow } from './danfe-item-row.js';

/** Content of one page. */
export interface DanfePageContent {
  readonly rows: readonly DanfeItemRow[];
  readonly infoLines: readonly string[];
  /** Height reserved for the additional information; zero when the page has none. */
  readonly infoHeight: number;
}

/** Space of the pages, in points. */
export interface DanfePageSpace {
  /** Height left for products and additional information on the first page and on the others. */
  readonly first: number;
  readonly next: number;
  /** Largest height of the additional information while there are products on the page. */
  readonly infoLimit: number;
  readonly infoMinimum: number;
  readonly infoHeight: (lines: number) => number;
  readonly infoCapacity: (height: number) => number;
}

/** Splits off the products that fit, always at least one so that the pages end. */
function takeRows(
  rows: readonly DanfeItemRow[],
  space: number,
  required: boolean,
): number {
  let used = 0;
  let count = 0;
  for (const row of rows) {
    used += row.height;
    if (used > space) break;
    count += 1;
  }

  return count === 0 && required && rows.length > 0 ? 1 : count;
}

/**
 * Distributes products and additional information over the pages. The first page always has the
 * additional information; what does not fit goes to the next pages, after the products.
 *
 * @param rows - Measured products.
 * @param infoLines - Lines of the additional information.
 * @param space - Space of the pages.
 * @returns The pages, at least one.
 * @example
 * ```ts
 * paginateDanfe(rows, lines, space).length; // 2
 * ```
 */
export function paginateDanfe(
  rows: readonly DanfeItemRow[],
  infoLines: readonly string[],
  space: DanfePageSpace,
): DanfePageContent[] {
  const pages: DanfePageContent[] = [];
  let pendingRows = rows;
  let pendingLines = infoLines;
  while (pages.length === 0 || pendingRows.length > 0 || pendingLines.length > 0) {
    const first = pages.length === 0;
    const available = first ? space.first : space.next;
    const hasInfo = first || pendingLines.length > 0;
    const limit =
      pendingRows.length > 0 ? space.infoLimit : available;
    const reserved = hasInfo
      ? Math.min(
          limit,
          Math.max(
            first ? space.infoMinimum : 0,
            space.infoHeight(pendingLines.length),
          ),
        )
      : 0;
    const count = takeRows(pendingRows, available - reserved, !first);
    const taken = pendingRows.slice(0, count);
    const lines = pendingLines.slice(0, space.infoCapacity(reserved));
    pages.push({ rows: taken, infoLines: lines, infoHeight: reserved });
    pendingRows = pendingRows.slice(count);
    pendingLines = pendingLines.slice(lines.length);
  }

  return pages;
}
