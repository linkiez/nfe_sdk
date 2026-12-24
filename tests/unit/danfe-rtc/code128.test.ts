import {
  BarcodeFormat,
  BinaryBitmap,
  Code128Reader,
  GlobalHistogramBinarizer,
  RGBLuminanceSource,
} from '@zxing/library';
import { encodeCode128 } from '../../../src/canonical/danfe/rtc/code128';

const MODULE_PIXELS = 3;
const QUIET_PIXELS = 40;
const HEIGHT = 30;

/** Paints the bars and reads them back with an independent decoder. */
function scan(widths: readonly number[]): string {
  const row = [
    ...Array<number>(QUIET_PIXELS).fill(255),
    ...widths.flatMap((width, index) =>
      Array<number>(width * MODULE_PIXELS).fill(index % 2 === 0 ? 0 : 255),
    ),
    ...Array<number>(QUIET_PIXELS).fill(255),
  ];
  const pixels = Uint8ClampedArray.from(
    Array.from({ length: HEIGHT }, () => row).flat(),
  );
  const result = new Code128Reader().decode(
    new BinaryBitmap(
      new GlobalHistogramBinarizer(
        new RGBLuminanceSource(pixels, row.length, HEIGHT),
      ),
    ),
  );
  expect(result.getBarcodeFormat()).toBe(BarcodeFormat.CODE_128);

  return result.getText();
}

describe('encodeCode128', () => {
  it('encodes the access key in set C, two digits by symbol', () => {
    const key = '35270111222333000181550010000000011000000010';
    const widths = encodeCode128(key);

    expect(scan(widths)).toBe(key);
    // Start, 22 pairs and check digit of 11 modules each, and the stop of 13.
    expect(widths.reduce((sum, width) => sum + width, 0)).toBe(24 * 11 + 13);
  });

  it.each([
    ['in the middle', '35270112ABC34501DE35550010000000011000000010'],
    [
      'starting at an odd position',
      '3527011A222333000181550010000000011000000010',
    ],
  ])('encodes a key with letters of the CNPJ %s', (_name, key) => {
    expect(scan(encodeCode128(key))).toBe(key);
  });

  it.each([['123'], [''], ['12-4'], ['12ab']])('refuses "%s"', (text) => {
    expect(() => encodeCode128(text)).toThrow(RangeError);
  });
});
