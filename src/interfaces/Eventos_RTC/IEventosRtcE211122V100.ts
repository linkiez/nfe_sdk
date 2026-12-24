import { CEventosRtcE211122V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE211122V100DetEvento';

/**
 * Type contract for IEventosRtcE211122V100.
 */
export interface IEventosRtcE211122V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE211122V100DetEvento;
}
