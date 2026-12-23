import { DOMParser } from '@xmldom/xmldom';
import type {
  DanfeCellLine,
  DanfeField,
  DanfeModel,
} from '../../../src/canonical/danfe/rtc/danfe-model';
import { readDanfeModel } from '../../../src/canonical/danfe/rtc/read-danfe-model';
import {
  rtcItem,
  rtcNfeProcFixture,
  type RtcNfeProcOptions,
} from '../../integration/danfe/rtc-nfe-proc-fixture';

const read = (options?: RtcNfeProcOptions): DanfeModel =>
  readDanfeModel(
    new DOMParser().parseFromString(
      rtcNfeProcFixture(options),
      'application/xml',
    ),
  );
const pairs = (
  values: readonly (DanfeCellLine | DanfeField)[],
): [string, string][] => values.map(({ label, value }) => [label, value]);
const section = (model: DanfeModel, title: string): [string, string][] =>
  pairs(
    model.sections
      .find((candidate) => candidate.title === title)
      ?.rows.flat() ?? [],
  );
const duplicates = (count: number): string =>
  `<cobr>${Array.from(
    { length: count },
    (_empty, index) =>
      `<dup><nDup>${String(index + 1).padStart(3, '0')}</nDup><dVenc>2027-02-10</dVenc><vDup>10.00</vDup></dup>`,
  ).join('')}</cobr>`;
const volume = (kind: string): string =>
  `<vol><qVol>2</qVol><esp>${kind}</esp><marca>JCM</marca><pesoL>10.500</pesoL><pesoB>11.000</pesoB></vol>`;

describe('readDanfeModel', () => {
  it('identifies the issuer with CRT and the IBS/CBS regime', () => {
    const { identification } = read({
      issuerRegime: '<CRT>1</CRT><tpRegimeIBSCBS>1</tpRegimeIBSCBS>',
    });

    expect(pairs(identification[2] ?? [])).toEqual([
      ['CÓDIGO DO REGIME TRIBUTÁRIO', '1 - SIMPLES NACIONAL'],
      [
        'TIPO DE REGIME DE APURAÇÃO DO IBS E DA CBS',
        '1 - SIMPLES NACIONAL, REGIME REGULAR DO IBS E DA CBS',
      ],
    ]);
  });

  it('does not infer the regime that the XML does not have', () => {
    expect(read().identification[2]?.[1]?.value).toBe('');
  });

  it('puts the totals of CBS, IBS and IS after the ICMS and IPI ones', () => {
    const model = read();
    const titles = model.sections.map(({ title }) => title);

    expect(titles.indexOf('TOTAL DO IBS / CBS / IS')).toBe(
      titles.indexOf('TOTAL DO ICMS / IPI') + 1,
    );
    expect(section(model, 'TOTAL DO IBS / CBS / IS')).toEqual([
      ['VALOR DA CBS', '85,28'],
      ['VALOR DO IBS UF', '0,41'],
      ['VALOR DO IBS MUNICÍPIO', '0,41'],
      ['VALOR DO IMPOSTO SELETIVO', ''],
    ]);
  });

  it('leaves out the blocks the note has nothing for', () => {
    const titles = read().sections.map(({ title }) => title);

    expect(titles).not.toContain('FATURA / DUPLICATAS');
    expect(titles).not.toContain('CÁLCULO DO ISSQN');
  });

  it('shows FCP and DIFAL only when the note has them', () => {
    const labels = (options?: RtcNfeProcOptions) =>
      section(read(options), 'TOTAL DO ICMS / IPI').map(([label]) => label);

    expect(labels()).not.toContain('VALOR DO FCP');
    expect(labels({ icmsTotal: '<vFCP>1.00</vFCP>' })).toContain(
      'VALOR DO FCP',
    );
  });

  it('prints situation, bases, rates and amounts of the item', () => {
    const [item] = read().items;

    expect(pairs(item?.situation ?? [])).toEqual([
      ['CST', '000'],
      ['CFOP', '5101'],
      ['IBS/CBS', '000'],
    ]);
    expect(item?.codes).toBe('[CÓD P1] [NCM 72085200] [cClassTrib 000001]');
    expect(pairs(item?.bases ?? [])).toContainEqual(['IBS / CBS', '820,00']);
    expect(pairs(item?.rates ?? [])).toEqual([
      ['ICMS', '18,00%'],
      ['CBS', '10,40%'],
      ['IBS UF', '0,05%'],
      ['IPI', '0,00%'],
      ['IBS MUN', '0,05%'],
      ['IS', ''],
    ]);
    expect(pairs(item?.amounts ?? [])).toContainEqual(['CBS', '85,28']);
  });

  it('prints the effective rate of a reduced item and the rate per unit of IS', () => {
    const reduced =
      '<IS><vBCIS>1000.00</vBCIS><pIS>1.0000</pIS><adRemIS>0.1234</adRemIS><uTrib>KG</uTrib><qTrib>100.0000</qTrib><vIS>12.34</vIS></IS>' +
      '<IBSCBS><CST>200</CST><cClassTrib>200034</cClassTrib><gIBSCBS><vBC>820.00</vBC><gCBS><pCBS>10.40</pCBS>' +
      '<gRed><pRedAliq>60.00</pRedAliq><pAliqEfet>4.16</pAliqEfet></gRed><vCBS>34.11</vCBS></gCBS></gIBSCBS></IBSCBS>';
    const [item] = read({ items: [rtcItem(1, { ibsCbs: reduced })] }).items;
    const rates = pairs(item?.rates ?? []);

    expect(rates).toContainEqual(['CBS', '4,16%']);
    expect(rates).toContainEqual(['IS', '0,1234/KG']);
    expect(pairs(item?.bases ?? [])).toContainEqual(['IS (KG)', '100,00']);
  });

  it('keeps 12 installments in the block and lists the others at the bottom', () => {
    const model = read({ billing: duplicates(14) });
    const printed = section(model, 'FATURA / DUPLICATAS').filter(
      ([label, value]) => label === 'FATURA/DUPLICATA' && value,
    );

    expect(printed).toHaveLength(12);
    expect(model.additionalInfo).toContain(
      'Demais duplicatas: 013 10/02/2027 R$ 10,00; 014 10/02/2027 R$ 10,00',
    );
  });

  it('adds up more than two volumes', () => {
    const transport = `<transp><modFrete>1</modFrete>${volume('CX')}${volume('CX')}${volume('PALLET')}</transp>`;
    const fields = section(
      read({ transport }),
      'TRANSPORTADOR / VOLUMES TRANSPORTADOS',
    );

    expect(fields).toEqual(
      expect.arrayContaining([
        ['FRETE POR CONTA', '1 - Destinatário'],
        ['QUANTIDADE', '6'],
        ['ESPÉCIE', 'DIVERSOS'],
        ['MARCA', 'JCM'],
        ['PESO BRUTO', '33,000 kg'],
      ]),
    );
  });

  it('prints the payment with the additional information', () => {
    expect(read({ additionalInfo: 'Linha 1\nLinha 2' }).additionalInfo).toEqual(
      ['Linha 1', 'Linha 2', 'Pagamento: Boleto bancário R$ 1.086,10'],
    );
  });
});
