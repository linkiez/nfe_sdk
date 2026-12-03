import { XMLSerializer, type DOMParser } from '@xmldom/xmldom';

const NFE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';
const SEPARATOR = ' - ';

/**
 * Builds the XML handed to the DANFE drawer: the drawer prints only `xProd` in the description
 * column, so the additional information of each item (`det/infAdProd`) is appended to its
 * description. Only this drawing copy changes; the authorized XML itself is never rewritten.
 *
 * @param document - Parsed authorized `nfeProc` (its `xProd` nodes are changed in place).
 * @param authorizedXml - The exact XML the document was parsed from.
 * @returns The exact `authorizedXml` when no item carries additional information, otherwise the
 *   serialized copy with the complemented descriptions.
 * @example
 * ```ts
 * const xml = danfeDrawingXml(new DOMParser().parseFromString(authorizedXml, 'application/xml'), authorizedXml);
 * ```
 */
export function danfeDrawingXml(
  document: ReturnType<DOMParser['parseFromString']>,
  authorizedXml: string,
): string {
  let changed = false;
  const items = document.getElementsByTagNameNS(NFE_NAMESPACE, 'det');
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const info = item
      ?.getElementsByTagNameNS(NFE_NAMESPACE, 'infAdProd')[0]
      ?.textContent?.trim();
    const description = item?.getElementsByTagNameNS(NFE_NAMESPACE, 'xProd')[0];
    if (info && description) {
      description.textContent = `${description.textContent?.trim() ?? ''}${SEPARATOR}${info}`;
      changed = true;
    }
  }

  return changed ? new XMLSerializer().serializeToString(document) : authorizedXml;
}
