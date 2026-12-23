import { CEventosRtcE112130V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE112130V100DetEvento';

/**
 * Type contract for IEventosRtcE112130V100.
 */
export interface IEventosRtcE112130V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE112130V100DetEvento;
}
