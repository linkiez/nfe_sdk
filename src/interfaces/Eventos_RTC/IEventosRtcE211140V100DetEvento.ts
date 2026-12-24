import { CEventosRtcE211140V100GConsumoComb } from '../../classes/Eventos_RTC/CEventosRtcE211140V100GConsumoComb';

/**
 * Detalhes do Evento
 */
export interface IEventosRtcE211140V100DetEvento {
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
   * Informações de consumo de combustíveis
   */
  gConsumoComb?: CEventosRtcE211140V100GConsumoComb;
}
