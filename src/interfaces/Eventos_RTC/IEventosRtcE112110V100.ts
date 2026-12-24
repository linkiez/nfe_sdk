import { CEventosRtcE112110V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE112110V100DetEvento';

/**
 * Type contract for IEventosRtcE112110V100.
 */
export interface IEventosRtcE112110V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE112110V100DetEvento;
}
