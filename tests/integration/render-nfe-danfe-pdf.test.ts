import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { nfeProcFixture } from './danfe/nfe-proc-fixture';
import { pdfTextRuns, type PdfTextRun } from '../config/pdf-text-runs';

jest.setTimeout(60000);

function renderedRuns(environment: '1' | '2'): PdfTextRun[] {
  const pdf = execFileSync(
    process.execPath,
    ['--import', 'tsx', join(__dirname, 'danfe', 'render-danfe-child.ts')],
    { input: nfeProcFixture(environment), maxBuffer: 10 * 1024 * 1024 },
  );

  return pdfTextRuns(pdf);
}

const joined = (runs: PdfTextRun[]): string =>
  runs
    .map((run) => run.text)
    .join(' ')
    .replace(/\s+/g, ' ');

describe('renderNFeDANFE drawn PDF', () => {
  describe('of a production note', () => {
    let runs: PdfTextRun[] = [];
    let text = '';
    beforeAll(() => {
      runs = renderedRuns('1');
      text = joined(runs);
    });

    it('names the recipient in the receipt stub and says nothing about homologation', () => {
      expect(text).toContain('DESTINATÁRIO: CLIENTE EXEMPLO');
      expect(text).not.toMatch(/HOMOLOGA/i);
    });

    it('prints the authorization protocol and its date', () => {
      expect(text).toMatch(/135000000000001 - \d{2}\/\d{2}\/\d{4}/);
    });

    it('draws the item additional information in grey below a black description', () => {
      const color = (value: string) =>
        runs.find((run) => run.text.trim() === value)?.color;

      expect(color('CHAPA ACO 3MM')).toBe('0 0 0');
      expect(color('SUPORTE CONF. DESENHO 123')).toBe('0.4 0.4 0.4');
    });
  });

  it('warns that a homologation note has no fiscal value', () => {
    expect(joined(renderedRuns('2'))).toMatch(/HOMOLOGA.*SEM VALOR FISCAL/i);
  });
});
