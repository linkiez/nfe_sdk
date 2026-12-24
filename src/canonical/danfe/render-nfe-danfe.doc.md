# renderNFeDANFE

## Visão geral

Gera o DANFE (PDF) de uma NF-e modelo 55 autorizada a partir do XML `nfeProc` exato (NFe assinada + `protNFe`). Notas com o grupo `IBSCBS` saem no leiaute da NT 2026.010 v1.10 (desenho próprio, em `rtc/`); as demais continuam no `node-sped-pdf`.

## Responsabilidades

- Recusar XML malformado, que não seja modelo 55 ou sem protocolo autorizado (`cStat` 100 ou 150) com `NFeDanfeUsageError`.
- Aceitar `logo` opcional (URL `http(s)` ou data URI `data:image/...;base64,...`); qualquer outro valor é recusado com `NFeDanfeUsageError`.
- Imprimir as informações adicionais de cada item (`det/infAdProd`) abaixo da descrição do produto, em nova linha e em traço mais claro (cinza), pois o `node-sped-pdf` imprime apenas `xProd` e não oferece quebra de linha nem estilo (`danfeDrawingXml` + `lightenDanfeLines`).
- Delegar o desenho ao `DANFe` de `node-sped-pdf` quando nenhum item tem `IBSCBS`, ou a `renderRtcDanfe` quando algum tem, e devolver os bytes do PDF.

## Leiaute da NT 2026.010 (`rtc/`)

- **Blocos**: canhoto, emitente (com CRT e `tpRegimeIBSCBS`), código de barras CODE-128C da chave, protocolo, destinatário, fatura/duplicatas, totais dos produtos e da nota, totais do ICMS/IPI, totais do IBS/CBS/IS, ISSQN (quando houver), transporte, produtos, dados adicionais e QR Code (quando houver `infNFeSupl/qrCode`). Blocos e linhas opcionais sem valor no XML não são impressos.
- **Preços comerciais**: quando IBS, CBS e IS são cobrados por fora (`vNFTot` maior que `vNF`; sem `vNFTot`, notas emitidas a partir de 2027), os tributos de cada item são distribuídos entre produto, frete, seguro, outras despesas e desconto, e a diferença de arredondamento fica no produto. O valor total da nota é o `vNFTot` quando informado. Notas de 2026 mantêm `vUnCom` e `vProd`.
- **Itens**: código, NCM e `cClassTrib` ficam ao pé da descrição e o CST do IBS/CBS na coluna CST/CFOP. A alíquota impressa é a efetiva (`gRed/pAliqEfet`) quando há redução.
- **Pagamento**: a NT não tem bloco próprio; vai para as informações complementares, assim como as duplicatas além da 12ª. Mais de dois volumes são somados em uma linha.
- **Páginas**: retrato, com `FOLHA n/m` e cabeçalho em todas; produtos e informações que não cabem continuam nas seguintes.
- **Homologação**: marca d'água "SEM VALOR FISCAL" em todas as páginas.
- **Não coberto**: paisagem, segundo código de barras da contingência FS-DA, valores de `gTribSN` e logo que não seja PNG ou JPEG (o DANFE sai sem o logo).

## Entradas e saídas

```ts
renderNFeDANFE({ authorizedXml: string, logo?: string }): Promise<Uint8Array>
class NFeDanfeUsageError extends Error
```

## Fluxo principal

```mermaid
flowchart LR
  X[nfeProc] --> V{bem formado, mod 55, cStat 100/150?}
  V -- não --> E[NFeDanfeUsageError]
  V -- sim --> I{tem IBSCBS?}
  I -- não --> D[DANFe node-sped-pdf] --> P[PDF]
  I -- sim --> R[renderRtcDanfe] --> P
```

## Tratamento de erros e casos-limite

Documentos denegados ou rejeitados não geram DANFE. O XML autorizado armazenado não é alterado (somente a cópia usada no desenho recebe `infAdProd` junto do `xProd`); nenhum dado é corrigido. O único cálculo é o dos preços comerciais do leiaute da NT 2026.010; o que o XML não informa fica em branco.

## Exemplos

```ts
const pdf = await renderNFeDANFE({ authorizedXml });
const withLogo = await renderNFeDANFE({ authorizedXml, logo: 'data:image/png;base64,iVBORw0KGgo=' });
```

## Dependências e integrações

`node-sped-pdf` (empacotado, sem dependências próprias), `pdf-lib` e `qrcode` (leiaute da NT 2026.010), `@xmldom/xmldom`. Usado pelo servidor via `FiscalGateway.renderDanfe`.
