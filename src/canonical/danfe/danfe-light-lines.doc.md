# lightenDanfeLines

## Visão geral

Deixa em traço mais claro as linhas da informação adicional dos itens no DANFE já desenhado.

## Responsabilidades

- Reescrever a cor de preenchimento nos fluxos de conteúdo do PDF devolvido pelo `node-sped-pdf`, que traz a própria cópia do `pdf-lib` e não oferece estilo de texto.
- Reconhecer as linhas pela ordem do desenho, pelo texto e pela posição da coluna de descrição.
- Desenhar em cinza as linhas marcadas como `light`: as fontes padrão do PDF não têm peso light.

## Entradas e saídas

```ts
lightenDanfeLines(pdf: Uint8Array, lines: DanfeDescriptionLine[]): Promise<Uint8Array>
```

## Tratamento de erros e casos-limite

Sem linha `light`, devolve os mesmos bytes. Texto fora da coluna de descrição não muda. Depende do formato de bloco de texto que o desenhador escreve; o teste `render-nfe-danfe-pdf` detecta a mudança numa atualização.

## Dependências e integrações

- `pdf-lib`.
- Consumido por `renderNFeDANFE`.
