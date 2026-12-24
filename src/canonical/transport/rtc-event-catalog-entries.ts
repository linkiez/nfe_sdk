import type { ServiceCatalogEntry } from './contracts.js';

const RTC_EVENT_CATALOG_VERSION = '2026-12-23-rtc-events' as const;

const entry = (
  provider: 'AN' | 'SVRS',
  environment: ServiceCatalogEntry['environment'],
  endpointUrl: string,
): ServiceCatalogEntry => ({
  catalogVersion: RTC_EVENT_CATALOG_VERSION,
  endpointUrl,
  environment,
  layoutVersion: '4.00',
  provenance: {
    notes:
      'RecepcaoEvento of the IBS/CBS events: SEFAZ Virtual RS for all of them, except 211122 and its cancellation, served by the Ambiente Nacional.',
    sources: [
      'NT 2026.011 v1.00',
      'https://www.nfe.fazenda.gov.br/portal/webServices.aspx',
      'https://hom.nfe.fazenda.gov.br/portal/webServices.aspx',
    ],
  },
  provider,
  service: 'nfe-rtc-event',
});

/** Endpoints that register the IBS/CBS events of NT 2026.011. */
export const RTC_EVENT_CATALOG_ENTRIES: readonly ServiceCatalogEntry[] = [
  entry(
    'SVRS',
    'homologation',
    'https://nfe-homologacao.svrs.rs.gov.br/ws/recepcaoevento/recepcaoevento4.asmx',
  ),
  entry('SVRS', 'production', 'https://nfe.svrs.rs.gov.br/ws/recepcaoevento/recepcaoevento4.asmx'),
  entry(
    'AN',
    'homologation',
    'https://hom1.nfe.fazenda.gov.br/NFeRecepcaoEvento4/NFeRecepcaoEvento4.asmx',
  ),
  entry(
    'AN',
    'production',
    'https://www.nfe.fazenda.gov.br/NFeRecepcaoEvento4/NFeRecepcaoEvento4.asmx',
  ),
];
