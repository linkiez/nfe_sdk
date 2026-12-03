# danfeDrawingXml

## Visão geral

Monta o XML entregue ao desenhador do DANFE da NF-e modelo 55, levando as informações adicionais de cada item (`det/infAdProd`) para a coluna de descrição.

## Responsabilidades

- Acrescentar `infAdProd` ao `xProd` do mesmo item, separado por `-`, porque o `node-sped-pdf` imprime apenas `xProd`.
- Devolver o XML original, byte a byte, quando nenhum item tem informação adicional.

## Entradas e saídas

```ts
danfeDrawingXml(document: Document, authorizedXml: string): string
```

## Tratamento de erros e casos-limite

`infAdProd` vazio ou só com espaços é ignorado. O XML autorizado armazenado nunca é reescrito: a alteração vale somente para a cópia usada no desenho.

## Dependências e integrações

- `@xmldom/xmldom` (`XMLSerializer`).
- Consumido por `renderNFeDANFE`.
