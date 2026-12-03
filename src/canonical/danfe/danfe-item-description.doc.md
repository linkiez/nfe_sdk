# layoutDanfeItemDescription

## Visão geral

Monta o texto da célula de descrição de um item do DANFE: a descrição do produto e, em nova linha, a informação adicional do item.

## Responsabilidades

- Reproduzir a quebra de texto do `node-sped-pdf` (palavras separadas por espaço).
- Forçar a quebra de linha preenchendo o fim da última linha da descrição com espaços não separáveis (`U+00A0`), que o desenhador não divide e remove ao desenhar.
- Informar as linhas resultantes, na ordem, marcando como `light` as da informação adicional.

## Entradas e saídas

```ts
layoutDanfeItemDescription(description: string, additionalInfo: string, fits: (line: string) => boolean): { text: string; lines: DanfeDescriptionLine[] }
```

## Tratamento de erros e casos-limite

Quebras de linha e espaços repetidos são reduzidos a um espaço. Sem informação adicional, nenhuma linha é `light`. Quando a última linha da descrição já está cheia, nenhum preenchimento é necessário.

## Dependências e integrações

- Consumido por `danfeDrawingXml`.
