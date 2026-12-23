import { CEventosRtcE211122V100GCreditoCbs } from '../../classes/Eventos_RTC/CEventosRtcE211122V100GCreditoCbs';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE211122V100DetEvento {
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
   * Informações de crédito de CBS
   */
  gCreditoCBS?: CEventosRtcE211122V100GCreditoCbs;
}
