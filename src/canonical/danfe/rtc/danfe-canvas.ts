import {
  PDFDocument,
  StandardFonts,
  degrees,
  grayscale,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';

/** A4 portrait, in points. */
export const DANFE_PAGE = {
  width: 595.28,
  height: 841.89,
  margin: 17,
} as const;

const BLACK = grayscale(0);
const GRAY = grayscale(0.4);
const TITLE_FILL = grayscale(0.93);
const WATERMARK = grayscale(0.85);
const LINE = 0.6;
/** Distance between the top of a line and its baseline, relative to the font size. */
const ASCENT = 0.8;
const ELLIPSIS = '…';
const MIN_FIT = 0.7;

/** How a text is drawn. */
export interface DanfeTextStyle {
  readonly size: number;
  readonly bold?: boolean;
  readonly light?: boolean;
  readonly align?: 'left' | 'center' | 'right';
}

/** Rectangle measured from the top left corner of the page. */
export interface DanfeBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Drawing surface of the DANFE: measures from the top of the page and only draws characters the
 * standard fonts have.
 *
 * @example
 * ```ts
 * const canvas = await DanfeCanvas.create();
 * canvas.addPage();
 * canvas.text('DANFE', { x: 17, y: 17, width: 100 }, { size: 9, bold: true });
 * ```
 */
export class DanfeCanvas {
  private page: PDFPage | undefined;
  private readonly supported: ReadonlySet<number>;

  private constructor(
    private readonly pdf: PDFDocument,
    private readonly regular: PDFFont,
    private readonly bold: PDFFont,
  ) {
    this.supported = new Set(regular.getCharacterSet());
  }

  /** Starts an empty document. */
  static async create(title: string): Promise<DanfeCanvas> {
    const pdf = await PDFDocument.create();
    pdf.setTitle(title);

    return new DanfeCanvas(
      pdf,
      await pdf.embedFont(StandardFonts.Helvetica),
      await pdf.embedFont(StandardFonts.HelveticaBold),
    );
  }

  /** Embeds a PNG or JPEG; other formats give `undefined`. */
  async image(bytes: Uint8Array): Promise<PDFImage | undefined> {
    if (bytes[0] === 0x89 && bytes[1] === 0x50) return this.pdf.embedPng(bytes);
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return this.pdf.embedJpg(bytes);

    return undefined;
  }

  /** Adds a page; everything is drawn on the last one. */
  addPage(): void {
    this.page = this.pdf.addPage([DANFE_PAGE.width, DANFE_PAGE.height]);
  }

  /** Finishes the document. */
  save(): Promise<Uint8Array> {
    return this.pdf.save();
  }

  /** Width of a text. */
  measure(text: string, style: DanfeTextStyle): number {
    return this.font(style).widthOfTextAtSize(
      this.encodable(text),
      style.size,
    );
  }

  /** Splits a text into lines that fit a width, breaking words that are wider than it. */
  wrap(text: string, width: number, style: DanfeTextStyle): string[] {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(/\s+/u).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (this.measure(candidate, style) <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const char of word) {
        if (this.measure(line + char, style) > width && line) {
          lines.push(line);
          line = '';
        }
        line += char;
      }
    }
    if (line) lines.push(line);

    return lines;
  }

  /**
   * Draws one line. A text wider than the box is first reduced and, at the smallest legible size,
   * cut with an ellipsis.
   */
  text(
    text: string,
    box: Omit<DanfeBox, 'height'>,
    style: DanfeTextStyle,
  ): void {
    let content = this.encodable(text);
    if (!content) return;
    let size = style.size;
    const width = this.measure(content, style);
    if (width > box.width) {
      size = Math.max(style.size * MIN_FIT, (style.size * box.width) / width);
      const fitted = { ...style, size };
      if (this.measure(content, fitted) > box.width + 0.01) {
        while (
          content &&
          this.measure(content + ELLIPSIS, fitted) > box.width
        ) {
          content = content.slice(0, -1);
        }
        content = content.trimEnd() + ELLIPSIS;
      }
    }
    const free = box.width - this.measure(content, { ...style, size });
    const offset = { left: 0, center: free / 2, right: free }[
      style.align ?? 'left'
    ];
    this.current().drawText(content, {
      x: box.x + offset,
      y: DANFE_PAGE.height - box.y - style.size * ASCENT,
      size,
      font: this.font(style),
      color: style.light ? GRAY : BLACK,
    });
  }

  /** Draws the outline of a box, filled in light gray when it is a title. */
  box(box: DanfeBox, title = false): void {
    this.current().drawRectangle({
      x: box.x,
      y: DANFE_PAGE.height - box.y - box.height,
      width: box.width,
      height: box.height,
      borderWidth: LINE,
      borderColor: BLACK,
      ...(title ? { color: TITLE_FILL } : {}),
    });
  }

  /** Fills a rectangle in black: one bar of a bar code or one module of a QR Code. */
  fill(box: DanfeBox): void {
    this.current().drawRectangle({
      x: box.x,
      y: DANFE_PAGE.height - box.y - box.height,
      width: box.width,
      height: box.height,
      color: BLACK,
    });
  }

  /** Draws a dashed horizontal line across the page. */
  cutLine(y: number): void {
    const position = DANFE_PAGE.height - y;
    this.current().drawLine({
      start: { x: DANFE_PAGE.margin, y: position },
      end: { x: DANFE_PAGE.width - DANFE_PAGE.margin, y: position },
      thickness: LINE,
      dashArray: [2, 2],
      color: GRAY,
    });
  }

  /** Draws an image as large as fits the box, centered. */
  picture(image: PDFImage, box: DanfeBox): void {
    const { width, height } = image.scaleToFit(box.width, box.height);
    this.current().drawImage(image, {
      x: box.x + (box.width - width) / 2,
      y: DANFE_PAGE.height - box.y - (box.height + height) / 2,
      width,
      height,
    });
  }

  /** Draws diagonal texts behind the content; call it before anything else on the page. */
  watermark(lines: readonly string[], size: number): void {
    const angle = Math.PI / 4;
    lines.forEach((line, index) => {
      const width = this.bold.widthOfTextAtSize(this.encodable(line), size);
      const drop = (index - (lines.length - 1) / 2) * size * 1.2;
      this.current().drawText(this.encodable(line), {
        x:
          DANFE_PAGE.width / 2 -
          (width / 2) * Math.cos(angle) +
          drop * Math.sin(angle),
        y:
          DANFE_PAGE.height / 2 -
          (width / 2) * Math.sin(angle) -
          drop * Math.cos(angle),
        size,
        font: this.bold,
        color: WATERMARK,
        rotate: degrees(45),
      });
    });
  }

  private current(): PDFPage {
    if (!this.page) throw new Error('The DANFE has no page to draw on.');

    return this.page;
  }

  private font(style: DanfeTextStyle): PDFFont {
    return style.bold ? this.bold : this.regular;
  }

  /** Characters outside the font encoding become `?`, so that drawing never fails. */
  private encodable(text: string): string {
    return Array.from(text.normalize('NFC').replace(/\s/gu, ' '))
      .map((char) =>
        this.supported.has(char.codePointAt(0) ?? -1) ? char : '?',
      )
      .join('');
  }
}
