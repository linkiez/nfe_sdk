import type { DOMParser } from '@xmldom/xmldom';
import { readCommercialPrices } from './commercial-prices.js';
import { danfeDecimal } from './danfe-decimal.js';
import { danfeFormat } from './danfe-format.js';
import type { DanfeModel } from './danfe-model.js';
import { readDanfeAdditionalInfo } from './read-danfe-additional-info.js';
import { readDanfeItem } from './read-danfe-item.js';
import { readDanfeSections } from './read-danfe-sections.js';
import { xmlNode, type XmlNode } from './xml-node.js';

const HOMOLOGATION = '2';
const TAX_REGIMES: Readonly<Record<string, string>> = {
  '1': '1 - SIMPLES NACIONAL',
  '2': '2 - SIMPLES NACIONAL, EXCESSO DE SUBLIMITE',
  '3': '3 - REGIME NORMAL',
  '4': '4 - MICROEMPREENDEDOR INDIVIDUAL (MEI)',
};
/** Descriptions of `tpRegimeIBSCBS` (NT 2026.005). */
const IBS_CBS_REGIMES: Readonly<Record<string, string>> = {
  '1': '1 - SIMPLES NACIONAL, REGIME REGULAR DO IBS E DA CBS',
  '2': '2 - OPÇÃO PENDENTE PELO SIMPLES NACIONAL',
  '3': '3 - OPÇÃO PENDENTE PELO SIMPLES NACIONAL (EXCESSO)',
  '4': '4 - OPÇÃO PENDENTE PELO SIMPLES, REGIME REGULAR',
};

function issuer(note: XmlNode): DanfeModel['issuer'] {
  const address = note.at('emit', 'enderEmit');
  const phone = danfeFormat.phone(address.text('fone'));

  return {
    name: note.text('emit', 'xNome'),
    lines: [
      [address.text('xLgr'), address.text('nro'), address.text('xCpl')]
        .filter(Boolean)
        .join(', '),
      `${address.text('xBairro')} - CEP ${danfeFormat.postalCode(address.text('CEP'))}`,
      `${address.text('xMun')}/${address.text('UF')}`,
      phone ? `Fone: ${phone}` : '',
    ].filter(Boolean),
  };
}

function identification(
  note: XmlNode,
  protocol: XmlNode,
): DanfeModel['identification'] {
  const party = note.at('emit');
  const received = protocol.text('dhRecbto');
  const crt = party.text('CRT');
  const regime = party.text('tpRegimeIBSCBS');

  return [
    [
      {
        label: 'NATUREZA DA OPERAÇÃO',
        value: note.text('ide', 'natOp'),
        width: 54,
      },
      {
        label: 'PROTOCOLO DE AUTORIZAÇÃO DE USO',
        value: `${protocol.text('nProt')} - ${danfeFormat.date(received)} ${danfeFormat.time(received)}`,
        width: 46,
        align: 'right',
      },
    ],
    [
      { label: 'INSCRIÇÃO ESTADUAL', value: party.text('IE'), width: 32 },
      {
        label: 'INSCRIÇÃO ESTADUAL DO SUBSTITUTO TRIBUTÁRIO',
        value: party.text('IEST'),
        width: 35,
      },
      {
        label: 'CNPJ / CPF',
        value: danfeFormat.taxId(party.text('CNPJ') || party.text('CPF')),
        width: 33,
        align: 'right',
      },
    ],
    [
      {
        label: 'CÓDIGO DO REGIME TRIBUTÁRIO',
        value: TAX_REGIMES[crt] ?? crt,
        width: 48,
      },
      {
        label: 'TIPO DE REGIME DE APURAÇÃO DO IBS E DA CBS',
        value: IBS_CBS_REGIMES[regime] ?? regime,
        width: 52,
      },
    ],
  ];
}

/**
 * Reads an authorized `nfeProc` into what the DANFE of NT 2026.010 prints, already formatted.
 *
 * @param document - Parsed `nfeProc`, already checked as an authorized model-55 note.
 * @returns The model to draw.
 * @example
 * ```ts
 * readDanfeModel(new DOMParser().parseFromString(xml, 'application/xml')).number; // "000.000.001"
 * ```
 */
export function readDanfeModel(
  document: ReturnType<DOMParser['parseFromString']>,
): DanfeModel {
  const root = xmlNode(document.documentElement);
  const note = root.at('NFe', 'infNFe');
  const protocol = root.at('protNFe', 'infProt');
  const prices = readCommercialPrices(note);
  const { sections, remainingInstallments } = readDanfeSections(note, prices);
  const issuedOn = danfeFormat.date(note.text('ide', 'dhEmi'));

  return {
    accessKey: protocol.text('chNFe'),
    number: danfeFormat.number(note.text('ide', 'nNF')),
    series: note.text('ide', 'serie').padStart(3, '0'),
    direction: note.text('ide', 'tpNF'),
    homologation: note.text('ide', 'tpAmb') === HOMOLOGATION,
    issuer: issuer(note),
    receipt: [
      `EMISSÃO: ${issuedOn}`,
      `VALOR TOTAL: R$ ${danfeDecimal.format(prices.noteTotal)}`,
      `DESTINATÁRIO: ${note.text('dest', 'xNome')}`,
    ].join('  -  '),
    identification: identification(note, protocol),
    sections,
    items: note.all('det').map((item, index) =>
      readDanfeItem(
        item,
        prices.items[index] ?? { unitPrice: 0n, products: 0n },
      ),
    ),
    additionalInfo: readDanfeAdditionalInfo(note, remainingInstallments),
    qrCode: root.text('NFe', 'infNFeSupl', 'qrCode'),
  };
}
