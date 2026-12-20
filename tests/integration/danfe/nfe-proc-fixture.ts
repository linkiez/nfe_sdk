/**
 * Synthetic authorized `nfeProc` with the fields the DANFE drawer reads. No real data.
 *
 * @param environment - `tpAmb`: `1` production, `2` homologation.
 * @returns The XML text.
 */
export function nfeProcFixture(environment: '1' | '2'): string {
  const ns = 'http://www.portalfiscal.inf.br/nfe';
  const key = `35250911222333000181550010000000011000000010`;
  const address = (tag: string) =>
    `<${tag}><xLgr>Rua das Flores</xLgr><nro>100</nro><xBairro>Centro</xBairro><cMun>3501608</cMun><xMun>Americana</xMun><UF>SP</UF><CEP>13400000</CEP><fone>1930000000</fone></${tag}>`;

  return (
    `<?xml version="1.0" encoding="UTF-8"?><nfeProc xmlns="${ns}" versao="4.00">` +
    `<NFe xmlns="${ns}"><infNFe versao="4.00" Id="NFe${key}">` +
    `<ide><natOp>Venda de mercadorias</natOp><mod>55</mod><serie>1</serie><nNF>1</nNF>` +
    `<dhEmi>2025-09-08T09:24:00-03:00</dhEmi><tpNF>1</tpNF><tpEmis>1</tpEmis><tpAmb>${environment}</tpAmb></ide>` +
    `<emit><CNPJ>11222333000181</CNPJ><xNome>EMITENTE EXEMPLO</xNome>${address('enderEmit')}<IE>111111111111</IE><CRT>1</CRT></emit>` +
    `<dest><CNPJ>99888777000166</CNPJ><xNome>CLIENTE EXEMPLO</xNome>${address('enderDest')}<IE>222222222222</IE></dest>` +
    `<det nItem="1"><prod><cProd>P1</cProd><xProd>CHAPA ACO 3MM</xProd><NCM>72085200</NCM><CFOP>5101</CFOP>` +
    `<uCom>PC</uCom><qCom>1</qCom><vUnCom>10.00</vUnCom><vProd>10.00</vProd></prod>` +
    `<imposto><ICMS><ICMSSN101><orig>0</orig><CSOSN>101</CSOSN></ICMSSN101></ICMS></imposto>` +
    `<infAdProd>SUPORTE CONF. DESENHO 123</infAdProd></det>` +
    `<total><ICMSTot><vBC>0.00</vBC><vICMS>0.00</vICMS><vBCST>0.00</vBCST><vST>0.00</vST><vProd>10.00</vProd>` +
    `<vFrete>0.00</vFrete><vSeg>0.00</vSeg><vDesc>0.00</vDesc><vIPI>0.00</vIPI><vOutro>0.00</vOutro><vNF>10.00</vNF></ICMSTot></total>` +
    `<transp><modFrete>9</modFrete></transp><pag><detPag><tPag>15</tPag><vPag>10.00</vPag></detPag></pag><infAdic><infCpl>Pedido 1</infCpl></infAdic></infNFe></NFe>` +
    `<protNFe versao="4.00"><infProt><tpAmb>${environment}</tpAmb><chNFe>${key}</chNFe>` +
    `<dhRecbto>2025-09-08T09:25:14-03:00</dhRecbto><nProt>135000000000001</nProt><cStat>100</cStat></infProt></protNFe></nfeProc>`
  );
}
