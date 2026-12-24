import { CEventosRtcE211130V100GImobilizacao } from '../../classes/Eventos_RTC/CEventosRtcE211130V100GImobilizacao';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE211130V100DetEvento {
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
   * Informações de itens integrados ao ativo imobilizado
   */
  gImobilizacao?: CEventosRtcE211130V100GImobilizacao;
}
