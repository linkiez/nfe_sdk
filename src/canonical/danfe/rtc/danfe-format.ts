import { danfeDecimal } from './danfe-decimal.js';

const mask = (value: string, pattern: string): string => {
  let index = 0;

  return pattern.replace(/#/g, () => value[index++] ?? '');
};

/** pt-BR texts of the values the NF-e XML carries; a missing value stays empty. */
export const danfeFormat = {
  /** Amount with 2 decimals. */
  money(value: string): string {
    return value ? danfeDecimal.format(danfeDecimal.parse(value)) : '';
  },
  /** Percentage with 2 to 4 decimals, without the symbol. */
  rate(value: string): string {
    return value ? danfeDecimal.format(danfeDecimal.parse(value), 2, 4) : '';
  },
  /** CNPJ (also the alphanumeric one) or CPF. */
  taxId(value: string): string {
    if (value.length === 14) return mask(value, '##.###.###/####-##');

    return value.length === 11 ? mask(value, '###.###.###-##') : value;
  },
  postalCode(value: string): string {
    return value.length === 8 ? mask(value, '#####-###') : value;
  },
  phone(value: string): string {
    if (value.length === 11) return mask(value, '(##) #####-####');

    return value.length === 10 ? mask(value, '(##) ####-####') : value;
  },
  /** Date part of an XML date or date and time, as written by the issuer. */
  date(value: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

    return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
  },
  /** Time part of an XML date and time. */
  time(value: string): string {
    return /T(\d{2}:\d{2}:\d{2})/.exec(value)?.[1] ?? '';
  },
  /** Access key in groups of 4 digits. */
  accessKey(value: string): string {
    return value.replace(/(.{4})(?=.)/g, '$1 ');
  },
  /** Number of the note: `000.000.001`. */
  number(value: string): string {
    return mask(value.padStart(9, '0'), '###.###.###');
  },
} as const;
