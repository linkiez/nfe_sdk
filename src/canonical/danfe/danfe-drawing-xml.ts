import { XMLSerializer, type DOMParser } from '@xmldom/xmldom';
import type { DanfeDescriptionLine } from './danfe-description-line.js';
import { layoutDanfeItemDescription } from './danfe-item-description.js';

const NFE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';

/**
 * Builds the XML handed to the DANFE drawer: the drawer prints only `xProd` in the description
 * column, so the additional information of each item (`det/infAdProd`) is placed after its
 * description, starting on a new line. Only this drawing copy changes; the authorized XML itself
 * is never rewritten.
 *
 * @param document - Parsed authorized `nfeProc` (its `xProd` nodes are changed in place).
 * @param authorizedXml - The exact XML the document was parsed from.
 * @param fits - Whether a line fits the description column at the drawing font and size.
 * @returns The XML to draw (the exact `authorizedXml` when no item carries additional
 *   information) and every line of the description column, in drawing order.
 * @example
 * ```ts
 * const { xml, lines } = danfeDrawingXml(document, authorizedXml, (line) => width(line) <= 141);
 * ```
 */
export function danfeDrawingXml(
  document: ReturnType<DOMParser['parseFromString']>,
  authorizedXml: string,
  fits: (line: string) => boolean,
): { readonly xml: string; readonly lines: readonly DanfeDescriptionLine[] } {
  let changed = false;
  const lines: DanfeDescriptionLine[] = [];
  const items = document.getElementsByTagNameNS(NFE_NAMESPACE, 'det');
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const description = item?.getElementsByTagNameNS(NFE_NAMESPACE, 'xProd')[0];
    if (!description) continue;
    const info =
      item
        ?.getElementsByTagNameNS(NFE_NAMESPACE, 'infAdProd')[0]
        ?.textContent?.trim() ?? '';
    const layout = layoutDanfeItemDescription(description.textContent ?? '', info, fits);
    lines.push(...layout.lines);
    if (info) {
      description.textContent = layout.text;
      changed = true;
    }
  }

  return {
    xml: changed ? new XMLSerializer().serializeToString(document) : authorizedXml,
    lines,
  };
}
