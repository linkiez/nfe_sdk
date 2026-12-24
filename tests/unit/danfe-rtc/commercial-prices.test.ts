import {
  readCommercialPrices,
  type CommercialPrices,
} from '../../../src/canonical/danfe/rtc/commercial-prices';
import { danfeDecimal } from '../../../src/canonical/danfe/rtc/danfe-decimal';
import {
  rtcItem,
  type RtcNfeProcOptions,
} from '../../integration/danfe/rtc-nfe-proc-fixture';
import { rtcNote } from './rtc-note';

const read = (options?: RtcNfeProcOptions): CommercialPrices =>
  readCommercialPrices(rtcNote(options));
const text = (value: bigint | undefined, max = 2): string =>
  danfeDecimal.format(value ?? 0n, 2, max);

describe('readCommercialPrices', () => {
  it('adds IBS and CBS to the price when the note charges them on top', () => {
    const { items, totals, noteTotal } = read({ documentTotal: '1086.10' });

    expect(text(items[0]?.products)).toBe('1.086,10');
    expect(text(items[0]?.unitPrice, 10)).toBe('10,861');
    expect(text(totals.products)).toBe('1.086,10');
    expect(text(noteTotal)).toBe('1.086,10');
  });

  it('composes the total of a 2027 note without vNFTot', () => {
    expect(text(read().noteTotal)).toBe('1.086,10');
  });

  it('keeps the prices of the XML in a 2026 note', () => {
    const { items, totals, noteTotal } = read({
      issuedAt: '2026-12-04T09:24:00-03:00',
    });

    expect(text(items[0]?.unitPrice, 10)).toBe('10,00');
    expect(text(totals.products)).toBe('1.000,00');
    expect(text(noteTotal)).toBe('1.000,00');
  });

  it('keeps the prices when vNFTot says that nothing was charged on top', () => {
    expect(text(read({ documentTotal: '1000.00' }).items[0]?.products)).toBe(
      '1.000,00',
    );
  });

  it('spreads the taxes so that the parts still add up to what is charged', () => {
    const { items } = read({
      items: [
        rtcItem(1, {
          charges:
            '<vFrete>33.33</vFrete><vSeg>7.77</vSeg><vDesc>11.11</vDesc><vOutro>0.01</vOutro>',
        }),
      ],
    });
    const item = items[0];
    if (!item) throw new Error('missing item');

    expect(
      text(
        item.products -
          item.discount +
          item.freight +
          item.insurance +
          item.other,
      ),
    ).toBe('1.116,10');
    expect(item.freight > danfeDecimal.parse('33.33')).toBe(true);
    expect(item.discount > danfeDecimal.parse('11.11')).toBe(true);
  });

  it('adds the selective tax and the single-phase IBS and CBS', () => {
    const { items } = read({
      items: [
        rtcItem(1, {
          ibsCbs:
            '<IS><vIS>10.00</vIS></IS><IBSCBS><CST>620</CST><gIBSCBSMono>' +
            '<gIBSMono><gMonoPadrao><vIBSMono>1.00</vIBSMono></gMonoPadrao></gIBSMono>' +
            '<gCBSMono><gMonoPadrao><vCBSMono>2.00</vCBSMono></gMonoPadrao></gCBSMono>' +
            '</gIBSCBSMono></IBSCBS>',
        }),
      ],
    });

    expect(text(items[0]?.products)).toBe('1.013,00');
  });

  it('uses the decimals the unit price needs to reproduce the total', () => {
    const { items } = read({ items: [rtcItem(1, { qCom: '7.0000' })] });
    const item = items[0];
    if (!item) throw new Error('missing item');

    expect(
      text(danfeDecimal.multiply(item.unitPrice, danfeDecimal.parse('7'))),
    ).toBe('1.086,10');
  });
});
