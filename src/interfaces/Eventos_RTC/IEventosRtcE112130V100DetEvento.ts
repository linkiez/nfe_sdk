import { CEventosRtcE112130V100GPerecimento } from '../../classes/Eventos_RTC/CEventosRtcE112130V100GPerecimento';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE112130V100DetEvento {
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
   * Informações por item da Nota de Fornecimento
   */
  gPerecimento?: CEventosRtcE112130V100GPerecimento;
}
