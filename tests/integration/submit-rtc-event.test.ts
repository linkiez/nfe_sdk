import { resolve } from 'node:path';
import {
  createSigningContext,
  submitRtcEvent,
  validateNFeXsd,
} from '../../src/index';
import type { RtcEventInput } from '../../src/index';
import { createTestA1FixtureSource } from '../fixtures/signing/test-a1-fixture';

const KEY = '35270122233300018155001000000010100000000011';
const XSD_DIR = resolve(process.cwd(), 'xsd/Eventos_RTC');
const GENERIC_XSD_DIR = resolve(process.cwd(), 'xsd/Evento_Generico_PL_v1.01');
const SVRS = 'svrs.rs.gov.br/ws/recepcaoevento/recepcaoevento4.asmx';
const AN = 'nfe.fazenda.gov.br/NFeRecepcaoEvento4/NFeRecepcaoEvento4.asmx';

type Call = { endpointUrl: string; requestXml: string };

const response = (
  cStat: string,
  reason: string,
  protocol = '<nProt>891270000000001</nProt>',
) =>
  `<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Body><nfeResultMsg xmlns="http://www.portalfiscal.inf.br/nfe/wsdl/NFeRecepcaoEvento4"><retEnvEvento xmlns="http://www.portalfiscal.inf.br/nfe" versao="1.00"><idLote>1</idLote><tpAmb>1</tpAmb><cOrgao>92</cOrgao><cStat>128</cStat><xMotivo>Lote de Evento Processado</xMotivo><retEvento versao="1.00"><infEvento><tpAmb>1</tpAmb><cOrgao>92</cOrgao><cStat>${cStat}</cStat><xMotivo>${reason}</xMotivo><chNFe>${KEY}</chNFe><dhRegEvento>2027-02-01T10:00:05-03:00</dhRegEvento>${protocol}</infEvento></retEvento></retEnvEvento></nfeResultMsg></soap:Body></soap:Envelope>`;

async function signingContext() {
  const fixture = createTestA1FixtureSource();

  return createSigningContext({
    passphrase: fixture.passphrase,
    source: {
      contentBase64: fixture.certificateBase64,
      type: 'in-memory-content',
    },
  } as never);
}

async function submit(
  overrides: Partial<RtcEventInput> = {},
  responseXml: string | Error = response(
    '135',
    'Evento registrado e vinculado a NF-e',
  ),
) {
  const calls: Call[] = [];
  const run = submitRtcEvent(
    {
      accessKey: KEY,
      applicationVersion: 'JCM 1.0',
      authorTaxId: '22233300018100',
      authorType: '2',
      authorUF: '35',
      details: { items: [{ nItem: 1, vCbs: '9.00', vIbs: '1.00' }] },
      environment: 'production',
      eventCode: '211150',
      eventDateTime: '2027-02-01T10:00:00-03:00',
      sequence: 1,
      signingContext: await signingContext(),
      ...overrides,
    },
    {
      requestExecutor: async (call) => {
        calls.push(call as never);
        if (responseXml instanceof Error) throw responseXml;
        return { headers: {}, responseXml, status: 200 };
      },
      xsdDir: XSD_DIR,
    },
  );

  return { calls, run };
}

describe('submitRtcEvent', () => {
  it('signs one event, sends it to the SVRS and returns the protocol', async () => {
    const { calls, run } = await submit();
    const outcome = await run;

    expect(outcome).toMatchObject({
      classification: 'registered',
      protocol: '891270000000001',
      registeredAt: '2027-02-01T10:00:05-03:00',
      statusCode: '135',
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].endpointUrl).toBe(`https://nfe.${SVRS}`);
    expect(calls[0].requestXml).toContain('<cOrgao>92</cOrgao>');
    expect(outcome.signedXml).toContain('<Signature');
    expect(outcome.processedXml).toContain('<procEventoNFe');
    expect(outcome.processedXml).toContain('<retEvento');
    expect(outcome.signedXml.match(/<evento /g)).toHaveLength(1);
  });

  it('registers an event of a note whose issuer has an alphanumeric CNPJ', async () => {
    const accessKey = '35270112ABC34501DE35550010000000101000000010';
    const { run } = await submit({
      accessKey,
      authorTaxId: '12ABC34501DE35',
    });

    await expect(run).resolves.toMatchObject({ classification: 'registered' });
  });

  it('writes an envelope accepted by the generic event schema', async () => {
    const { run } = await submit();
    const { signedXml } = await run;

    expect(
      validateNFeXsd(signedXml, {
        schemaFamily: 'envEvento_v1.00.xsd',
        xsdDir: GENERIC_XSD_DIR,
      }).errors,
    ).toEqual([]);
  });

  it.each<[string, Partial<RtcEventInput>, string, string]>([
    [
      'SVRS homologation',
      { environment: 'homologation' },
      `https://nfe-homologacao.${SVRS}`,
      '92',
    ],
    [
      'Ambiente Nacional for 211122',
      {
        authorType: '1',
        details: { items: [{ nItem: 1, vCbs: '1.00' }] },
        eventCode: '211122',
      },
      `https://www.${AN}`,
      '91',
    ],
    [
      'Ambiente Nacional for the cancellation of 211122',
      {
        details: {
          canceledEventCode: '211122',
          canceledProtocol: '891270000000001',
        },
        environment: 'homologation',
        eventCode: '110001',
      },
      `https://hom1.${AN}`,
      '91',
    ],
    [
      'SVRS for the cancellation of 211124',
      {
        details: {
          canceledEventCode: '211124',
          canceledProtocol: '891270000000001',
        },
        eventCode: '110001',
        sequence: 3,
      },
      `https://nfe.${SVRS}`,
      '92',
    ],
  ])('routes to %s', async (_label, overrides, url, organ) => {
    const { calls, run } = await submit(overrides);
    await run;

    expect(calls[0].endpointUrl).toBe(url);
    expect(calls[0].requestXml).toContain(`<cOrgao>${organ}</cOrgao>`);
  });

  it('returns the rejection of the event with its code and reason', async () => {
    const { run } = await submit(
      {},
      response('1353', 'Rejeicao: finalidade invalida', ''),
    );

    await expect(run).resolves.toMatchObject({
      classification: 'rejected',
      processedXml: undefined,
      protocol: undefined,
      reason: 'Rejeicao: finalidade invalida',
      statusCode: '1353',
    });
  });

  it('returns the rejection of the whole request', async () => {
    const lot = response('135', 'x')
      .replace(/<retEvento[\s\S]*<\/retEvento>/, '')
      .replace('<cStat>128</cStat>', '<cStat>215</cStat>')
      .replace('Lote de Evento Processado', 'Falha no esquema XML');
    const { run } = await submit({}, lot);

    await expect(run).resolves.toMatchObject({
      classification: 'rejected',
      statusCode: '215',
    });
  });

  it.each<[string, string | Error]>([
    ['a dropped connection', new Error('socket hang up')],
    ['an unreadable answer', '<html>502</html>'],
    [
      'a processed request without the event result',
      response('135', 'x').replace(/<retEvento[\s\S]*<\/retEvento>/, ''),
    ],
  ])('is uncertain after %s', async (_label, answer) => {
    const { run } = await submit({}, answer);
    const outcome = await run;

    expect(outcome.classification).toBe('uncertain');
    expect(outcome.signedXml).toContain('<Signature');
  });

  it.each<[string, Partial<RtcEventInput>, string]>([
    [
      'before the production date',
      {
        authorType: '1',
        details: { items: [{ nItem: 1, vCbs: '1.00' }] },
        eventCode: '211122',
        eventDateTime: '2027-01-17T10:00:00-03:00',
      },
      'NOT_AVAILABLE',
    ],
    [
      'without a schema',
      { eventCode: '211190', eventDateTime: '2027-04-05T00:00:00-03:00' },
      'NO_SCHEMA',
    ],
    [
      'whose layout was replaced',
      {
        details: {
          items: [
            {
              nItem: 1,
              stock: { quantity: '1.0000', unit: 'UN' },
              vCbs: '1.00',
              vIbs: '1.00',
            },
          ],
        },
        eventCode: '211124',
        eventDateTime: '2027-04-05T00:00:00-03:00',
      },
      'NO_SCHEMA',
    ],
    ['by the wrong author', { authorType: '1' }, 'INVALID_INPUT'],
    ['with a bad key', { accessKey: '1' }, 'INVALID_INPUT'],
    ['with a bad tax id', { authorTaxId: '1' }, 'INVALID_INPUT'],
    ['with a bad date', { eventDateTime: '2027-02-01' }, 'INVALID_INPUT'],
    ['with a bad sequence', { sequence: 100 }, 'INVALID_INPUT'],
    [
      'outside the schema',
      { applicationVersion: 'x'.repeat(21) },
      'INVALID_SCHEMA',
    ],
  ])('sends nothing for an event %s', async (_label, overrides, code) => {
    const { calls, run } = await submit(overrides);

    await expect(run).rejects.toMatchObject({ code });
    expect(calls).toHaveLength(0);
  });

  it('requires an mTLS executor in production', async () => {
    await expect(
      submitRtcEvent(
        {
          accessKey: KEY,
          applicationVersion: 'JCM 1.0',
          authorTaxId: '22233300018100',
          authorType: '2',
          authorUF: '35',
          details: { accepted: true },
          environment: 'production',
          eventCode: '211128',
          eventDateTime: '2027-02-01T10:00:00-03:00',
          sequence: 1,
          signingContext: await signingContext(),
        },
        {},
      ),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
  });
});
