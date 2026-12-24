const SCALE = 10;
const ONE = 10n ** BigInt(SCALE);

function divideRounded(numerator: bigint, divisor: bigint): bigint {
  const negative = numerator < 0n !== divisor < 0n;
  const top = numerator < 0n ? -numerator : numerator;
  const bottom = divisor < 0n ? -divisor : divisor;
  const quotient = (top * 2n + bottom) / (bottom * 2n);

  return negative ? -quotient : quotient;
}

function round(value: bigint, places: number): bigint {
  const step = 10n ** BigInt(SCALE - places);

  return divideRounded(value, step) * step;
}

/** Exact decimals of the DANFE: integers scaled by 10^10, so no value passes through a float. */
export const danfeDecimal = {
  /** Scaled value of an XML decimal; zero when it is missing. */
  parse(value: string | undefined): bigint {
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(value?.trim() ?? '');
    if (!match) return 0n;
    const scaled =
      BigInt(match[2] ?? '0') * ONE +
      BigInt((match[3] ?? '').slice(0, SCALE).padEnd(SCALE, '0'));

    return match[1] ? -scaled : scaled;
  },
  /** `value × part ÷ whole`, rounded half up to 2 decimals. */
  share(value: bigint, part: bigint, whole: bigint): bigint {
    return round(divideRounded(value * part, whole), 2);
  },
  /** `a × b`, rounded half up to 2 decimals. */
  multiply(a: bigint, b: bigint): bigint {
    return round(divideRounded(a * b, ONE), 2);
  },
  /** `a ÷ b`, rounded half up to a number of decimals. */
  divide(a: bigint, b: bigint, places: number): bigint {
    return round(divideRounded(a * ONE, b), places);
  },
  /** pt-BR text with at least `min` and at most `max` decimals. */
  format(value: bigint, min = 2, max = min): string {
    const rounded = round(value, max);
    const digits = (rounded < 0n ? -rounded : rounded)
      .toString()
      .padStart(SCALE + 1, '0');
    const integer = digits
      .slice(0, -SCALE)
      .replace(/\B(?=(\d{3})+$)/g, '.');
    let decimals = digits.slice(-SCALE).slice(0, max);
    while (decimals.length > min && decimals.endsWith('0')) {
      decimals = decimals.slice(0, -1);
    }

    return `${rounded < 0n ? '-' : ''}${integer}${decimals ? `,${decimals}` : ''}`;
  },
} as const;
