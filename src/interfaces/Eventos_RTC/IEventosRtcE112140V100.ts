import { CEventosRtcE112140V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE112140V100DetEvento';

/**
 * Type contract for IEventosRtcE112140V100.
 */
export interface IEventosRtcE112140V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE112140V100DetEvento;
}
