import { danfeDecimal } from '../../../src/canonical/danfe/rtc/danfe-decimal';

const { parse, format, share, multiply, divide } = danfeDecimal;

describe('danfeDecimal', () => {
  it.each([
    ['1234567.89', '1.234.567,89'],
    ['0.005', '0,01'],
    ['-12.345', '-12,35'],
    ['', '0,00'],
    [undefined, '0,00'],
    ['abc', '0,00'],
  ])('writes %s as %s', (value, expected) => {
    expect(format(parse(value))).toBe(expected);
  });

  it('keeps between the minimum and the maximum of decimals', () => {
    expect(format(parse('10.8610000000'), 2, 10)).toBe('10,861');
    expect(format(parse('10'), 2, 10)).toBe('10,00');
    expect(format(parse('3'), 0)).toBe('3');
  });

  it('rounds half up when it shares, multiplies and divides', () => {
    expect(format(share(parse('0.10'), parse('1'), parse('4')))).toBe('0,03');
    expect(format(multiply(parse('0.5'), parse('0.01')))).toBe('0,01');
    expect(format(divide(parse('2'), parse('3'), 4), 4)).toBe('0,6667');
  });
});
