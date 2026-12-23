import type { DOMParser } from '@xmldom/xmldom';

type XmlElement = NonNullable<
  ReturnType<DOMParser['parseFromString']>['documentElement']
>;

/** Read-only view of an XML element that ignores namespaces prefixes and missing branches. */
export interface XmlNode {
  /** Local name of the element; empty when the element does not exist. */
  readonly name: string;
  /** First direct child reached by each name of the path. */
  at(...path: string[]): XmlNode;
  /** Trimmed text of the element reached by the path; empty when it does not exist. */
  text(...path: string[]): string;
  /** Direct children with a name, or every direct child. */
  all(name?: string): XmlNode[];
  /** Whether the element reached by the path exists. */
  has(...path: string[]): boolean;
}

/**
 * Wraps an XML element so that optional branches can be read without checks.
 *
 * @param element - Element to read; `undefined` behaves as an element without content.
 * @returns The view.
 * @example
 * ```ts
 * xmlNode(document.documentElement).text('NFe', 'infNFe', 'ide', 'nNF');
 * ```
 */
export function xmlNode(element: XmlElement | null | undefined): XmlNode {
  const children = (name?: string): XmlNode[] =>
    Array.from(element?.childNodes ?? [])
      .filter((node) => node.nodeType === 1)
      .map((node) => node as XmlElement)
      .filter((node) => name === undefined || node.localName === name)
      .map((node) => xmlNode(node));
  const at = (...path: string[]): XmlNode =>
    path.reduce<XmlNode>(
      (node, name) => node.all(name)[0] ?? xmlNode(undefined),
      view,
    );
  const view: XmlNode = {
    name: element?.localName ?? '',
    at,
    all: children,
    text: (...path) =>
      path.length > 0
        ? at(...path).text()
        : (element?.textContent?.trim() ?? ''),
    has: (...path) => at(...path).name !== '',
  };

  return view;
}
