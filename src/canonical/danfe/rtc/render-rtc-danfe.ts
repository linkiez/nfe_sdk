import type { DOMParser } from '@xmldom/xmldom';
import { DANFE_PAGE, DanfeCanvas } from './danfe-canvas.js';
import { measureDanfeItemRow } from './danfe-item-row.js';
import {
  DANFE_INFO_MIN_HEIGHT,
  danfeInfoLayout,
  drawDanfeAdditionalInfo,
} from './draw-danfe-additional-info.js';
import { DANFE_FIELD_ROW_HEIGHT, drawDanfeFields } from './draw-danfe-fields.js';
import { DANFE_HEADER_HEIGHT, drawDanfeHeader } from './draw-danfe-header.js';
import {
  DANFE_ITEMS_HEADING_HEIGHT,
  drawDanfeItems,
} from './draw-danfe-items.js';
import { DANFE_RECEIPT_HEIGHT, drawDanfeReceipt } from './draw-danfe-receipt.js';
import { DANFE_TITLE_HEIGHT, drawDanfeTitle } from './draw-danfe-title.js';
import { loadDanfeLogo } from './load-danfe-logo.js';
import { paginateDanfe } from './paginate-danfe.js';
import { readDanfeModel } from './read-danfe-model.js';

const GAP = 3;
const TOP = DANFE_PAGE.margin;
const BOTTOM = DANFE_PAGE.height - DANFE_PAGE.margin;
const INFO_LIMIT = 170;
const WATERMARK = ['SEM VALOR FISCAL', 'AMBIENTE DE HOMOLOGAÇÃO'];
const WATERMARK_SIZE = 40;

/**
 * Draws the DANFE (portrait) of NT 2026.010 v1.10, for notes that carry the IBS/CBS group.
 *
 * @param document - Parsed `nfeProc`, already checked as an authorized model-55 note.
 * @param logo - Issuer logo: image URL or data URI.
 * @returns The PDF bytes.
 * @example
 * ```ts
 * const pdf = await renderRtcDanfe(document);
 * ```
 */
export async function renderRtcDanfe(
  document: ReturnType<DOMParser['parseFromString']>,
  logo?: string,
): Promise<Uint8Array> {
  const model = readDanfeModel(document);
  const canvas = await DanfeCanvas.create(
    `DANFE NF-e ${model.number} série ${model.series}`,
  );
  const logoBytes = logo ? await loadDanfeLogo(logo) : undefined;
  const logoImage = logoBytes ? await canvas.image(logoBytes) : undefined;
  const headerBottom = TOP + DANFE_HEADER_HEIGHT + GAP;
  const sectionsHeight = model.sections.reduce(
    (sum, section) =>
      sum +
      DANFE_TITLE_HEIGHT +
      section.rows.length * DANFE_FIELD_ROW_HEIGHT +
      GAP,
    0,
  );
  const next = BOTTOM - headerBottom - DANFE_ITEMS_HEADING_HEIGHT - GAP;
  const pages = paginateDanfe(
    model.items.map((item) => measureDanfeItemRow(canvas, item)),
    danfeInfoLayout.lines(canvas, model.additionalInfo, Boolean(model.qrCode)),
    {
      first: next - DANFE_RECEIPT_HEIGHT - sectionsHeight,
      next,
      infoLimit: INFO_LIMIT,
      infoMinimum: DANFE_INFO_MIN_HEIGHT,
      infoHeight: danfeInfoLayout.height,
      infoCapacity: danfeInfoLayout.capacity,
    },
  );

  pages.forEach((page, index) => {
    const first = index === 0;
    canvas.addPage();
    if (model.homologation) canvas.watermark(WATERMARK, WATERMARK_SIZE);
    let y = first ? drawDanfeReceipt(canvas, model, TOP) : TOP;
    y =
      drawDanfeHeader(canvas, model, {
        top: y,
        folio: `FOLHA ${index + 1}/${pages.length}`,
        logo: logoImage,
      }) + GAP;
    for (const section of first ? model.sections : []) {
      y =
        drawDanfeFields(
          canvas,
          section.rows,
          drawDanfeTitle(canvas, section.title, y),
        ) + GAP;
    }
    if (page.rows.length > 0) drawDanfeItems(canvas, page.rows, y);
    if (page.infoHeight > 0) {
      drawDanfeAdditionalInfo(canvas, {
        lines: page.infoLines,
        top: BOTTOM - page.infoHeight,
        height: page.infoHeight,
        continued: !first,
        qrCode: first ? model.qrCode : '',
      });
    }
  });

  return canvas.save();
}
