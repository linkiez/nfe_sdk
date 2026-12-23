/** What changes between the synthetic notes. */
export interface RtcNfeProcOptions {
  readonly environment?: '1' | '2';
  /** Date of the note; from 2027 the taxes are charged on top of the price. */
  readonly issuedAt?: string;
  readonly items?: readonly string[];
  /** `vNFTot`; left out when undefined. */
  readonly documentTotal?: string;
  readonly billing?: string;
  readonly transport?: string;
  readonly additionalInfo?: string;
  readonly issuerRegime?: string;
  readonly qrCode?: string;
  readonly icmsTotal?: string;
  readonly ibsCbsTotal?: string;
}

/** Item of R$ 1.000,00 with ICMS of 18% and the rates of 2027. */
export function rtcItem(
  number: number,
  extra: Record<string, string> = {},
): string {
  return (
    `<det nItem="${number}"><prod><cProd>${extra['cProd'] ?? `P${number}`}</cProd><xProd>${extra['xProd'] ?? 'CHAPA ACO CARBONO 3MM'}</xProd>` +
    `<NCM>72085200</NCM><CFOP>5101</CFOP><uCom>KG</uCom><qCom>${extra['qCom'] ?? '100.0000'}</qCom>` +
    `<vUnCom>${extra['vUnCom'] ?? '10.0000000000'}</vUnCom><vProd>1000.00</vProd>${extra['charges'] ?? ''}<indTot>1</indTot></prod>` +
    `<imposto><ICMS><ICMS00><orig>0</orig><CST>00</CST><vBC>1000.00</vBC><pICMS>18.0000</pICMS><vICMS>180.00</vICMS></ICMS00></ICMS>` +
    `<IPI><IPITrib><CST>50</CST><vBC>1000.00</vBC><pIPI>0.0000</pIPI><vIPI>0.00</vIPI></IPITrib></IPI>` +
    (extra['ibsCbs'] ??
      `<IBSCBS><CST>000</CST><cClassTrib>000001</cClassTrib><gIBSCBS><vBC>820.00</vBC>` +
        `<gIBSUF><pIBSUF>0.05</pIBSUF><vIBSUF>0.41</vIBSUF></gIBSUF><gIBSMun><pIBSMun>0.05</pIBSMun><vIBSMun>0.41</vIBSMun></gIBSMun>` +
        `<vIBS>0.82</vIBS><gCBS><pCBS>10.40</pCBS><vCBS>85.28</vCBS></gCBS></gIBSCBS></IBSCBS>`) +
    `</imposto>${extra['infAdProd'] ? `<infAdProd>${extra['infAdProd']}</infAdProd>` : ''}</det>`
  );
}

/**
 * Synthetic authorized `nfeProc` with the IBS/CBS group. No real data.
 *
 * @param options - What differs from a one-item note of 2027.
 * @returns The XML text.
 */
export function rtcNfeProcFixture(options: RtcNfeProcOptions = {}): string {
  const ns = 'http://www.portalfiscal.inf.br/nfe';
  const key = '35270111222333000181550010000000011000000010';
  const environment = options.environment ?? '1';
  const address = (tag: string) =>
    `<${tag}><xLgr>Rua das Flores</xLgr><nro>100</nro><xBairro>Centro</xBairro><cMun>3501608</cMun><xMun>Americana</xMun><UF>SP</UF><CEP>13400000</CEP><fone>1930000000</fone></${tag}>`;

  return (
    `<?xml version="1.0" encoding="UTF-8"?><nfeProc xmlns="${ns}" versao="4.00">` +
    `<NFe xmlns="${ns}"><infNFe versao="4.00" Id="NFe${key}">` +
    `<ide><natOp>Venda de producao do estabelecimento</natOp><mod>55</mod><serie>1</serie><nNF>1</nNF>` +
    `<dhEmi>${options.issuedAt ?? '2027-01-04T09:24:00-03:00'}</dhEmi><tpNF>1</tpNF><tpEmis>1</tpEmis><tpAmb>${environment}</tpAmb></ide>` +
    `<emit><CNPJ>11222333000181</CNPJ><xNome>EMITENTE EXEMPLO LTDA</xNome>${address('enderEmit')}<IE>111111111111</IE>${options.issuerRegime ?? '<CRT>3</CRT>'}</emit>` +
    `<dest><CNPJ>99888777000166</CNPJ><xNome>CLIENTE EXEMPLO</xNome>${address('enderDest')}<IE>222222222222</IE></dest>` +
    (options.items ?? [rtcItem(1)]).join('') +
    `<total><ICMSTot><vBC>1000.00</vBC><vICMS>180.00</vICMS><vBCST>0.00</vBCST><vST>0.00</vST><vProd>1000.00</vProd>` +
    `<vFrete>0.00</vFrete><vSeg>0.00</vSeg><vDesc>0.00</vDesc><vIPI>0.00</vIPI><vOutro>0.00</vOutro>${options.icmsTotal ?? ''}<vNF>1000.00</vNF></ICMSTot>` +
    `<IBSCBSTot>${
      options.ibsCbsTotal ??
      `<vBCIBSCBS>820.00</vBCIBSCBS><gIBS><gIBSUF><vIBSUF>0.41</vIBSUF></gIBSUF><gIBSMun><vIBSMun>0.41</vIBSMun></gIBSMun><vIBS>0.82</vIBS></gIBS><gCBS><vCBS>85.28</vCBS></gCBS>`
    }</IBSCBSTot>` +
    (options.documentTotal ? `<vNFTot>${options.documentTotal}</vNFTot>` : '') +
    `</total>${options.transport ?? '<transp><modFrete>9</modFrete></transp>'}${options.billing ?? ''}` +
    `<pag><detPag><tPag>15</tPag><vPag>1086.10</vPag></detPag></pag><infAdic><infCpl>${options.additionalInfo ?? 'Pedido 1'}</infCpl></infAdic></infNFe>` +
    (options.qrCode
      ? `<infNFeSupl><qrCode>${options.qrCode}</qrCode></infNFeSupl>`
      : '') +
    `</NFe><protNFe versao="4.00"><infProt><tpAmb>${environment}</tpAmb><chNFe>${key}</chNFe>` +
    `<dhRecbto>2027-01-04T09:25:14-03:00</dhRecbto><nProt>135000000000001</nProt><cStat>100</cStat></infProt></protNFe></nfeProc>`
  );
}
