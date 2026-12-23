import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { pdfTextRuns } from '../config/pdf-text-runs';
import { rtcItem, rtcNfeProcFixture } from './danfe/rtc-nfe-proc-fixture';

jest.setTimeout(60000);

function renderedText(authorizedXml: string): string {
  const pdf = execFileSync(
    process.execPath,
    ['--import', 'tsx', join(__dirname, 'danfe', 'render-danfe-child.ts')],
    { input: authorizedXml, maxBuffer: 10 * 1024 * 1024 },
  );

  return pdfTextRuns(pdf)
    .map((run) => run.text)
    .join(' ')
    .replace(/\s+/g, ' ');
}

describe('renderNFeDANFE of a note with IBS/CBS', () => {
  it('draws the blocks of NT 2026.010 on one page', () => {
    const text = renderedText(rtcNfeProcFixture({ documentTotal: '1086.10' }));

    for (const block of [
      'IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR',
      'CÓDIGO DO REGIME TRIBUTÁRIO',
      'TIPO DE REGIME DE APURAÇÃO DO IBS E DA CBS',
      '3527 0111 2223 3300 0181 5500 1000 0000 0110 0000 0010',
      '135000000000001 - 04/01/2027 09:25:14',
      'DESTINATÁRIO / REMETENTE',
      'TOTAL DO ICMS / IPI',
      'TOTAL DO IBS / CBS / IS',
      'TRANSPORTADOR / VOLUMES TRANSPORTADOS',
      'DADOS DOS PRODUTOS / SERVIÇOS',
      '1.086,10',
      '[cClassTrib 000001]',
      'DADOS ADICIONAIS',
      'FOLHA 1/1',
    ]) {
      expect(text).toContain(block);
    }
    expect(text).not.toContain('SEM VALOR FISCAL');
  });

  it('repeats the header on every page and draws every product once', () => {
    const text = renderedText(
      rtcNfeProcFixture({
        environment: '2',
        items: Array.from({ length: 30 }, (_empty, index) =>
          rtcItem(index + 1),
        ),
      }),
    );
    const pages = Number(/FOLHA 1\/(\d+)/.exec(text)?.[1]);

    expect(pages).toBeGreaterThan(1);
    for (let page = 1; page <= pages; page += 1) {
      expect(text).toContain(`FOLHA ${page}/${pages}`);
    }
    expect(text.match(/SEM VALOR FISCAL/g)).toHaveLength(pages);
    expect(text.match(/\[CÓD P\d+\]/g)).toHaveLength(30);
  });
});
