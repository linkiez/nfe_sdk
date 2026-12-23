import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RTC_EVENTS } from '../../../../../src/index';

const XSD_DIR = resolve(process.cwd(), 'xsd/Eventos_RTC');

describe('RTC_EVENTS catalog (NT 2026.011)', () => {
  const entries = Object.entries(RTC_EVENTS);

  it.each(entries)(
    '%s says it has a schema only when the XSD ships',
    (code, definition) => {
      expect(existsSync(resolve(XSD_DIR, `e${code}_v1.00.xsd`))).toBe(
        definition.schema,
      );
    },
  );

  it.each(entries.filter(([, definition]) => definition.schema))(
    '%s uses the description fixed by the XSD',
    (code, definition) => {
      const xsd = readFileSync(resolve(XSD_DIR, `e${code}_v1.00.xsd`), 'utf8');

      expect(xsd).toContain(
        `<xs:enumeration value="${definition.description}"/>`,
      );
    },
  );

  it('sends only the CBS credit of returned goods to the Ambiente Nacional', () => {
    const national = entries.filter(
      ([, definition]) => definition.authorizer === 'AN',
    );

    expect(national.map(([code]) => code)).toEqual(['211122']);
  });

  it('keeps the release dates of the schedule', () => {
    expect(RTC_EVENTS['211122']).toMatchObject({
      homologationFrom: '2027-01-11',
      productionFrom: '2027-01-18',
    });
    expect(RTC_EVENTS['112160']).toMatchObject({
      homologationFrom: '2027-03-08',
      productionFrom: '2027-04-05',
      schema: false,
    });
    expect(RTC_EVENTS['112110'].productionFrom).toBe('2028-01-01');
  });
});
