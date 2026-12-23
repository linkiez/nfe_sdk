import type { DanfeItemRow } from '../../../src/canonical/danfe/rtc/danfe-item-row';
import { paginateDanfe } from '../../../src/canonical/danfe/rtc/paginate-danfe';

const row = (height: number): DanfeItemRow => ({ height }) as DanfeItemRow;
const rows = (count: number, height = 10): DanfeItemRow[] =>
  Array.from({ length: count }, () => row(height));
const lines = (count: number): string[] =>
  Array.from({ length: count }, (_empty, index) => `line ${index}`);
const space = {
  first: 100,
  next: 200,
  infoLimit: 60,
  infoMinimum: 40,
  infoHeight: (count: number) => count * 5,
  infoCapacity: (height: number) => Math.floor(height / 5),
};
const shape = (rowCount: number, lineCount: number): [number, number][] =>
  paginateDanfe(rows(rowCount), lines(lineCount), space).map((page) => [
    page.rows.length,
    page.infoLines.length,
  ]);

describe('paginateDanfe', () => {
  it('keeps a small note on one page', () => {
    expect(shape(6, 3)).toEqual([[6, 3]]);
  });

  it('continues the products on the next pages', () => {
    expect(shape(30, 3)).toEqual([
      [6, 3],
      [20, 0],
      [4, 0],
    ]);
  });

  it('continues the additional information after the products', () => {
    expect(shape(2, 70)).toEqual([
      [2, 12],
      [0, 40],
      [0, 18],
    ]);
  });

  it('puts a product taller than the page on a page of its own', () => {
    const pages = paginateDanfe([row(500), row(10)], [], space);

    expect(pages.map((page) => page.rows.length)).toEqual([0, 1, 1]);
  });
});
