import { PDFDocument, PDFPage, StandardFonts } from 'pdf-lib';
import { drawWithLightLines } from '../../src/canonical/danfe/danfe-light-lines';

const COLUMN_X = 595.28 * 0.096 + 4;

describe('drawWithLightLines', () => {
  const drawn = jest.spyOn(PDFPage.prototype, 'drawText');

  beforeEach(() => drawn.mockClear());

  async function page() {
    const document = await PDFDocument.create();
    const font = await document.embedFont(StandardFonts.TimesRoman);

    return { page: document.addPage(), font };
  }

  it('draws only the light lines of the description column in a lighter stroke', async () => {
    const { page: target, font } = await page();

    await drawWithLightLines(
      [
        { text: 'CHAPA', light: false },
        { text: 'ARRUELA', light: true },
      ],
      async () => {
        target.drawText('CHAPA', { x: COLUMN_X, y: 10, size: 7, font });
        target.drawText('ARRUELA', { x: COLUMN_X, y: 20, size: 7, font });
        target.drawText('ARRUELA', { x: 300, y: 20, size: 7, font });
      },
    );

    expect(drawn.mock.calls.map(([, options]) => options?.color !== undefined)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('follows the drawing order when a description repeats an item name', async () => {
    const { page: target, font } = await page();

    await drawWithLightLines(
      [
        { text: 'TUBO', light: false },
        { text: 'CHAPA', light: false },
        { text: 'TUBO', light: true },
      ],
      async () => {
        for (const text of ['TUBO', 'CHAPA', 'TUBO']) {
          target.drawText(text, { x: COLUMN_X, y: 10, size: 7, font });
        }
      },
    );

    expect(drawn.mock.calls.map(([, options]) => options?.color !== undefined)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('leaves drawing untouched outside a DANFE rendering', async () => {
    const { page: target, font } = await page();

    target.drawText('ARRUELA', { x: COLUMN_X, y: 20, size: 7, font });

    expect(drawn.mock.calls[0]?.[1]?.color).toBeUndefined();
  });
});
