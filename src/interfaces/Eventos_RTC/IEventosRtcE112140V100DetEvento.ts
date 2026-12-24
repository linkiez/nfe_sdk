import { CEventosRtcE112140V100GItemNaoFornecido } from '../../classes/Eventos_RTC/CEventosRtcE112140V100GItemNaoFornecido';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE112140V100DetEvento {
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
   * Informações por item da Nota de Pagamento antecipado
   */
  gItemNaoFornecido?: CEventosRtcE112140V100GItemNaoFornecido;
}
