import type { RtcEventDefinition, RtcEventDependencies, RtcEventInput } from './contracts.js';
import { RTC_EVENTS } from './rtc-event-catalog.js';
import { RtcEventError } from './rtc-event-error.js';

const EVENT_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/u;
/** The taxpayer part of the key accepts letters since the alphanumeric CNPJ. */
const ACCESS_KEY = /^\d{6}[0-9A-Z]{12}\d{26}$/u;
/** CNPJ (12 letters or digits and 2 check digits) or CPF. */
const TAX_ID = /^(?:[0-9A-Z]{12}\d{2}|\d{11})$/u;
const DATE_LENGTH = 10;
const MAX_SEQUENCE = 99;

function findInvalidField(
  input: RtcEventInput,
  definition: RtcEventDefinition,
  dependencies: RtcEventDependencies,
): string | undefined {
  const checks: ReadonlyArray<readonly [boolean, string]> = [
    [ACCESS_KEY.test(input.accessKey), 'accessKey must be a 44-character NF-e key.'],
    [TAX_ID.test(input.authorTaxId), 'authorTaxId must be a CNPJ or a CPF.'],
    [/^\d{2}$/u.test(input.authorUF), 'authorUF must be the 2-digit IBGE code.'],
    [
      definition.authors.includes(input.authorType),
      `authorType ${input.authorType} cannot register event ${input.eventCode}.`,
    ],
    [EVENT_DATE_TIME.test(input.eventDateTime), 'eventDateTime must be ISO 8601 with offset.'],
    [
      Number.isInteger(input.sequence) && input.sequence >= 1 && input.sequence <= MAX_SEQUENCE,
      'sequence must be an integer from 1 to 99.',
    ],
    [
      input.batchId === undefined || /^\d{1,15}$/u.test(input.batchId),
      'batchId must have 1 to 15 digits.',
    ],
    [
      input.environment !== 'production' || dependencies.requestExecutor !== undefined,
      'Production events require an injected requestExecutor for mTLS.',
    ],
  ];

  return checks.find(([valid]) => !valid)?.[1];
}

/**
 * Checks the common fields, the author and the dates of an event before it is built.
 *
 * @param input - Event to register.
 * @param dependencies - Collaborators; production demands the mTLS executor.
 * @throws {RtcEventError} `INVALID_INPUT`, `NOT_AVAILABLE` before the release date or `NO_SCHEMA`
 * when the published layout does not exist or was replaced.
 */
export function validateRtcEventInput(
  input: RtcEventInput,
  dependencies: RtcEventDependencies,
): void {
  const definition = RTC_EVENTS[input.eventCode];
  const invalidField = findInvalidField(input, definition, dependencies);
  if (invalidField !== undefined) throw new RtcEventError('INVALID_INPUT', invalidField);

  const day = input.eventDateTime.slice(0, DATE_LENGTH);
  const production = input.environment === 'production';
  const releasedOn = production ? definition.productionFrom : definition.homologationFrom;
  if (releasedOn !== null && day < releasedOn) {
    throw new RtcEventError(
      'NOT_AVAILABLE',
      `Event ${input.eventCode} is available from ${releasedOn} in ${input.environment}.`,
    );
  }

  const replacedOn = definition.layoutReplacedFrom?.[input.environment];
  if (!definition.schema || (replacedOn !== undefined && day >= replacedOn)) {
    throw new RtcEventError(
      'NO_SCHEMA',
      `The official schema in force for event ${input.eventCode} was not published yet.`,
    );
  }
}
