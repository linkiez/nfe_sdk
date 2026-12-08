import { createHash } from 'node:crypto';

import type NFCePresentation from './render-nfce-sp-danfe-model.js';
import { NFCeOperationalUsageError } from './errors.js';
import projectNFCe from './render-nfce-sp-danfe-projection.js';
import support from './render-nfce-sp-danfe-support.js';
import xml from './render-nfce-sp-danfe-xml.js';
import { SP_QR_CODE_BASE_URLS } from './resolve-nfce-qr-code-endpoint.js';

const NFCE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';
/** `100` authorized and `150` authorized after the deadline are the protocols that authorize use. */
const AUTHORIZING_STATUSES = ['100', '150'];
const { child, localName, requiredText, text } = xml;
const { assertValidAccessKey, findExactlyOne, parseXml } = support;

/** Official SP QR Code addresses besides the one this SDK emits (ENCAT, QR Code table). */
const SP_SHORT_QR_CODE_URLS = {
  homologation: 'https://www.homologacao.nfce.fazenda.sp.gov.br/qrcode',
  production: 'https://www.nfce.fazenda.sp.gov.br/qrcode',
} as const;
/** Fields of `p` per QR Code version: online first, offline contingency second. */
const QR_CODE_FIELD_COUNTS: ReadonlyMap<string, readonly number[]> = new Map([
  ['2', [5, 8]],
  ['3', [3, 8]],
]);

/**
 * Whether a QR Code found in the XML is an official SP consultation URL of this very note. The
 * note may have been issued by another system (version 2) or in offline contingency.
 */
function isQrCodeOfNote(
  url: string,
  accessKey: string,
  environment: 'homologation' | 'production',
  tpAmb: string,
): boolean {
  const [baseUrl, query] = url.split('?p=');
  const fields = query?.split('|') ?? [];
  const [key, version = '', ambience] = fields;

  return (
    (baseUrl === SP_QR_CODE_BASE_URLS[environment] ||
      baseUrl === SP_SHORT_QR_CODE_URLS[environment]) &&
    key === accessKey &&
    ambience === tpAmb &&
    (QR_CODE_FIELD_COUNTS.get(version)?.includes(fields.length) ?? false)
  );
}

function usage(message: string): NFCeOperationalUsageError {
  return new NFCeOperationalUsageError(`renderNFCeSPDANFE ${message}`);
}

/** Validated identity of an authorized NFC-e, shared by every DANFE renderer. */
export interface AuthorizedNFCeIdentity {
  readonly accessKey: string;
  readonly authorizedXmlSha256: string;
  readonly environment: 'homologation' | 'production';
  readonly protocolNumber: string;
  readonly qrCodeUrl: string;
}

/**
 * Validates an authorized SP NFC-e `nfeProc` (signed NFe plus `protNFe`) and projects its fiscal
 * content for the DANFE, without needing the captured SOAP evidence.
 *
 * Everything printed comes from the XML: the access key from `infNFe/@Id` must match the protocol,
 * the environment (`tpAmb`) must match the protocol, the protocol must authorize use (`cStat` 100
 * or 150). The QR Code is the one in `infNFeSupl` (version 2 or 3, online or offline), which must
 * be an official SP address of that key and environment; without it, the version 3 URL is composed.
 *
 * @param authorizedXml - Authorized `nfeProc` exactly as stored.
 * @returns The presentation fields and the validated identity.
 * @throws {NFCeOperationalUsageError} When the XML is not an authorized SP NFC-e.
 */
export default function projectAuthorizedNFCeXml(authorizedXml: string): {
  readonly presentation: NFCePresentation;
  readonly identity: AuthorizedNFCeIdentity;
} {
  const document = parseXml(authorizedXml, 'authorized nfeProc');
  const root = document.documentElement;
  if (
    root === null ||
    localName(root) !== 'nfeProc' ||
    root.namespaceURI !== NFCE_NAMESPACE
  ) {
    throw usage('requires an authorized nfeProc document.');
  }
  const nfe = findExactlyOne(document, 'NFe', 'NFe');
  const infNFe = child(nfe, 'infNFe');
  const id = infNFe?.getAttribute('Id');
  if (infNFe === undefined || id === null || id === undefined || !id.startsWith('NFe')) {
    throw usage('requires an NFC-e access key in infNFe/@Id.');
  }
  const accessKey = id.slice(3);
  assertValidAccessKey(accessKey);

  const ide = child(infNFe, 'ide');
  if (ide === undefined || requiredText(ide, 'cUF', 'ide/cUF') !== '35') {
    throw usage('supports SP NFC-e XML only.');
  }
  if (requiredText(ide, 'mod', 'ide/mod') !== '65') {
    throw usage('supports NFC-e model 65 only.');
  }
  const tpAmb = requiredText(ide, 'tpAmb', 'ide/tpAmb');
  const environment =
    tpAmb === '1' ? 'production' : tpAmb === '2' ? 'homologation' : undefined;
  if (environment === undefined) {
    throw usage('requires ide/tpAmb 1 or 2.');
  }

  const protocol = child(
    document.getElementsByTagNameNS(NFCE_NAMESPACE, 'protNFe').item(0) ?? root,
    'infProt',
  );
  if (protocol === undefined) {
    throw usage('requires an authorization protocol (protNFe/infProt).');
  }
  const protocolNumber = requiredText(protocol, 'nProt', 'protNFe/infProt/nProt');
  if (requiredText(protocol, 'chNFe', 'protNFe/infProt/chNFe') !== accessKey) {
    throw usage('protocol access key does not match the NFC-e.');
  }
  if (
    !AUTHORIZING_STATUSES.includes(
      requiredText(protocol, 'cStat', 'protNFe/infProt/cStat'),
    ) ||
    requiredText(protocol, 'tpAmb', 'protNFe/infProt/tpAmb') !== tpAmb
  ) {
    throw usage('protocol status or tpAmb does not confirm this authorization.');
  }

  const supplementary = child(nfe, 'infNFeSupl');
  const embeddedQrCode = text(supplementary && child(supplementary, 'qrCode'));
  if (
    embeddedQrCode !== undefined &&
    !isQrCodeOfNote(embeddedQrCode, accessKey, environment, tpAmb)
  ) {
    throw usage('QR Code in the XML does not match the access key and environment.');
  }
  // The DANFE reproduces the QR Code of the authorized note; without one, the version 3 URL.
  const qrCodeUrl =
    embeddedQrCode ??
    `${SP_QR_CODE_BASE_URLS[environment]}?p=${accessKey}|3|${tpAmb}`;

  const authorizedXmlSha256 = createHash('sha256')
    .update(authorizedXml, 'utf8')
    .digest('hex');
  const authorizationDate = requiredText(
    protocol,
    'dhRecbto',
    'protNFe/infProt/dhRecbto',
  );

  return {
    presentation: projectNFCe(nfe, accessKey, authorizationDate),
    identity: {
      accessKey,
      authorizedXmlSha256,
      environment,
      protocolNumber,
      qrCodeUrl,
    },
  };
}
