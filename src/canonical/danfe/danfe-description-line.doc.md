# DanfeDescriptionLine

## Visão geral

Uma linha da coluna de descrição da tabela de itens do DANFE, como o desenhador a quebra.

## Entradas e saídas

```ts
interface DanfeDescriptionLine { text: string; light: boolean }
```

`light` indica que a linha pertence à informação adicional do item e é desenhada mais clara.

## Dependências e integrações

- Produzida por `layoutDanfeItemDescription` e `danfeDrawingXml`; consumida por `drawWithLightLines`.
