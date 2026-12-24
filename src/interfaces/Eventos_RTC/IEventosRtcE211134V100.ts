import { CEventosRtcE211134V100DetEvento } from '../../classes/Eventos_RTC/CEventosRtcE211134V100DetEvento';

/**
 * Type contract for IEventosRtcE211134V100.
 */
export interface IEventosRtcE211134V100 {
  /**
   * Runtime class discriminator.
   */
  "@class"?: string;
  /**
   * Detalhes do Evento
   */
  detEvento?: CEventosRtcE211134V100DetEvento;
}
