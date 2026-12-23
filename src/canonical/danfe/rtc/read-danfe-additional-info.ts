import { danfeFormat } from './danfe-format.js';
import type { XmlNode } from './xml-node.js';

const PAYMENT_METHODS: Readonly<Record<string, string>> = {
  '01': 'Dinheiro',
  '02': 'Cheque',
  '03': 'Cartão de crédito',
  '04': 'Cartão de débito',
  '05': 'Cartão da loja',
  '10': 'Vale alimentação',
  '11': 'Vale refeição',
  '12': 'Vale presente',
  '13': 'Vale combustível',
  '14': 'Duplicata mercantil',
  '15': 'Boleto bancário',
  '16': 'Depósito bancário',
  '17': 'Pix dinâmico',
  '18': 'Transferência bancária',
  '19': 'Programa de fidelidade',
  '20': 'Pix estático',
  '21': 'Crédito em loja',
  '22': 'Pagamento eletrônico não informado',
  '90': 'Sem pagamento',
  '91': 'Pagamento posterior',
};

/** Payment methods of the note, which NT 2026.010 has no block for. */
function payments(note: XmlNode): string[] {
  const methods = note.all('pag').flatMap((payment) => payment.all('detPag'));
  if (methods.length === 0) return [];
  const text = methods.map((method) => {
    const code = method.text('tPag');
    const name = method.text('xPag') || PAYMENT_METHODS[code] || code;

    return code === '90'
      ? name
      : `${name} R$ ${danfeFormat.money(method.text('vPag'))}`;
  });

  return [`Pagamento: ${text.join('; ')}`];
}

/** Pick-up or delivery place, when it is not the address of the party. */
function place(node: XmlNode, title: string): string[] {
  if (!node.name) return [];
  const text = [
    node.text('xNome'),
    danfeFormat.taxId(node.text('CNPJ') || node.text('CPF')),
    node.text('xLgr'),
    node.text('nro'),
    node.text('xCpl'),
    node.text('xBairro'),
    `${node.text('xMun')}/${node.text('UF')}`,
    danfeFormat.postalCode(node.text('CEP')),
  ];

  return [`${title}: ${text.filter(Boolean).join(', ')}`];
}

/**
 * Reads the paragraphs of the additional information of the DANFE: the texts of the issuer and what
 * the note has but the blocks do not show.
 *
 * @param note - `infNFe` element.
 * @param remainingInstallments - Installments left out of the billing block.
 * @returns The paragraphs, in printing order.
 * @example
 * ```ts
 * readDanfeAdditionalInfo(note, []); // ['Pedido 1', 'Pagamento: Boleto bancário R$ 10,00']
 * ```
 */
export function readDanfeAdditionalInfo(
  note: XmlNode,
  remainingInstallments: readonly string[],
): string[] {
  const info = note.at('infAdic');
  const references = note
    .at('ide')
    .all('NFref')
    .map((reference) => reference.text('refNFe'))
    .filter(Boolean)
    .map((key) => `NF-e referenciada: ${danfeFormat.accessKey(key)}`);

  return [
    ...info.text('infCpl').split(/[\r\n]+/),
    info.text('infAdFisco'),
    ...info
      .all('obsCont')
      .map(
        (note_) => `${note_.text('xCampo')}: ${note_.text('xTexto')}`,
      ),
    ...references,
    ...place(note.at('retirada'), 'Local de retirada'),
    ...place(note.at('entrega'), 'Local de entrega'),
    ...payments(note),
    remainingInstallments.length > 0
      ? `Demais duplicatas: ${remainingInstallments.join('; ')}`
      : '',
  ]
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
