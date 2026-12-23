import { DOMParser } from '@xmldom/xmldom';
import { PageSizes, PDFDocument, StandardFonts } from 'pdf-lib';
import { danfeDrawingXml } from './danfe-drawing-xml.js';
import { lightenDanfeLines } from './danfe-light-lines.js';
import { renderRtcDanfe } from './rtc/render-rtc-danfe.js';

const NFE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';
const AUTHORIZED_PROTOCOL_STATUS = new Set(['100', '150']);
/** Font size and width of the description column of the item table, as the drawer lays it out. */
const DESCRIPTION_FONT_SIZE = 7;
const DESCRIPTION_WIDTH = PageSizes.A4[0] * 0.237;

/** Input of {@link renderNFeDANFE}. */
export interface RenderNFeDANFEInput {
  /** `nfeProc` XML (signed NFe + `protNFe`) of an authorized model-55 NF-e. */
  readonly authorizedXml: string;
  /**
   * Issuer logo drawn on the DANFE: an `http(s)` image URL or an image data URI
   * (`data:image/...;base64,...`). Omit it to draw the DANFE without a logo.
   */
  readonly logo?: string;
}

const LOGO_SOURCE = /^(https?:\/\/\S+|data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+)$/i;

/** Raised when the XML cannot be rendered as a DANFE (malformed, not authorized, not model 55). */
export class NFeDanfeUsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NFeDanfeUsageError';
  }
}

function firstText(
  document: ReturnType<DOMParser['parseFromString']>,
  localName: string,
): string | undefined {
  const element = document.getElementsByTagNameNS(NFE_NAMESPACE, localName)[0];

  return element?.textContent?.trim() || undefined;
}

/**
 * Renders the DANFE (PDF) of an authorized model-55 NF-e from its exact `nfeProc` XML.
 *
 * The document is validated before rendering: it must be well-formed, be model 55 and carry
 * an authorization protocol (`cStat` 100 or 150), so a DANFE is never drawn for a document SEFAZ
 * did not authorize. The additional information of each item (`infAdProd`) is drawn below its
 * description, on a new line and in a lighter stroke.
 *
 * Notes that carry the IBS/CBS group are drawn in the layout of NT 2026.010 v1.10.
 *
 * @param input - Authorized `nfeProc` XML.
 * @returns The PDF bytes.
 * @throws {NFeDanfeUsageError} When the XML is malformed, not model 55 or not authorized.
 * @example
 * ```ts
 * const pdf = await renderNFeDANFE({ authorizedXml: outcome.authorizedXml });
 * ```
 */
export async function renderNFeDANFE(
  input: RenderNFeDANFEInput,
): Promise<Uint8Array> {
  if (input.logo !== undefined && !LOGO_SOURCE.test(input.logo.trim())) {
    throw new NFeDanfeUsageError(
      'renderNFeDANFE logo must be an http(s) URL or an image data URI.',
    );
  }
  const failures: string[] = [];
  let document: ReturnType<DOMParser['parseFromString']> | null = null;
  try {
    document =
      typeof input.authorizedXml === 'string' && input.authorizedXml.trim()
        ? new DOMParser({
            onError: (level, message) => {
              if (level === 'error' || level === 'fatalError') {
                failures.push(message);
              }
            },
          }).parseFromString(input.authorizedXml, 'application/xml')
        : null;
  } catch {
    document = null;
  }

  if (!document || failures.length > 0 || !document.documentElement) {
    throw new NFeDanfeUsageError('renderNFeDANFE received malformed XML.');
  }
  if (firstText(document, 'mod') !== '55') {
    throw new NFeDanfeUsageError('renderNFeDANFE supports only model 55.');
  }
  const protocolStatus = document
    .getElementsByTagNameNS(NFE_NAMESPACE, 'infProt')[0]
    ?.getElementsByTagNameNS(NFE_NAMESPACE, 'cStat')[0]?.textContent?.trim();
  if (!protocolStatus || !AUTHORIZED_PROTOCOL_STATUS.has(protocolStatus)) {
    throw new NFeDanfeUsageError(
      'renderNFeDANFE requires an authorized nfeProc (protocol cStat 100 or 150).',
    );
  }

  const logo = input.logo?.trim();
  if (document.getElementsByTagNameNS(NFE_NAMESPACE, 'IBSCBS').length > 0) {
    return renderRtcDanfe(document, logo);
  }

  // Loaded on demand: the renderer is ESM-only and large, and callers that never draw a DANFE
  // must not pay for (or fail on) loading it.
  const { DANFe } = await import('node-sped-pdf');

  const font = await (await PDFDocument.create()).embedFont(StandardFonts.TimesRoman);
  const drawing = danfeDrawingXml(
    document,
    input.authorizedXml,
    (line) => font.widthOfTextAtSize(line, DESCRIPTION_FONT_SIZE) <= DESCRIPTION_WIDTH,
  );

  const pdf = await DANFe({
    xml: drawing.xml,
    ...(logo ? { logo } : {}),
  });

  return lightenDanfeLines(pdf, drawing.lines);
}
