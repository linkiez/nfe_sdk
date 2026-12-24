import type { RtcEventCode, RtcEventDefinition } from './contracts.js';

/** Creation of 211122 and 211134 (NT 2026.011, schedule). */
const JANUARY_LOT = {
  homologationFrom: '2027-01-11',
  productionFrom: '2027-01-18',
} as const;

/** Second lot of new events, whose schemas were not published yet. */
const APRIL_LOT = {
  homologationFrom: '2027-03-08',
  productionFrom: '2027-04-05',
  schema: false,
} as const;

/** The second lot also adds the mandatory `dPerda` to the two loss events. */
const LOSS_LAYOUT_REPLACED_FROM = {
  homologation: APRIL_LOT.homologationFrom,
  production: APRIL_LOT.productionFrom,
} as const;

const define = (
  description: string,
  definition: Pick<RtcEventDefinition, 'authors' | 'cancellable'> & Partial<RtcEventDefinition>,
): RtcEventDefinition => ({
  authorizer: 'SVRS',
  description,
  homologationFrom: null,
  layoutReplacedFrom: null,
  productionFrom: null,
  schema: true,
  ...definition,
});

/**
 * Events of NT 2026.011: description, authors, authorizer, dates and whether the official schema
 * exists. The cancellation (110001) follows the authorizer of the event it cancels.
 */
export const RTC_EVENTS: Readonly<Record<RtcEventCode, RtcEventDefinition>> = {
  '110001': define('Cancelamento de Evento', { authors: ['1', '2'], cancellable: false }),
  '112110': define(
    'Informação de efetivo pagamento integral para liberar crédito presumido do adquirente',
    { authors: ['1', '2'], cancellable: false, productionFrom: '2028-01-01' },
  ),
  '112130': define(
    'Perecimento, perda, roubo ou furto durante o transporte contratado pelo fornecedor',
    { authors: ['1'], cancellable: true, layoutReplacedFrom: LOSS_LAYOUT_REPLACED_FROM },
  ),
  '112140': define('Fornecimento não realizado com pagamento antecipado', {
    authors: ['1'],
    cancellable: true,
  }),
  '112150': define('Atualização da Data de Previsão de Entrega', {
    authors: ['1'],
    cancellable: false,
  }),
  '112160': define('Informação de Pagamento Antecipado', {
    ...APRIL_LOT,
    authors: ['1'],
    cancellable: true,
  }),
  '211110': define('Solicitação de Apropriação de crédito presumido', {
    authors: ['1', '2'],
    cancellable: false,
  }),
  '211114': define('Solicitação de Estorno de Crédito presumido apropriado via nota', {
    ...APRIL_LOT,
    authors: ['1', '2'],
    cancellable: false,
  }),
  '211118': define('Solicitação de Estorno de Crédito presumido apropriado via evento', {
    ...APRIL_LOT,
    authors: ['1', '2'],
    cancellable: false,
  }),
  '211122': define(
    'Solicitação de Apropriação de Crédito de CBS relativo a bens recebidos em devolução de vendas anteriores a janeiro/2027',
    { ...JANUARY_LOT, authorizer: 'AN', authors: ['1', '2'], cancellable: true },
  ),
  '211124': define(
    'Perecimento, perda, roubo ou furto durante o transporte contratado pelo adquirente',
    { authors: ['2'], cancellable: true, layoutReplacedFrom: LOSS_LAYOUT_REPLACED_FROM },
  ),
  '211128': define('Aceite de débito na apuração por emissão de nota de crédito', {
    authors: ['2'],
    cancellable: false,
  }),
  '211130': define('Imobilização de Item', { authors: ['2'], cancellable: true }),
  '211134': define('Aceite de crédito na apuração por emissão de nota de débito', {
    ...JANUARY_LOT,
    authors: ['2'],
    cancellable: false,
  }),
  '211150': define(
    'Solicitação de Apropriação de Crédito para bens e serviços que dependem de atividade do adquirente',
    { authors: ['2'], cancellable: false },
  ),
  '211154': define(
    'Solicitação de Estorno de Crédito para bens e serviços que dependem de atividade do adquirente (apropriado por solicitação)',
    { ...APRIL_LOT, authors: ['2'], cancellable: false },
  ),
  '211158': define(
    'Solicitação de Estorno de Crédito para bens e serviços que dependem de atividade do adquirente (apropriado automaticamente)',
    { ...APRIL_LOT, authors: ['2'], cancellable: true },
  ),
  '211190': define('Solicitação de Estorno de Crédito (Genérico)', {
    ...APRIL_LOT,
    authors: ['2'],
    cancellable: true,
  }),
};
