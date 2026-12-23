/** Bar and space widths of each Code 128 symbol, from value 0 to the stop symbol (106). */
const SYMBOLS = (
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 ' +
  '221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 ' +
  '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 ' +
  '212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 ' +
  '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 ' +
  '231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 ' +
  '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 ' +
  '112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 ' +
  '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 ' +
  '214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 ' +
  '114131 311141 411131 211412 211214 211232 2331112'
).split(' ');
const START_C = 105;
const TO_SET_B = 100;
const TO_SET_C = 99;
const STOP = 106;
const MODULUS = 103;
/** Set B values are the character codes less this offset. */
const SET_B_OFFSET = 32;

const pairs = (digits: string): number[] =>
  (digits.match(/\d{2}/g) ?? []).map(Number);

/** Symbol values: digit pairs in set C and, when there are letters, only their span in set B. */
function symbolValues(text: string): number[] {
  const first = text.search(/[A-Z]/);
  if (first < 0) return pairs(text);
  const start = first - (first % 2);
  const last = text.length - [...text].reverse().join('').search(/[A-Z]/);
  const end = last + (last % 2);

  return [
    ...pairs(text.slice(0, start)),
    TO_SET_B,
    ...[...text.slice(start, end)].map(
      (char) => char.charCodeAt(0) - SET_B_OFFSET,
    ),
    ...(end < text.length ? [TO_SET_C, ...pairs(text.slice(end))] : []),
  ];
}

/**
 * Encodes an access key in the CODE-128C bar code of the DANFE. The letters of an alphanumeric CNPJ,
 * which set C cannot represent, are written in set B.
 *
 * @param text - Even number of digits and capital letters.
 * @returns Alternating widths of bars and spaces, in modules, starting with a bar.
 * @throws {RangeError} When the text has another character or an odd length.
 * @example
 * ```ts
 * encodeCode128('123456'); // [2, 1, 1, 2, 3, 2, ...]
 * ```
 */
export function encodeCode128(text: string): number[] {
  if (!/^([0-9A-Z]{2})+$/.test(text)) {
    throw new RangeError(
      'CODE-128 of the DANFE encodes an even number of digits and letters.',
    );
  }
  const values = symbolValues(text);
  const check =
    values.reduce((sum, value, index) => sum + value * (index + 1), START_C) %
    MODULUS;

  return [START_C, ...values, check, STOP].flatMap((value) =>
    Array.from(SYMBOLS[value] ?? '', Number),
  );
}
