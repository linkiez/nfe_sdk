import { resolve } from 'node:path';
import { validateNFeXsd } from '../../../../../src/index';
import { buildRtcDetEvento } from '../../../../../src/canonical/nfe/rtc-events/build-rtc-det-evento';
import type {
  RtcEventCode,
  RtcEventDetails,
} from '../../../../../src/canonical/nfe/rtc-events/contracts';

const XSD_DIR = resolve(process.cwd(), 'xsd/Eventos_RTC');
const STOCK = { quantity: '2.0000', unit: 'KG' };
const AMOUNTS = { nItem: 1, vCbs: '9.00', vIbs: '1.00' };

const build = (
  eventCode: RtcEventCode,
  details: RtcEventDetails,
  authorType: '1' | '2' = '1',
) =>
  buildRtcDetEvento({
    applicationVersion: 'JCM 1.0',
    authorType,
    authorUF: '35',
    details,
    eventCode,
  });

const CASES: ReadonlyArray<
  readonly [RtcEventCode, '1' | '2', RtcEventDetails]
> = [
  [
    '110001',
    '1',
    { canceledEventCode: '211122', canceledProtocol: '891270000000001' },
  ],
  ['112110', '1', {}],
  [
    '112130',
    '1',
    {
      items: [
        {
          ...AMOUNTS,
          stock: { ...STOCK, creditReversal: { vCbs: '4.00', vIbs: '0.40' } },
        },
      ],
    },
  ],
  ['112140', '1', { items: [{ ...AMOUNTS, stock: STOCK }] }],
  ['112150', '1', { deliveryDate: '2027-02-10' }],
  [
    '211110',
    '2',
    {
      items: [
        {
          nItem: 1,
          presumedCredit: {
            cbs: { rate: '1.00', value: '1.00' },
            code: '01',
            ibs: { rate: '0.10', value: '0.10' },
            vBc: '100.00',
          },
        },
      ],
    },
  ],
  ['211122', '1', { items: [{ nItem: 1, vCbs: '104.00' }] }],
  ['211124', '2', { items: [{ ...AMOUNTS, stock: STOCK }] }],
  ['211128', '2', { accepted: true }],
  ['211130', '2', { items: [{ ...AMOUNTS, stock: STOCK }] }],
  ['211134', '2', { accepted: false }],
  ['211150', '2', { items: [AMOUNTS, { ...AMOUNTS, nItem: 2 }] }],
];

describe('buildRtcDetEvento', () => {
  it.each(CASES)(
    '%s matches the official schema',
    (eventCode, authorType, details) => {
      const xml = build(eventCode, details, authorType).replace(
        '<detEvento ',
        '<detEvento xmlns="http://www.portalfiscal.inf.br/nfe" ',
      );

      expect(
        validateNFeXsd(xml, {
          schemaFamily: `e${eventCode}_v1.00.xsd`,
          xsdDir: XSD_DIR,
        }),
      ).toEqual({ available: true, classification: 'valid', errors: [] });
    },
  );

  it('writes the answer of the acceptance events as 1 or 0', () => {
    expect(build('211134', { accepted: true }, '2')).toContain(
      '<indAceitacao>1</indAceitacao>',
    );
    expect(build('211134', { accepted: false }, '2')).toContain(
      '<indAceitacao>0</indAceitacao>',
    );
  });

  it.each<[string, RtcEventCode, RtcEventDetails, string]>([
    ['no items', '211122', {}, 'items'],
    [
      'repeated item',
      '211122',
      {
        items: [
          { nItem: 1, vCbs: '1.00' },
          { nItem: 1, vCbs: '1.00' },
        ],
      },
      'nItem',
    ],
    [
      'item out of range',
      '211122',
      { items: [{ nItem: 991, vCbs: '1.00' }] },
      'nItem',
    ],
    ['missing amount', '211122', { items: [{ nItem: 1 }] }, 'vCbs'],
    [
      'malformed amount',
      '211122',
      { items: [{ nItem: 1, vCbs: '1,00' }] },
      'vCbs',
    ],
    ['no stock', '112140', { items: [AMOUNTS] }, 'stock'],
    [
      'no credit to reverse',
      '112130',
      { items: [{ ...AMOUNTS, stock: STOCK }] },
      'creditReversal',
    ],
    ['no answer', '211134', {}, 'accepted'],
    ['no date', '112150', {}, 'deliveryDate'],
    [
      'no presumed credit',
      '211110',
      { items: [{ nItem: 1 }] },
      'presumedCredit',
    ],
    [
      'short protocol',
      '110001',
      { canceledEventCode: '211122', canceledProtocol: '1' },
      'canceledProtocol',
    ],
    [
      'event that cannot be canceled',
      '110001',
      { canceledEventCode: '211134', canceledProtocol: '891270000000001' },
      'canceledEventCode',
    ],
  ])('refuses %s', (_label, eventCode, details, field) => {
    expect(() => build(eventCode, details)).toThrow(
      expect.objectContaining({
        code: 'INVALID_INPUT',
        message: expect.stringContaining(field),
      }),
    );
  });

  it('refuses an event without an official schema', () => {
    expect(() => build('112160', {})).toThrow(
      expect.objectContaining({ code: 'NO_SCHEMA' }),
    );
  });
});
