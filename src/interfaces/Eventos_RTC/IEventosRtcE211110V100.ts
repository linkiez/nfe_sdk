import { CEventosRtcE211110V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE211110V100DetEvento';

/**
 * Type contract for IEventosRtcE211110V100.
 */
export interface IEventosRtcE211110V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE211110V100DetEvento;
}
