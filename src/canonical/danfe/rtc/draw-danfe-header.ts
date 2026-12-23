import type { PDFImage } from 'pdf-lib';
import { encodeCode128 } from './code128.js';
import { DANFE_PAGE, type DanfeCanvas } from './danfe-canvas.js';
import { danfeFormat } from './danfe-format.js';
import type { DanfeModel } from './danfe-model.js';
import { DANFE_FIELD_ROW_HEIGHT, drawDanfeFields } from './draw-danfe-fields.js';

const LEFT = DANFE_PAGE.margin;
const WIDTH = DANFE_PAGE.width - 2 * DANFE_PAGE.margin;
const BLOCK_HEIGHT = 76;
const ISSUER_WIDTH = WIDTH * 0.37;
const TITLE_WIDTH = WIDTH * 0.19;
const KEY_WIDTH = WIDTH - ISSUER_WIDTH - TITLE_WIDTH;
const LOGO_WIDTH = 58;
const BAR_CODE_HEIGHT = 30;
/** Blank space the bar code needs on each side. */
const QUIET_ZONE = 10;
const CONSULTATION =
  'Consulte a autenticidade no portal nacional da NF-e www.nfe.fazenda.gov.br/portal ou no site da SEFAZ autorizadora';

/** Height of the header on every page. */
export const DANFE_HEADER_HEIGHT = BLOCK_HEIGHT + 3 * DANFE_FIELD_ROW_HEIGHT;

function drawIssuer(
  canvas: DanfeCanvas,
  issuer: DanfeModel['issuer'],
  logo: PDFImage | undefined,
  top: number,
): void {
  canvas.box({ x: LEFT, y: top, width: ISSUER_WIDTH, height: BLOCK_HEIGHT });
  const x = LEFT + 4 + (logo ? LOGO_WIDTH + 4 : 0);
  const width = ISSUER_WIDTH - 8 - (logo ? LOGO_WIDTH + 4 : 0);
  if (logo) {
    canvas.picture(logo, {
      x: LEFT + 4,
      y: top + 4,
      width: LOGO_WIDTH,
      height: BLOCK_HEIGHT - 8,
    });
  }
  const name = { size: 9, bold: true, align: 'center' } as const;
  const detail = { size: 6.5, align: 'center' } as const;
  const names = canvas.wrap(issuer.name, width, name).slice(0, 3);
  const details = issuer.lines
    .flatMap((line) => canvas.wrap(line, width, detail))
    .slice(0, 5);
  let y =
    top + (BLOCK_HEIGHT - names.length * 10.5 - details.length * 8 - 2) / 2;
  for (const line of names) {
    canvas.text(line, { x, y, width }, name);
    y += 10.5;
  }
  y += 2;
  for (const line of details) {
    canvas.text(line, { x, y, width }, detail);
    y += 8;
  }
}

function drawIdentity(
  canvas: DanfeCanvas,
  model: DanfeModel,
  folio: string,
  top: number,
): void {
  const x = LEFT + ISSUER_WIDTH;
  canvas.box({ x, y: top, width: TITLE_WIDTH, height: BLOCK_HEIGHT });
  const area = { x: x + 3, width: TITLE_WIDTH - 6 };
  const line = (
    text: string,
    offset: number,
    size: number,
    bold = false,
    light = false,
  ): void =>
    canvas.text(
      text,
      { ...area, y: top + offset },
      { size, bold, light, align: 'center' },
    );
  line('DANFE', 3, 11, true);
  line('DOCUMENTO AUXILIAR DA', 14, 5, false, true);
  line('NOTA FISCAL ELETRÔNICA', 20, 5, false, true);
  const square = 15;
  canvas.box({
    x: x + (TITLE_WIDTH - square) / 2,
    y: top + 27,
    width: square,
    height: square,
  });
  line(model.direction, 30.5, 10, true);
  line('0 - ENTRADA   1 - SAÍDA', 44, 5.5);
  line(`Nº ${model.number}`, 51.5, 7.5, true);
  line(`SÉRIE ${model.series}`, 60, 6.5);
  line(folio, 67.5, 6.5);
}

function drawAccessKey(
  canvas: DanfeCanvas,
  accessKey: string,
  top: number,
): void {
  const x = LEFT + ISSUER_WIDTH + TITLE_WIDTH;
  canvas.box({ x, y: top, width: KEY_WIDTH, height: BAR_CODE_HEIGHT + 6 });
  const widths = encodeCode128(accessKey);
  const unit =
    (KEY_WIDTH - 2 * QUIET_ZONE) / widths.reduce((sum, width) => sum + width);
  let bar = x + QUIET_ZONE;
  widths.forEach((width, index) => {
    if (index % 2 === 0) {
      canvas.fill({
        x: bar,
        y: top + 3,
        width: width * unit,
        height: BAR_CODE_HEIGHT,
      });
    }
    bar += width * unit;
  });
  const area = { x: x + 3, width: KEY_WIDTH - 6 };
  const keyTop = top + BAR_CODE_HEIGHT + 6;
  canvas.box({ x, y: keyTop, width: KEY_WIDTH, height: 20 });
  canvas.text(
    'CHAVE DE ACESSO',
    { ...area, y: keyTop + 2 },
    { size: 5, light: true },
  );
  canvas.text(
    danfeFormat.accessKey(accessKey),
    { ...area, y: keyTop + 9.5 },
    { size: 8, bold: true, align: 'center' },
  );
  canvas.box({
    x,
    y: keyTop + 20,
    width: KEY_WIDTH,
    height: BLOCK_HEIGHT - BAR_CODE_HEIGHT - 26,
  });
  canvas
    .wrap(CONSULTATION, area.width, { size: 5.5 })
    .forEach((line, index) =>
      canvas.text(
        line,
        { ...area, y: keyTop + 23.5 + index * 7 },
        { size: 5.5, light: true, align: 'center' },
      ),
    );
}

/**
 * Draws the header every page has: issuer, number and page, bar code and access key, operation
 * nature, protocol, registrations and tax regimes.
 *
 * @param canvas - Drawing surface.
 * @param model - Note to print.
 * @param options - Top of the header, page text (`FOLHA 1/2`) and issuer logo.
 * @returns The bottom of the header.
 * @example
 * ```ts
 * drawDanfeHeader(canvas, model, { top: 17, folio: 'FOLHA 1/1' });
 * ```
 */
export function drawDanfeHeader(
  canvas: DanfeCanvas,
  model: DanfeModel,
  options: {
    readonly top: number;
    readonly folio: string;
    readonly logo?: PDFImage | undefined;
  },
): number {
  drawIssuer(canvas, model.issuer, options.logo, options.top);
  drawIdentity(canvas, model, options.folio, options.top);
  drawAccessKey(canvas, model.accessKey, options.top);

  return drawDanfeFields(
    canvas,
    model.identification,
    options.top + BLOCK_HEIGHT,
  );
}
