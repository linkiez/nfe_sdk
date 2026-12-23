import { CEventosRtcE211110V100GCredPresOper } from '../../classes/Eventos_RTC/CEventosRtcE211110V100GCredPresOper';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE211110V100DetEvento {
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
   * Informações de crédito presumido por item
   */
  gCredPresOper?: CEventosRtcE211110V100GCredPresOper;
}
