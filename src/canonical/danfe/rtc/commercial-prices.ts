import { danfeDecimal } from './danfe-decimal.js';
import type { XmlNode } from './xml-node.js';

/** First year in which IBS, CBS and IS are charged on top of the price (NT 2026.008). */
const FIRST_COMPOSED_YEAR = 2027;
const MAX_UNIT_DECIMALS = 10;

/** Commercial amounts of one item or of the whole note, scaled as in `danfeDecimal`. */
export interface CommercialAmounts {
  readonly products: bigint;
  readonly discount: bigint;
  readonly freight: bigint;
  readonly insurance: bigint;
  readonly other: bigint;
}

/** Commercial prices of a note (items 4.8 to 4.11 of NT 2026.010). */
export interface CommercialPrices {
  readonly items: readonly (CommercialAmounts & {
    readonly unitPrice: bigint;
  })[];
  readonly totals: CommercialAmounts;
  readonly noteTotal: bigint;
}

const { parse } = danfeDecimal;

/** IBS, CBS and IS charged on an item. */
function itemTaxes(item: XmlNode): bigint {
  const tax = item.at('imposto');
  const ibsCbs = tax.at('IBSCBS');
  const mono = ibsCbs
    .at('gIBSCBSMono')
    .all()
    .flatMap((group) => group.all('gMonoPadrao'))
    .reduce(
      (sum, group) =>
        sum + parse(group.text('vIBSMono')) + parse(group.text('vCBSMono')),
      0n,
    );

  return (
    parse(ibsCbs.text('gIBSCBS', 'vIBS')) +
    parse(ibsCbs.text('gIBSCBS', 'gCBS', 'vCBS')) +
    parse(tax.text('IS', 'vIS')) +
    mono
  );
}

function xmlAmounts(node: XmlNode): CommercialAmounts {
  return {
    products: parse(node.text('vProd')),
    discount: parse(node.text('vDesc')),
    freight: parse(node.text('vFrete')),
    insurance: parse(node.text('vSeg')),
    other: parse(node.text('vOutro')),
  };
}

const charged = (value: CommercialAmounts): bigint =>
  value.products -
  value.discount +
  value.freight +
  value.insurance +
  value.other;

/** Spreads the taxes over the parts of the price; the product takes the rounding difference. */
function withTaxes(value: CommercialAmounts, taxes: bigint): CommercialAmounts {
  const base = charged(value);
  if (base <= 0n || taxes === 0n) return value;
  const grown = (part: bigint) => part + danfeDecimal.share(taxes, part, base);
  const discount = grown(value.discount);
  const freight = grown(value.freight);
  const insurance = grown(value.insurance);
  const other = grown(value.other);

  return {
    products: base + taxes + discount - freight - insurance - other,
    discount,
    freight,
    insurance,
    other,
  };
}

/** Shortest unit price that, times the quantity, gives the printed total. */
function unitPrice(total: bigint, quantity: bigint): bigint {
  if (quantity === 0n) return 0n;
  for (let places = 2; places < MAX_UNIT_DECIMALS; places += 1) {
    const price = danfeDecimal.divide(total, quantity, places);
    if (danfeDecimal.multiply(price, quantity) === total) return price;
  }

  return danfeDecimal.divide(total, quantity, MAX_UNIT_DECIMALS);
}

/** Whether the taxes are charged on top of the prices of the XML. */
function composesPrice(note: XmlNode): boolean {
  const total = note.text('total', 'vNFTot');
  if (total) {
    return parse(total) > parse(note.text('total', 'ICMSTot', 'vNF'));
  }

  return (
    Number(note.text('ide', 'dhEmi').slice(0, 4)) >= FIRST_COMPOSED_YEAR
  );
}

/**
 * Computes the prices the buyer agreed to, which the DANFE prints instead of `vUnCom` and `vProd`.
 *
 * While the layout has no fields for them, IBS, CBS and IS of each item are spread over its product,
 * freight, insurance, other expenses and discount. Notes whose taxes are not charged on top (2026)
 * keep the amounts of the XML.
 *
 * @param note - `infNFe` element.
 * @returns Prices by item, their totals and the total of the note.
 * @example
 * ```ts
 * danfeDecimal.format(readCommercialPrices(note).noteTotal); // "1.086,10"
 * ```
 */
export function readCommercialPrices(note: XmlNode): CommercialPrices {
  const composes = composesPrice(note);
  const det = note.all('det');
  const items = det.map((item) => {
    const prod = item.at('prod');
    const amounts = xmlAmounts(prod);
    const taxes = composes ? itemTaxes(item) : 0n;
    if (taxes === 0n) {
      return { ...amounts, unitPrice: parse(prod.text('vUnCom')) };
    }
    const commercial = withTaxes(amounts, taxes);

    return {
      ...commercial,
      unitPrice: unitPrice(commercial.products, parse(prod.text('qCom'))),
    };
  });
  const icmsTotal = note.at('total', 'ICMSTot');
  const taxes = composes
    ? det.reduce((sum, item) => sum + itemTaxes(item), 0n)
    : 0n;
  const counted = items.filter(
    (_item, index) => det[index]?.text('prod', 'indTot') !== '0',
  );
  const sum = (key: keyof CommercialAmounts): bigint =>
    counted.reduce((total, item) => total + item[key], 0n);
  const informed = note.text('total', 'vNFTot');

  return {
    items,
    totals:
      taxes === 0n
        ? xmlAmounts(icmsTotal)
        : {
            products: sum('products'),
            discount: sum('discount'),
            freight: sum('freight'),
            insurance: sum('insurance'),
            other: sum('other'),
          },
    noteTotal: informed
      ? parse(informed)
      : parse(icmsTotal.text('vNF')) + taxes,
  };
}
