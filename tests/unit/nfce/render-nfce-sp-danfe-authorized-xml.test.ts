import { createHash } from 'node:crypto';

import { buildSPDanfeAuthorizedXml as buildAuthorizedXml } from '../../fixtures/nfce/sp-danfe-authorization-outcomes.js';
import { renderNFCeSPDANFE } from '../../../src/canonical/nfce/render-nfce-sp-danfe.js';
import { renderNFCeSPDANFEPdf } from '../../../src/canonical/nfce/render-nfce-sp-danfe-pdf.js';

const KEY = '35260512345678000123650020000004561876543219';

describe('renderNFCeSPDANFE from the authorized XML', () => {
  it('renders the DANFE of an authorized nfeProc with its protocol and the v3 QR Code', async () => {
    const authorizedXml = buildAuthorizedXml();

    const result = await renderNFCeSPDANFE({ authorizedXml });

    expect(result.accessKey).toBe(KEY);
    expect(result.environment).toBe('production');
    expect(result.protocolNumber).toBe('13526000000000001');
    expect(result.mediaType).toBe('text/html');
    expect(result.html).toContain(
      'Protocolo de autorização: 13526000000000001',
    );
    expect(result.html).toContain(`?p=${KEY}|3|1`);
    const digest = createHash('sha256')
      .update(authorizedXml, 'utf8')
      .digest('hex');
    expect(result.authorizedXmlSha256).toBe(digest);
    expect(result.html).toContain('nfe-sdk-authorized-xml-sha256');
    expect(result.html).toContain(digest);
  });

  it('renders the homologation environment and honors the paper width', async () => {
    const result = await renderNFCeSPDANFE({
      authorizedXml: buildAuthorizedXml('homologation'),
      paperWidthMm: 58,
    });

    expect(result.environment).toBe('homologation');
    expect(result.html).toContain(`?p=${KEY}|3|2`);
    expect(result.html).toContain('58mm');
  });

  it('accepts a late authorization (cStat 150)', async () => {
    const result = await renderNFCeSPDANFE({
      authorizedXml: buildAuthorizedXml('production', {
        prot: (xml) => xml.replace('<cStat>100</cStat>', '<cStat>150</cStat>'),
      }),
    });

    expect(result.protocolNumber).toBe('13526000000000001');
  });

  it.each([
    [
      'a protocol that does not authorize the note',
      {
        prot: (xml: string) =>
          xml.replace('<cStat>100</cStat>', '<cStat>110</cStat>'),
      },
      /authoriz/u,
    ],
    [
      'a protocol of another access key',
      {
        prot: (xml: string) =>
          xml.replace(
            `<chNFe>${KEY}`,
            '<chNFe>35260512345678000123650020000004561876543210',
          ),
      },
      /access key|chNFe|key/u,
    ],
    [
      'a protocol of another environment',
      {
        prot: (xml: string) =>
          xml.replaceAll('<tpAmb>1</tpAmb>', '<tpAmb>2</tpAmb>'),
      },
      /tpAmb|environment/u,
    ],
    [
      'a note that is not from SP',
      { nfe: (xml: string) => xml.replace('<cUF>35</cUF>', '<cUF>41</cUF>') },
      /SP/u,
    ],
    [
      'a model 55 note',
      { nfe: (xml: string) => xml.replace('<mod>65</mod>', '<mod>55</mod>') },
      /model 65/u,
    ],
  ])('refuses %s', async (_label, override, message) => {
    await expect(
      renderNFCeSPDANFE({
        authorizedXml: buildAuthorizedXml('production', override),
      }),
    ).rejects.toThrow(message);
  });

  const SP = 'https://www.nfce.fazenda.sp.gov.br';
  const LEGACY_PATH = '/NFCeConsultaPublica/Paginas/ConsultaQRCode.aspx';
  const HASH = 'a'.repeat(40);

  const withQrCode = (url: string): string =>
    buildAuthorizedXml('production', {
      nfe: (xml) =>
        xml.replace(
          '</infNFe>',
          `</infNFe><infNFeSupl><qrCode><![CDATA[${url}]]></qrCode><urlChave>${SP}/consulta</urlChave></infNFeSupl>`,
        ),
    });

  it.each([
    ['version 2 online (CSC hash)', `${SP}/qrcode?p=${KEY}|2|1|1|${HASH}`],
    [
      'version 2 on the legacy path',
      `${SP}${LEGACY_PATH}?p=${KEY}|2|1|1|${HASH}`,
    ],
    [
      'version 2 offline contingency',
      `${SP}${LEGACY_PATH}?p=${KEY}|2|1|12|10.00|${HASH}|1|${HASH}`,
    ],
    ['version 3 online', `${SP}/qrcode?p=${KEY}|3|1`],
  ])('prints the QR Code embedded in the XML: %s', async (_label, url) => {
    const result = await renderNFCeSPDANFE({ authorizedXml: withQrCode(url) });

    expect(result.html).toContain(url);
  });

  it('draws the PDF of a note issued with a version 2 QR Code', async () => {
    const result = await renderNFCeSPDANFEPdf({
      authorizedXml: withQrCode(`${SP}/qrcode?p=${KEY}|2|1|1|${HASH}`),
    });

    expect(result.pdf.byteLength).toBeGreaterThan(0);
  });

  it.each([
    ['another host', `https://example.test/qrcode?p=${KEY}|3|1`],
    ['another path', `${SP}/other?p=${KEY}|3|1`],
    ['another access key', `${SP}/qrcode?p=${'1'.repeat(44)}|3|1`],
    ['another environment', `${SP}/qrcode?p=${KEY}|3|2`],
    ['an unknown version', `${SP}/qrcode?p=${KEY}|1|1`],
    ['the wrong number of fields', `${SP}/qrcode?p=${KEY}|2|1`],
  ])('refuses a QR Code in the XML with %s', async (_label, url) => {
    await expect(
      renderNFCeSPDANFE({ authorizedXml: withQrCode(url) }),
    ).rejects.toThrow(/QR Code/u);
  });

  it('refuses a document without the authorization protocol', async () => {
    await expect(
      renderNFCeSPDANFE({
        authorizedXml: buildAuthorizedXml('production', { prot: () => '' }),
      }),
    ).rejects.toThrow(/protocol/u);
  });

  it('refuses malformed XML and a root that is not nfeProc', async () => {
    await expect(
      renderNFCeSPDANFE({ authorizedXml: '<nfeProc' }),
    ).rejects.toThrow(/malformed/u);
    await expect(
      renderNFCeSPDANFE({
        authorizedXml: buildAuthorizedXml().replace(/nfeProc/gu, 'other'),
      }),
    ).rejects.toThrow(/nfeProc/u);
  });

  it('refuses the establishment copy and unsupported paper widths', async () => {
    const authorizedXml = buildAuthorizedXml();

    await expect(
      renderNFCeSPDANFE({ authorizedXml, copy: 'establishment' }),
    ).rejects.toThrow(/establishment/u);
    await expect(
      renderNFCeSPDANFE({ authorizedXml, paperWidthMm: 30 }),
    ).rejects.toThrow(/paperWidthMm/u);
  });
});
