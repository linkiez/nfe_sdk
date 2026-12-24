import QRCode from 'qrcode';
import { DANFE_PAGE, type DanfeCanvas } from './danfe-canvas.js';
import { DANFE_TITLE_HEIGHT, drawDanfeTitle } from './draw-danfe-title.js';

const LEFT = DANFE_PAGE.margin;
const WIDTH = DANFE_PAGE.width - 2 * DANFE_PAGE.margin;
const LABEL_HEIGHT = 9;
const LINE_HEIGHT = 7.2;
const TEXT = { size: 6 } as const;
const QR_CODE_WIDTH = 95;
const QR_CODE_GAP = 5;
/** Share of the text in the block; the rest is reserved for the tax authority. */
const TEXT_SHARE = 0.66;
const PADDING = 2.5;

/** Smallest height of the block, which also holds the QR Code. */
export const DANFE_INFO_MIN_HEIGHT = 98;

const blockWidth = (hasQrCode: boolean): number =>
  WIDTH - (hasQrCode ? QR_CODE_WIDTH + QR_CODE_GAP : 0);

/** Text of the additional information, broken into lines and measured. */
export const danfeInfoLayout = {
  /** Lines of the paragraphs in the width of the block. */
  lines(
    canvas: DanfeCanvas,
    paragraphs: readonly string[],
    hasQrCode: boolean,
  ): string[] {
    const width = blockWidth(hasQrCode) * TEXT_SHARE - 2 * PADDING;

    return paragraphs.flatMap((text) => canvas.wrap(text, width, TEXT));
  },
  /** Height of the block that holds a number of lines. */
  height(count: number): number {
    return DANFE_TITLE_HEIGHT + LABEL_HEIGHT + count * LINE_HEIGHT + PADDING;
  },
  /** Lines that fit in a height. */
  capacity(height: number): number {
    return Math.max(
      0,
      Math.floor(
        (height - DANFE_TITLE_HEIGHT - LABEL_HEIGHT - PADDING) / LINE_HEIGHT,
      ),
    );
  },
} as const;

function drawQrCode(
  canvas: DanfeCanvas,
  content: string,
  top: number,
  height: number,
): void {
  const area = { x: LEFT + WIDTH - QR_CODE_WIDTH, width: QR_CODE_WIDTH };
  const y = drawDanfeTitle(canvas, 'QR CODE', top, area);
  canvas.box({ ...area, y, height: height - DANFE_TITLE_HEIGHT });
  const { modules } = QRCode.create(content, { errorCorrectionLevel: 'M' });
  const size = Math.min(QR_CODE_WIDTH, height - DANFE_TITLE_HEIGHT) - 12;
  const unit = size / modules.size;
  const x = area.x + (QR_CODE_WIDTH - size) / 2;
  const start = y + (height - DANFE_TITLE_HEIGHT - size) / 2;
  for (let row = 0; row < modules.size; row += 1) {
    for (let column = 0; column < modules.size; column += 1) {
      if (!modules.get(row, column)) continue;
      canvas.fill({
        x: x + column * unit,
        y: start + row * unit,
        width: unit,
        height: unit,
      });
    }
  }
}

/**
 * Draws the additional information of one page and, when the note has it, the QR Code.
 *
 * @param canvas - Drawing surface.
 * @param options - Lines of the page, position, whether the text comes from the previous page and
 *   the QR Code content (empty for none).
 * @example
 * ```ts
 * drawDanfeAdditionalInfo(canvas, { lines, top: 700, height: 98, continued: false, qrCode: '' });
 * ```
 */
export function drawDanfeAdditionalInfo(
  canvas: DanfeCanvas,
  options: {
    readonly lines: readonly string[];
    readonly top: number;
    readonly height: number;
    readonly continued: boolean;
    readonly qrCode: string;
  },
): void {
  const { lines, top, height, qrCode } = options;
  const width = blockWidth(Boolean(qrCode));
  const y = drawDanfeTitle(
    canvas,
    options.continued ? 'DADOS ADICIONAIS (CONTINUAÇÃO)' : 'DADOS ADICIONAIS',
    top,
    { x: LEFT, width },
  );
  const textWidth = width * TEXT_SHARE;
  const body = { y, height: height - DANFE_TITLE_HEIGHT };
  canvas.box({ ...body, x: LEFT, width: textWidth });
  canvas.box({ ...body, x: LEFT + textWidth, width: width - textWidth });
  const label = { size: 5, light: true };
  canvas.text(
    'INFORMAÇÕES COMPLEMENTARES',
    { x: LEFT + PADDING, y: y + 2, width: textWidth },
    label,
  );
  canvas.text(
    'RESERVADO AO FISCO',
    { x: LEFT + textWidth + PADDING, y: y + 2, width: width - textWidth - 5 },
    label,
  );
  lines.forEach((line, index) =>
    canvas.text(
      line,
      {
        x: LEFT + PADDING,
        y: y + LABEL_HEIGHT + index * LINE_HEIGHT,
        width: textWidth - 2 * PADDING,
      },
      TEXT,
    ),
  );
  if (qrCode) drawQrCode(canvas, qrCode, top, height);
}
