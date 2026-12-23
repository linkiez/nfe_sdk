import type { CommercialPrices } from './commercial-prices.js';
import { danfeDecimal } from './danfe-decimal.js';
import { danfeFormat } from './danfe-format.js';
import type { DanfeField, DanfeSection } from './danfe-model.js';
import type { XmlNode } from './xml-node.js';

const { money, taxId, date, time, phone, postalCode } = danfeFormat;
/** Installments printed in the block; the others go to the additional information. */
const INSTALLMENTS_PER_ROW = 3;
const MAX_INSTALLMENTS = 12;
/** Volume rows printed one by one; more than this and they are added up. */
const MAX_VOLUME_ROWS = 2;

const FREIGHT_PAYER: Readonly<Record<string, string>> = {
  '0': '0 - Remetente',
  '1': '1 - Destinatário',
  '2': '2 - Terceiros',
  '3': '3 - Próprio (remet.)',
  '4': '4 - Próprio (dest.)',
  '9': '9 - Sem frete',
};

const field = (
  label: string,
  value: string,
  width: number,
  align?: DanfeField['align'],
): DanfeField => ({ label, value, width, ...(align ? { align } : {}) });
const isPositive = (value: string): boolean => danfeDecimal.parse(value) > 0n;

/** Street, number and complement of an address. */
const street = (address: XmlNode): string =>
  [address.text('xLgr'), address.text('nro'), address.text('xCpl')]
    .filter(Boolean)
    .join(', ');

function recipientSection(note: XmlNode): DanfeSection {
  const recipient = note.at('dest');
  const address = recipient.at('enderDest');
  const departure = note.text('ide', 'dhSaiEnt');

  return {
    title: 'DESTINATÁRIO / REMETENTE',
    rows: [
      [
        field('NOME / RAZÃO SOCIAL', recipient.text('xNome'), 56),
        field(
          'CNPJ / CPF',
          taxId(recipient.text('CNPJ') || recipient.text('CPF')) ||
            recipient.text('idEstrangeiro'),
          26,
        ),
        field('DATA DE EMISSÃO', date(note.text('ide', 'dhEmi')), 18),
      ],
      [
        field('ENDEREÇO', street(address), 46),
        field('BAIRRO / DISTRITO', address.text('xBairro'), 24),
        field('CEP', postalCode(address.text('CEP')), 12),
        field('DATA DE ENTRADA / SAÍDA', date(departure), 18),
      ],
      [
        field('MUNICÍPIO', address.text('xMun'), 30),
        field('FONE / FAX', phone(address.text('fone')), 18),
        field('UF', address.text('UF'), 8),
        field('INSCRIÇÃO ESTADUAL', recipient.text('IE'), 26),
        field('HORA DE SAÍDA', time(departure), 18),
      ],
    ],
  };
}

interface Installment {
  readonly number: string;
  readonly due: string;
  readonly amount: string;
}

function installments(note: XmlNode): Installment[] {
  const billing = note.at('cobr');
  const duplicates = billing.all('dup').map((duplicate) => ({
    number: duplicate.text('nDup'),
    due: date(duplicate.text('dVenc')),
    amount: money(duplicate.text('vDup')),
  }));
  if (duplicates.length > 0 || !billing.has('fat')) return duplicates;

  return [
    {
      number: billing.text('fat', 'nFat'),
      due: '',
      amount: money(billing.text('fat', 'vLiq')),
    },
  ];
}

function billingSection(charges: readonly Installment[]): DanfeSection[] {
  if (charges.length === 0) return [];
  const printed = charges.slice(0, MAX_INSTALLMENTS);
  const rows: DanfeField[][] = [];
  for (let start = 0; start < printed.length; start += INSTALLMENTS_PER_ROW) {
    rows.push(
      Array.from({ length: INSTALLMENTS_PER_ROW }, (_empty, offset) => {
        const charge = printed[start + offset];

        return [
          field('FATURA/DUPLICATA', charge?.number ?? '', 13),
          field('VENCIMENTO', charge?.due ?? '', 10),
          field('VALOR', charge?.amount ?? '', 10.3),
        ];
      }).flat(),
    );
  }

  return [{ title: 'FATURA / DUPLICATAS', rows }];
}

function priceSection(prices: CommercialPrices): DanfeSection {
  const { totals, noteTotal } = prices;
  const amount = danfeDecimal.format;

  return {
    title: 'TOTAL DOS PRODUTOS E TOTAL DA NOTA',
    rows: [
      [
        field('VALOR TOTAL DOS PRODUTOS', amount(totals.products), 20),
        field('VALOR DO FRETE', amount(totals.freight), 15),
        field('VALOR DO SEGURO', amount(totals.insurance), 15),
        field('DESCONTO', amount(totals.discount), 15),
        field('OUTRAS DESPESAS', amount(totals.other), 15),
      ],
      [field('VALOR TOTAL DA NOTA', amount(noteTotal), 100)],
    ],
  };
}

function icmsSection(total: XmlNode): DanfeSection {
  const optional = (
    fields: readonly (readonly [string, string])[],
  ): DanfeField[][] =>
    fields.some(([, name]) => isPositive(total.text(name)))
      ? [
          fields.map(([label, name]) =>
            field(label, money(total.text(name)), 25),
          ),
        ]
      : [];

  return {
    title: 'TOTAL DO ICMS / IPI',
    rows: [
      [
        field('BASE DE CÁLCULO DO ICMS', money(total.text('vBC')), 20),
        field('VALOR DO ICMS', money(total.text('vICMS')), 20),
        field('BASE DE CÁLCULO DO ICMS ST', money(total.text('vBCST')), 20),
        field('VALOR DO ICMS ST', money(total.text('vST')), 20),
        field('VALOR DO IPI', money(total.text('vIPI')), 20),
      ],
      ...optional([
        ['VALOR DO FCP', 'vFCP'],
        ['VALOR DO FCP RETIDO POR ST', 'vFCPST'],
        ['VALOR DO DIFAL NA UF DE DESTINO', 'vICMSUFDest'],
        ['VALOR DO FCP NA UF DE DESTINO', 'vFCPUFDest'],
      ]),
      ...optional([
        ['BC DO ICMS MONOFÁSICO', 'qBCMono'],
        ['VALOR DO ICMS MONOFÁSICO', 'vICMSMono'],
        ['BC DO ICMS MONOFÁSICO POR RETENÇÃO', 'qBCMonoReten'],
        ['VALOR DO ICMS MONOFÁSICO POR RETENÇÃO', 'vICMSMonoReten'],
      ]),
    ],
  };
}

function ibsCbsSection(total: XmlNode): DanfeSection {
  const taxes = total.at('IBSCBSTot');
  const mono = taxes.at('gMono');

  return {
    title: 'TOTAL DO IBS / CBS / IS',
    rows: [
      [
        field('VALOR DA CBS', money(taxes.text('gCBS', 'vCBS')), 25),
        field(
          'VALOR DO IBS UF',
          money(taxes.text('gIBS', 'gIBSUF', 'vIBSUF')),
          25,
        ),
        field(
          'VALOR DO IBS MUNICÍPIO',
          money(taxes.text('gIBS', 'gIBSMun', 'vIBSMun')),
          25,
        ),
        field(
          'VALOR DO IMPOSTO SELETIVO',
          money(total.text('ISTot', 'vIS')),
          25,
        ),
      ],
      ...(mono.name
        ? [
            [
              field('VALOR DO IBS MONOFÁSICO', money(mono.text('vIBSMono')), 22),
              field('VALOR DA CBS MONOFÁSICA', money(mono.text('vCBSMono')), 22),
              field(
                'VALOR DO IBS MONOFÁSICO POR RETENÇÃO',
                money(mono.text('vIBSMonoReten')),
                28,
              ),
              field(
                'VALOR DA CBS MONOFÁSICA POR RETENÇÃO',
                money(mono.text('vCBSMonoReten')),
                28,
              ),
            ],
          ]
        : []),
    ],
  };
}

function servicesSection(note: XmlNode): DanfeSection[] {
  const total = note.at('total', 'ISSQNtot');
  if (!total.name) return [];

  return [
    {
      title: 'CÁLCULO DO ISSQN',
      rows: [
        [
          field('INSCRIÇÃO MUNICIPAL', note.text('emit', 'IM'), 28),
          field('VALOR TOTAL DOS SERVIÇOS', money(total.text('vServ')), 24),
          field('BASE DE CÁLCULO DO ISSQN', money(total.text('vBC')), 24),
          field('VALOR DO ISSQN', money(total.text('vISS')), 24),
        ],
      ],
    },
  ];
}

function volumeRows(volumes: readonly XmlNode[]): DanfeField[][] {
  const row = (
    quantity: string,
    text: (name: string) => string,
    weight: (name: string) => string,
  ): DanfeField[] => [
    field('QUANTIDADE', quantity, 14),
    field('ESPÉCIE', text('esp'), 20),
    field('MARCA', text('marca'), 18),
    field('NUMERAÇÃO', text('nVol'), 18),
    field('PESO BRUTO', weight('pesoB'), 15),
    field('PESO LÍQUIDO', weight('pesoL'), 15),
  ];
  const kilograms = (value: bigint): string =>
    value > 0n ? `${danfeDecimal.format(value, 3)} kg` : '';
  if (volumes.length <= MAX_VOLUME_ROWS) {
    return volumes.map((volume) =>
      row(
        volume.text('qVol'),
        (name) => volume.text(name),
        (name) => kilograms(danfeDecimal.parse(volume.text(name))),
      ),
    );
  }
  const sum = (name: string): bigint =>
    volumes.reduce(
      (total, volume) => total + danfeDecimal.parse(volume.text(name)),
      0n,
    );

  return [
    row(
      danfeDecimal.format(sum('qVol'), 0),
      (name) => {
        const [first = '', ...others] = new Set(
          volumes.map((volume) => volume.text(name)),
        );

        return others.length > 0 ? 'DIVERSOS' : first;
      },
      (name) => kilograms(sum(name)),
    ),
  ];
}

function transportSection(note: XmlNode): DanfeSection {
  const transport = note.at('transp');
  const carrier = transport.at('transporta');
  const vehicle = transport.at('veicTransp');
  const payer = transport.text('modFrete');

  return {
    title: 'TRANSPORTADOR / VOLUMES TRANSPORTADOS',
    rows: [
      [
        field('RAZÃO SOCIAL', carrier.text('xNome'), 30),
        field('FRETE POR CONTA', FREIGHT_PAYER[payer] ?? payer, 16),
        field('CÓDIGO ANTT', vehicle.text('RNTC'), 14),
        field('PLACA DO VEÍCULO', vehicle.text('placa'), 14),
        field('UF', vehicle.text('UF'), 6),
        field(
          'CNPJ / CPF',
          taxId(carrier.text('CNPJ') || carrier.text('CPF')),
          20,
        ),
      ],
      ...(carrier.name
        ? [
            [
              field('ENDEREÇO', carrier.text('xEnder'), 42),
              field('MUNICÍPIO', carrier.text('xMun'), 26),
              field('UF', carrier.text('UF'), 6),
              field('INSCRIÇÃO ESTADUAL', carrier.text('IE'), 26),
            ],
          ]
        : []),
      ...volumeRows(transport.all('vol')),
    ],
  };
}

/**
 * Reads the blocks of the DANFE between the issuer and the products, in the order of NT 2026.010.
 * Optional blocks and rows are left out when the XML has nothing for them.
 *
 * @param note - `infNFe` element.
 * @param prices - Commercial prices of the note.
 * @returns The blocks and the installments that did not fit in the billing block.
 * @example
 * ```ts
 * readDanfeSections(note, prices).sections.map((section) => section.title);
 * ```
 */
export function readDanfeSections(
  note: XmlNode,
  prices: CommercialPrices,
): {
  readonly sections: readonly DanfeSection[];
  readonly remainingInstallments: readonly string[];
} {
  const charges = installments(note);

  return {
    sections: [
      recipientSection(note),
      ...billingSection(charges),
      priceSection(prices),
      icmsSection(note.at('total', 'ICMSTot')),
      ibsCbsSection(note.at('total')),
      ...servicesSection(note),
      transportSection(note),
    ],
    remainingInstallments: charges
      .slice(MAX_INSTALLMENTS)
      .map((charge) => `${charge.number} ${charge.due} R$ ${charge.amount}`),
  };
}
