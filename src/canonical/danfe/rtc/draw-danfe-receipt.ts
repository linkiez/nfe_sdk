import { DANFE_PAGE, type DanfeCanvas } from './danfe-canvas.js';
import type { DanfeModel } from './danfe-model.js';

const LEFT = DANFE_PAGE.margin;
const WIDTH = DANFE_PAGE.width - 2 * DANFE_PAGE.margin;
const NUMBER_WIDTH = 90;
const TEXT_WIDTH = WIDTH - NUMBER_WIDTH;
const TEXT_HEIGHT = 20;
const SIGNATURE_HEIGHT = 20;
const DATE_WIDTH = 120;
const GAP = 7;

/** Height of the receipt stub, with the cut line below it. */
export const DANFE_RECEIPT_HEIGHT = TEXT_HEIGHT + SIGNATURE_HEIGHT + GAP;

/**
 * Draws the receipt stub at the top of the first page.
 *
 * @param canvas - Drawing surface.
 * @param model - Note to print.
 * @param top - Top of the stub.
 * @returns The bottom of the stub, below the cut line.
 * @example
 * ```ts
 * drawDanfeReceipt(canvas, model, 17); // 64
 * ```
 */
export function drawDanfeReceipt(
  canvas: DanfeCanvas,
  model: DanfeModel,
  top: number,
): number {
  canvas.box({ x: LEFT, y: top, width: TEXT_WIDTH, height: TEXT_HEIGHT });
  const area = { x: LEFT + 2.5, width: TEXT_WIDTH - 5 };
  canvas.text(
    `RECEBEMOS DE ${model.issuer.name} OS PRODUTOS/SERVIÇOS CONSTANTES DA NOTA FISCAL ELETRÔNICA INDICADA AO LADO`,
    { ...area, y: top + 3 },
    { size: 6, bold: true },
  );
  canvas.text(model.receipt, { ...area, y: top + 11.5 }, { size: 6 });
  const bottom = top + TEXT_HEIGHT;
  canvas.box({
    x: LEFT,
    y: bottom,
    width: DATE_WIDTH,
    height: SIGNATURE_HEIGHT,
  });
  canvas.box({
    x: LEFT + DATE_WIDTH,
    y: bottom,
    width: TEXT_WIDTH - DATE_WIDTH,
    height: SIGNATURE_HEIGHT,
  });
  const label = { size: 5, light: true };
  canvas.text(
    'DATA DE RECEBIMENTO',
    { x: LEFT + 2.5, y: bottom + 2, width: DATE_WIDTH - 5 },
    label,
  );
  canvas.text(
    'IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR',
    {
      x: LEFT + DATE_WIDTH + 2.5,
      y: bottom + 2,
      width: TEXT_WIDTH - DATE_WIDTH - 5,
    },
    label,
  );
  const x = LEFT + TEXT_WIDTH;
  const height = TEXT_HEIGHT + SIGNATURE_HEIGHT;
  canvas.box({ x, y: top, width: NUMBER_WIDTH, height });
  const number = { x: x + 3, width: NUMBER_WIDTH - 6 };
  canvas.text(
    'NF-e',
    { ...number, y: top + 7 },
    { size: 10, bold: true, align: 'center' },
  );
  canvas.text(
    `Nº ${model.number}`,
    { ...number, y: top + 19 },
    { size: 7.5, align: 'center' },
  );
  canvas.text(
    `SÉRIE ${model.series}`,
    { ...number, y: top + 28.5 },
    { size: 7.5, align: 'center' },
  );
  canvas.cutLine(top + height + GAP / 2);

  return top + DANFE_RECEIPT_HEIGHT;
}
