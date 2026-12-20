import { PDFDocument, StandardFonts } from 'pdf-lib';
import { lightenDanfeLines } from '../../src/canonical/danfe/danfe-light-lines';
import { pdfTextRuns } from '../config/pdf-text-runs';

const COLUMN_X = 595.28 * 0.096 + 4;

async function drawn(
  texts: readonly (readonly [string, number])[],
): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.TimesRoman);
  const page = document.addPage();
  texts.forEach(([text, x], index) => {
    page.drawText(text, { x, y: 800 - index * 10, size: 7, font });
  });

  return document.save();
}

const light = (pdf: Uint8Array) =>
  pdfTextRuns(pdf).map((run) => run.color === '0.4 0.4 0.4');

describe('lightenDanfeLines', () => {
  it('draws only the light lines of the description column in grey', async () => {
    const pdf = await drawn([
      ['CHAPA', COLUMN_X],
      ['ARRUELA', COLUMN_X],
      ['ARRUELA', 300],
    ]);

    const result = await lightenDanfeLines(pdf, [
      { text: 'CHAPA', light: false },
      { text: 'ARRUELA', light: true },
    ]);

    expect(light(result)).toEqual([false, true, false]);
  });

  it('follows the drawing order when a description repeats an item name', async () => {
    const pdf = await drawn([
      ['TUBO', COLUMN_X],
      ['CHAPA', COLUMN_X],
      ['TUBO', COLUMN_X],
    ]);

    const result = await lightenDanfeLines(pdf, [
      { text: 'TUBO', light: false },
      { text: 'CHAPA', light: false },
      { text: 'TUBO', light: true },
    ]);

    expect(light(result)).toEqual([false, false, true]);
  });

  it('returns the same bytes when no line is light', async () => {
    const pdf = await drawn([['CHAPA', COLUMN_X]]);

    await expect(
      lightenDanfeLines(pdf, [{ text: 'CHAPA', light: false }]),
    ).resolves.toBe(pdf);
  });
});
