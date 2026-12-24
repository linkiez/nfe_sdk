import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { signEventXml } from '../../signing/sign-event-xml.js';
import type { TransportOutcome } from '../../transport/contracts.js';
import { executeNFeSoapService } from '../../transport/execute-nfe-soap-service.js';
import { validateNFeXsd } from '../../validation/validate-nfe-xsd.js';
import { buildRtcDetEvento } from './build-rtc-det-evento.js';
import type { RtcEventDependencies, RtcEventInput, RtcEventOutcome } from './contracts.js';
import { RTC_EVENTS } from './rtc-event-catalog.js';
import { RtcEventError } from './rtc-event-error.js';
import { validateRtcEventInput } from './validate-rtc-event-input.js';

const NFE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';
/** `cOrgao` of the two authorizers of the RTC events. */
const RECEPTION_ORGAN = { AN: '91', SVRS: '92' } as const;
/** 135: registered and linked to the note; 136: registered without the note in the base. */
const REGISTERED_STATUS_CODES = new Set(['135', '136']);
const PROCESSED_BATCH = '128';

type Authorizer = keyof typeof RECEPTION_ORGAN;

/** A cancellation goes to the authorizer of the event it cancels. */
function resolveAuthorizer({ details, eventCode }: RtcEventInput): Authorizer {
  return RTC_EVENTS[details.canceledEventCode ?? eventCode].authorizer;
}

/** Blocks only a definite violation: without `xmllint` or the folder the SEFAZ decides. */
function assertMatchesSchema(detEvento: string, input: RtcEventInput, xsdDir?: string): void {
  const directory = xsdDir ?? resolve(process.cwd(), 'xsd', 'Eventos_RTC');
  const schemaFamily = `e${input.eventCode}_v1.00.xsd`;
  if (!existsSync(resolve(directory, schemaFamily))) return;

  const xml = detEvento.replace('<detEvento ', `<detEvento xmlns="${NFE_NAMESPACE}" `);
  const result = validateNFeXsd(xml, { schemaFamily, xsdDir: directory });
  if (result.classification === 'invalid') {
    throw new RtcEventError('INVALID_SCHEMA', result.errors.join(' '));
  }
}

function buildEnvelope(input: RtcEventInput, authorizer: Authorizer, detEvento: string): string {
  const sequence = String(input.sequence).padStart(2, '0');
  const taxIdTag = input.authorTaxId.length === 14 ? 'CNPJ' : 'CPF';

  return (
    `<envEvento xmlns="${NFE_NAMESPACE}" versao="1.00"><idLote>${input.batchId ?? '1'}</idLote>` +
    `<evento versao="1.00"><infEvento Id="ID${input.eventCode}${input.accessKey}${sequence}">` +
    `<cOrgao>${RECEPTION_ORGAN[authorizer]}</cOrgao>` +
    `<tpAmb>${input.environment === 'production' ? '1' : '2'}</tpAmb>` +
    `<${taxIdTag}>${input.authorTaxId}</${taxIdTag}><chNFe>${input.accessKey}</chNFe>` +
    `<dhEvento>${input.eventDateTime}</dhEvento><tpEvento>${input.eventCode}</tpEvento>` +
    `<nSeqEvento>${input.sequence}</nSeqEvento><verEvento>1.00</verEvento>` +
    `${detEvento}</infEvento></evento></envEvento>`
  );
}

const textOf = (xml: string, tagName: string): string | undefined =>
  new RegExp(`<${tagName}>([^<]+)</${tagName}>`, 'u').exec(xml)?.[1]?.trim();

function mapOutcome(transport: TransportOutcome, signedXml: string): RtcEventOutcome {
  const responseXml = transport.evidence.responseEnvelopeXml ?? '';
  const reachedAuthorizer =
    transport.classification === 'success' || transport.classification === 'functional-rejection';
  const eventResult = /<retEvento\b[\s\S]*?<\/retEvento>/u.exec(responseXml)?.[0];
  const answer = eventResult ?? responseXml;
  const statusCode = textOf(answer, 'cStat');

  if (!reachedAuthorizer || statusCode === undefined || statusCode === PROCESSED_BATCH) {
    return {
      classification: 'uncertain',
      reason: transport.failureReason ?? textOf(responseXml, 'xMotivo'),
      signedXml,
      statusCode,
    };
  }
  const registered = eventResult !== undefined && REGISTERED_STATUS_CODES.has(statusCode);
  const event = /<evento\b[\s\S]*<\/evento>/u.exec(signedXml)?.[0];

  return {
    classification: registered ? 'registered' : 'rejected',
    processedXml: registered
      ? `<procEventoNFe xmlns="${NFE_NAMESPACE}" versao="1.00">${event}${eventResult}</procEventoNFe>`
      : undefined,
    protocol: textOf(answer, 'nProt'),
    reason: textOf(answer, 'xMotivo'),
    registeredAt: textOf(answer, 'dhRegEvento'),
    signedXml,
    statusCode,
  };
}

/**
 * Builds, validates against the official XSD, signs and registers one event of NT 2026.011.
 * The CBS credit of goods returned (211122) and its cancellation go to the Ambiente Nacional; the
 * others go to the SEFAZ Virtual RS.
 *
 * @param input - Event, author and note.
 * @param dependencies - mTLS executor, timeout and folder of the schemas.
 * @returns `registered`, `rejected` or, when the answer was lost, `uncertain`.
 * @throws {RtcEventError} When the event is refused locally; nothing was sent.
 */
export async function submitRtcEvent(
  input: RtcEventInput,
  dependencies: RtcEventDependencies,
): Promise<RtcEventOutcome> {
  validateRtcEventInput(input, dependencies);
  const detEvento = buildRtcDetEvento(input);
  assertMatchesSchema(detEvento, input, dependencies.xsdDir);

  const authorizer = resolveAuthorizer(input);
  const signed = await signEventXml({
    signingContext: input.signingContext,
    unsignedXml: buildEnvelope(input, authorizer, detEvento),
  });
  const signedXml = signed.trim().replace(/^<\?xml[^>]*\?>\s*/u, '');

  try {
    const transport = await executeNFeSoapService({
      authorizer,
      environment: input.environment,
      payloadXml: signedXml,
      requestExecutor: dependencies.requestExecutor,
      service: 'nfe-rtc-event',
      timeoutMs: dependencies.timeoutMs,
      wireFormat: true,
    });

    return mapOutcome(transport, signedXml);
  } catch (error) {
    // A dropped connection says nothing about the event: it may have been registered.
    return {
      classification: 'uncertain',
      reason: error instanceof Error ? error.message : 'The request could not be completed.',
      signedXml,
    };
  }
}
