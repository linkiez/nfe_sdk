import { CEventosRtcE211124V100GPerecimento } from '../../classes/Eventos_RTC/CEventosRtcE211124V100GPerecimento';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE211124V100DetEvento {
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
   * Informações por item da Nota de Aquisição
   */
  gPerecimento?: CEventosRtcE211124V100GPerecimento;
}
