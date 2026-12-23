import { CEventosRtcE211150V100GCredito } from '../../classes/Eventos_RTC/CEventosRtcE211150V100GCredito';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE211150V100DetEvento {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Código da UF do autor do Evento
   */
  cOrgaoAutor?: unknown;
  /**
   * Versão do aplicativo do autor do evento
   */
  verAplic?: unknown;
  /**
   * Informações de crédito
   */
  gCredito?: CEventosRtcE211150V100GCredito;
}
