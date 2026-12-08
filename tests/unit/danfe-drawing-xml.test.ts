import { DOMParser } from '@xmldom/xmldom';
import { danfeDrawingXml } from '../../src/canonical/danfe/danfe-drawing-xml';

const NS = 'http://www.portalfiscal.inf.br/nfe';
const fits = (line: string) => line.length <= 30;
const det = (xProd: string, infAdProd?: string) =>
  `<det nItem="1"><prod><cProd>1</cProd><xProd>${xProd}</xProd></prod>${
    infAdProd === undefined ? '' : `<infAdProd>${infAdProd}</infAdProd>`
  }</det>`;
const nfeProc = (...items: string[]) =>
  `<nfeProc xmlns="${NS}" versao="4.00"><NFe><infNFe>${items.join('')}</infNFe></NFe></nfeProc>`;
const draw = (xml: string) =>
  danfeDrawingXml(
    new DOMParser().parseFromString(xml, 'application/xml'),
    xml,
    fits,
  );
const descriptions = (xml: string) =>
  Array.from(
    new DOMParser()
      .parseFromString(xml, 'application/xml')
      .getElementsByTagNameNS(NS, 'xProd'),
  ).map((element) => (element.textContent ?? '').replace(/[\s\u00a0]+/g, ' '));

describe('danfeDrawingXml', () => {
  it('returns the exact XML when no item carries additional information', () => {
    const xml = nfeProc(det('CHAPA ACO 3MM'), det('TUBO'));

    expect(draw(xml)).toEqual({
      xml,
      lines: [
        { text: 'CHAPA ACO 3MM', light: false },
        { text: 'TUBO', light: false },
      ],
    });
  });

  it('puts the additional information of each item after its description', () => {
    const xml = nfeProc(
      det('CHAPA ACO 3MM', 'FLANGE CONF. DESENHO 123'),
      det('TUBO'),
      det('CHAPA INOX', '  SUPORTE  '),
    );
    const drawing = draw(xml);

    expect(descriptions(drawing.xml)).toEqual([
      'CHAPA ACO 3MM FLANGE CONF. DESENHO 123',
      'TUBO',
      'CHAPA INOX SUPORTE',
    ]);
    expect(drawing.lines).toEqual([
      { text: 'CHAPA ACO 3MM', light: false },
      { text: 'FLANGE CONF. DESENHO 123', light: true },
      { text: 'TUBO', light: false },
      { text: 'CHAPA INOX', light: false },
      { text: 'SUPORTE', light: true },
    ]);
  });

  it('keeps escaped characters valid', () => {
    const xml = nfeProc(det('CHAPA', 'PECA A &amp; B &lt;10&gt;'));

    expect(descriptions(draw(xml).xml)).toEqual(['CHAPA PECA A & B <10>']);
  });

  it('ignores an empty additional information', () => {
    const xml = nfeProc(det('CHAPA', ' '));

    expect(draw(xml).xml).toBe(xml);
  });
});
