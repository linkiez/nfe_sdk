# renderNFeDANFE

## Visão geral

Gera o DANFE (PDF) de uma NF-e modelo 55 autorizada a partir do XML `nfeProc` exato (NFe assinada + `protNFe`), usando `node-sped-pdf`.

## Responsabilidades

- Recusar XML malformado, que não seja modelo 55 ou sem protocolo autorizado (`cStat` 100 ou 150) com `NFeDanfeUsageError`.
- Aceitar `logo` opcional (URL `http(s)` ou data URI `data:image/...;base64,...`); qualquer outro valor é recusado com `NFeDanfeUsageError`.
- Complementar a descrição de cada item com suas informações adicionais (`det/infAdProd`) na cópia do XML entregue ao desenhador (`danfeDrawingXml`), pois o `node-sped-pdf` imprime apenas `xProd`.
- Delegar o desenho ao `DANFe` de `node-sped-pdf` e devolver os bytes do PDF.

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
  V -- sim --> D[DANFe node-sped-pdf] --> P[PDF]
```

## Tratamento de erros e casos-limite

Documentos denegados ou rejeitados não geram DANFE. O XML autorizado armazenado não é alterado (somente a cópia usada no desenho recebe `xProd - infAdProd`); nenhum dado é calculado ou corrigido.

## Exemplos

```ts
const pdf = await renderNFeDANFE({ authorizedXml });
const withLogo = await renderNFeDANFE({ authorizedXml, logo: 'data:image/png;base64,iVBORw0KGgo=' });
```

## Dependências e integrações

`node-sped-pdf` (dependência com `canvas` nativo), `@xmldom/xmldom`. Usado pelo servidor via `FiscalGateway.renderDanfe`.
