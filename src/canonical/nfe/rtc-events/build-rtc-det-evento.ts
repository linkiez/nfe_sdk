import type {
  RtcDetEventoInput,
  RtcEventCode,
  RtcEventDetails,
  RtcEventItem,
  RtcEventPresumedCreditTax,
  RtcEventStock,
} from './contracts.js';
import { RTC_EVENTS } from './rtc-event-catalog.js';
import { RtcEventError } from './rtc-event-error.js';

const MAX_ITEM_NUMBER = 990;
const AMOUNT = /^(?:0|0\.\d{2}|[1-9]\d{0,12}(?:\.\d{2})?)$/u;
const QUANTITY = /^(?:0|0\.\d{4}|[1-9]\d{0,10}(?:\.\d{4})?)$/u;
const RATE = /^(?:0|0\.\d{2,4}|[1-9]\d{0,2}(?:\.\d{2,4})?)$/u;
const DATE = /^20\d{2}-\d{2}-\d{2}$/u;
const PROTOCOL = /^(?:\d{15}|\d{17})$/u;
const PRESUMED_CREDIT_CODE = /^\d{2}$/u;
const UNIT = /^\S(?:.{0,4}\S)?$/u;

type DetailBuilder = (details: RtcEventDetails) => string;

const escapeXml = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Writes `<name>value</name>` after checking the value, or refuses naming the field. */
function tag(name: string, field: string, value: string | undefined, pattern: RegExp): string {
  if (value === undefined || !pattern.test(value)) {
    throw new RtcEventError('INVALID_INPUT', `${field} is missing or malformed.`);
  }

  return `<${name}>${escapeXml(value)}</${name}>`;
}

const taxes = (item: RtcEventItem): string =>
  tag('vIBS', 'vIbs', item.vIbs, AMOUNT) + tag('vCBS', 'vCbs', item.vCbs, AMOUNT);

function requireStock(item: RtcEventItem): RtcEventStock {
  if (item.stock === undefined) {
    throw new RtcEventError('INVALID_INPUT', `stock of item ${item.nItem} is missing.`);
  }

  return item.stock;
}

function creditToReverse(stock: RtcEventStock): string {
  return (
    tag('vIBS', 'creditReversal.vIbs', stock.creditReversal?.vIbs, AMOUNT) +
    tag('vCBS', 'creditReversal.vCbs', stock.creditReversal?.vCbs, AMOUNT)
  );
}

function stockControl(quantityTag: string, unitTag: string, item: RtcEventItem, extra = ''): string {
  const stock = requireStock(item);

  return (
    '<gControleEstoque>' +
    tag(quantityTag, 'stock.quantity', stock.quantity, QUANTITY) +
    tag(unitTag, 'stock.unit', stock.unit, UNIT) +
    `${extra}</gControleEstoque>`
  );
}

function presumedCreditTax(name: string, field: string, tax?: RtcEventPresumedCreditTax): string {
  return tax === undefined
    ? ''
    : `<${name}>${tag('pCredPres', `${field}.rate`, tax.rate, RATE)}` +
        `${tag('vCredPres', `${field}.value`, tax.value, AMOUNT)}</${name}>`;
}

function presumedCredit({ nItem, presumedCredit: credit }: RtcEventItem): string {
  if (credit === undefined || (credit.ibs === undefined && credit.cbs === undefined)) {
    throw new RtcEventError('INVALID_INPUT', `presumedCredit of item ${nItem} is missing.`);
  }

  return (
    tag('vBCCredPres', 'presumedCredit.vBc', credit.vBc, AMOUNT) +
    tag('cCredPres', 'presumedCredit.code', credit.code, PRESUMED_CREDIT_CODE) +
    presumedCreditTax('gIBSCredPres', 'presumedCredit.ibs', credit.ibs) +
    presumedCreditTax('gCBSCredPres', 'presumedCredit.cbs', credit.cbs)
  );
}

/** Repeats `group` for every item, refusing an empty list and repeated or invalid numbers. */
function perItem(group: string, content: (item: RtcEventItem) => string): DetailBuilder {
  return ({ items = [] }) => {
    const numbers = new Set(items.map((item) => item.nItem));
    const valid = [...numbers].every(
      (nItem) => Number.isInteger(nItem) && nItem >= 1 && nItem <= MAX_ITEM_NUMBER,
    );
    if (items.length === 0) {
      throw new RtcEventError('INVALID_INPUT', 'items must have at least one item.');
    }
    if (!valid || numbers.size !== items.length) {
      throw new RtcEventError('INVALID_INPUT', 'nItem must be unique and between 1 and 990.');
    }

    return items
      .map((item) => `<${group} nItem="${item.nItem}">${content(item)}</${group}>`)
      .join('');
  };
}

function acceptance({ accepted }: RtcEventDetails): string {
  if (accepted === undefined) {
    throw new RtcEventError('INVALID_INPUT', 'accepted is missing.');
  }

  return `<indAceitacao>${accepted ? '1' : '0'}</indAceitacao>`;
}

function cancellation({ canceledEventCode, canceledProtocol }: RtcEventDetails): string {
  if (canceledEventCode === undefined || !RTC_EVENTS[canceledEventCode]?.cancellable) {
    throw new RtcEventError('INVALID_INPUT', 'canceledEventCode is not a cancellable event.');
  }

  return (
    `<tpEventoAut>${canceledEventCode}</tpEventoAut>` +
    tag('nProtEvento', 'canceledProtocol', canceledProtocol, PROTOCOL)
  );
}

const DETAIL_BUILDERS: Readonly<Partial<Record<RtcEventCode, DetailBuilder>>> = {
  '110001': cancellation,
  '112110': () => '<indQuitacao>1</indQuitacao>',
  '112130': perItem(
    'gPerecimento',
    (item) =>
      taxes(item) +
      stockControl('qPerecimento', 'uPerecimento', item, creditToReverse(requireStock(item))),
  ),
  '112140': perItem(
    'gItemNaoFornecido',
    (item) => taxes(item) + stockControl('qNaoFornecida', 'uNaoFornecida', item),
  ),
  '112150': ({ deliveryDate }) => tag('dPrevEntrega', 'deliveryDate', deliveryDate, DATE),
  '211110': perItem('gCredPresOper', presumedCredit),
  '211122': perItem('gCreditoCBS', (item) => tag('vCredCBS', 'vCbs', item.vCbs, AMOUNT)),
  '211124': perItem(
    'gPerecimento',
    (item) => taxes(item) + stockControl('qPerecimento', 'uPerecimento', item),
  ),
  '211128': acceptance,
  '211130': perItem(
    'gImobilizacao',
    (item) => taxes(item) + stockControl('qImobilizado', 'uImobilizado', item),
  ),
  '211134': acceptance,
  '211150': perItem(
    'gCredito',
    (item) =>
      tag('vCredIBS', 'vIbs', item.vIbs, AMOUNT) + tag('vCredCBS', 'vCbs', item.vCbs, AMOUNT),
  ),
};

/**
 * Builds `detEvento` (layout 1.00) of an event of NT 2026.011, in the element order of its XSD.
 *
 * @param input - Event code, author and the data typed for the event.
 * @returns The `detEvento` element, without namespace.
 * @throws {RtcEventError} `NO_SCHEMA` without a published layout, `INVALID_INPUT` naming the field.
 */
export function buildRtcDetEvento(input: RtcDetEventoInput): string {
  const buildDetail = DETAIL_BUILDERS[input.eventCode];

  if (buildDetail === undefined) {
    throw new RtcEventError(
      'NO_SCHEMA',
      `The official schema of event ${input.eventCode} was not published yet.`,
    );
  }
  const author = input.eventCode === '110001' ? '' : `<tpAutor>${input.authorType}</tpAutor>`;

  return (
    `<detEvento versao="1.00"><descEvento>${RTC_EVENTS[input.eventCode].description}</descEvento>` +
    `<cOrgaoAutor>${input.authorUF}</cOrgaoAutor>${author}` +
    `<verAplic>${escapeXml(input.applicationVersion)}</verAplic>` +
    `${buildDetail(input.details)}</detEvento>`
  );
}
