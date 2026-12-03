# drawWithLightLines

## Visão geral

Executa o desenho do DANFE com as linhas da informação adicional dos itens em traço mais claro.

## Responsabilidades

- Interceptar `PDFPage.drawText` do `pdf-lib` apenas durante a chamada (escopo por `AsyncLocalStorage`; renderizações concorrentes não interferem).
- Reconhecer as linhas pela ordem do desenho, pelo texto e pela posição da coluna de descrição.
- Desenhar em cinza as linhas marcadas como `light`: as fontes padrão do PDF não têm peso light.

## Entradas e saídas

```ts
drawWithLightLines<T>(lines: DanfeDescriptionLine[], draw: () => Promise<T>): Promise<T>
```

## Tratamento de erros e casos-limite

Fora de uma renderização, ou para texto que não seja da coluna de descrição, o desenho segue inalterado. Depende de o `node-sped-pdf` e o SDK resolverem a mesma instância do `pdf-lib`.

## Dependências e integrações

- `pdf-lib`, `node:async_hooks`.
- Consumido por `renderNFeDANFE`.
