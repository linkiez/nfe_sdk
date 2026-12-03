import type { DanfeDescriptionLine } from './danfe-description-line.js';

/** Not split by the drawer (it wraps on plain spaces) and trimmed away from the drawn line. */
const FILLER = '\u00a0';

/** Same wrapping the DANFE drawer applies: words split on spaces, lines kept untrimmed. */
function wrap(text: string, fits: (line: string) => boolean): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const candidate = `${line}${word} `;
    if (!fits(candidate) && line !== '') {
      lines.push(line);
      line = `${word} `;
    } else {
      line = candidate;
    }
  }
  if (line.trim() !== '') lines.push(line);

  return lines;
}

const collapse = (text: string): string => text.split(/\s+/).filter(Boolean).join(' ');

/**
 * Lays out the description cell of a DANFE item: the product description followed, on a new
 * line, by the additional information of the item.
 *
 * The drawer wraps only on spaces and has no line break, so the last line of the description is
 * filled with non-breaking spaces until no other word fits, which pushes the additional
 * information to the next line.
 *
 * @param description - Product description (`xProd`).
 * @param additionalInfo - Additional information of the item (`infAdProd`); may be empty.
 * @param fits - Whether a line fits the description column at the drawing font and size.
 * @returns The text to hand to the drawer and the lines it will draw, in order.
 * @example
 * ```ts
 * layoutDanfeItemDescription('CHAPA 3MM', 'ARRUELA 7120', (line) => line.length <= 20).lines;
 * // [{ text: 'CHAPA 3MM', light: false }, { text: 'ARRUELA 7120', light: true }]
 * ```
 */
export function layoutDanfeItemDescription(
  description: string,
  additionalInfo: string,
  fits: (line: string) => boolean,
): { readonly text: string; readonly lines: readonly DanfeDescriptionLine[] } {
  const name = collapse(description);
  const info = collapse(additionalInfo);
  const nameLines = wrap(name, fits);
  let text = name || info;
  if (name && info) {
    const last = nameLines[nameLines.length - 1] ?? '';
    let filler = '';
    while (fits(`${last}${filler}${FILLER} `)) filler += FILLER;
    text = filler ? `${name} ${filler} ${info}` : `${name} ${info}`;
  }

  return {
    text,
    lines: wrap(text, fits).map((line, index) => ({
      text: line.trim(),
      light: Boolean(name && info) && index >= nameLines.length,
    })),
  };
}
