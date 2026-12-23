import { danfeDecimal } from './danfe-decimal.js';
import { danfeFormat } from './danfe-format.js';
import type { DanfeCellLine, DanfeItem } from './danfe-model.js';
import type { XmlNode } from './xml-node.js';

const { money, rate } = danfeFormat;
const PERCENT = (value: string): string => (value ? `${rate(value)}%` : '');
const QUANTITY = (value: string): string =>
  value ? danfeDecimal.format(danfeDecimal.parse(value), 2, 4) : '';

/** Rate in force, or the effective one when the item has a reduction. */
function printedRate(group: XmlNode, name: string): string {
  return PERCENT(group.text('gRed', 'pAliqEfet') || group.text(name));
}

interface ItemTaxLines {
  readonly bases: DanfeCellLine[];
  readonly rates: DanfeCellLine[];
  readonly amounts: DanfeCellLine[];
}

const MONO_GROUPS = [
  ['gMonoPadrao', '', 'MONO'],
  ['gMonoReten', 'Reten', 'MONO RET'],
] as const;

/** Lines of the single-phase taxation, by tax and modality (item 4.4 of the note). */
function monophaseLines(mono: XmlNode): ItemTaxLines {
  const lines: ItemTaxLines = { bases: [], rates: [], amounts: [] };
  for (const modality of mono.all()) {
    const tax = modality.name.startsWith('gIBS') ? 'IBS' : 'CBS';
    for (const [groupName, suffix, title] of MONO_GROUPS) {
      const group = modality.at(groupName);
      const amount = group.text(`v${tax}Mono${suffix}`);
      if (!amount) continue;
      const label = `${tax} ${title}`;
      const quantity = group.text(`qBCMono${suffix}`);
      lines.bases.push({
        label,
        value: quantity
          ? QUANTITY(quantity)
          : money(group.text(`vBCMono${suffix}`)),
      });
      const percentages =
        tax === 'IBS' && !suffix
          ? [group.text('pAliqMonoUF'), group.text('pAliqMonoMun')]
          : [group.text(`pAliqMono${suffix || 'CBS'}`)];
      lines.rates.push({
        label,
        value: quantity
          ? rate(group.text(`adRem${tax}${suffix}`))
          : percentages.filter(Boolean).map(PERCENT).join(' + '),
      });
      lines.amounts.push({ label, value: money(amount) });
    }
  }

  return lines;
}

/** Bases, rates and amounts of ICMS, IPI, IBS, CBS and IS. */
function taxLines(tax: XmlNode): ItemTaxLines {
  const icms = tax.at('ICMS').all()[0];
  const ipi = tax.at('IPI', 'IPITrib');
  const selective = tax.at('IS');
  const regular = tax.at('IBSCBS', 'gIBSCBS');
  const state = regular.at('gIBSUF');
  const city = regular.at('gIBSMun');
  const cbs = regular.at('gCBS');
  const mono = monophaseLines(tax.at('IBSCBS', 'gIBSCBSMono'));
  const specific = selective.text('adRemIS');

  return {
    bases: [
      { label: 'ICMS', value: money(icms?.text('vBC') ?? '') },
      { label: 'IBS / CBS', value: money(regular.text('vBC')) },
      { label: 'IS', value: money(selective.text('vBCIS')) },
      { label: 'IPI', value: money(ipi.text('vBC')) },
      ...(specific
        ? [
            {
              label: `IS (${selective.text('uTrib')})`,
              value: QUANTITY(selective.text('qTrib')),
            },
          ]
        : []),
      ...mono.bases,
    ],
    rates: [
      { label: 'ICMS', value: PERCENT(icms?.text('pICMS') ?? '') },
      { label: 'CBS', value: printedRate(cbs, 'pCBS') },
      { label: 'IBS UF', value: printedRate(state, 'pIBSUF') },
      { label: 'IPI', value: PERCENT(ipi.text('pIPI')) },
      { label: 'IBS MUN', value: printedRate(city, 'pIBSMun') },
      { label: 'IS', value: PERCENT(selective.text('pIS')) },
      ...(specific
        ? [
            {
              label: 'IS',
              value: `${rate(specific)}/${selective.text('uTrib')}`,
            },
          ]
        : []),
      ...mono.rates,
    ],
    amounts: [
      { label: 'ICMS', value: money(icms?.text('vICMS') ?? '') },
      { label: 'CBS', value: money(cbs.text('vCBS')) },
      { label: 'IBS UF', value: money(state.text('vIBSUF')) },
      { label: 'IPI', value: money(ipi.text('vIPI')) },
      { label: 'IBS MUN', value: money(city.text('vIBSMun')) },
      { label: 'IS', value: money(selective.text('vIS')) },
      ...mono.amounts,
    ],
  };
}

/**
 * Reads one product line of the DANFE.
 *
 * Bases, rates and amounts are the ones of the XML; a tax the item does not have stays blank.
 *
 * @param item - `det` element.
 * @param price - Commercial unit price and total of the item, scaled as in `danfeDecimal`.
 * @returns The formatted line.
 * @example
 * ```ts
 * readDanfeItem(det, { unitPrice, products }).rates[1]; // { label: 'CBS', value: '10,40%' }
 * ```
 */
export function readDanfeItem(
  item: XmlNode,
  price: { readonly unitPrice: bigint; readonly products: bigint },
): DanfeItem {
  const prod = item.at('prod');
  const tax = item.at('imposto');
  const icms = tax.at('ICMS').all()[0];
  const ibsCbs = tax.at('IBSCBS');
  const codes = [
    ['CÓD', prod.text('cProd')],
    ['NCM', prod.text('NCM')],
    ['cClassTrib', ibsCbs.text('cClassTrib')],
  ];

  return {
    description: prod.text('xProd'),
    additionalInfo: item.text('infAdProd'),
    codes: codes
      .filter(([, value]) => value)
      .map(([label, value]) => `[${label} ${value}]`)
      .join(' '),
    situation: [
      {
        label: icms?.has('CSOSN') ? 'CSOSN' : 'CST',
        value: `${icms?.text('orig') ?? ''}${icms?.text('CST') || icms?.text('CSOSN') || ''}`,
      },
      { label: 'CFOP', value: prod.text('CFOP') },
      { label: 'IBS/CBS', value: ibsCbs.text('CST') },
    ].filter((line) => line.value),
    quantity: QUANTITY(prod.text('qCom')),
    unit: prod.text('uCom'),
    unitPrice: danfeDecimal.format(price.unitPrice, 2, 10),
    total: danfeDecimal.format(price.products),
    ...taxLines(tax),
  };
}
